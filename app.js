const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),escapeText=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const icons={search:'M16 16l5 5M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0',plus:'M12 4v16M4 12h16',filter:'M3 8h5m4 0h9M3 16h10m4 0h4M12 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 16a2 2 0 1 1-4 0 2 2 0 1 1 4 0',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',drop:'M12 2Q5 11 5 15a7 7 0 1 0 14 0Q19 11 12 2M8.5 15q0 3 3 3',menu:'M3 6h18M3 12h18M3 18h18',heart:'M12 21L3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z'}
const icon=k=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const btn=(label,fn,cls='',title='')=>`<button class="${cls}" onclick="${fn}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`
const group=(names,i,fn)=>'<div class="tabs">'+names.map((n,j)=>btn(n,fn+'('+j+')',j===i?'on':'')).join('')+'</div>'
$('.tools').innerHTML=btn(icon('search')+'<kbd>⌘ K</kbd>','quick()','search','Quick search')+btn(icon('plus')+'<span>Add fragrance</span>','custom()','add','Add fragrance')+btn(icon('menu'),'settings()','','Collection settings')
const seed=()=>({version:1,owned:[1,3,4,2,0],wish:[5,6,7],fill:{4:0},wear:{},extra:[],starters:[5,6,7]})
let data=seed(),space=0,list='owned',focusId=1,filter='',layer=0,include=true,query='',ranking=0,notice
try{data=JSON.parse(localStorage.getItem('folio1'))||seed()}catch{}
const all=()=>catalog.concat(data.extra), get=id=>all().find(f=>f.id===id),empty=id=>data.fill[id]===0,owned=id=>data.owned.includes(id),wanted=id=>data.wish.includes(id)
function toast(t){$('aside').textContent=t;$('aside').className='show';clearTimeout(notice);notice=setTimeout(()=>$('aside').className='',2400)}
function save(){try{localStorage.setItem('folio1',JSON.stringify(data));return true}catch{toast('Storage unavailable. Export your changes now.');return false}}
function show(s){$('article').innerHTML=s;if(!modal.open)modal.showModal();modal.scrollTop=0}
modal.onclick=e=>{if(e.target===modal)modal.close()}
function go(i){modal.close();space=i;$('nav').innerHTML=['My Bottles','Taste Map','Explore'].map((v,j)=>btn(v,'go('+j+')',i===j?'active':'')).join('');render();window.scrollTo(0,0)}
function render(){cancelAnimationFrame(frame);[shelf,taste,discover][space]()}
function jump(id){list=owned(id)?'owned':'wish';focusId=id;filter='';layer=0;go(0)}
function move(id,to){
 data.owned=data.owned.filter(x=>x!==id);data.wish=data.wish.filter(x=>x!==id);data.starters=data.starters.filter(x=>x!==id)
 if(to)data[to].push(id)
 delete data.fill[id]
 modal.close();let ok=save();if(to==='wish'||to==='owned')jump(id);else render()
 if(ok)toast(to==='wish'?'Added to wishlist':to?'Added to My Bottles':'Removed from shelf')
}
const photo=f=>f.photo||'assets/bottles/'+f.id+(f.id===4&&empty(4)?'-empty':'')+'.webp'
const bottle=f=>`<img loading="lazy" class="product ${empty(f.id)?'dry':''}" src="${photo(f)}" alt="${escapeText(f.name)}">`
const status=id=>owned(id)?empty(id)?'Finished':'Owned':wanted(id)?data.starters.includes(id)?'Starter pick':'Wishlist':''
const labels=(arr,str)=>arr.filter((x,i)=>str.includes(i))
const fits=(f,v)=>!v||labels(occasions,f.occ).concat(labels(climates,f.clim)).includes(v)
let pos=0,goal=0,frame,drag,stage,els
function change(i){list=i?'wish':'owned';focusId=data[list][0];layer=0;filter='';shelf()}
function shelf(){
 cancelAnimationFrame(frame);drag=null
 let ids=data[list],n=ids.length
 if(!ids.includes(focusId))focusId=ids[0]
 pos=goal=ids.indexOf(focusId)
 main.innerHTML=`<section class="hero"><div class="cabinet"><div class="bar">${group(['Owned <b>'+data.owned.length+'</b>','Wishlist <b>'+data.wish.length+'</b>'],+(list==='wish'),'change')}
 <label class="filter">${icon('filter')}<select aria-label="Filter bottles" onchange="filter=this.value;if(data[list].length){paint();caption()}"><option value="">All occasions</option>${[...occasions,...climates].map(v=>'<option '+(v===filter?'selected':'')+'>'+v+'</option>').join('')}</select></label></div>
 ${n?`<div id="ring"><div id="light"></div>${ids.map(id=>`<button class="flask ${empty(id)?'drained':''}" aria-label="${escapeText(get(id).name)}" onclick="choose(${id})">${bottle(get(id))}<span class="mirror">${bottle(get(id))}</span>${empty(id)?'<small>Finished</small>':''}</button>`).join('')}</div><div class="pager">${btn(icon('left'),'turn(-1)','circle','Previous bottle')}<span id="count"></span>${btn(icon('right'),'turn(1)','circle','Next bottle')}</div></div><div id="caption" aria-live="polite"></div>`:`</div><div id="caption"><h1>${list==='wish'?'Wishlist':'My Bottles'}</h1>${btn('Browse fragrances','go(2)','dark')}</div>`}</section><section id="board" class="wrap"></section>`
 if(!n)return
 stage=$('#ring');els=[...stage.querySelectorAll('.flask')];paint();caption()
 stage.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,p:pos,t:e.timeStamp,last:e.clientX,v:0};cancelAnimationFrame(frame)}
 stage.onpointermove=e=>{if(!drag)return;let delta=e.clientX-drag.x;if(Math.abs(delta)>5||drag.moved){drag.moved=true;stage.setPointerCapture(e.pointerId);pos=drag.p-delta/Math.max(95,stage.clientWidth*.21);drag.v=(drag.last-e.clientX)/Math.max(10,e.timeStamp-drag.t);drag.t=e.timeStamp;drag.last=e.clientX;paint()}}
 stage.onpointerup=stage.onpointercancel=e=>{if(!drag)return;if(!drag.moved){drag=null;if(pos!==goal)animate();return}let v=e.timeStamp-drag.t>90?0:drag.v;goal=Math.round(pos+Math.max(-.48,Math.min(.48,v*.32)));drag=null;animate()}
 if(n>1)stage.onwheel=wheelLatch(turn)
}
function distance(i,p,n){return ((i-p+n/2)%n+n)%n-n/2}
function choose(id){if(id===focusId)details(id);else {goal=pos+distance(data[list].indexOf(id),pos,els.length);animate()}}
function turn(dir){goal+=dir;animate()}
function animate(){
 cancelAnimationFrame(frame)
 const first=pos,t0=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function tick(now){
  const t=reduced?1:Math.min(1,(now-t0)/540)
  pos=t===1?goal:goal+(first-goal)*Math.exp(-6*t)*(Math.cos(4*t)+1.5*Math.sin(4*t))
  paint()
  if(t<1)frame=requestAnimationFrame(tick)
  else{focusId=data[list][((Math.round(goal)%els.length)+els.length)%els.length];caption()}
 }
 frame=requestAnimationFrame(tick)
}
function paint(){
 const n=els.length,w=stage.clientWidth,h=stage.clientHeight,step=2*Math.PI/Math.max(10,n),radius=w*.46/Math.sin(2*step)
 els.forEach((el,i)=>{
 if(Math.abs(distance(i,pos,n))>2.55){el.style.visibility='hidden';return}let d=distance(i,pos,n),a=d*step,t=Math.abs(d),z=radius*(Math.cos(a)-1),depth=Math.min(1,-z/(radius*(1-Math.cos(2*step)))),scale=(1-.32*depth-.18*Math.min(1,t)),f=get(data[list][i])
 el.yaw=Math.max(-.62,Math.min(.62,d*.31))-.085;el.glass?.(el.yaw);let x=radius*Math.sin(a),y=-h*(w>0&&innerWidth>760?(.047*depth+.016*Math.min(1,t)):(.046*depth+.027*Math.min(1,t)))
 el.style.transform=`translate3d(calc(-50% + ${x}px),${y}px,${z}px) rotateY(${-a*15}deg) scale(${scale})`
 el.style.opacity=(fits(f,filter)?1:.2)*(1-.25*depth)*Math.max(0,Math.min(1,(2.5-t)*2))
 el.style.visibility=t>=2.5?'hidden':'visible';el.style.zIndex=10-Math.round(3*t);el.style.filter='blur('+(depth*1.2)+'px)'
 })
}
function caption(){
 let f=get(focusId);if(!f)return
 $('#light').style.backgroundColor=['#bed3c0','#ffda78','#bb8261','#f1c996','#b4d4eb'][f.id]||colors[f.accords[0]]
 $('#caption').innerHTML=`<div class="fade"><div class="eyebrow">${escapeText(f.house)}</div><h1 class="${f.name.length>12?'long':''}">${escapeText(f.name)}</h1><div class="meta">${edition(f)}</div>${credit(f)}
 ${notePreview(f)}<div class="row">${btn('View details','details('+f.id+')','dark')}${owned(f.id)?finishControl(f.id):btn(icon('plus')+'Move to owned','move('+f.id+',\'owned\')','outline')}</div>${wanted(f.id)?'<p>'+status(f.id)+'</p>':''}${filter?'<p>'+data[list].filter(id=>fits(get(id),filter)).length+' matches · '+(fits(f,filter)?'Matches':'Outside filter')+'</p>':''}</div>`
 $('#count').innerHTML=String(data[list].indexOf(f.id)+1).padStart(2,'0')+' <i>/</i> '+String(els.length).padStart(2,'0')
 board()
}
const weights=[34,25,18,13,10]
const proportions=f=>f.shares||weights
function ribbon(entries){return '<div class="ribbon">'+entries.map(([v,p])=>`<div style="flex:${p};--color:${colors[v]}"><span>${v}</span> <b>${p}%</b></div>`).join('')+'</div>'}
function board(){
 const f=get(focusId)
 $('#board').innerHTML='<div class="accords"><h2>Accords</h2>'+ribbon(f.accords.map((v,i)=>[v,proportions(f)[i]]))+'</div>'+relatives(f)
}
function notes(f,k=0){
 let html=''
 f.notes.forEach((row,j)=>{if(k&&k!==j+1)return
 row.forEach(m=>{let [name,vibe,desc]=materials[m],line=accents[f.id]?.[f.notes.flat().indexOf(m)]||(f.reference&&m<64?archiveNote(m,j):desc+'.')
 html+=btn(`<div class="crop"><img src="assets/ingredients/${m}.webp" alt=""><small>${['Top','Heart','Base'][j]}</small></div><h3>${name}</h3><span class="tag">${['Opening','Signature','Foundation'][j]}</span><span class="tag">${vibe}</span><p>${line}</p>`,'shared('+m+')','note')})})
 return '<div class="notes">'+html+'</div><p class="fine">'+(f.id===0||f.id===3?'House highlights':f.id===2||f.id===4?'Reference pyramid · see sources in details':f.photo?'Personal notes':f.reference&&!f.flat?'Selected notes · reference pyramid':'Selected notes · editorial grouping')+' · Accord shares are editorial estimates. Images interpret scent notes and accords.</p>'
}

function smallRow(f,jumpTo=false){return btn(bottle(f)+'<span>'+escapeText(f.name)+'<sub>'+escapeText(f.house)+'</sub></span><em>'+status(f.id)+'</em>',(jumpTo?'jump':'details')+'('+f.id+')','result')}
function shared(m){
 const ids=data.owned.concat(data.wish).filter(id=>get(id).notes.flat().includes(m))
 show(`<img class="sample" src="assets/ingredients/${m}.webp" alt=""><h2>${materials[m][0]}</h2><p>${ids.length} on your shelf, including wishlist</p>${ids.map(id=>smallRow(get(id),true)).join('')}${btn('Find in Explore','findNote('+m+')','outline')}`)
}
function findNote(m){query=materials[m][0];ranking=0;go(2)}
function actions(id){return owned(id)?finishControl(id):btn(wanted(id)?'Remove from wishlist':icon('heart')+'Add to wishlist','move('+id+',\''+(wanted(id)?'':'wish')+'\')','outline')+btn('Move to owned','move('+id+',\'owned\')','dark')}
function details(id){
 let f=get(id),pulse=reviews[id]
 show(`<div class="dhero">${bottle(f)}<div><div class="eyebrow">${escapeText(f.house)}</div><h2>${escapeText(f.name)}</h2><p>${edition(f)}<br>${escapeText(f.nose)}</p><p>${status(id)} ${owned(id)&&data.fill[id]!=null?' · '+data.fill[id]+'% left':''}</p></div></div>
 <div class="row">${actions(id)}${owned(id)?btn('Remove from shelf','removeItem('+id+')') :''}</div>
 <div class="facts">${[['Longevity',f.hours?f.hours+' hours':f.lon?f.lon+' / 10':'Unrated'],['Projection',f.trail],['Climate',labels(climates,f.clim).join(', ')],['Best for',labels(occasions,f.occ).join(', ')]].map(([k,v])=>'<div><sub>'+k+'</sub>'+escapeText(v)+'</div>').join('')}</div>
 <h3>Scent composition</h3>${ribbon(f.accords.map((v,i)=>[v,proportions(f)[i]]))}${notes(f)}
 ${sourceLinks(f)}${pulse?'<h2>Review pulse</h2>'+pulse.map((p,j)=>'<h4>'+['Crowd consensus','Construction','What divides wearers','Reality check'][j]+'</h4><p>'+p+'</p>').join('')+'<p class="fine">Editorial synthesis of the references below. Wear estimates vary by skin and climate. No batch change has been verified.</p><div class="row">'+references[id].map(url=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+new URL(url).hostname.replace('www.','')+'</a>').join('')+'</div>':''}`)
}
function removeItem(id){if(confirm('Remove this bottle from your shelf? Your wear history will stay.'))move(id,'')}
function finish(id){data.fill[id]=0;let ok=save();jump(id);if(ok)toast('Marked empty · Kept on your shelf')}
function refill(id){data.fill[id]=100;save();jump(id)}
const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').toLowerCase().replace(/woods\b/g,'woody').replace(/myself/g,'myslf')
function matches(q){return all().filter(f=>{
 let s=norm([f.house,f.name,f.nose,f.type,...f.accords,...f.notes.flat().map(m=>materials[m][0]),f.house==='Yves Saint Laurent'?'YSL':'',f.type==='Eau de Parfum'?'EDP':f.type==='Eau de Toilette'?'EDT':'',f.year,...labels(occasions,f.occ),...labels(climates,f.clim)].join(' '))
 return norm(q).split(/[+,\s]+/).every(t=>s.includes(t))})}
function quick(){show('<h2>Quick search</h2><input id="quick" type="search" placeholder="Try iris + sandalwood" aria-label="Search catalog"><div id="hits"></div>');let q=$('#quick');q.oninput=()=>$('#hits').innerHTML=matches(q.value).map(f=>smallRow(f)).join('')||'<p>No matching fragrances.</p>';q.oninput();q.focus();q.onkeydown=e=>{if(e.key==='Enter')$('#hits button')?.click()}}
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();quick();return}
 if(modal.open||space||!data[list].length||e.target.matches('select,input,textarea'))return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
})
const ranks=[[],[7,6,11,16,12,8,9,2,10,1],[1,3,0,15,9,13,8],[4,16,5,12,10,13],[10,0,12,13,4,7,3],[6,2,14,15,9,11,1]]
function discover(){
 main.innerHTML=`<section class="wrap page"><div class="between"><h1>Explore</h1>${btn(icon('plus')+'Add fragrance','custom()','outline')}</div>
 <input id="query" type="search" aria-label="Search fragrances" placeholder="Search fragrances, houses, perfumers or notes like iris + sandalwood" value="${escapeText(query)}">
 ${group(['All fragrances','Benchmarks','Modern picks','Hidden gems','Hot days','Cool evenings'],ranking,'setRank')}<p class="fine" id="legend"></p><div class="grid"></div></section>`
 $('#query').oninput=e=>{query=e.target.value;results()};results()
}
function setRank(i){ranking=i;discover()}
function results(){let fs=matches(query),order=ranks[ranking]
 if(ranking)fs=fs.filter(f=>order.includes(f.id)).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))
 $('#legend').textContent=fs.length+(fs.length===1?' fragrance':' fragrances')+(ranking?' · Editorial ranking, updated by selection':' · Try “bergamot + woods”')
 $('.grid').innerHTML=fs.map(f=>`<section class="entry">${btn(`<div class="shot">${ranking?'<strong>'+String(order.indexOf(f.id)+1).padStart(2,'0')+'</strong>':''}${bottle(f)}<small>${status(f.id)}</small></div><sub>${escapeText(f.house)}</sub><h3>${escapeText(f.name)}</h3>${f.accords.slice(0,3).join(' · ')}`,'details('+f.id+')','open')}${owned(f.id)?btn('View on shelf','jump('+f.id+')','outline'):btn(wanted(f.id)?'Move to owned':icon('heart')+'Add to wishlist','move('+f.id+',\''+(wanted(f.id)?'owned':'wish')+'\')','outline')}</section>`).join('')||'<p>No matches. Try fewer notes or another ranking.</p>'
}
function settings(){show(`<h2>Collection settings</h2><p>Saved in this browser on this device. Export a backup before clearing browser data.</p><div class="row">${btn('Export JSON','exportData()','dark')}<label class="outline">Import JSON<input hidden type="file" accept=".json" onchange="restore(this.files[0])"></label>${btn('Reset collection','resetData()','outline')}</div><p><a href="asset-manifest.json" download>Download image manifest</a></p><p class="fine">Studio images are generated interpretations. Bottle details can differ from retail packaging.</p>`)}
function exportData(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='folio-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function replaceData(d){let old=data;data=d;if(!save()){data=old;return}focusId=1;list='owned';layer=0;filter=query='';ranking=0;go(0)}
function resetData(){if(confirm('Replace your collection, custom entries and saved history with the starter collection?'))replaceData(seed())}
async function restore(file){if(!file)return;try{
 let d=JSON.parse(await file.text()),ids=[...d.owned,...d.wish],arr=Array.isArray
 if(d.version!==1||![d.owned,d.wish,d.starters,d.extra].every(arr)||!d.fill||!d.wear||new Set(ids).size!==ids.length||!ids.every(i=>Number.isInteger(i)&&i>=0&&(i<17+d.extra.length||catalog.some(f=>f.id===i)))||!Object.values(d.fill).every(v=>Number.isInteger(v)&&v>=0&&v<=100)||!Object.values(d.wear).every(log=>arr(log)&&log.every(e=>Number.isFinite(e.time)&&typeof e.memo==='string'))||!d.extra.every((f,i)=>f.id===17+i&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(f.photo)&&[f.name,f.type,f.house,f.nose,f.occ,f.clim,f.trail].every(s=>typeof s==='string')&&Number.isInteger(f.year)&&!f.hours&&!f.shares&&[f.x,f.y].every(Number.isFinite)&&f.notes.length===3&&f.notes.every(a=>arr(a)&&a.every(m=>Number.isInteger(m)&&materials[m]))&&f.accords.length===5&&f.accords.every(a=>Object.hasOwn(colors,a))))throw Error()
 if(confirm('Replace this collection with the imported backup?'))replaceData(d)
 }catch{toast('Invalid backup. No changes made.')}}
function custom(){
 show(`<h2>Add fragrance</h2><form><input name="name" required maxlength="60" placeholder="Fragrance name" aria-label="Name"><input name="house" required maxlength="60" placeholder="House" aria-label="House"><input name="type" required placeholder="Concentration" aria-label="Concentration"><input name="year" required type="number" min="1500" max="2100" placeholder="Launch year" aria-label="Launch year"><input name="nose" placeholder="Perfumer" aria-label="Perfumer">
 <label>Bottle photo on white<input name="photo" required type="file" accept="image/png,image/jpeg,image/webp"></label>
 ${['Top','Heart','Base'].map((v,i)=>'<label>'+v+' notes<select required multiple name="n'+i+'">'+materials.map(([n],m)=>'<option value="'+m+'">'+n+'</option>').join('')+'</select></label>').join('')}
 <p>Select five accords in order of prominence.</p><div class="row">${weights.map((w,i)=>'<select aria-label="Accord '+(i+1)+'" name="a">'+Object.keys(colors).map((a,j)=>'<option '+(i===j?'selected':'')+'>'+a+'</option>').join('')+'</select>').join('')}</div>
 ${[occasions,climates].map((arr,i)=>'<p>'+arr.map((v,j)=>'<label><input type="checkbox" name="c'+i+'" value="'+j+'" '+(!j?'checked':'')+'>'+v+'</label>').join(' ')+'</p>').join('')}
 <label>Airy to dense<input name="x" type="range" min="5" max="95"></label><label>Radiant to resinous<input name="y" type="range" min="5" max="95"></label><select name="to"><option value="owned">Owned</option><option value="wish">Wishlist</option></select><button class="dark">Save fragrance</button></form>`)
 $('form').onsubmit=async e=>{e.preventDefault();let form=new FormData(e.target),v=k=>form.get(k),accords=form.getAll('a');if(new Set(accords).size!==5)return toast('Pick five different accords.')
 try{let img=await createImageBitmap(v('photo')),canvas=document.createElement('canvas'),factor=420/Math.max(img.width,img.height);canvas.width=img.width*factor;canvas.height=img.height*factor;let ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
 let id=17+data.extra.length;data.extra.push({id,photo:canvas.toDataURL('image/jpeg',.88),name:v('name'),house:v('house'),year:+v('year'),type:v('type'),nose:v('nose')||'Uncredited',accords,notes:[0,1,2].map(i=>form.getAll('n'+i).map(Number)),x:+v('x'),y:+v('y'),clim:form.getAll('c1').join(''),occ:form.getAll('c0').join(''),trail:'Unrated'});move(id,v('to'))}catch{toast('Use a valid bottle photograph.')}}
}

window.addEventListener("resize",()=>{if(!space&&data[list].length)paint()})
