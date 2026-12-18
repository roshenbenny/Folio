// Treat the momentum tail as part of the originating wheel gesture.
function wheelLatch(step){
 let last=-Infinity,locked=false,total=0
 return e=>{
  if(e.ctrlKey||e.metaKey)return
  const raw=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  if(!raw)return
  e.preventDefault()
  if(e.timeStamp-last>245){locked=false;total=0}
  last=e.timeStamp
  if(locked)return
  total+=raw*(e.deltaMode===1?16:e.deltaMode===2?500:1)
  if(Math.abs(total)>=6){locked=true;step(Math.sign(total))}
 }
}
// The image provides the front texture and a horizontal silhouette per scanline.
// Render the visible front and return face of a shallow solid under a fixed key.
function buildGlass(img){
 const el=img.parentNode,w=img.naturalWidth,h=img.naturalHeight
 if(!w||!el||el.glass)return
 const canvas=document.createElement('canvas'),pad=Math.ceil(w*.23)
 canvas.width=w+2*pad;canvas.height=h
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(img,0,0)
 let src
 try{src=ctx.getImageData(0,0,w,h).data}catch{return}
 const edges=[]
 for(let y=0;y<h;y++){
  const white=x=>{const k=(y*w+x)*4;return src[k+3]<60||Math.min(src[k],src[k+1],src[k+2])>237}
  let l=0,r=w-1
  while(l<w&&white(l))l++
  while(r>l&&white(r))r--
  edges.push([l,r])
 }
 canvas.className='glass';canvas.setAttribute('aria-hidden','true')
 canvas.style.width=(canvas.width/w*100)+'%'
 el.append(canvas)
 const buffer=ctx.createImageData(canvas.width,h),out=buffer.data
 let previous=null
 el.glass=angle=>{
  const key=Math.round(angle*60)
  if(previous===key)return
  previous=key
  const yaw=key/60,cos=Math.cos(yaw),sin=Math.sin(yaw),dir=sin<0?-1:1
  out.fill(0)
  for(let y=0;y<h;y++){
   const [left,right]=edges[y],span=right-left
   if(span<1)continue
   const center=pad+(left+right)*.5,side=span*Math.abs(sin)*(span<w*.58?.19:.34)
   const front=span*cos,offset=center-dir*(front+side)/2
   for(let j=0;j<=front+side;j++){
    const back=j>front,u=back?(j-front)/Math.max(1,side):j/front
    const tex=back?1-(.04+.115*u):u
    const k=(y*w+Math.round(dir>0?left+tex*span:right-tex*span))*4
    const dest=(y*canvas.width+Math.round(offset+dir*j))*4
    const x=dir>0?u:1-u
    const glint=Math.max(0,1-Math.abs(x-(.125+sin*.22+y/h*.032))*18)
    const falloff=Math.max(0,1-Math.abs(x-.85)*7)
    const light=back?(dir>0?.69:.84)+.09*u:1.04-.105*x-.055*Math.abs(sin)
    const shine=back?10+34*Math.max(0,1-u*8):glint*glint*29+falloff*6
    for(let k2=0;k2<3;k2++)out[dest+k2]=src[k+k2]*light+shine*(1-.065*k2)
    out[dest+3]=src[k+3]
   }
  }
  ctx.putImageData(buffer,0,0)
 }
 el.glass(el.yaw||0);el.classList.add('lit')
}
document.addEventListener('load',e=>{if(e.target.matches?.('.flask > img'))buildGlass(e.target)},true)

function finishControl(id){
 return empty(id)?btn('Finished · Refill','refill('+id+')','finish'):btn('Mark as empty','finish('+id+')','finish')
}
function relatives(f){
 const sources=new Set(f.notes.flat()),seen=new Set([f.id,...data.owned])
 const matches=all().filter(b=>!seen.has(b.id)).map(b=>{
  const shared=[...new Set(b.notes.flat())].filter(n=>sources.has(n))
  const families=b.accords.filter(a=>f.accords.includes(a))
  const material=shared.length/(Math.sqrt(sources.size*new Set(b.notes.flat()).size)||1)
  const affinity=families.reduce((s,a)=>s+(5-f.accords.indexOf(a))*(5-b.accords.indexOf(a)),0)/55
  const close=1-Math.hypot(f.x-b.x,f.y-b.y)/140
  return {b,score:material*.48+affinity*.37+close*.15,why:shared.slice(0,2).map(i=>materials[i][0]).concat(families).slice(0,2)}
 }).sort((a,b)=>b.score-a.score)
 let houses=new Set(),items=[]
 for(const {b,why} of matches){
  if(houses.has(b.house)||!why.length)continue
  houses.add(b.house)
  items.push(btn(bottle(b)+'<span><sub>'+escapeText(b.house)+'</sub><strong>'+escapeText(b.name)+'</strong><small>'+why.join(' · ')+(wanted(b.id)?' · Wishlist':'')+'</small></span>','details('+b.id+')','match'))
  if(items.length===3)break
 }
 return items.length?'<section class="relatives"><h2>In the same vein</h2><div>'+items.join('')+'</div></section>':''
}
