import {templates} from './editor.js'
function visible(value){
 if(Array.isArray(value))return value.filter(x=>!x?.hidden&&!x?.archived&&!x?.deleted).map(visible)
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([k])=>!['trash','privateNotes'].includes(k)).map(([k,v])=>[k,visible(v)]))
 return value
}
export function hydratePortfolioData(raw,seed){
 if(!raw||typeof raw!=='object')return raw
 const d=structuredClone(raw)
 const certs=d.certifications||[]
 const flatCerts=certs.flatMap(g=>g.items||[])
 const legacyCerts=!flatCerts.some(it=>it.documentUrl||it.verifyUrl||it.thumbnail||(it.documents&&it.documents.length>0))
  ||flatCerts.some(it=>/AWS Certified Cloud Practitioner|SQL \(Advanced\) & Problem Solving/i.test(it.name||'')&&!it.documentUrl&&!it.verifyUrl)
 if(legacyCerts&&Array.isArray(seed.certifications)){
  d.certifications=structuredClone(seed.certifications)
 }
 if(!('leadership' in d)||(Array.isArray(d.leadership)&&d.leadership.length===1&&d.leadership[0]?.id==='bit-mesra-technical-committee-2023')){
  d.leadership=structuredClone(seed.leadership||[])
 }
 d.pages={leadership:true,...seed.pages,...d.pages}
 d.sectionNames={leadership:'Leadership & Campus Involvement.',...seed.sectionNames,...d.sectionNames}
 if(seed.resume)d.resume={...seed.resume,...(d.resume||{})}
 if(d.contactSection&&/shared directly upon verified request|available exclusively/i.test(d.contactSection.resumeCardDescription||'')){
  d.contactSection={
   ...d.contactSection,
   resumeCardTitle:seed.contactSection?.resumeCardTitle||'Résumé',
   resumeCardDescription:seed.contactSection?.resumeCardDescription||'View or download my résumé directly, or request a tailored version for a specific role.',
   resumeButtonText:seed.contactSection?.resumeButtonText||'Open Résumé'
  }
 }
 d.certifications=(d.certifications||[]).map(g=>({
  ...templates.certifications,
  ...g,
  items:(g.items||[]).map(it=>({
   ...templates.items,
   ...it,
   documents:(it.documents||[]).map(doc=>({...templates.documents,...doc}))
  }))
 }))
 d.experience=(d.experience||[]).map(e=>{
  const seedExp=(seed.experience||[]).find(x=>x.id===e.id)
  const certsList=legacyCerts&&e.id==='lnmiit-lusip-2025'&&(!e.certificates||e.certificates.length===0)&&seedExp?.certificates?.length
   ?structuredClone(seedExp.certificates)
   :(e.certificates||[])
  return {
   ...templates.experience,
   ...e,
   certificates:certsList.map(c=>({...templates.certificates,...c}))
  }
 })
 d.leadership=(d.leadership||[]).map(l=>({
  ...templates.leadership,
  ...l,
  duration:l.duration??[l.startDate,l.endDate].filter(Boolean).join('–'),
  positions:(l.positions||[]).map(p=>({
   ...templates.positions,
   ...p,
   certificates:(p.certificates||[]).map(c=>({...templates.certificates,...c}))
  })),
  certificates:(l.certificates||[]).map(c=>({...templates.certificates,...c}))
 }))
 return d
}
export function projectData(input,preview=false){
 const d=visible(input)
 if(d.seo.title==="Kumar Saksham | Product · Growth · Strategy · Analytics")d.seo.title=d.personalInfo.name
 if(!d.seo.image)d.seo.image="/social-preview.png"
 if(!input.sections.some(x=>x.key==="skills")){const i=d.sections.findIndex(x=>x.key==="education");d.sections.splice(i<0?d.sections.length:i+1,0,{key:"skills",hidden:false})}
 d.pages={leadership:true,...d.pages}
 d.sectionNames={leadership:'Leadership & Campus Involvement.',...d.sectionNames}
 if(!Array.isArray(d.leadership))d.leadership=[]
 d.projects=d.projects.filter(p=>preview||p.status==='published'&&(p.workPage||p.featured&&p.homepage))
 d.featuredProjects=d.projects.filter(p=>p.featured&&p.homepage)
 d.supportingProjects=d.projects.filter(p=>!d.featuredProjects.includes(p))
 d.certifications=(d.certifications||[]).map(g=>({...g,items:(g.items||[]).filter(t=>preview||t.status!=='draft')})).filter(g=>preview||g.items.length>0)
 if(!d.pages.experience)d.experience=[]
 if(!d.pages.skills)d.skillGroups=[]
 if(!d.pages.achievements){d.achievements=[];d.certifications=[]}
 if(!d.pages.education)d.educationList=[]
 if(!d.pages.about){d.blocks=[];d.bio.journey=[];d.bio.interests=[];d.bio.capabilities=[];d.leadership=[]}
 if(d.pages.leadership===false)d.leadership=[]
 d.education=d.educationList[0]||null
 return d
}
