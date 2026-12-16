// Scene, portrait and foreground are separate planes in a static viewing angle.
const scenes=['星落果园','温室剪影','林间来信','星际巡航','赤霞练武场','小小探虫家','礼帽工坊','绒线梦境','踏雪寻梅','晶洞回声']
const objects=['柿子','牛油果','提灯','路锥','木偶','雏菊','礼帽','绵羊玩偶','红梅','放大镜']
const inks=['#16455a','#286148','#10605e','#24478a','#9f2a28','#2b6351','#713735','#8e446f','#452750','#12617f']
let angle=0,gloss=true,expanded=false,paired=false
function sceneCard(i,preview=false){
 const [name,,,system]=people[i]
 const art='depth/'+i+'-'
 const heading='<span class="heading"><b>'+name+'</b><small>'+system+' ✦ '+String(i+1).padStart(3,'0')+'</small></span>'
 return '<div class="prism" style="--ink:'+inks[i]+'" role="img" aria-label="'+name+' · '+scenes[i]+'"><div class="window">'+
 ['landscape','figure','prop'].map((layer,j)=>'<img '+(preview?'loading="lazy" ':'')+'alt="" class="'+layer+'" src="'+art+(j?layer:'scene')+'.webp">').join('')+
 '<i class="rainbow"></i></div>'+heading+'<span class="title">✧　'+scenes[i]+'　✧</span><i class="bezel"></i></div>'
}
function depthDetail(i){
 current=i
 const [name,en,job,area,birth]=people[i]
 show(name+' · '+scenes[i],'<div class="detail depthview"><div class="prints">'+sceneCard(i)+sceneCard(i)+'</div><section><small>'+area+'　/　'+en+'</small><h2>'+name+'</h2><p>'+job+'　·　生日 '+birth+'</p>'+
 '<div class="views" role="group" aria-label="观察角度">'+['左视','正面','右视'].map((v,j)=>'<button data-angle="'+(j-1)+'">'+v+'</button>').join('')+'<button id="compare">对照</button></div>'+
 '<div class="tools"><button id="separate"></button><button id="light"></button><button id="print">看印花卡</button></div>'+
 '<p id="layers"></p><div class="actions"><button id="prev">‹ 上一张</button><button id="next">下一张 ›</button></div></section></div>','depth')
 applyDepth()

}
function applyDepth(){
 const el=$('.depthview .prism')
 $('.depthview').classList.toggle('paired',paired)
 el.style.setProperty('--v',paired?-1:angle)
 el.nextElementSibling.style.setProperty('--v',1)
 el.nextElementSibling.classList.toggle('plain',!gloss)
 $('#compare').setAttribute('aria-pressed',paired)
 el.classList.toggle('plain',!gloss)
 el.classList.toggle('exploded',expanded)
 panel.querySelectorAll('[data-angle]').forEach(btn=>btn.setAttribute('aria-pressed',!expanded&&!paired&&Number(btn.dataset.angle)===angle))
 $('#separate').textContent=expanded?'合层':'拆层'
 $('#light').textContent=gloss?'关闭闪光':'开启闪光'
 $('#layers').textContent=paired?'左视图和右视图并排展示。比较'+objects[current]+'、人物和背景的位置。':expanded?'左上是场景，右侧是人物，左下是'+objects[current]+'。':'切换三个定格视角，看看近处的'+objects[current]+'和远处的景物相隔多远。'
}
function openNeighbor(i){
 if(i===0)special()
 else depthDetail(i)
}
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button')
 if(!btn)return
 if(btn.dataset.depth!==undefined){paired=false;angle=0;expanded=false;openNeighbor(+btn.dataset.depth)}
 else if(btn.dataset.angle!==undefined){paired=false;expanded=false;angle=+btn.dataset.angle;applyDepth()}
 else if(btn.id==='separate'){paired=false;expanded=!expanded;applyDepth()}
 else if(btn.id==='compare'){paired=!paired;expanded=false;applyDepth()}
 else if(btn.id==='light'){gloss=!gloss;applyDepth()}
 else if(btn.id==='print')detail(current,picks[current])
 else if(btn.id==='toDepth')depthDetail(current)
})
