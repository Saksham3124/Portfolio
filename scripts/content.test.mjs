import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createServer} from 'node:net'
import {projectData,hydratePortfolioData} from '../src/lib/project.js'
import {mailerStatus,sendSubmissionNotifications,sendManualResumeShare,sendTestNotification} from '../src/server/mailer.js'
const seed=JSON.parse(readFileSync('src/server/seed.json'))
const source=JSON.parse(readFileSync('src/server/original.json'))
test('migration retains portfolio records and hero files',()=>{
 const ids=items=>items.map(p=>p.id).sort()
 assert.deepEqual(ids(seed.projects),ids([...source.featuredProjects,...source.supportingProjects]))
 assert.deepEqual(ids(seed.experience),ids(source.experience))
 for(const k of ['telemetry','educationList','skillGroups','certifications','achievements'])assert.equal(seed[k].length,source[k].length)
 assert.equal(projectData(seed).featuredProjects[0].id,'propflow')
 for(const pic of [seed.hero.portrait,seed.bio.portrait,seed.bio.presentation,seed.bio.graduation,seed.contact.avatar])assert(existsSync('public'+pic.src))
})
test('public projection omits drafts, archived records, hidden data and trash',()=>{
 const d=structuredClone(seed)
 d.projects[0].status='draft'
 d.projects[1].archived=true
 d.experience[0].hidden=true
 d.trash=[d.projects[0]]
 const site=projectData(d)
 assert(!site.projects.some(p=>[d.projects[0].id,d.projects[1].id].includes(p.id)))
 assert(!site.experience.some(e=>e.id===d.experience[0].id))
 assert(!('trash' in site))
 assert.equal(projectData(d,true).projects[0].id,'propflow')
 assert.equal(d.projects.length,seed.projects.length)
})
 test('empty collections and page visibility work without changing the draft',()=>{
  const d=structuredClone(seed)
  d.educationList=[]
  d.pages.skills=false
  const site=projectData(d)
  assert.equal(site.education,null)
  assert.deepEqual(site.skillGroups,[])
  assert(d.skillGroups.length>0)
 })
test('certificates, LUSIP attachment, and leadership records remain consistent',()=>{
  const files=[
   'aws-cloud-practitioner-essentials.pdf','aws-cloud-practitioner-essentials.webp',
   'aws-analytics-fundamentals-part-1.pdf','aws-analytics-fundamentals-part-1.webp',
   'aws-analytics-fundamentals-part-2.pdf','aws-analytics-fundamentals-part-2.webp',
   'hackerrank-sql-advanced.pdf','hackerrank-sql-advanced.webp',
   'deloitte-data-analytics-simulation.pdf','deloitte-data-analytics-simulation.webp',
   'lnmiit-lusip-2025.pdf','lnmiit-lusip-2025.webp'
  ]
  for(const f of files)assert(existsSync('public/certificates/'+f),'Missing public/certificates/'+f)
  const lnmiit=seed.experience.find(e=>e.id==='lnmiit-lusip-2025')
  assert.equal(lnmiit.certificates[0].url,'/certificates/lnmiit-lusip-2025.pdf')
  assert.equal(lnmiit.certificates[0].thumbnail,'/certificates/lnmiit-lusip-2025.webp')
  const items=seed.certifications.flatMap(c=>c.items)
  assert(!items.some(i=>/Certified Cloud Practitioner|Problem Solving/i.test(i.name)))
  const deloitte=items.find(i=>i.name==='Data Analytics Job Simulation')
  assert.equal(deloitte.year,'2025')
  assert(seed.leadership.length>=1&&seed.leadership[0].committee==='Technical Committee')
  assert.equal(seed.leadership[0].duration,'2022\u20132025')
  assert.deepEqual(seed.leadership[0].positions.map(p=>p.role),['Volunteer','Junior Coordinator','Senior Coordinator'])
  assert(!JSON.stringify({c:seed.certifications,l:seed.leadership}).includes('\u2014'))
  const d=structuredClone(seed)
  d.certifications[0].items[0].status='draft'
  d.leadership[0].positions[0].hidden=true
  const pub=projectData(d)
  assert(!pub.certifications[0].items.some(i=>i.name==='AWS Cloud Practitioner Essentials'))
  assert.deepEqual(pub.leadership[0].positions.map(p=>p.role),['Junior Coordinator','Senior Coordinator'])
  d.leadership[0].archived=true
  assert.equal(projectData(d).leadership.length,0)
})
test('hydratePortfolioData upgrades legacy database records without dropping custom media',()=>{
  const legacy=structuredClone(source)
  legacy.bio={...seed.bio,graduation:{...seed.bio.graduation,src:'/api/files?id=11111111-1111-1111-1111-111111111111'}}
  legacy.projects=structuredClone(seed.projects)
  legacy.sections=structuredClone(seed.sections)
  legacy.pages=structuredClone(seed.pages)
  legacy.navbar=structuredClone(seed.navbar)
  legacy.hero=structuredClone(seed.hero)
  legacy.motion=structuredClone(seed.motion)
  legacy.contact=structuredClone(seed.contact)
  legacy.resume=structuredClone(seed.resume)
  legacy.seo=structuredClone(seed.seo)
  legacy.sectionNames=structuredClone(seed.sectionNames)
  legacy.workHeading=seed.workHeading
  legacy.blocks=[]
  legacy.extraSocial=[]
  legacy.footerLinks=[]
  delete legacy.leadership
  const hydrated=hydratePortfolioData(legacy,seed)
  assert.equal(hydrated.bio.graduation.src,'/api/files?id=11111111-1111-1111-1111-111111111111')
  assert.equal(hydrated.certifications[0].items[0].name,'AWS Cloud Practitioner Essentials')
  assert.equal(hydrated.experience.find(e=>e.id==='lnmiit-lusip-2025').certificates[0].url,'/certificates/lnmiit-lusip-2025.pdf')
  assert.deepEqual(hydrated.leadership[0].positions.map(p=>p.role),['Volunteer','Junior Coordinator','Senior Coordinator'])
  hydrated.experience.find(e=>e.id==='lnmiit-lusip-2025').certificates=[]
  const rehydrated=hydratePortfolioData(hydrated,seed)
  assert.equal(rehydrated.experience.find(e=>e.id==='lnmiit-lusip-2025').certificates.length,0)
})
test('resume fallback asset, direct-access copy, and resume hydration defaults are present',()=>{
  assert(existsSync('public/resume/kumar-saksham-resume.pdf'),'Missing public/resume/kumar-saksham-resume.pdf')
  assert.equal(seed.resume.publicHeading,'A closer look at my experience.')
  assert.equal(seed.resume.tailoredHeading,'Hiring for a specific role?')
  assert.equal(seed.resume.publicFallbackUrl,'/resume/kumar-saksham-resume.pdf')
  assert.equal(seed.resume.notificationEmail,'')
  assert.equal(seed.resume.sendAcknowledgement,false)
  assert(!/shared directly upon verified request|available exclusively/i.test(seed.contactSection.resumeCardDescription))
  const legacy=structuredClone(seed)
  delete legacy.resume.publicHeading
  delete legacy.resume.tailoredHeading
  delete legacy.resume.notificationEmail
  legacy.contactSection.resumeCardDescription='To provide tailored versions aligned with specific role requirements, resumes are shared directly upon verified request.'
  const hydrated=hydratePortfolioData(legacy,seed)
  assert.equal(hydrated.resume.publicHeading,'A closer look at my experience.')
  assert.equal(hydrated.resume.notificationEmail,seed.resume.notificationEmail)
  assert.equal(hydrated.contactSection.resumeButtonText,'Open Résumé')
})
test('mailer sends owner notification, requester acknowledgement, and manual PDF share via SMTP wire protocol',async()=>{
  const received=[]
  const server=createServer(socket=>{
    let mode='cmd',buf='',mail={from:'',to:[],raw:''}
    socket.write('220 localhost SMTP Test Server\r\n')
    socket.on('data',chunk=>{
      buf+=chunk.toString('utf8')
      if(mode==='data'){
        const endIdx=buf.indexOf('\r\n.\r\n')
        if(endIdx!==-1){
          mail.raw+=buf.slice(0,endIdx)
          buf=buf.slice(endIdx+5)
          received.push(mail)
          mail={from:'',to:[],raw:''}
          mode='cmd'
          socket.write('250 2.0.0 Ok: queued\r\n')
        }
        return
      }
      while(buf.includes('\r\n')){
        const nl=buf.indexOf('\r\n')
        const line=buf.slice(0,nl)
        buf=buf.slice(nl+2)
        const upper=line.toUpperCase()
        if(upper.startsWith('EHLO'))socket.write('250-localhost\r\n250 AUTH PLAIN LOGIN\r\n')
        else if(upper.startsWith('HELO'))socket.write('250 localhost\r\n')
        else if(upper.startsWith('AUTH'))socket.write('235 2.7.0 Authentication successful\r\n')
        else if(upper.startsWith('MAIL FROM:')){mail.from=line;socket.write('250 2.1.0 Ok\r\n')}
        else if(upper.startsWith('RCPT TO:')){mail.to.push(line);socket.write('250 2.1.5 Ok\r\n')}
        else if(upper==='DATA'){mode='data';socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');break}
        else if(upper==='QUIT'){socket.write('221 2.0.0 Bye\r\n');socket.end()}
        else socket.write('250 Ok\r\n')
      }
    })
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const port=server.address().port
  const prev={RESEND_API_KEY:process.env.RESEND_API_KEY,SMTP_URL:process.env.SMTP_URL,SMTP_HOST:process.env.SMTP_HOST,SMTP_PORT:process.env.SMTP_PORT,SMTP_SECURE:process.env.SMTP_SECURE,SMTP_USER:process.env.SMTP_USER,SMTP_PASS:process.env.SMTP_PASS,EMAIL_FROM:process.env.EMAIL_FROM,ADMIN_EMAIL:process.env.ADMIN_EMAIL}
  try{
    delete process.env.RESEND_API_KEY
    delete process.env.SMTP_URL
    delete process.env.EMAIL_FROM
    process.env.SMTP_HOST='127.0.0.1'
    process.env.SMTP_PORT=String(port)
    process.env.SMTP_SECURE='false'
    process.env.SMTP_USER='sender-gmail@example.com'
    process.env.SMTP_PASS='secret-test'
    process.env.ADMIN_EMAIL='primary-pro@example.com'
    const st=mailerStatus()
    assert.equal(st.provider,'smtp')
    assert.equal(st.from,'sender-gmail@example.com')
    assert.equal(st.adminEmail,'primary-pro@example.com')
    assert(!JSON.stringify(st).includes('secret-test'))
    // 1. Resume request with default sendAcknowledgement=false sends ONLY to ADMIN_EMAIL with visitor Reply-To
    const row={id:42,kind:'resume',created:'2026-12-19T12:00:00.000Z',fields:{name:'Aarav Mehta',organization:'Northstar Labs',email:'aarav@example.com',role:'Product Management / Product Ops',context:'Need PM background for fintech onboarding.'}}
    const res1=await sendSubmissionNotifications({row,site:seed})
    assert.equal(res1.ownerStatus,'sent')
    assert.equal(res1.requesterStatus,'skipped')
    assert.equal(received.length,1)
    assert(received[0].from.includes('sender-gmail@example.com'))
    assert(received[0].to[0].includes('primary-pro@example.com'))
    assert(received[0].raw.includes('Reply-To: aarav@example.com'))
    assert(received[0].raw.includes('Northstar Labs'))
    // 2. Duplicate notification prevention: already-sent owner_email_status does not resend
    const resDup=await sendSubmissionNotifications({row:{...row,owner_email_status:'sent'},site:seed})
    assert.equal(resDup.ownerStatus,'sent')
    assert.equal(resDup.ownerSent,false)
    assert.equal(received.length,1)
    // 3. Get in Touch (contact) form sends notification to ADMIN_EMAIL with visitor Reply-To
    const contactRow={id:43,kind:'contact',created:'2026-12-19T12:05:00.000Z',fields:{name:'Meera Rao',email:'meera@example.com',subject:'PM Role',message:'Let us connect this week.'}}
    const resContact=await sendSubmissionNotifications({row:contactRow,site:seed})
    assert.equal(resContact.ownerStatus,'sent')
    assert.equal(resContact.requesterStatus,'skipped')
    assert.equal(received.length,2)
    assert(received[1].to[0].includes('primary-pro@example.com'))
    assert(received[1].raw.includes('Reply-To: meera@example.com'))
    assert(received[1].raw.includes('PM Role'))
    // 4. Enabling sendAcknowledgement sends both owner notification and requester receipt
    const siteWithAck=structuredClone(seed)
    siteWithAck.resume.sendAcknowledgement=true
    const resAck=await sendSubmissionNotifications({row,site:siteWithAck})
    assert.equal(resAck.ownerStatus,'sent')
    assert.equal(resAck.requesterStatus,'sent')
    assert.equal(received.length,4)
    assert(received[3].to[0].includes('aarav@example.com'))
    assert(received[3].raw.includes('Northstar Labs')&&received[3].raw.includes('/api/resume'))
    // 5. Manual tailored resume share attaches PDF and targets requester
    await sendManualResumeShare({row,file:{name:'PM-Resume.pdf',bytes:Buffer.from('%PDF-1.4\n%test')},site:seed,note:'Tailored for Northstar Labs.'})
    assert.equal(received.length,5)
    assert(received[4].to[0].includes('aarav@example.com'))
    assert(received[4].raw.includes('PM-Resume.pdf'))
    // 6. Test notification sends to ADMIN_EMAIL
    const testRes=await sendTestNotification({site:seed})
    assert.equal(testRes.ok,true)
    assert.equal(testRes.to,'primary-pro@example.com')
    assert.equal(received.length,6)
    assert(received[5].to[0].includes('primary-pro@example.com'))
    assert(received[5].raw.includes('Test Notification'))
    assert(!received.some(m=>m.raw.includes('\u2014')))
  }finally{
    for(const [k,v] of Object.entries(prev)){if(v===undefined)delete process.env[k];else process.env[k]=v}
    server.close()
  }
})
