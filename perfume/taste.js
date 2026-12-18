function shares(fs){
 let s={}
 fs.forEach(f=>f.accords.forEach((a,i)=>s[a]=(s[a]||0)+proportions(f)[i]/fs.length))
 return Object.entries(s).sort((a,b)=>b[1]-a[1])
}
function radar(own,both){
 let axes=['Woody','Fresh','Citrus','Green','Floral','Powdery','Spicy','Amber'],p=(i,r)=>[190+Math.sin(Math.PI*i/4)*r,150-Math.cos(Math.PI*i/4)*r]
 let poly=(val,style)=>'<polygon points="'+axes.map((a,i)=>p(i,val(a))).join(' ')+ '" '+style+'/>'
 let scale=Math.max(20,...own.concat(both).map(e=>e[1]))
 let line=(s,sty)=>poly(a=>(Object.fromEntries(s)[a]||0)*111/scale,sty)
 return `<svg class="radar" viewBox="0 0 380 300" role="img" aria-label="Accord strength by family"><g stroke="#d7d0c2" fill="none">${[1,2,3,4].map(i=>poly(()=>i*28,'')).join('')}${axes.map((a,i)=>'<path d="M190 150L'+p(i,112)+'"/>').join('')}</g>${line(own,'stroke="#526b59" stroke-width="2" fill="#748b6950"')}${include?line(both,'stroke="#ac592f" stroke-width="2" stroke-dasharray="5 4" fill="#dc8b521c"'):''}${axes.map((a,i)=>'<text x="'+p(i,136)[0]+'" y="'+(p(i,136)[1]+5)+'" text-anchor="middle">'+a+'</text>').join('')}</svg>`
}
function scope(i){include=!!i;taste()}
function coverage(fs,i,j){return fs.filter(f=>!empty(f.id)&&f.occ.includes(i)&&f.clim.includes(j))}
function selection(ids,title){show('<h2>'+title+'</h2>'+ids.map(id=>smallRow(get(id))).join(''))}
function taste(){
 let fs=data.owned.concat(include?data.wish:[]).map(get),s=shares(fs),top=s[0]?.[0],freq={},gap,heat='<div></div>'+climates.map(c=>'<span>'+c+'</span>').join('')
 fs.forEach(f=>[...new Set(f.notes.flat())].forEach(m=>freq[m]=(freq[m]||0)+1))
 occasions.forEach((o,i)=>{heat+='<span>'+o+'</span>';climates.forEach((c,j)=>{
 let picks=coverage(fs,i,j),candidates=coverage(all().filter(f=>!fs.includes(f)),i,j)
 if(!picks.length&&!gap&&candidates.length)gap=[candidates[0],c+' · '+o]
 let ids=(picks.length?picks:candidates).map(f=>f.id)
 heat+=`<button style="background:${picks.length?'rgba(112,138,101,'+Math.min(.62,picks.length*.13)+')':'#f8e6da'}" onclick="${ids.length?'selection(['+ids+'],\''+c+' · '+o+(picks.length?'':' picks')+'\')':'custom()'}">${picks.length||'Gap'}</button>`})})
 let pool=all().filter(f=>!fs.includes(f)&&!empty(f.id)&&f!==gap?.[0]),match=pool.sort((a,b)=>score(b)-score(a))[0]
 function score(f){return f.accords.reduce((r,a,i)=>r+(Object.fromEntries(s)[a]||0)*proportions(f)[i],0)}
 const bridge=(f,label,reason)=>f?'<div><h3>'+label+'</h3><p>'+reason+'</p>'+smallRow(f)+'</div>':''
 main.innerHTML=`<section class="wrap page"><div class="between"><h1>Taste Map</h1>${group(['Owned only','Owned + wishlist'],+include,'scope')}</div><p>Finished bottles inform taste. Coverage excludes them.${include?' Wishlist picks count toward projected coverage.':''}</p>
 <div class="split"><section><h2>Accord balance</h2>${radar(shares(data.owned.map(get)),s)}<p>━━ Owned ${include?'<em>┄┄ Combined</em>':''}</p></section>
 <section><h2>Taste compass</h2><div class="compass"><span>Radiant</span><span>Resinous</span><span>Airy</span><span>Dense</span>${fs.map((f,i)=>`<button style="left:${f.x}%;top:${f.y}%" class="${wanted(f.id)?'wished':''}" title="${escapeText(f.name)}" aria-label="${escapeText(f.name)}" onclick="details(${f.id})">${i+1}</button>`).join('')}</div><p>● Owned ${include?'<em>◯ Wishlist</em>':''}</p></section></div>
 <div class="key">${fs.map((f,i)=>btn(i+1+' · '+escapeText(f.name),'details('+f.id+')',wanted(f.id)?'wish':'')).join('')}</div>
 <h2>Accord share</h2><div class="share">${s.map(([a,p])=>`<div style="flex:${p};background:${colors[a]}"></div>`).join('')}</div><div class="key">${s.map(([a,p])=>`<span><b style="color:${colors[a]}">●</b> ${a} ${p.toFixed(1)}%</span>`).join('')}</div><p class="fine">Each bottle has equal weight. Shares estimate the prominence of five accords per fragrance. The radar compares eight families on a shared relative scale.</p>
 <h2>Recurring notes</h2><div class="notes">${Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([m,count])=>btn(`<div class="crop"><img src="assets/ingredients/${m}.webp" alt=""><small>${count} of ${fs.length}</small></div><h3>${materials[m][0]}</h3><span class="tag">${materials[m][1]}</span>`,'shared('+m+')','note')).join('')}</div>
 <div class="split"><section><h2>Rotation coverage</h2><div class="heat">${heat}</div><p class="fine">Select a count for bottles or a gap for suggestions.</p></section><section><h2>What to try next</h2>${bridge(match,'Stay close',match?.accords.filter(a=>s.some(([b])=>a===b)).slice(0,3).join(' · ')||'Try a new family')}${gap?bridge(gap[0],'Fill a gap',gap[1]):'<p>No additional matches for open slots in the catalog.</p>'}</section></div></section>`
}
