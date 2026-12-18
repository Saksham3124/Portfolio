import {existsSync, readFileSync} from 'node:fs'
import {createInterface} from 'node:readline/promises'
import pg from 'pg'

function loadLocalEnv() {
  if (!existsSync('.env.local')) return {}
  const out = {}
  for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    out[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
  }
  return out
}

async function resolveTargetUrl() {
  const fromArg = process.argv[2]?.trim()
  const fromEnv = process.env.TARGET_DATABASE_URL?.trim()
  let url = fromArg || fromEnv || ''
  if (!url) {
    const rl = createInterface({input: process.stdin, output: process.stdout})
    try {
      url = (await rl.question('Paste your Neon DATABASE_URL (from Vercel Storage -> .env.local -> Show secret): ')).trim()
    } finally {
      rl.close()
    }
  }
  url = url.replace(/^DATABASE_URL=/i, '').replace(/^["']|["']$/g, '').trim()
  if (!/^postgres(ql)?:\/\//i.test(url)) {
    throw new Error('Expected a postgres:// or postgresql:// connection string.')
  }
  if (/\/\/[^/]*@(localhost|127\.0\.0\.1)(:|\/|$)/i.test(url)) {
    throw new Error('Target URL points to localhost. Provide your cloud Neon DATABASE_URL.')
  }
  return url
}

async function syncSequence(client, table) {
  await client.query(
    `select setval(pg_get_serial_sequence($1, 'id'), coalesce((select max(id) from ${table}), 1), exists(select 1 from ${table}))`,
    [table]
  )
}

const localEnv = loadLocalEnv()
const sourceUrl = process.env.SOURCE_DATABASE_URL || localEnv.DATABASE_URL
if (!sourceUrl) {
  throw new Error('Local DATABASE_URL not found in .env.local or SOURCE_DATABASE_URL.')
}

const targetUrl = await resolveTargetUrl()
const source = new pg.Client({connectionString: sourceUrl})
const target = new pg.Client({connectionString: targetUrl, connectionTimeoutMillis: 15000})

await source.connect()
await target.connect()

try {
  const [owners, files, sites, revisions, inbox] = await Promise.all([
    source.query('select id, email, pass, activation, until_at from folio.owner order by id'),
    source.query('select id, name, mime, bytes, private, active, archived, deleted, created from folio.file order by created'),
    source.query('select id, live, draft, version from folio.site order by id'),
    source.query('select id, created, body, reason from folio.revision order by id'),
    source.query('select id, created, kind, fields, seen, archived, deleted from folio.inbox order by id'),
  ])

  await target.query('begin')
  await target.query(readFileSync('scripts/schema.sql', 'utf8'))

  for (const row of owners.rows) {
    await target.query(
      `insert into folio.owner(id, email, pass, activation, until_at)
       values($1, $2, $3, $4, $5)
       on conflict(id) do update set
         email = excluded.email,
         pass = excluded.pass,
         activation = excluded.activation,
         until_at = excluded.until_at`,
      [row.id, row.email, row.pass, row.activation, row.until_at]
    )
  }

  for (const row of files.rows) {
    await target.query(
      `insert into folio.file(id, name, mime, bytes, private, active, archived, deleted, created)
       values($1, $2, $3, $4, $5, $6, $7, $8, $9)
       on conflict(id) do update set
         name = excluded.name,
         mime = excluded.mime,
         bytes = excluded.bytes,
         private = excluded.private,
         active = excluded.active,
         archived = excluded.archived,
         deleted = excluded.deleted,
         created = excluded.created`,
      [row.id, row.name, row.mime, row.bytes, row.private, row.active, row.archived, row.deleted, row.created]
    )
  }

  for (const row of sites.rows) {
    await target.query(
      `insert into folio.site(id, live, draft, version)
       values($1, $2, $3, $4)
       on conflict(id) do update set
         live = excluded.live,
         draft = excluded.draft,
         version = excluded.version`,
      [row.id, row.live, row.draft, row.version]
    )
  }

  for (const row of revisions.rows) {
    await target.query(
      `insert into folio.revision(id, created, body, reason)
       values($1, $2, $3, $4)
       on conflict(id) do update set
         created = excluded.created,
         body = excluded.body,
         reason = excluded.reason`,
      [row.id, row.created, row.body, row.reason]
    )
  }
  await syncSequence(target, 'folio.revision')

  for (const row of inbox.rows) {
    await target.query(
      `insert into folio.inbox(id, created, kind, fields, seen, archived, deleted)
       values($1, $2, $3, $4, $5, $6, $7)
       on conflict(id) do update set
         created = excluded.created,
         kind = excluded.kind,
         fields = excluded.fields,
         seen = excluded.seen,
         archived = excluded.archived,
         deleted = excluded.deleted`,
      [row.id, row.created, row.kind, row.fields, row.seen, row.archived, row.deleted]
    )
  }
  await syncSequence(target, 'folio.inbox')

  await target.query('commit')
  console.log(
    JSON.stringify({
      ok: true,
      synced: {
        owners: owners.rowCount,
        files: files.rowCount,
        sites: sites.rowCount,
        revisions: revisions.rowCount,
        inbox: inbox.rowCount,
      },
    })
  )
} catch (err) {
  await target.query('rollback').catch(() => {})
  throw err
} finally {
  await source.end().catch(() => {})
  await target.end().catch(() => {})
}
