const $=id=>document.querySelector(id), modal=$('dialog'), panel=$('#inside')
const finishes=['星轨烫金','海风邮票','糖晶彩窗']
const captions=['沿着金线绕行一圈，看看谁把自己的星系和生日藏进了星轨。','卡角有一枚生日邮戳。顺着邮票上的星系名，把信寄去友邻的家乡。','彩窗把光分成细小的糖晶，名字下方印着这位友邻的卡册编号。']
const picks=[0,1,0,2,1,2,1,2,0,0]
let region='全部',current=0,edition=0,view=''
const url=(i,e)=>'cards/'+i+'-'+e+'.webp'
function render(){
 const phrase=$('input').value.trim().toLowerCase()
 const setting=Number($('select').value)
 $('#regions').innerHTML=['全部','禾夏','塔法','诺森'].map(t=>'<button aria-pressed="'+(t===region)+'">'+t+'</button>').join('')
 $('#grid').innerHTML=people.map(([name,en,job,s],i)=>{
 if((region!=='全部'&&region!==s)||![name,en,job,s].join(' ').toLowerCase().includes(phrase))return ''
 let e=setting<0?picks[i]:setting
 if(setting===-2)return '<button data-depth="'+i+'">'+(i?sceneCard(i,true):'<img loading="lazy" src="cards/0-0.webp" alt="星落果园">')+'<span>'+name+'<small>'+(i?'三视角':'可拖动')+'</small></span></button>'
 return '<button data-card="'+i+'" data-style="'+e+'"><img loading="lazy" src="'+url(i,e)+'" alt="'+name+' · '+finishes[e]+'"><span>'+name+'<small>'+job+'</small></span></button>'
 }).join('')
 $('#empty').hidden=!!$('#grid').childElementCount
}
function show(title,content,kind){
 view=kind
 modal.setAttribute('aria-label',title)
 panel.innerHTML=content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function detail(i,e){
 current=i;edition=e
 const [name,en,job,area,birthday]=people[i]
 show(name,'<div class="detail"><img src="'+url(i,e)+'" alt="'+name+finishes[e]+'"><section><small>'+area+'　/　'+en+'</small><h2>'+name+'</h2><p>'+job+'　·　生日 '+birthday+'</p><div class="styles">'+finishes.map((v,j)=>'<button data-finish="'+j+'" aria-pressed="'+(e===j)+'">'+v+'</button>').join('')+'</div><p id="caption">'+captions[e]+'</p><div class="actions"><button id="prev">‹ 上一张</button><button id="next">下一张 ›</button>'+(i===0?'<button id="special" class="action">互动卡</button>':'<button id="toDepth" class="action">分层卡</button>')+'</div></section></div>','detail')
}
function special(){show('云果 · 星落果园','<iframe title="云果分层互动卡" src="orchard.html"></iframe>','play')}
function step(dir){
 let ids=[...document.querySelectorAll('#grid button')].map(b=>Number(b.dataset.card??b.dataset.depth))
 if(!ids.includes(current)||ids.length<2)ids=people.map((_,i)=>i)
 if(view==="depth"){ids=ids.filter(Boolean);depthDetail(ids[(ids.indexOf(current)+dir+ids.length)%ids.length]);return}
 detail(ids[(ids.indexOf(current)+dir+ids.length)%ids.length],edition)
}
$('#regions').onclick=e=>{if(e.target.matches('button')){region=e.target.textContent;render();[...$('#regions').children].find(el=>el.textContent===region).focus({preventScroll:true})}}
$('input').oninput=$('select').onchange=render
$('#reset').onclick=()=>{region='全部';$('input').value='';render()}
$('#play').onclick=special
$('#info').onclick=()=>show('关于卡册','<section class="note"><h2>这本卡册</h2><p>这里收录了 10 位友邻的 30 张静态卡面、幻雪和纳蕾娜的两张特写纪念票。九位友邻的分层特写可切换三个定格视角，拆开查看场景、人物与道具。选择「看印花卡」可比较三款印花。</p><p>云果还有一张「星落果园」互动特别卡。移动鼠标或用手指拖动，看果实和藤架错开。点「拆层」能看清画面里的每一层。</p><p>本站是非官方同人作品。角色与游戏美术归原权利人所有，卡名、编号与装饰数值为同人设计。海湾背景、九幅场景和果园补绘使用了 AI 辅助创作。</p><p><a href="https://wiki.biligame.com/xbgd/友邻图鉴" target="_blank" rel="noopener">立绘及资料来源 · BWIKI ↗</a>　<a href="https://github.com/Shiaoming123/petit-planet-cards/blob/main/NOTICE.md">素材许可</a></p></section>','info')
document.addEventListener('click',event=>{
 const b=event.target.closest('button')
 if(!b)return
 const {card,style,finish}=b.dataset
 if(card!==undefined){expanded=false;paired=false;angle=0;detail(+card,+style)}
 if(finish!==undefined){detail(current,+finish);panel.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 if(b.id==='special')special()
 if(['prev','next'].includes(b.id)){step(b.id==='prev'?-1:1);$('#'+b.id).focus({preventScroll:true})}
 if(b.id==='close')modal.close()
})
modal.addEventListener('close',()=>{if(!modal.open){panel.replaceChildren();view=''}})
modal.addEventListener('keydown',e=>{if(['detail','depth'].includes(view)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1);$('#close').focus()}})
modal.onclick=e=>{if(e.target===modal)modal.close()}
render()

document.querySelectorAll('.fan button').forEach(b=>b.innerHTML=sceneCard(+b.dataset.depth))
$('#sky').onclick=()=>{const night=document.body.classList.toggle('night');$('#sky').textContent=night?'☀ 晴昼':'☾ 星夜'}
