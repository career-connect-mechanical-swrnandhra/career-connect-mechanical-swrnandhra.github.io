"use strict";
const view=document.querySelector("#view"), menu=document.querySelector("#menuToggle"), sidebar=document.querySelector("#sidebar");
const groups=["All domains",...new Set(domains.map(d=>d.group))];
const byId=Object.fromEntries(domains.map(d=>[d.id,d]));
const resById=Object.fromEntries(resources.map(r=>[r.id,r]));
// Retained route aliases for previously separate domains.
byId.cae=byId.cad; byId.production=byId.manufacturing;
const storeKey="career-connect-2027-progress-v2";
let progress={};
try{
  const v2=localStorage.getItem(storeKey);
  if(v2!==null){progress=JSON.parse(v2)||{};}
  else {const prior=JSON.parse(localStorage.getItem("career-connect-2027-progress-v1")||"{}")||{}; progress=Object.fromEntries(Object.entries(prior).filter(([key])=>/^year[0-3]:[0-3]$/.test(key)));localStorage.setItem(storeKey,JSON.stringify(progress));}
}catch(e){}
if(typeof progress!=="object"||Array.isArray(progress))progress={};
let domFilter="All domains", libraryFilter="All resources", jobFilter="all";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const external=(url,label,cls="")=>`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const jobLink=role=>"https://www.linkedin.com/jobs/search/?keywords="+encodeURIComponent(role)+"&location=India";
const peopleLink=role=>"https://www.linkedin.com/search/results/people/?keywords="+encodeURIComponent(role);
const nJobs=role=>"https://www.naukri.com/"+role.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-jobs";
function getDone(key,n){return Array.from({length:n},(_,i)=>Boolean(progress[key+":"+i])).filter(Boolean).length;}
function progressHTML(key,n){
 let count=getDone(key,n);
 return `<div class="progress-track" aria-hidden="true"><div class="progress-fill" data-fill="${esc(key)}" style="width:${count/n*100}%"></div></div><div class="progress-label" data-label="${esc(key)}" data-total="${n}" role="status">${count} of ${n} completed</div>`;
}
function pathCard(d){
 const done=getDone(d.id,d.steps.length);
 return `<a class="card path-card" href="#path/${d.id}"><div class="path-top"><span class="symbol">${esc(d.symbol)}</span><span class="group">${esc(d.group)}</span></div><h3>${esc(d.name)}</h3><p>${esc(d.intro)}</p><span class="card-link">${done?done+" / "+d.steps.length+" complete · ":""}Explore roadmap</span></a>`;
}
function resourcesCard(r){
 return `<div class="card resource-card"><div class="path-top"><span class="group">${esc(r.type)}</span></div><h3>${esc(r.name)}</h3><p>${esc(r.desc)}</p><span class="card-link">${external(r.url,"Visit resource")}</span></div>`;
}
function searchHTML(id,placeholder){return `<div class="search-area"><label class="searchbox"><span class="magnify" aria-hidden="true"></span><input type="search" id="${id}" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}"></label></div>`;}
function filterHTML(values,current,id){
 return `<div class="filter" id="${id}" aria-label="Filter by category">${values.map(x=>`<button type="button" data-choice="${esc(x)}" aria-pressed="${x===current}" class="${x===current?"selected":""}">${esc(x)}</button>`).join("")}</div>`;
}
function empty(msg){return `<div class="empty"><h3>No matching results</h3><p>${esc(msg||"Try a different keyword or select another category.")}</p></div>`;}
// Domain imagery follows the same canonical pathway order as the rest of the site.
const heroVisuals={
  "cad": {
    "caption": "Design and simulate a product before building its first prototype.",
    "alt": "Precision mechanical prototype, technical drawings and CAD/CAE simulation"
  },
  "manufacturing": {
    "caption": "Turn engineering designs into products using machining, fixtures and production planning.",
    "alt": "CNC machining cell, precision tooling and finished metal components"
  },
  "quality": {
    "caption": "Measure dimensions, verify tolerances and validate product performance.",
    "alt": "Coordinate measuring machine inspecting a precision-machined component"
  },
  "materials": {
    "caption": "Choose, join and inspect materials for safe, durable mechanical products.",
    "alt": "Metal samples, welding and materials inspection equipment"
  },
  "oilgas": {
    "caption": "Design and deliver the mechanical systems that transport and process energy.",
    "alt": "Industrial process plant, pipelines, vessels and valves"
  },
  "rotating": {
    "caption": "Design and maintain pumps, compressors, turbines and their rotating components.",
    "alt": "Industrial turbine and compressor rotor in a service facility"
  },
  "thermal": {
    "caption": "Manage heat transfer through HVAC, boilers, heat exchangers and pressure systems.",
    "alt": "Industrial heat exchangers, pressure equipment and insulated pipework"
  },
  "maintenance": {
    "caption": "Monitor machine health, diagnose faults and improve equipment reliability.",
    "alt": "Industrial machine condition monitoring and vibration diagnostics"
  },
  "planning": {
    "caption": "Coordinate parts, suppliers, manufacturing schedules and project delivery.",
    "alt": "Industrial logistics, material handling and production planning"
  },
  "plm": {
    "caption": "Connect design, product data, enterprise planning and manufacturing across the lifecycle.",
    "alt": "Digital engineering workstation showing a product assembly and manufacturing data"
  },
  "automation": {
    "caption": "Integrate robotics, sensors and controls to automate industrial production.",
    "alt": "Industrial robotic assembly cell with conveyor and sensors"
  },
  "marine": {
    "caption": "Design, build and maintain ships and their mechanical systems.",
    "alt": "Shipbuilding dry dock, vessel structure and marine engineering equipment"
  },
  "ev": {
    "caption": "Develop vehicle, electric-drive and aerospace systems through multidisciplinary engineering.",
    "alt": "Advanced electric vehicle prototype and its development equipment"
  },
  "standards": {
    "caption": "Use engineering codes, inspection records and compliance practices to verify requirements.",
    "alt": "Pressure equipment inspection, calibrated gauges and engineering documentation"
  },
  "higher": {
    "caption": "Explore research, postgraduate study, public-sector exams and other engineering careers.",
    "alt": "Advanced mechanical engineering research laboratory and experimental apparatus"
  }
};
const heroSlides=[
 {id:"intro",mode:"intro",title:"Career Connect 2027",caption:"",alt:"Career Connect 2027 — Mechanical Engineering, 2007–11 Batch Initiative",src:"assets/career-connect-intro.webp",href:"#about",linkLabel:"About this initiative"},
 {id:"welcome",mode:"message",title:"Engineer your future.",caption:"Explore various Mechanical Engineering career paths, build industry-relevant skills, and turn classroom learning into a rewarding career with confidence.",alt:"",src:null,href:"#paths",linkLabel:"Explore career paths"},
 ...domains.map(d=>({id:d.id,mode:"domain",title:d.name,caption:heroVisuals[d.id]?.caption||d.intro,alt:heroVisuals[d.id]?.alt||d.name,src:"assets/domains/"+d.id+".webp",href:"#path/"+d.id,linkLabel:"Explore this pathway"})),
 {id:"entrepreneurship",mode:"domain",title:"Entrepreneurship & Startup Ideas",caption:"Solve real-world problems through smart farming, automation and rapid prototyping — turn your ideas into ventures.",alt:"Prototype agricultural rover, automated inspection device and 3D printing equipment in a mechanical engineering startup workshop",src:"assets/domains/entrepreneurship.webp",href:"#funding",linkLabel:"Explore startup ideas & funding"}
];
let cleanupHero=()=>{};
function heroCarouselHTML(){
 const s=heroSlides[0];
 return `<div class="hero-carousel" data-slide-mode="intro" role="region" aria-roledescription="carousel" aria-label="Career Connect presentation and mechanical engineering career domains">
   <div class="hero-toolbar"><span id="heroCount" class="hero-count">1 / ${heroSlides.length}</span><div class="hero-controls">
     <button type="button" id="heroPrev" aria-label="Previous slide" title="Previous slide">‹</button>
     <button type="button" id="heroPlay" aria-label="Pause slideshow" title="Pause slideshow">Pause</button>
     <button type="button" id="heroNext" aria-label="Next slide" title="Next slide">›</button>
   </div></div>
   <div class="hero-media" id="heroMedia"><img class="hero-photo hero-intro" id="heroPhoto" src="${esc(s.src)}" alt="${esc(s.alt)}" fetchpriority="high" decoding="async"></div>
   <div class="hero-message" id="heroMessage"><div class="hero-welcome-content">
     <h2>Engineer your <span class="hero-future">future.</span></h2>
     <p><strong class="hero-highlight">Explore</strong> various Mechanical Engineering <strong>career paths</strong>, build industry-relevant <strong>skills</strong>, and turn classroom learning into a rewarding <strong>career</strong> with <strong class="hero-highlight">confidence</strong>.</p>
     <div class="hero-actions"><a href="#paths" class="btn btn-amber">Explore career paths</a><a href="#journey" class="btn btn-outline">Find your student roadmap</a></div>
   </div></div>
   <div class="hero-caption" id="heroCaption" aria-live="off"><h2 id="heroDomain"></h2><span id="heroDescription"></span><a class="hero-domain-link" id="heroDomainLink" href="#paths"><span id="heroLinkText">Explore this pathway</span> <span aria-hidden="true">→</span></a></div>
 </div>`;
}
function setupHeroCarousel(){
 cleanupHero();
 const root=document.querySelector(".hero-carousel");
 if(!root||heroSlides.length<2)return;
 document.body.classList.add("intro-brand-visible");
 const image=root.querySelector("#heroPhoto"), media=root.querySelector("#heroMedia"), title=root.querySelector("#heroDomain"), description=root.querySelector("#heroDescription"), link=root.querySelector("#heroDomainLink"), linkText=root.querySelector("#heroLinkText"), count=root.querySelector("#heroCount"), play=root.querySelector("#heroPlay"), caption=root.querySelector("#heroCaption");
 const prev=root.querySelector("#heroPrev"), next=root.querySelector("#heroNext");
 let index=0, requested=0, playing=!window.matchMedia("(prefers-reduced-motion: reduce)").matches, hovered=false, focused=false, alive=true, timer=null, version=0;
 const images=new Map();
 const modulo=n=>(n+heroSlides.length)%heroSlides.length;
 const stopTimer=()=>{if(timer!==null){clearTimeout(timer);timer=null;}};
 const renderPlay=()=>{play.textContent=playing?"Pause":"Play";play.title=playing?"Pause slideshow":"Play slideshow";play.setAttribute("aria-label",play.title);caption.setAttribute("aria-live",playing?"off":"polite");};
 const schedule=()=>{stopTimer();if(alive&&playing&&!hovered&&!focused&&!document.hidden)timer=setTimeout(()=>show(requested+1),4000);};
 function preload(n){
   const slide=heroSlides[modulo(n)];
   if(!slide.src)return Promise.resolve(true);
   if(!images.has(slide.src)){
     images.set(slide.src,new Promise(resolve=>{
       const img=new Image();
       img.onload=()=>resolve(true);
       img.onerror=()=>{images.delete(slide.src);resolve(false);};
       img.src=slide.src;
     }));
   }
   return images.get(slide.src);
 }
 async function show(n){
   requested=modulo(n);
   stopTimer();
   const expected=++version, destination=requested, slide=heroSlides[destination];
   let loaded=await preload(destination);
   if(!alive||version!==expected)return;
   if(loaded){
     index=destination;
     root.dataset.slideMode=slide.mode;
     document.body.classList.toggle("intro-brand-visible",index===0);
     if(slide.src){image.src=slide.src;image.alt=slide.alt;media.style.setProperty("--hero-backdrop",`url("${slide.src}")`);}
     image.classList.toggle("hero-intro",slide.mode==="intro");
     title.textContent=slide.title;
     description.textContent=slide.caption;
     link.href=slide.href;
     linkText.textContent=slide.linkLabel;
     count.textContent=(index+1)+" / "+heroSlides.length;
     preload(index+1);
     if(!heroSlides[modulo(index+1)].src)preload(index+2);
   }
   schedule();
 }
 function setPlaying(value){playing=value;renderPlay();schedule();}
 function manuallyMove(delta){setPlaying(false);show(requested+delta);}
 prev.addEventListener("click",()=>manuallyMove(-1));
 next.addEventListener("click",()=>manuallyMove(1));
 play.addEventListener("click",()=>setPlaying(!playing));
 root.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){hovered=true;stopTimer();}});
 root.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"){hovered=false;schedule();}});
 root.addEventListener("focusin",e=>{if(!root.contains(e.relatedTarget)){focused=true;stopTimer();}});
 root.addEventListener("focusout",e=>{if(!root.contains(e.relatedTarget)){focused=false;schedule();}});
 const onVisibility=()=>schedule();
 document.addEventListener("visibilitychange",onVisibility);
 cleanupHero=()=>{alive=false;version++;document.body.classList.remove("intro-brand-visible");stopTimer();document.removeEventListener("visibilitychange",onVisibility);cleanupHero=()=>{};};
 renderPlay();
 show(0);
}
function renderHome(){
 view.innerHTML=`<section class="hero hero-story"><h1 class="sr-only">Career Connect 2027</h1>${heroCarouselHTML()}</section>
 <section class="section"><div class="section-header"><div><h2>Find your engineering domain</h2><p>Explore career options and learn what it takes to become industry-ready.</p></div><a href="#paths">View all ${domains.length} pathways</a></div>${searchHTML("homeSearch","Search careers, skills or topics…")}<div id="homeFilter">${filterHTML(groups,"All domains","domainFilters")}</div><div id="homeCards"></div></section>
 <section class="section"><div class="section-header"><div><h2>Take the next step</h2><p>Everything you need for learning, practice and career preparation.</p></div></div><div class="quick-grid"><div class="quick"><h3>Learning resources</h3><p>Courses, engineering software and professional references.</p><a href="#library">Browse resources</a></div><div class="quick"><h3>Jobs</h3><p>Search role-specific openings and professional networks.</p><a href="#jobs">Explore opportunities</a></div><div class="quick"><h3>Year-by-year journey</h3><p>From first-year exploration to placement readiness.</p><a href="#journey">Plan your journey</a></div></div></section><section class="section"><div class="section-header"><div><h2>Put your learning into practice</h2><p>Gain practical experience or develop your own engineering innovation.</p></div></div><div class="feature-grid"><a class="feature-tile" href="#internships"><span class="hub-kicker">INDUSTRY EXPERIENCE</span><h3>Internships & apprenticeships</h3><p>Explore official programmes, research internships and domain-specific searches.</p><strong>Explore internships</strong></a><a class="feature-tile funding-tile" href="#funding"><span class="hub-kicker">INNOVATE & BUILD</span><h3>Innovation & project funding</h3><p>Explore grants, student design schemes, incubators and funding preparation.</p><strong>Explore funding routes</strong></a></div></section>`;
 let filter="All domains", input=document.querySelector("#homeSearch");
 function refresh(){const q=input.value.toLowerCase().trim();let matches=domains.filter(d=>matchesDomain(d,q)&&(filter==="All domains"||d.group===filter));let shown=(!q&&filter==="All domains")?matches.slice(0,6):matches;document.querySelector("#homeCards").innerHTML=shown.length?`<div class="grid">${shown.map(pathCard).join("")}</div><div class="statsline">${shown.length} of ${matches.length} matching pathways shown</div>`:empty();document.querySelector("#announcement").textContent=matches.length+" matching pathways";}
 bindFilters("domainFilters",x=>{filter=x;refresh();});input.addEventListener("input",refresh);refresh();setupHeroCarousel();
}
function matchesDomain(d,q){return !q||[d.name,d.group,d.intro,...d.skills,...d.roles,...d.steps.flat()].join(" ").toLowerCase().includes(q);}
function bindFilters(id,onChange){let parent=document.getElementById(id); if(!parent)return;parent.addEventListener("click",e=>{const btn=e.target.closest("button[data-choice]");if(!btn)return;parent.querySelectorAll("button").forEach(b=>{let active=b===btn;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",active);});onChange(btn.dataset.choice);});}
function renderPaths(){
 view.innerHTML=`<div class="pagehead"><h1>Career roadmaps</h1><p>Choose an engineering domain, explore its skills and work through a practical learning path.</p></div>${searchHTML("pathSearch","Search a domain, skill or role…")}${filterHTML(groups,domFilter,"domainFilters")}<div id="pathCards"></div>`;
 const input=document.querySelector("#pathSearch");
 function refresh(){let q=input.value.trim().toLowerCase();let d=domains.filter(x=>matchesDomain(x,q)&&(domFilter==="All domains"||domFilter===x.group));document.querySelector("#pathCards").innerHTML=d.length?`<div class="statsline">${d.length} matching domains</div><div class="grid" style="margin-top:12px">${d.map(pathCard).join("")}</div>`:empty();document.querySelector("#announcement").textContent=d.length+" matching domains";}
 bindFilters("domainFilters",x=>{domFilter=x;refresh();});input.addEventListener("input",refresh);refresh();
}
function renderDetail(d){
 view.innerHTML=`<div class="breadcrumb"><a href="#paths">Career roadmaps</a> / ${esc(d.group)}</div><div class="detail-title"><span class="symbol">${esc(d.symbol)}</span><div><h1>${esc(d.name)}</h1><p>${esc(d.intro)}</p></div></div><div class="detail-layout" style="margin-top:14px">
 <div><section class="panel"><h2>Learning roadmap</h2><p>Complete each milestone and track your progress on this device.</p>${progressHTML(d.id,d.steps.length)}${d.steps.map((s,i)=>`<div class="step ${progress[d.id+":"+i]?"checked":""}"><span class="step-num">${i+1}</span><div><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></div><input type="checkbox" data-key="${d.id}" data-index="${i}" ${progress[d.id+":"+i]?"checked":""} aria-label="Mark ${esc(s[0])} complete"></div>`).join("")}</section>
 <section class="panel"><h2>Hands-on project</h2><p>${esc(d.project)}</p><p><a href="#funding" class="btn">Explore innovation funding routes</a></p><p><strong>Portfolio deliverable:</strong> A short problem statement, method, evidence, assumptions and lessons learned. Use educational datasets and safe simulations.</p></section></div>
 <div><section class="panel"><h2>Core skills</h2><div class="chips">${d.skills.map(s=>`<span class="chip">${esc(s)}</span>`).join("")}</div></section>
 <section class="panel"><h2>Career opportunities</h2><p>Explore current searches on LinkedIn.</p><div class="role-links">${d.roles.map(r=>external(jobLink(r),r)).join("")}</div><div class="note" style="margin-bottom:0">Search results and availability are managed by the external platforms.</div><div style="margin-top:15px">${external(peopleLink(d.roles[0]),"Find professionals on LinkedIn","btn btn-outline")}</div></section>
 <section class="panel"><h2>Internship opportunities</h2><p>Explore internships relevant to this domain.</p><div class="role-links">${d.intern.map(r=>external(internshipLink(r),r)).join("")}</div><div style="margin-top:12px"><a href="#internships" class="btn btn-outline">Internship hub</a></div></section><section class="panel"><h2>Learning links</h2>${d.refs.map(id=>resById[id]).filter(Boolean).map(r=>`<div class="resource-row">${external(r.url,r.name)}<p>${esc(r.desc)}</p></div>`).join("")}</section>
 </div></div><p class="note">This initial roadmap is an educational guide pending review by domain alumni. Verify role-specific requirements with employers and professional bodies.</p>`;
 bindChecks();
}
function renderLibrary(){
 const types=["All resources",...new Set(resources.map(r=>r.type))];
 view.innerHTML=`<div class="pagehead"><h1>Learning resources</h1><p>Curated links to trusted learning portals, tools, professional bodies and opportunities.</p></div>${searchHTML("librarySearch","Search resources…")}${filterHTML(types,libraryFilter,"libraryFilters")}<div id="resourceCards"></div><div class="note">Links lead to external providers. Free resources, student licenses and paid offerings vary by platform and eligibility; check the terms before enrolling.</div>`;
 const input=document.querySelector("#librarySearch");
 function refresh(){let q=input.value.toLowerCase().trim();let matches=resources.filter(r=>(libraryFilter==="All resources"||r.type===libraryFilter)&&(!q||[r.name,r.desc,r.type].join(" ").toLowerCase().includes(q)));document.querySelector("#resourceCards").innerHTML=matches.length?`<div class="statsline">${matches.length} resources</div><div class="grid" style="margin-top:12px">${matches.map(resourcesCard).join("")}</div>`:empty();document.querySelector("#announcement").textContent=matches.length+" resources";}
 bindFilters("libraryFilters",x=>{libraryFilter=x;refresh();});input.addEventListener("input",refresh);refresh();
}
function renderJobs(){
 view.innerHTML=`<div class="pagehead"><h1>Jobs & career opportunities</h1><p>Connect to current job listings and professional communities on established platforms. This portal does not scrape, list or guarantee vacancies.</p><p><a href="#internships" class="btn">Explore dedicated internship hub</a></p></div>
 <section class="quick-grid"><div class="quick"><h3>LinkedIn Jobs</h3><p>Search Mechanical Engineering roles in India.</p>${external("https://in.linkedin.com/jobs/mechanical-engineer-jobs","Browse jobs")}</div><div class="quick"><h3>AICTE internships</h3><p>Explore opportunities for learners and freshers.</p>${external("https://internship.aicte-india.org/","Visit internship portal")}</div><div class="quick"><h3>National Career Service</h3><p>Explore job listings and career support.</p>${external("https://ncs.gov.in/","Visit portal")}</div></section>
 <section class="section"><div class="section-header"><div><h2>Search by career role</h2><p>Select your domain to find relevant job searches and people.</p></div></div><label for="jobDomain" class="counter">Career domain</label><select id="jobDomain" style="display:block;width:100%;max-width:420px;margin:8px 0 18px;border:1px solid #cbd6df;padding:12px;border-radius:9px;background:#fff;color:#12243b"><option value="all">All domains</option>${domains.map(d=>`<option value="${d.id}" ${jobFilter===d.id?"selected":""}>${esc(d.name)}</option>`).join("")}</select><div id="jobCards"></div></section>
 <div class="note">Apply on the official employer or trusted platform. Do not share sensitive documents with unverified recruiters or pay unverified recruitment charges.</div>`;
 function refresh(){let matches=jobFilter==="all"?domains:domains.filter(d=>d.id===jobFilter);document.querySelector("#jobCards").innerHTML=`<div class="grid joblist">${matches.map(d=>`<div class="card"><div class="path-top"><span class="symbol">${esc(d.symbol)}</span></div><h3>${esc(d.name)}</h3><div class="role-list">${d.roles.map(r=>external(jobLink(r),r)).join("")}</div><div class="job-actions">${external(peopleLink(d.roles[0]),"Find professionals","btn btn-outline")}<a href="#path/${d.id}" class="btn">View roadmap</a></div></div>`).join("")}</div>`;}
 document.querySelector("#jobDomain").value=jobFilter;document.querySelector("#jobDomain").addEventListener("change",e=>{jobFilter=e.target.value;refresh();});refresh();
}
const internshipLink=role=>"https://www.linkedin.com/jobs/search/?keywords="+encodeURIComponent(role)+"&location=India";
function renderInternships(){
 const types=["All opportunities",...new Set(internships.map(r=>r.type))];
 view.innerHTML=`<div class="pagehead"><h1>Internships & apprenticeships</h1><p>Find practical experience in industry, research and government programmes across Mechanical Engineering.</p></div>
 <section class="hub-intro"><div><span class="hub-kicker">START YOUR INDUSTRY JOURNEY</span><h2>Turn classroom knowledge into experience.</h2><p>Explore internships during your degree, research projects with faculty and graduate apprenticeship pathways after completion.</p></div><div class="hub-facts"><strong>Choose your domain</strong><span>Find tailored search links for all ${domains.length} career pathways.</span></div></section>
 <section class="section"><div class="section-header"><div><h2>Explore trusted programmes</h2><p>Review eligibility first, then follow the official provider or job-search link.</p></div></div>${searchHTML("internSearch","Search internship programmes…")}${filterHTML(types,"All opportunities","internFilters")}<div id="internCards"></div></section>
 <section class="section panel"><h2>Find internships by domain</h2><p>Select an area to explore role-specific vacancies on LinkedIn.</p><label class="counter" for="internDomain">Career domain</label><select class="hub-select" id="internDomain">${domains.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join("")}</select><div id="internDomainLinks" class="hub-link-list"></div></section>
 <section class="section panel"><h2>Before applying</h2><ul class="plain-list"><li>Confirm that the programme accepts your year of study, discipline and academic record.</li><li>Prepare a focused CV, transcript, portfolio and faculty approval if required.</li><li>Review the location, duration, stipend and work expectations in the current listing.</li><li>Apply through verified official channels; do not pay unverified recruiters.</li></ul></section><div class="note">Programme listings are curated links, not a live vacancies feed. Dates, stipends, eligibility and availability can change. Check each official programme or employer before applying.</div>`;
 let kind="All opportunities", input=document.getElementById("internSearch");
 function refresh(){const q=input.value.trim().toLowerCase();const list=internships.filter(r=>(kind==="All opportunities"||r.type===kind)&&(!q||[r.name,r.type,r.provider,r.desc,r.audience].join(" ").toLowerCase().includes(q)));document.getElementById("internCards").innerHTML=list.length?`<div class="opportunity-grid">${list.map(r=>`<article class="card opportunity-card"><div class="path-top"><span class="group">${esc(r.type)}</span></div><h3>${esc(r.name)}</h3><span class="provider">${esc(r.provider)}</span><p>${esc(r.desc)}</p><div class="opportunity-field"><strong>Who can explore</strong><p>${esc(r.audience)}</p></div><div class="card-link">${external(r.url,r.action,"btn btn-primary")}</div></article>`).join("")}</div>`:empty();document.getElementById("announcement").textContent=list.length+" internship programmes";}
 function roleRefresh(){const d=byId[document.getElementById("internDomain").value];document.getElementById("internDomainLinks").innerHTML=d.intern.map(r=>external(internshipLink(r),r,"btn btn-outline")).join("")+`<a href="#path/${d.id}" class="btn">View career roadmap</a>`;}
 bindFilters("internFilters",x=>{kind=x;refresh();});input.addEventListener("input",refresh);document.getElementById("internDomain").addEventListener("change",roleRefresh);refresh();roleRefresh();
}
function renderFunding(){
 const types=["All routes",...new Set(funding.map(r=>r.type))];
 view.innerHTML=`<div class="pagehead"><h1>Innovation & project funding</h1><p>Find ways to turn innovative mechanical engineering ideas into prototypes, industry projects and potential ventures.</p></div>
 <section class="hub-intro funding-intro"><div><span class="hub-kicker">FROM IDEA TO IMPACT</span><h2>Build something worth solving.</h2><p>Start with a real problem, develop a credible technical proposal and connect with the right institutional or government support route.</p></div><div class="hub-facts"><strong>Student-first access</strong><span>Student design projects, prototype grants, challenges, incubators and startup programmes.</span></div></section>
 <section class="section"><div class="section-header"><div><h2>Funding and support routes</h2><p>Compare applicant type, project stage and the published nature of support.</p></div></div>${searchHTML("fundSearch","Search programmes or project stages…")}${filterHTML(types,"All routes","fundFilters")}<div id="fundCards"></div></section>
 <div class="note"><strong>Important:</strong> The figures are published scheme ceilings, not guaranteed awards or promises of an open call. Programme administrators determine eligibility, selection, eligible costs and grant terms. Check official guidelines and current availability. Reference check: 21 Dec 2026.</div>
 <section class="section panel"><h2>Prepare a fundable project</h2><p>Use this preparation checklist with your faculty or alumni mentor before applying.</p><div class="prep-grid">${fundingChecklist.map(p=>`<div class="prep-item"><h3>${esc(p.head)}</h3><p>${esc(p.text)}</p></div>`).join("")}</div></section>
 <section class="section panel"><h2>Find a project idea by engineering domain</h2><p>Use roadmap projects as learning starting points; adapt them to a real-world problem and verify feasibility before funding applications.</p><label for="projectDomain" class="counter">Career domain</label><select id="projectDomain" class="hub-select">${domains.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join("")}</select><div id="projectIdea"></div></section>`;
 let kind="All routes", input=document.querySelector("#fundSearch");
 function refresh(){const q=input.value.trim().toLowerCase();const list=funding.filter(r=>(kind==="All routes"||r.type===kind)&&(!q||[r.name,r.type,r.provider,r.support,r.details,r.audience,r.route,r.stage,r.status].join(" ").toLowerCase().includes(q)));document.getElementById("fundCards").innerHTML=list.length?`<div class="opportunity-grid">${list.map(r=>`<article class="card funding-card"><div class="path-top"><span class="group">${esc(r.type)}</span></div><h3>${esc(r.name)}</h3><span class="provider">${esc(r.provider)}</span><div class="fund-amount"><strong>${esc(r.support)}</strong><p>${esc(r.details)}</p></div><div class="opportunity-field"><strong>Eligible applicants</strong><p>${esc(r.audience)}</p></div><div class="opportunity-field"><strong>Project stage</strong><p>${esc(r.stage)}</p></div><div class="opportunity-field"><strong>How to proceed</strong><p>${esc(r.route)}</p></div><div class="fund-status">${esc(r.status)}</div><div class="card-link hub-link-list">${external(r.url,"Official programme","btn btn-primary")}${r.source?external(r.source,"Source / notice","btn btn-outline"):""}</div></article>`).join("")}</div>`:empty();document.querySelector("#announcement").textContent=list.length+" matching funding routes";}
 function showIdea(){let d=byId[document.getElementById("projectDomain").value];document.getElementById("projectIdea").innerHTML=`<div class="project-example"><h3>${esc(d.name)}</h3><p>${esc(d.project)}</p><a href="#path/${d.id}" class="btn btn-outline">Explore domain roadmap</a></div>`;}
 bindFilters("fundFilters",x=>{kind=x;refresh();});input.addEventListener("input",refresh);document.getElementById("projectDomain").addEventListener("change",showIdea);showIdea();refresh();
}

function renderJourney(){
 view.innerHTML=`<div class="pagehead"><h1>Your student journey</h1><p>Build confidence through small, practical milestones—from exploring the field to preparing for your first industry role.</p></div><div class="year-grid">${years.map((y,i)=>`<div class="card year-card"><div class="year">${esc(y.name)}</div><h3 style="font-size:25px">${esc(y.theme)}</h3><p>${esc(y.subtitle)}</p>${progressHTML("year"+i,y.tasks.length)}<div>${y.tasks.map((t,j)=>`<label class="task ${progress["year"+i+":"+j]?"done":""}"><input type="checkbox" data-key="year${i}" data-index="${j}" ${progress["year"+i+":"+j]?"checked":""}><span>${esc(t)}</span></label>`).join("")}</div></div>`).join("")}</div><div class="note">Progress is saved in this browser only. No account or cloud database is required. Start with any year relevant to your situation.</div>`;bindChecks();
}
function renderProgress(){
 let active=domains.filter(d=>getDone(d.id,d.steps.length)>0), yactive=years.map((y,i)=>({y,i})).filter(o=>getDone("year"+o.i,o.y.tasks.length)>0);
 view.innerHTML=`<div class="pagehead"><h1>My progress</h1><p>Review milestones completed on this browser. This information is not shared with the alumni or external services.</p></div><section class="panel"><h2>Career paths</h2>${active.length?active.map(d=>`<div class="progress-entry"><div style="flex:1;min-width:190px"><a href="#path/${d.id}">${esc(d.name)}</a>${progressHTML(d.id,d.steps.length)}</div><a href="#path/${d.id}" class="btn btn-outline">Continue</a></div>`).join(""):`<p>Start a career roadmap to see your progress here.</p><a class="btn btn-primary" href="#paths">Explore career paths</a>`}</section><section class="panel"><h2>Student journey</h2>${yactive.length?yactive.map(o=>`<div class="progress-entry"><div style="flex:1;min-width:190px"><a href="#journey">${esc(o.y.name)} · ${esc(o.y.theme)}</a>${progressHTML("year"+o.i,o.y.tasks.length)}</div></div>`).join(""):`<p>Choose your year and complete a milestone.</p><a class="btn" href="#journey">Open student journey</a>`}</section><div class="note">Local browser storage may be cleared by browser settings or device changes. There is no online account or automatic cross-device synchronization. The consolidated career roadmaps have updated milestones, so earlier domain progress is not carried into these new checklists; student-year checklist progress is retained where available.</div><button class="btn btn-outline" id="clearProgress" ${!Object.values(progress).some(Boolean)?"disabled":""}>Reset all local progress</button>`;
 document.querySelector("#clearProgress").addEventListener("click",()=>{if(confirm("Reset all your local Career Connect progress?")){progress={};persist();updateCount();renderProgress();}});
}
function renderAbout(){
 view.innerHTML=`<section class="about-hero"><span class="eyebrow">Our legacy · 2007–11 batch</span><h1>Building futures together.</h1><p>Career Connect is envisioned as a continuous, alumni-led knowledge transfer initiative for Mechanical Engineering students, turning industry experience into accessible career guidance from the first year onward.</p></section>
 <section class="section"><div class="section-header"><div><h2>Our approach</h2><p>A sustainable resource that complements the classroom with professional context.</p></div></div><div class="grid"><div class="card"><h3>Expert-led guidance</h3><p>Alumni domain experts can review and enrich roadmaps with real industry experience.</p></div><div class="card"><h3>Accessible learning</h3><p>Curate useful resources and practical exercises across all four student years.</p></div><div class="card"><h3>Long-term ownership</h3><p>Use portable, static website technology with no dedicated paid database or API dependency.</p></div></div></section>
 <section class="section panel"><h2>How alumni can contribute</h2><p>Choose a professional domain, review the corresponding roadmap, recommend credible learning resources, suggest projects and provide career-readiness insights.</p><p>Mentor profiles, session recordings and a contribution workflow will be added after the batch confirms participation and institutional coordination. No personal mentor details are published in this prototype.</p><a href="#paths" class="btn btn-primary">Explore domain roadmaps</a></section>`;
}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(progress));}catch(e){document.querySelector("#announcement").textContent="Browser storage unavailable; progress may not persist.";}}
function updateCount(){const n=Object.values(progress).filter(Boolean).length;document.querySelector("#progressCount").textContent=n?String(n):"";}
function bindChecks(){
 view.querySelectorAll("input[data-key]").forEach(input=>input.addEventListener("change",()=>{
 let key=input.dataset.key,index=input.dataset.index;
 progress[key+":"+index]=input.checked;persist();updateCount();
 input.closest(".step")?.classList.toggle("checked",input.checked);input.closest(".task")?.classList.toggle("done",input.checked);
 view.querySelectorAll("[data-label]").forEach(l=>{if(l.dataset.label===key){const total=Number(l.dataset.total),done=getDone(key,total);l.textContent=done+" of "+total+" completed";view.querySelectorAll("[data-fill]").forEach(f=>{if(f.dataset.fill===key)f.style.width=done/total*100+"%";});}});
 }));
}
function route(){
 cleanupHero();
 const hash=location.hash.slice(1)||"home", [page,id]=hash.split("/");
 document.querySelectorAll("[data-nav]").forEach(a=>{const active=a.dataset.nav===(page==="path"?"paths":page);a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 sidebar.classList.remove("open");menu.setAttribute("aria-expanded","false");
 switch(page){case "home":renderHome();break;case "paths":renderPaths();break;case "path":byId[id]?renderDetail(byId[id]):renderPaths();break;case "library":renderLibrary();break;case "jobs":renderJobs();break;case "internships":renderInternships();break;case "funding":renderFunding();break;case "journey":renderJourney();break;case "progress":renderProgress();break;case "about":renderAbout();break;default:renderHome();}
 updateCount();window.scrollTo(0,0);document.title=(page==="path"&&byId[id]?byId[id].name:"Career Connect 2027")+" | Mechanical Engineering";
}
menu.addEventListener("click",()=>{const state=sidebar.classList.toggle("open");menu.setAttribute("aria-expanded",String(state));});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){sidebar.classList.remove("open");menu.setAttribute("aria-expanded","false");}});
window.addEventListener("hashchange",route);route();

