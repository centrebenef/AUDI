const root=document.querySelector("#app");
let models=[],photos={},slide=0,filter="Tous",query="",compare=["a6","q5"],versions=[0,0],edit=null;
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const get=id=>models.find(m=>m.id===id)||models[0];
const photo=(m,i=0)=>photos[m.id]?.[i]||photos[m.id]?.[0];
const ver=(m,i=0)=>m.versions[i]||m.versions[0];
const link=(path,label,primary=false)=>'<a class="btn '+(primary?"primary":"")+'" href="#/'+path+'">'+label+' <span aria-hidden="true">↗</span></a>';
const btn=(label,action,extra="")=>'<button class="round" data-action="'+action+'" aria-label="'+label+'" '+extra+'>'+({prev:"‹",next:"›",expand:"⛶"}[action]||"↻")+'</button>';
function savedRead(){try{return JSON.parse(localStorage.getItem("audi-official-saved")||"[]").filter(x=>typeof x.id==="string"&&Number.isInteger(x.version))}catch{return []}}
let saved=savedRead();
function saveState(){localStorage.setItem("audi-official-saved",JSON.stringify(saved));document.querySelector("#count").textContent=saved.length}
function options(id){return models.map(m=>'<option value="'+m.id+'" '+(m.id===id?"selected":"")+'>'+esc(m.name)+'</option>').join("")}
function versionOptions(m,i){return m.versions.map((v,k)=>'<option value="'+k+'" '+(i===k?"selected":"")+'>'+esc(v.trim)+'</option>').join("")}
function credit(p){return '<a class="credit" href="'+esc(p.page)+'" target="_blank" rel="noopener">© '+esc(p.credit||"Audi MediaCenter")+' · Audi MediaCenter ↗</a>'}
function art(m,i=0,cls=""){const p=photo(m,i);return '<img class="'+cls+'" src="'+esc(p.src)+'" alt="'+esc(p.alt)+'" decoding="async">'}
function card(m){return '<a class="card" href="#/model/'+m.id+'"><div class="card-art">'+art(m)+'<span class="card-arrow">↗</span></div><div class="card-body"><div class="tag"><i></i>'+esc(m.type)+'</div><h3>'+esc(m.name)+'</h3><p>'+esc(m.versions[0].trim)+' <span>·</span> '+m.power+' ch</p></div></a>'}
function home(){
 const m=models[slide],p=photo(m);
 root.innerHTML='<section class="hero"><div class="hero-photo">'+art(m)+'</div><div class="hero-shade"></div><div class="hero-copy"><div class="eyebrow">Audi Studio <b>/</b> Collection</div><h1>L’art du<br>mouvement.</h1><p>Explorez les lignes, les technologies et les motorisations de la collection Audi.</p>'+link("catalogue","Explorer la gamme",true)+'</div><div class="hero-bottom"><div><div class="tag">À la une</div><a class="hero-model" href="#/model/'+m.id+'">'+esc(m.name)+' ↗</a></div><div class="hero-controls">'+btn("Modèle précédent","prev")+'<span>'+String(slide+1).padStart(2,"0")+' / '+String(models.length).padStart(2,"0")+'</span>'+btn("Modèle suivant","next")+'</div></div><div class="hero-credit">'+credit(p)+'</div></section><section class="section"><div class="section-head"><div><div class="eyebrow">Gamme automobile</div><h2>La collection Audi</h2></div><a class="text-link" href="#/catalogue">Tous les modèles ↗</a></div><div class="cards">'+models.slice(0,3).map(card).join("")+'</div></section>';
 root.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>{slide=(slide+(b.dataset.action==="next"?1:-1)+models.length)%models.length;home()});
}
function catalog(){
 root.innerHTML='<div class="page"><div class="eyebrow">Collection</div><h1>Catalogue Audi</h1><p class="lead">Retrouvez les modèles et leurs motorisations de référence.</p><div class="toolbar"><input id="search" type="search" placeholder="Rechercher un modèle" aria-label="Rechercher un modèle"></div><div id="filters" class="filters"></div><div id="results" class="cards"></div></div>';
 const input=root.querySelector("#search");input.value=query;input.oninput=()=>{query=input.value;results()};
 function results(){
 root.querySelector("#filters").innerHTML=["Tous","Berline","Compacte","SUV","Électrique","Sport"].map(t=>'<button class="chip '+(filter===t?"selected":"")+'" data-filter="'+t+'">'+t+'</button>').join("");
 root.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;results()});
 const list=models.filter(m=>(filter==="Tous"||m.type===filter||(filter==="SUV"&&m.id==="q6"))&&(m.name+" "+m.trim).toLowerCase().includes(query.toLowerCase()));
 root.querySelector("#results").innerHTML=list.length?list.map(card).join(""):'<p class="empty">Aucun modèle trouvé.</p>';
 }results();
}
function spec(v){return '<div class="specs">'+[[v.power+" ch","Puissance"],[v.kw+" kW","Puissance de référence"],[v.torque?v.torque+" Nm":"—","Couple"],[v.drive,"Transmission"]].map(([x,l])=>'<div><strong>'+esc(x)+'</strong><small>'+l+'</small></div>').join("")+'</div>'}
function detail(m,config=false){
 let vi=config&&edit?.id===m.id?edit.version:0;
 root.innerHTML='<div class="page"><div class="eyebrow">'+(config?"Configurateur":"Fiche technique")+'</div><h1>'+esc(config?"Configurer votre Audi":m.name)+'</h1><p class="lead">'+esc(config?"Sélectionnez un modèle et sa motorisation.":m.type+" · Collection Audi")+'</p><div class="detail-layout"><div><button class="photo-frame" id="open-photo" aria-label="Agrandir la photographie">'+art(m)+'</button><div class="thumbs">'+photos[m.id].map((p,i)=>'<button class="thumb '+(!i?"selected":"")+'" data-photo="'+i+'" aria-label="Vue '+(i+1)+'" aria-pressed="'+(!i)+'"><img src="'+esc(p.src)+'" alt=""></button>').join("")+'</div>'+credit(photo(m))+'</div><aside class="panel" id="detail-panel"></aside></div><p class="lead">Les photographies illustrent le modèle. La finition et la motorisation représentées peuvent différer de la version sélectionnée.</p></div>';
 let pi=0;
 function showPanel(){
 const v=ver(m,vi);
 root.querySelector("#detail-panel").innerHTML='<div class="tag"><i></i>'+esc(m.type)+'</div><h2>'+esc(m.name)+'</h2>'+(config?'<div class="field"><label for="cfg-model">Modèle</label><select id="cfg-model">'+options(m.id)+'</select></div>':"")+'<div class="field"><label for="version">Motorisation</label><select id="version">'+versionOptions(m,vi)+'</select></div>'+spec(v)+'<p>'+esc(v.engine)+'</p><a class="text-link" href="'+esc(v.source)+'" target="_blank" rel="noopener">Source technique Audi ↗</a><div class="stack">'+(config?'<button class="btn primary" id="save-config">Enregistrer la configuration</button><a class="btn" href="#/saved">Mes configurations ↗</a>':link("config/"+m.id,"Configurer",true)+link("essai/"+m.id,"Demander un essai")+link("studio/"+m.id,"Galerie interactive"))+'</div><div id="feedback" role="status"></div>';
 root.querySelector("#version").onchange=e=>{vi=Number(e.target.value);showPanel()};
 if(config){
 root.querySelector("#cfg-model").onchange=e=>{edit=null;location.hash="#/config/"+e.target.value};
 root.querySelector("#save-config").onclick=()=>{
 if(edit)saved=saved.filter(x=>!(x.id===edit.id&&x.version===edit.version));
 if(!saved.some(x=>x.id===m.id&&x.version===vi))saved.push({id:m.id,version:vi});
 edit=null;saveState();root.querySelector("#feedback").innerHTML='<div class="notice">Configuration enregistrée. <a href="#/saved">Voir mes configurations ↗</a></div>';
 };
 }
 }
 showPanel();
 root.querySelectorAll("[data-photo]").forEach(b=>b.onclick=()=>{pi=Number(b.dataset.photo);root.querySelector("#open-photo").innerHTML=art(m,pi);root.querySelectorAll("[data-photo]").forEach(x=>{x.classList.toggle("selected",x===b);x.setAttribute("aria-pressed",String(x===b))});root.querySelector(".credit").outerHTML=credit(photo(m,pi))});
 root.querySelector("#open-photo").onclick=()=>lightbox(m,pi);
}
function lightbox(m,i){
 const dialog=document.createElement("dialog");dialog.className="lightbox";dialog.innerHTML='<button class="close" aria-label="Fermer">×</button><div class="light-image">'+art(m,i)+'</div><div class="light-controls">'+btn("Vue précédente","prev")+'<span></span>'+btn("Vue suivante","next")+'</div>';
 document.body.append(dialog);
 function update(){dialog.querySelector(".light-image").innerHTML=art(m,i);dialog.querySelector(".light-controls span").textContent=(i+1)+" / "+photos[m.id].length}
 dialog.querySelector(".close").onclick=()=>dialog.close();
 dialog.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>{i=(i+(b.dataset.action==="next"?1:-1)+photos[m.id].length)%photos[m.id].length;update()});
 dialog.onkeydown=e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();i=(i+(e.key==="ArrowRight"?1:-1)+photos[m.id].length)%photos[m.id].length;update()}};
 dialog.onclose=()=>dialog.remove();update();dialog.showModal();
}
function studio(m){
 let index=0,down=null;
 root.innerHTML='<div class="page studio-page"><div class="eyebrow">Studio automobile</div><h1>Galerie interactive</h1><p class="lead">Parcourez les photographies officielles dans une galerie spatiale. Glissez ou utilisez les flèches.</p><div class="filters"><label for="choose">Modèle</label><select id="choose">'+options(m.id)+'</select></div><div class="gallery-3d" tabindex="0" aria-label="Galerie de photographies, utiliser les flèches"><div class="gallery-track"></div></div><div class="gallery-controls">'+btn("Photo précédente","prev")+'<span id="position"></span>'+btn("Photo suivante","next")+'</div><div class="gallery-credit"></div><div class="stack">'+link("model/"+m.id,"Fiche technique",true)+'</div></div>';
 const gallery=root.querySelector(".gallery-3d");
 function draw(){
 const list=photos[m.id],track=gallery.querySelector(".gallery-track");
 track.innerHTML=list.map((p,i)=>{let d=(i-index+list.length)%list.length;if(d>list.length/2)d-=list.length;return Math.abs(d)>1?"":'<button class="gallery-plane '+(d===0?"center":d<0?"left":"right")+'" data-index="'+i+'" aria-label="'+(d===0?"Agrandir la photo":"Afficher cette vue")+'">'+art(m,i)+'</button>'}).join("");
 track.querySelectorAll("[data-index]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.index);if(i===index)lightbox(m,index);else{index=i;draw()}});
 root.querySelector("#position").textContent=String(index+1).padStart(2,"0")+" / "+String(list.length).padStart(2,"0");
 root.querySelector(".gallery-credit").innerHTML=credit(list[index]);
 }
 function move(d){index=(index+d+photos[m.id].length)%photos[m.id].length;draw()}
 root.querySelector("#choose").onchange=e=>location.hash="#/studio/"+e.target.value;
 root.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>move(b.dataset.action==="next"?1:-1));
 gallery.onkeydown=e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowRight"?1:-1)}};
 gallery.onpointerdown=e=>{down=e.clientX};
 gallery.onpointerup=e=>{if(down!==null&&Math.abs(e.clientX-down)>45){move(e.clientX<down?1:-1);e.preventDefault()}down=null};
 gallery.onpointercancel=()=>down=null;draw();
}
function comparison(){
 root.innerHTML='<div class="page"><div class="eyebrow">Aide au choix</div><h1>Comparer les modèles</h1><div class="compare-selects">'+compare.map((id,i)=>'<div class="field"><label for="cmp'+i+'">Modèle '+(i+1)+'</label><select id="cmp'+i+'" data-cmp="'+i+'">'+options(id)+'</select><select aria-label="Motorisation '+(i+1)+'" data-ver="'+i+'">'+versionOptions(get(id),versions[i])+'</select></div>').join("")+'</div><div id="comparison" class="compare"></div></div>';
 function table(){const vs=compare.map((id,i)=>ver(get(id),versions[i]));root.querySelector("#comparison").innerHTML='<table><thead><tr><th>Caractéristique</th>'+compare.map(id=>'<th>'+art(get(id))+'<div>'+esc(get(id).name)+'</div></th>').join("")+'</tr></thead><tbody>'+[["Motorisation","engine"],["Puissance","power"],["Puissance en kW","kw"],["Couple","torque"],["Transmission","drive"]].map(([label,key])=>'<tr><th>'+label+'</th>'+vs.map(v=>'<td>'+esc(v[key]??"—")+(key==="power"?" ch":key==="torque"&&v[key]?" Nm":"")+'</td>').join("")+'</tr>').join("")+'</tbody></table>'}
 root.querySelectorAll("[data-cmp]").forEach(b=>b.onchange=()=>{const i=Number(b.dataset.cmp);compare[i]=b.value;versions[i]=0;comparison()});
 root.querySelectorAll("[data-ver]").forEach(b=>b.onchange=()=>{versions[Number(b.dataset.ver)]=Number(b.value);table()});table();
}
function savedPage(){
 root.innerHTML='<div class="page"><div class="eyebrow">Votre studio</div><h1>Mes configurations</h1><div id="saved-list"></div></div>';
 const list=root.querySelector("#saved-list");
 list.innerHTML=saved.length?saved.map((x,i)=>{const m=get(x.id);return '<div class="panel saved-row">'+art(m)+'<div><h2>'+esc(m.name)+'</h2><p>'+esc(ver(m,x.version).trim)+'</p><button class="chip" data-edit="'+i+'">Modifier</button> <button class="chip" data-remove="'+i+'">Supprimer</button></div></div>'}).join(""):'<p class="empty">Aucune configuration enregistrée. '+link("config/a6","Configurer")+'</p>';
 list.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{edit=saved[Number(b.dataset.edit)];location.hash="#/config/"+edit.id});
 list.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{saved.splice(Number(b.dataset.remove),1);saveState();savedPage()});
}
function formPage(kind,id){
 const test=kind==="essai";
 root.innerHTML='<div class="page"><div class="eyebrow">Audi Studio</div><h1>'+(test?"Demander un essai":"Contact")+'</h1><p class="lead">'+(test?"Indiquez le modèle et la date souhaités.":"Adressez votre message au studio.")+'</p><form class="form-wrap panel"><div class="field"><label for="name">Nom complet</label><input id="name" name="name" required maxlength="120" autocomplete="name"></div><div class="field"><label for="email">Adresse e-mail</label><input id="email" name="email" type="email" required maxlength="254" autocomplete="email"></div>'+(test?'<div class="field"><label for="car">Modèle souhaité</label><select id="car" name="model">'+options(get(id).id)+'</select></div><div class="field"><label for="date">Date souhaitée</label><input id="date" name="date" type="date" required></div>':"")+'<div class="field"><label for="message">Message</label><textarea id="message" name="message" maxlength="3000" '+(test?"":"required")+'></textarea></div><button class="btn primary">Envoyer la demande ↗</button><div role="status" id="status"></div></form></div>';
 const form=root.querySelector("form");if(test){const d=new Date();root.querySelector("#date").min=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
 form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector("button"),status=root.querySelector("#status");b.disabled=true;try{const local=["localhost","127.0.0.1","[::1]"].includes(location.hostname);const fields=new FormData(form);let message;if(local){const r=await fetch("/api/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,...Object.fromEntries(fields)})});const data=await r.json();if(!r.ok)throw Error(data.error||"Envoi impossible");message="Demande enregistrée. Référence "+data.reference}else{fields.set("form-name",kind);const r=await fetch("/__forms.html",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(fields).toString()});if(!r.ok)throw Error("Envoi impossible. Veuillez réessayer.");message="Demande envoyée."}form.reset();status.textContent=message;status.className="notice"}catch(err){status.textContent=err.message}finally{b.disabled=false}};
}
function sources(){
 root.innerHTML='<div class="page"><div class="eyebrow">Informations</div><h1>Sources et crédits</h1><p class="lead">Photographies officielles Audi MediaCenter. Les droits restent ceux de leurs titulaires. Les fiches Audi indiquent une utilisation éditoriale gratuite. Vérifiez les droits pour tout autre usage. Les caractéristiques sont liées aux versions citées et peuvent varier selon le marché.</p><div class="stack">'+models.map(m=>'<div class="panel"><h2>'+esc(m.name)+'</h2><a class="text-link" href="'+esc(m.source)+'" target="_blank" rel="noopener">Fiche technique ↗</a><div class="stack">'+photos[m.id].map((p,i)=>'<a class="credit" href="'+esc(p.page)+'" target="_blank" rel="noopener">Photo '+(i+1)+' · Source Audi ↗</a>').join("")+'</div></div>').join("")+'</div></div>';
}
function route(){
 const [page,id]=location.hash.replace(/^#\/?/,"").split("/");
 if(page!=="config")edit=null;
 document.querySelector("#nav").classList.remove("open");document.querySelector("#menu").setAttribute("aria-expanded","false");
 document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("active",a.getAttribute("href").startsWith("#/"+page)&&!!page));
 if(page==="catalogue")catalog();else if(page==="model"||page==="config")detail(get(id),page==="config");else if(page==="studio")studio(get(id));else if(page==="compare")comparison();else if(page==="saved")savedPage();else if(page==="essai"||page==="contact")formPage(page,id);else if(page==="sources")sources();else home();
 window.scrollTo(0,0);
}
document.querySelector("#menu").onclick=()=>{const open=document.querySelector("#nav").classList.toggle("open");document.querySelector("#menu").setAttribute("aria-expanded",String(open))};
try{const [a,b]=await Promise.all([fetch("/models.json"),fetch("/photo-manifest.json")]);if(!a.ok||!b.ok)throw Error();models=await a.json();photos=await b.json();saveState();window.addEventListener("hashchange",route);route()}catch{root.innerHTML='<div class="page"><h1>Studio indisponible</h1><p>Vérifiez le serveur puis actualisez la page.</p></div>'}
