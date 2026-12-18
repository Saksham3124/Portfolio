import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {projectData,hydratePortfolioData} from '../src/lib/project.js'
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
