function visible(value){
 if(Array.isArray(value))return value.filter(x=>!x?.hidden&&!x?.archived&&!x?.deleted).map(visible)
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([k])=>!['trash','privateNotes'].includes(k)).map(([k,v])=>[k,visible(v)]))
 return value
}
export function projectData(input,preview=false){
 const d=visible(input)
 if(d.seo.title==="Kumar Saksham | Product · Growth · Strategy · Analytics")d.seo.title=d.personalInfo.name
 if(!d.seo.image)d.seo.image="/social-preview.png"
 if(!input.sections.some(x=>x.key==="skills")){const i=d.sections.findIndex(x=>x.key==="education");d.sections.splice(i<0?d.sections.length:i,0,{key:"skills",hidden:false})}
 d.projects=d.projects.filter(p=>preview||p.status==='published'&&(p.workPage||p.featured&&p.homepage))
 d.featuredProjects=d.projects.filter(p=>p.featured&&p.homepage)
 d.supportingProjects=d.projects.filter(p=>!d.featuredProjects.includes(p))
 if(!d.pages.experience)d.experience=[]
 if(!d.pages.skills)d.skillGroups=[]
 if(!d.pages.achievements){d.achievements=[];d.certifications=[]}
 if(!d.pages.education)d.educationList=[]
 if(!d.pages.about){d.blocks=[];d.bio.journey=[];d.bio.interests=[];d.bio.capabilities=[]}
 d.education=d.educationList[0]||null
 return d
}
