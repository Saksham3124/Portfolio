# Portfolio studio, Phase 9

The approved public portfolio, server routes and private dashboard share a Next application. Local preview uses Node 22.23 and PostgreSQL 17. No external services or GitHub writes are needed. The isolated preview already has a local cluster and .env.local.

## First sign-in on this machine

Open PowerShell in this folder. Run the following locally, keeping its output private.

    node --env-file=.env.local scripts/migrate.mjs --setup

Visit http://localhost:3420/admin and use the owner email configured in ADMIN_EMAIL. Enter a new unique password of at least 14 characters. Expand First sign in and enter the one-time code printed above. It expires after 30 minutes. Repeating the command before activation replaces the code. It cannot reset an existing password. Sessions last eight hours. Use the exact localhost origin, including the port, for all browser actions.

## Start again after a restart

The database lives in the sibling pg9 folder. If the temporary cluster is stopped, start it from this app folder on this machine using PowerShell.

    & 'C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe' -D ..\pg9 -l ..\pg9-restart.log -o "-h 127.0.0.1 -p 55439" start

If the site is stopped, run the following and keep that terminal open.

    npm.cmd run dev -- -H 127.0.0.1 -p 3420

## New local installation

1. Install Node 22.23 or newer and PostgreSQL 17. Create a dedicated empty database using a dedicated owner with permission to create the folio schema. Keep the schema private. The server role must own its tables because row-level security denies ordinary roles.
2. Run npm.cmd ci. Copy .env.example to .env.local and set the connection URL, owner email and exact browser origin without a trailing slash. Never prefix these variables with NEXT_PUBLIC. Never share .env.local, the database directory, backups or setup output.
3. Run node --env-file=.env.local scripts/migrate.mjs to create tables and import the original portfolio once. Repeating it preserves existing edits. The source snapshot is src/server/original.json. The --seed-only option rebuilds the bundled fallback without connecting to PostgreSQL.
4. Start the dev server and follow First sign-in above.

## Editing

Use Homepage for the hero, greeting words, metrics and section order. The contact details under Contact also drive the hero links. Edit the graduation photo under About or override it per degree under Education. Navigation accepts home, about, work, contact, experience, education, skills, resume, case/slug and HTTP(S) links. Use the project status plus visibility controls and publish the overall draft. Changes to public pages appear on refresh. The private preview also shows projects still marked draft. Use the desktop or mobile switch to inspect changes before saving.

Expand a row to edit, duplicate, reorder or recover it. Drag a summary to another row in the same group or use the arrow buttons. Save draft explicitly before making major changes. Autosaves use version checks. History snapshots capture the state before manual saves, publishes, restores and discards. A conflict requires exporting local edits and reloading the saved version. Trash is recoverable. Restore a deleted parent before its nested items.

Media uploads go to PostgreSQL as binary data, up to 20 MB per file locally. Draft replacements create new files. Cropping saves a separate copy. Publish references to make ordinary media public. Bundled assets remain public at their original paths. Use Résumé manager for confidential PDFs. Activate a version after upload. Contact and résumé submissions go to separate private inboxes. Reply manually through email. There is no automatic email delivery or visitor download. Inbox changes and active résumé selection are immediate.

## Maintenance

Export content downloads the live and draft JSON. For full backups use pg_dump in custom format against this dedicated database including the folio schema, stored media, owner and inbox. Protect the dump as sensitive data. Keep backups outside the working directory. The server falls back to the last published data in process or the migrated snapshot after a cold start. Database-backed files, submissions and owner actions require a working database.

Run npm.cmd run lint, node node_modules/typescript/bin/tsc --noEmit and npm.cmd run build in an idle checkout. Before remote use review framework updates, HTTPS, remote database TLS, database privileges, backups, request size limits, file scanning and rate limits. The local server and PostgreSQL settings are for review only.
