import {readFileSync,writeFileSync} from 'node:fs'
import {randomBytes,createHash} from 'node:crypto'
import pg from 'pg'
import {templates as t,defaults,photo,field} from '../src/lib/editor.js'
const d=JSON.parse(readFileSync('src/server/original.json','utf8'))
const order=['propflow','payment-status-recovery','dunnhumby-promotional-analytics','gst-anomaly-detection','ewaybill-data-reliability','composio-app-research']
const names=['PropFlow','Payment Status Recovery','Customer Segmentation Analysis','GST Invoice Anomaly Detection','E-Way Bill Reliability']
const rank=p=>order.includes(p.id)?order.indexOf(p.id):20
d.projects=[...d.featuredProjects,...d.supportingProjects].sort((a,b)=>rank(a)-rank(b)).map((p,i)=>({...t.projects,...p,shortTitle:names[i]||'',featured:i<4,status:'published',cover:p.id==='propflow'?'/projects/propflow.png':''}))
delete d.featuredProjects;delete d.supportingProjects
const personal=(file,alt,focusY=50)=>({...photo,src:'/images/personal/'+file+'.webp',alt,focusY})
d.hero={branding:d.personalInfo.name,hoverBrand:'Built by Saksham',marqueeText:d.personalInfo.name,description:'Product & Growth\nStrategy & Analytics',locationLabel:'Based in',showLocation:true,showGlobe:true,portrait:personal('hoodie1086',d.personalInfo.name),desktopX:49,desktopY:0,desktopScale:1,mobileX:52,mobileY:0,mobileScale:1,words:['Hello','नमस्ते','Bonjour','Hola','Ciao','こんにちは','Hallo','안녕하세요','Hello']}
d.motion=defaults
d.workHeading='Exploring problems.\nBuilding solutions.'
d.bio={headline:'Curious about how things work.\nMore curious about how they could work better.',portrait:personal('navy1152','Kumar Saksham in a navy jacket outside a historic building',80),presentation:personal('presentation1440','Presenting a delivery orchestration solution',47),graduation:personal('graduation1086','Kumar Saksham holding his degree folder at BIT Mesra',58),journey:['My academic background in Electronics and Communication Engineering at BIT Mesra led me to research at LNMIIT, where I worked with RFID signals and simulation data.','As a Business Analyst intern at Sun Shine Automation, I used order and service data to improve planning. In my independent projects, I explore how those analytical methods can shape products, from payment recovery to proposal workflows.'],capabilities:[
['Product Thinking','Understanding user problems, identifying opportunities and prioritising practical solutions.'],['Business Analytics','Using analytical methods to understand business performance, customer behaviour and operational challenges.'],['Building & Execution','Transforming ideas into working prototypes, analytical workflows and practical digital solutions.']].map(([title,description])=>({title,description,hidden:false})),interests:[]}
d.blocks=[];d.extraSocial=[];d.footerLinks=[]
d.sections=['about','metrics','experience','projects','education','contact'].map(key=>({key,hidden:false}))
d.pages={work:true,about:true,contact:true,resume:true,skills:true,education:true,achievements:true,experience:true}
d.navbar=['Work','About','Contact','Résumé'].map(label=>({label,destination:label==='Résumé'?'resume':label.toLowerCase(),hidden:false}))
d.sectionNames={about:'About me',experience:'Professional experience',projects:'Selected work',education:'Education',skills:'Technical skills',credentials:'Education & credentials',capabilities:'What I bring to the table.',journey:'My journey.',contributions:'Contributions',domains:'Core domains',moreWork:'More Work',moreAbout:'More About Me',contact:'Get in touch',workReturn:'All work'}
d.telemetry=d.telemetry.map(m=>({...t.telemetry,...m,hidden:m.label==='Planning Efficiency'}))
d.experience=d.experience.map(e=>({...t.experience,...e,outcomes:e.outcomes.slice().reverse().map(m=>({...t.outcomes,...m,hidden:!/efficiency|signatures/i.test(m.label),label:m.label.startsWith('Planning')?'Production Planning Efficiency Improvement':m.label.startsWith('Tag ')?'RFID Tag Utilisation Efficiency':m.label,end:m.value==='20K+'?20000:parseFloat(m.value.split(' → ').pop()),start:m.value.includes('→')?66:0,baseline:m.value.includes('→'),suffix:m.value.includes('%')?'%':m.value==='20K+'?'+':'',grouping:m.value==='20K+'}))}))
d.educationList=d.educationList.map(e=>({...t.educationList,...e}))
d.skillGroups=d.skillGroups.map(g=>({...g,hidden:false,skills:g.skills.map(name=>({...t.skills,name}))}))
d.achievements=d.achievements.map(a=>({...t.achievements,...a}))
d.certifications=d.certifications.map(g=>({...g,hidden:false,items:g.items.map(i=>({...t.items,...i}))}))
d.about.pillars=d.about.pillars.map(p=>({...p,hidden:false}))
const fields=names=>names.map(label=>({...field,label,name:label.toLowerCase().split(' ')[0],kind:label==='Email'?'email':/Message|context/.test(label)?'textarea':'text'}))
d.contact={heading:'Get in touch.',footer:'Let’s work\ntogether',availability:'',avatar:personal('avatar240','Kumar Saksham'),fields:fields(['Name','Email','Subject','Message']),button:'Send Message',confirmation:'Thank you. Your message was received.'}
d.resume={heading:'Request my résumé',intro:'Tell me a little about the role so I can tailor my résumé.',fields:[...fields(['Name','Organization / Team','Email']),{...field,name:'role',kind:'select',label:'Target role',options:['Product Management / Product Ops','AI Generalist / AI Workflows','Growth & Strategy',"Founder’s Office / Generalist",'Product & Business Analytics','Other / General Inquiry']},{...field,name:'context',label:'Additional context (optional)',kind:'textarea',required:false}],button:'Send request',confirmation:'Your request has been received for review.'}
d.seo={title:'Kumar Saksham | Product · Growth · Strategy · Analytics',description:'Portfolio of Kumar Saksham, working across product thinking, AI workflows, growth strategy, and business analytics to build practical, metric-driven solutions.',image:'',favicon:'/favicon.svg',siteName:'Kumar Saksham Portfolio',shareTitle:'',shareDescription:'',workTitle:'',aboutTitle:'',contactTitle:''}
if(process.argv.includes('--seed-only')){writeFileSync('src/server/seed.json',JSON.stringify(d,null,2));process.exit()}
if(!process.env.DATABASE_URL||!process.env.ADMIN_EMAIL)throw Error('Set DATABASE_URL and ADMIN_EMAIL')
const db=new pg.Client({connectionString:process.env.DATABASE_URL})
await db.connect()
try{
await db.query('begin')
await db.query(readFileSync('scripts/schema.sql','utf8'))
await db.query('insert into folio.site(id,live,draft) values (1,$1,$1) on conflict do nothing',[d])
if(process.argv.includes('--setup')){
 const code=randomBytes(32).toString('base64url')
 const res=await db.query("insert into folio.owner(id,email,activation,until_at) values(1,$1,$2,now()+interval '30 minutes') on conflict(id) do update set activation=excluded.activation,email=excluded.email,until_at=excluded.until_at where folio.owner.pass is null returning id",[process.env.ADMIN_EMAIL.toLowerCase(),createHash('sha256').update(code).digest('hex')])
 if(res.rowCount)console.log('One-time owner code (30 minutes)',code)
 else console.log('An owner is already configured.')
}
await db.query('commit')
console.log('Local schema ready. Existing content retained.')
}finally{await db.end()}
