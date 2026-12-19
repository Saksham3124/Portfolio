export const limits={
 marquee:[20,240],velocity:[0,3],reveal:[150,1500],stagger:[0,180],magnet:[0,1.5],hover:[60,500],counter:[200,3000],transition:[400,2000],globe:[1,30],parallax:[0,12],typeScale:[.8,1.25],desktopX:[0,100],mobileX:[0,100],desktopY:[-40,40],mobileY:[-40,40],desktopScale:[.5,1.6],mobileScale:[.5,1.6],decimals:[0,5],duration:[0,4000],focusX:[0,100],focusY:[0,100],crop:[1,3]
}
export const defaults={marquee:112.32,velocity:1,reveal:490,stagger:65,magnet:1,cursor:true,hover:160,counter:840,transition:1120,globe:7.8,greeting:true,parallax:5.5,backToTop:true,accent:"#455ce9",background:"#ffffff",heroBackground:"#999d9e",typeScale:1}
export const project={id:"",title:"",shortTitle:"",category:"",tagline:"",description:"",problem:"",solution:"",approach:"",research:"",findings:"",results:"",caseStudy:"",date:"",githubUrl:"",liveUrl:"",tableauUrl:"",documentationUrl:"",cover:"",backgroundColor:"",media:[],metrics:[],tags:[],architectureHighlights:[],targetRoleRelevance:[],featured:false,homepage:true,workPage:true,status:"draft"}
export const motionMetric={start:0,end:0,decimals:0,prefix:"",suffix:"",label:"",sub:"",count:true,duration:0,baseline:false,hidden:false,grouping:false}
export const field={name:"",label:"",kind:"text",required:true,options:[]}
export const photo={src:"",alt:"",caption:"",focusX:50,focusY:50,crop:1}
export const templates={
 projects:project,media:{...photo,kind:"image"},metrics:{label:"",value:""},telemetry:motionMetric,outcomes:motionMetric,
 experience:{id:"",organization:"",logo:"",role:"",type:"",period:"",startDate:"",endDate:"",current:false,location:"",summary:"",program:"",tags:[],skills:[],highlights:[],researchAreas:[],outcomes:[],photos:[],certificates:[],links:[],homepage:true,hidden:false,archived:false},
 researchAreas:{id:"",title:"",description:"",highlight:""},photos:photo,certificates:{label:"",url:"",thumbnail:"",alt:"",issueDate:"",hoverPreview:true},documents:{label:"",url:"",thumbnail:"",alt:""},links:{label:"",url:""},extraSocial:{label:"",url:"",hidden:false},footerLinks:{label:"",url:"",hidden:false},
 educationList:{institution:"",degree:"",specialisation:"",period:"",location:"",framing:"",coursework:[],grade:"",showGrade:false,focusAreas:[],certificates:[],awards:[],homepage:true,hidden:false,photograph:""},
 focusAreas:{title:"",desc:""},skillGroups:{name:"",description:"",skills:[],hidden:false},skills:{name:"",icon:"",hidden:false},
 achievements:{id:"",title:"",badge:"",year:"",context:"",description:"",impactMetrics:"",documentUrl:"",verifyUrl:"",hidden:false},
 certifications:{category:"",items:[],hidden:false,archived:false},items:{name:"",issuer:"",credentialType:"",year:"",issueDate:"",expirationDate:"",credentialId:"",highlight:"",verifyUrl:"",documentUrl:"",thumbnail:"",alt:"",primaryAction:"auto",documents:[],hoverPreview:true,showOnHomepage:false,showOnAbout:true,status:"published",hidden:false,archived:false},
 leadership:{id:"",committee:"",institution:"",duration:"",description:"",positions:[],tags:[],photos:[],certificates:[],links:[],hidden:false,archived:false},
 positions:{id:"",role:"",startDate:"",endDate:"",description:"",responsibilities:[],outcomesList:[],tags:[],photos:[],certificates:[],highlighted:false,hidden:false,archived:false},
 pillars:{title:"",description:"",iconName:"",hidden:false},capabilities:{title:"",description:"",hidden:false},
 blocks:{kind:"Paragraph",heading:"",text:"",src:"",alt:"",caption:"",url:"",label:"",hidden:false},
 fields:field,navbar:{label:"",destination:"",hidden:false},views:{id:"",label:"",src:"",alt:"",description:""},
 sections:{key:"",hidden:false}
}
export const blockKinds=["Heading","Paragraph","Image","Video","Image with text","Statistics","Accordion","Timeline","Link or CTA"]
export const labels={id:"URL slug",end:"Final value",start:"Starting value",duration:"Duration",hover:"Preview transition in ms",marquee:"Marquee px/s at 1440px",globe:"Globe rotation in seconds",heroSubtitle:"Homepage introduction",homepage:"Show on homepage",workPage:"Show in Work",shortTitle:"Listing title",hidden:"Hide",researchAreas:"Contributions",highlights:"Additional expandable content",program:"Supporting information",typeScale:"Typography scale",grouping:"Thousands separators",baseline:"Show starting value and arrow",sub:"Supporting text",src:"Media source",documentUrl:"PDF / Document",verifyUrl:"Official verification URL",thumbnail:"Preview thumbnail",alt:"Alternative text",credentialType:"Credential type",issueDate:"Issue date",expirationDate:"Expiration date",highlight:"Description",primaryAction:"Primary click destination",hoverPreview:"Show hover preview",showOnHomepage:"Show on homepage",showOnAbout:"Show About page visibility",documents:"Supporting documents",committee:"Organisation name",institution:"Institution",role:"Designation",startDate:"Start date",endDate:"End date",responsibilities:"Responsibilities",outcomesList:"Achievements",highlighted:"Highlight position",positions:"Positions",leadership:"Leadership & Campus Involvement",tags:"Associated skills / capabilities",publicHeading:"Public drawer heading",publicIntro:"Public drawer intro",documentLabel:"Public résumé label",tailoredHeading:"Tailored request heading",tailoredIntro:"Tailored request intro",tailoredButton:"Tailored request button",publicFallbackUrl:"Fallback public PDF path",notificationEmail:"Override recipient email (blank uses ADMIN_EMAIL)",notifyOwner:"Email owner on résumé request",sendAcknowledgement:"Send automated acknowledgement to requester"}
export const nameOf=k=>labels[k]||k.replace(/([A-Z])/g," $1").replace(/^./,s=>s.toUpperCase())
export const sections={
 Homepage:["hero","personalInfo.name","personalInfo.heroSubtitle","personalInfo.contact","extraSocial","motion.marquee","motion.globe","motion.greeting","about","telemetry","sections","experience","projects","skillGroups","educationList","contact","workHeading"],
 About:["bio","personalInfo.coreNarrative","about","areasOfInterest","leadership","blocks"],
 Experience:["experience"],Projects:["projects"],Education:["educationList"],Skills:["skillGroups"],Certifications:["certifications"],Achievements:["achievements","credentialsSection"],
 "Résumé manager":["resume"],Contact:["personalInfo.contact","extraSocial","contactSection.subheading","contact"],
 Branding:["hero.branding","hero.hoverBrand","seo.favicon","seo.image"],Navigation:["navbar","pages","footerLinks"],Animations:["motion"],SEO:["seo"],Settings:["sectionNames"]
}
