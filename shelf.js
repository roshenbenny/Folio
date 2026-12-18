function notePreview(f){
 return '<div class="pyramid">'+f.notes.map((indices,j)=>{
   const label=['Top','Heart','Base'][j]
   const item=m=>btn('<img src="assets/ingredients/'+m+'.webp" alt=""><span>'+materials[m][0]+'</span>','shared('+m+')','gem')
   const limit=indices.length>4?3:4
   const more=indices.length>4?btn('+'+(indices.length-limit),'showLayer('+f.id+','+j+')','moreNotes','Show all '+label.toLowerCase()+' notes'):''
   return '<div class="tier"><strong>'+label+'<span> notes</span></strong><div>'+indices.slice(0,limit).map(item).join('')+more+(indices.length?'':'<em>Undisclosed</em>')+'</div></div>'
 }).join('')+'</div>'
}
function showLayer(id,j){
 const f=get(id)
 show('<div class="eyebrow">'+escapeText(f.name)+'</div><h2>'+['Top','Heart','Base'][j]+' notes</h2>'+notes(f,j+1))
}
function credit(f){return f.nose?'<p class="nose">by '+escapeText(f.nose)+'</p>':''}
function edition(f){return [f.type,f.year].filter(Boolean).map(escapeText).join(' &nbsp;·&nbsp; ')}
function sourceLinks(f){
 if(!f.reference)return ''
 return '<h3>Fragrance references</h3><p>Selected notes and accords. Wear scores, where available, reflect Parfumo community ratings. Climate and occasion suggestions are based on accord families.</p><div class="row">'+[f.reference,f.second].filter(Boolean).map(url=>'<a href="'+url+'" target="_blank" rel="noreferrer">'+new URL(url).hostname.replace('www.','')+'</a>').join('')+'</div>'
}
// Composite each image against the cabinet without tinting the label or showing the rear brass rim through it.
const mattes=new Map()
function ground(img){
 if(!img.naturalWidth||img.closest('.mirror')||!img.closest('#ring'))return
 try{
 let mask=mattes.get(img.src)
 if(!mask){
 const c=document.createElement('canvas'),w=c.width=img.naturalWidth,h=c.height=img.naturalHeight,ctx=c.getContext('2d')
 ctx.drawImage(img,0,0)
 const pixels=ctx.getImageData(0,0,w,h),rgba=pixels.data
 for(let y=0;y<h;y++){
  for(let edge of [0,w-1]){
   const step=edge===0?1:-1
   for(let x=edge;x>=0&&x<w;x+=step){
    const k=4*(w*y+x),threshold=Math.min(rgba[k],rgba[k+1],rgba[k+2])
    if(threshold<215)break
    rgba[k+3]=Math.max(0,(248-threshold)*7)
   }
  }
 }
 ctx.putImageData(pixels,0,0)
 mask='url('+c.toDataURL()+')'
 if(mattes.size>40)mattes.clear()
 mattes.set(img.src,mask)
 }
 img.style.maskImage=mask
 img.classList.add('grounded')
 }catch{} // Local file readers can restrict canvas access. The white matte blends into the display in that case.
}
document.addEventListener('load',e=>{if(e.target.matches?.('.flask > img'))ground(e.target)},true)
const effects=['bitter citrus peel','juicy red citrus','a grassy tea accent','milky wood','a soft skin-like texture','anise and crushed herbs','a grapefruit-like tingle','dry, earthy roots','a cedar-like grain','a peony effect','peppery wood','dark earthy depth','a mineral warmth','white floral sweetness','cool cosmetic powder','resinous warmth','soft violet powder','a rosy pepper bite','green lemon zest','pungent warmth','a plush floral texture','a sharp spice accent','a minty edge','herbal bitterness','toasted spice','a balsamic sweetness','a vanillic warmth','a supple leather texture','smoky resin','a creamy sweetness','an animalic warmth','a fresh spicy bite','a dry wood grain','a soft powder effect','bitter orange blossom','cool aromatic herbs','watery fruit','musky softness','sweet citrus peel','a bitter citrus edge','a mineral spark','sharp citrus oil','a cool green rush','ripe milky fruit','green sap','a cool spice accent','a metallic warmth','radiant white petals','cool evergreen woods','a citrus-like spice','a dry reedy texture','a resinous pine accent','a light wood grain','juicy citrus peel','a toasted almond warmth','a pine-like herbal note','a tart floral bite','a smoky wood grain','a spicy warmth','a roasted sweetness','smouldering wood','a cured-leaf bitterness','a trail of cool smoke','a spiced wood warmth']
function archiveNote(m,j){return ['Opens with ','Adds ','Leaves '][j]+effects[m]+'.'}
