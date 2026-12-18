import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {projectData} from '../src/lib/project.js'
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
