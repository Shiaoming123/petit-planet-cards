const viewIcons={
  inspect:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  layer:'<path d="m12 3 10 5-10 5L2 8Z M2 12l10 5 10-5M2 16l10 5 10-5"/>',
  gloss:'<path d="M11 3Q12 11 20 12Q12 13 11 21Q10 13 2 12Q10 11 11 3ZM19 2v6m-3-3h6"/>',
  auto:'<path d="M8 5v14l12-7Z"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
  back:'<path d="M4 12h16M11 5l-7 7 7 7"/>',
  hide:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>'
}
const icon=key=>svg(viewIcons[key])
const tool=(id,label,symbol,active)=>'<button id="'+id+'"'+(active===undefined?'':' aria-pressed="'+active+'"')+'>'+icon(symbol)+label+'</button>'
const square=(id,label,symbol)=>'<button id="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(symbol)+'</button>'
const modes=['free','left','center','right','pair']
const layerNames=['分开展示','背景','人物','道具']
const captions=[
  '星轨绕着友邻的日常，卡底刻着职业和生日。',
  '找找右下角的邮戳，盖章那天正好是友邻的生日。',
  '转转卡片，让彩窗的光落在名字旁的小徽记上。',
  '沿着画窗向里看，近处的道具和远处的景物会错开。',
  '看一看名字旁的专属徽章。HP 和编号是同人设计。'
]
let view=null,engine=null,inspection=null,opener=null,sourceHash='',gloss=true
const ticketMode=()=>view.kind==='ticket'
function disposeStage() {
  engine?.destroy()
  inspection?.destroy()
  engine=inspection=null
}
function startViewer(data,from) {
  field.suspend(true)
  opener=from
  sourceHash=location.hash.match(/^#(ticket|card)\//)?(data.kind==='ticket'?'#ticket':'#album'):location.hash
  view={mode:'free',layer:0,immersive:false,...data}
  showPanel()
}
function openCard(i,e,ids,from) {startViewer({kind:'card',i,e,ids},from)}
function openTicket(i,side,from) {startViewer({kind:'ticket',i,side,ids:[0,1]},from)}
function openNote(from) {startViewer({kind:'note'},from)}
function note() {
  return '<section class="note"><h2>这本卡册</h2>'+
    '<p>10 位友邻各有 5 种卡面。移动鼠标或拖动竖卡，看近处的道具、友邻和远处的景物错开。手机可点「开启体感」随倾斜转动，方向数据只在本机使用。用「拆层」单独看每一层，或用「对照」比较左右视角。</p>'+
    '<p>幻雪和纳蕾娜各有一张双面镭射票。点「沉浸检视」可以放大，用双指或滚轮缩放。左右方向键换卡，Esc 返回。下载可选 WebP、双目 HEIC 或左右眼 JPG。</p>'+
    '<p>这是非官方同人作品。原作角色与游戏美术归原权利人所有。卡名、票面、徽记和 HP 为同人设计，海湾及场景补绘使用了 AI 辅助创作。</p>'+
    '<p><a href="https://wiki.biligame.com/xbgd/友邻图鉴" target="_blank" rel="noopener">友邻资料 · BWIKI ↗</a>　<a href="https://github.com/Shiaoming123/petit-planet-cards/blob/main/NOTICE.md" target="_blank" rel="noopener">素材与字体许可 ↗</a></p></section>'
}
function openSaveSheet() {
  const {i,e,side}=view
  const sheet=$('#save-sheet')
  const ticket=ticketMode()
  const name=ticket?tickets[i].name+' · 镭射票':faceName(i,e)
  const formats=[['webp',ticket?'高清票面':'高清卡面','WebP'],['heic','空间照片','HEIC · 实验版'],['jpg','左右眼立体图','SBS JPG']]
  const sides=ticket?(side===2?[0,1]:[side]):[0]
  const row=(n,ext,label,fmt)=>{
    const poster=ticket?ticketFile(i,n===1):cardFile(i,e)
    const target=ext==='webp'?poster:poster.replace('cards/','stereo/').replace('.webp','.'+ext)
    const file=name+(ticket?' · '+sideNames[n]:'')+' · '+label+'.'+ext
    return '<a href="'+target+'" download="'+file+'">'+icon('save')+'<strong>'+label+'</strong><small>'+fmt+'</small></a>'
  }
  sheet.innerHTML='<section><div class="save-title"><h3 id="save-title">保存'+(ticket?'票面':'闪卡')+'</h3><button id="save-close" aria-label="关闭下载">×</button></div><p>'+name+'</p>'+
    sides.map(n=>'<div class="file-list">'+(ticket?'<b>'+sideNames[n]+'</b>':'')+formats.map(f=>row(n,...f)).join('')+'</div>').join('')+
    '<p class="save-note">'+(ticket?'纸面、纹章与插画有轻微的立体落差。':'保存当前款式的正面构图。')+'空间 HEIC 包含左右两幅图，部分设备仅显示单眼画面。SBS 适合支持左右格式的 3D 查看器。</p></section>'
  sheet.onclick=event=>{ if(event.target===sheet||event.target.closest('#save-close'))sheet.close() }
  sheet.showModal()
}
function paging() {
  const {i,ids}=view
  const n=ids.indexOf(i)+1
  if(ids.length<2)return ''
  return '<div class="paging">'+square('prev','上一张','prev')+'<span>'+String(n).padStart(2,'0')+' / '+String(ids.length).padStart(2,'0')+'</span>'+square('next','下一张','next')+'</div>'
}
function cardControls(){
  const {i,e,mode,layer}=view
  const [name,en,job,place,birth]=people[i]
  const split=mode==='split',auto=mode==='auto'
  return '<div class="bio"><small>'+place+'　/　'+en+'</small><h2>'+name+'</h2><p>'+job+'　·　生日 '+birth+'</p></div>'+
   '<div class="choices" role="group" aria-label="切换款式">'+
     buttonGroup(shelfOrder,shelfOrder.map(n=>editions[n]),e,'finish')+'</div>'+
   '<div class="angles" role="group" aria-label="'+(split?'选择图层':'观察角度')+'">'+
    (split?buttonGroup([0,1,2,3],layerNames,layer,'layer'):buttonGroup(modes,['随动','左视','正面','右视','对照'],mode,'mode'))+'</div>'+
   '<div class="tools">'+tool('split',split?'合层':'拆层','layer',split)+tool('gloss','闪光','gloss',gloss)+
    (reduced.matches?'':tool('auto',auto?'暂停':'自动',auto?'pause':'auto',auto))+
    (tilt.available?'<button data-sense>体感</button>':'')+'</div>'+
   '<p class="explain" role="status">'+(split?['分层查看背景、人物和'+objects[i]+'。','背景层。原画中被角色挡住的部分经过补绘或柔化填充。','人物和随身物一起移动。','前景道具 · '+objects[i]][layer]:
      mode==='pair'?'左视与右视并排。留意'+objects[i]+'相对人物的位置。':mode==='free'?'拖动卡面查看视差。'+captions[e]:auto?'卡片正在自动转动，按住卡面可以接管角度。':'已定格视角。选择「随动」继续拖动。')+'</p>'
}
function ticketControls(){
  const {i,side}=view,t=tickets[i]
  return '<div class="bio"><small>星海纪念票　/　0'+(i+1)+'</small><h2>'+t.name+'</h2><p>'+t.theme+'</p></div>'+
   '<div class="angles" role="group" aria-label="切换票面">'+buttonGroup([0,1,2],['正面','背面','双面对照'],side,'face')+'</div>'+
   '<div class="tools">'+tool('gloss','镭射光','gloss',gloss)+
    (tilt.available?'<button data-sense>体感</button>':'')+'</div>'
}
function inspectControls() {
  const {i,e,side}=view
  const title=ticketMode()?tickets[i].name+' · '+sideNames[side]:faceName(i,e)
  return '<div class="inspect-bar">'+tool('back','返回','back')+'<span>'+title+'</span>'+square('hide','收起控制栏','hide')+'</div>'+
   '<div class="zoom-bar">'+square('minus','缩小','minus')+'<button id="resetZoom" title="复位缩放" aria-label="复位缩放">100%</button>'+square('plus','放大','plus')+
   (ticketMode()?'<button id="turn">'+(side===2?'看正面':side?'看正面':'看背面')+'</button>':tool('gloss','闪光','gloss',gloss))+'</div>'
}
function showPanel(focusId) {
  disposeStage()
  const {kind,immersive,i,e}=view
  const isNote=kind==='note'
  const title=isNote?'关于卡册':ticketMode()?tickets[i].name+' · '+tickets[i].theme:faceName(i,e)
  modal.setAttribute('aria-label',title)
  modal.className=kind+(immersive?' immersive':'')+(view.mode==='pair'?' paired':'')+
    (ticketMode()&&view.side===2?' both':'')
  $('#close').hidden=immersive
  panel.innerHTML=isNote?note():
    '<div id="viewport"><div id="board"></div></div>'+
    (immersive?inspectControls():'<section class="settings">'+(ticketMode()?ticketControls():cardControls())+
      '<div class="commands">'+tool('inspect','沉浸检视','inspect')+tool('save','保存图片','save')+'</div>'+paging()+'</section>')
  if(!modal.open)modal.showModal()
  tilt.buttons()
  modal.scrollTop=0
  if(!isNote) {
    prepareStage()
    const url='#'+kind+'/'+i+'/'+(ticketMode()?view.side:e)
    if(location.hash!==url)history.replaceState(null,'',url)
  }
  const focus=focusId?panel.querySelector(focusId):null
  ;(focus||$(immersive?'#back':'#close')).focus({preventScroll:true})
}
function prepareStage(){
  const {i,e,mode,layer,immersive,side}=view
  const board=$('#board')
  board.className=gloss?'':'plain'
  if(ticketMode()) {
    for(const n of side===2?[0,1]:[side])board.append(ticketFace(i,n===1))
    board.classList.add('draggable')
    engine=motion(board,[...board.children])
  } else {
    const first=makeCard(i,e)
    board.append(first)
    if(mode==='pair') {
      const second=makeCard(i,e)
      pointFace(first,-1);pointFace(second,1)
      board.append(second)
    } else if(mode==='split') {
      first.classList.add('exploded','part-'+layer)
      if(!layer)first.insertAdjacentHTML('beforeend','<span class="layer-bg">背景</span><span class="layer-person">人物</span><span class="layer-near">'+objects[i]+'</span>')
    } else if(mode==='auto'||mode==='free') {
      board.classList.add('draggable')
      engine=motion(board,first,{auto:mode==='auto'})
    } else pointFace(first,{left:-1,center:0,right:1}[mode])
    board.addEventListener('missingplane',()=>{
      const explain=$('.explain')
      if(explain)explain.textContent='部分图层加载失败，当前为平面预览。请重新打开卡片。'
    },{once:true})
  }
  if(tilt.active&&mode==='free')engine?.fromDevice(...tilt.pose)
  if(immersive)inspection=inspector($('#viewport'),board)
}
function step(delta) {
  const {i,ids}=view
  if(ids.length<2)return
  view.i=ids[(ids.indexOf(i)+delta+ids.length)%ids.length]
  showPanel(view.immersive?'#back':delta>0?'#next':'#prev')
}
function returnDetail() {
  view.immersive=false
  showPanel('#inspect')
}
function hideUI() {
  const hidden=modal.classList.toggle('quiet')
  const label=hidden?'显示控制栏':'收起控制栏'
  $('#hide').setAttribute('aria-label',label)
  $('#hide').title=label
}
function setGloss() {
  gloss=!gloss
  $('#board').classList.toggle('plain',!gloss)
  $('#gloss').setAttribute('aria-pressed',String(gloss))
}
modal.addEventListener('click',ev=>{
  if(ev.target===modal){if(!view.immersive)modal.close();return}
  const b=ev.target.closest('button')
  if(!b)return
  const {mode,finish,face,layer}=b.dataset
  if(finish!==undefined){view.e=+finish;showPanel('[data-finish="'+finish+'"]');return}
  if(mode!==undefined){view.mode=mode;showPanel('[data-mode="'+mode+'"]');return}
  if(layer!==undefined){view.layer=+layer;showPanel('[data-layer="'+layer+'"]');return}
  if(face!==undefined){view.side=+face;showPanel('[data-face="'+face+'"]');return}
  switch(b.id) {
    case 'close':modal.close();break
    case 'save':openSaveSheet();break
    case 'prev':step(-1);break
    case 'next':step(1);break
    case 'gloss':setGloss();break
    case 'auto':view.mode=view.mode==='auto'?'free':'auto';showPanel('#auto');break
    case 'split':view.mode=view.mode==='split'?'free':'split';view.layer=0;showPanel('#split');break
    case 'inspect':view.immersive=true;showPanel('#back');break
    case 'back':returnDetail();break
    case 'hide':hideUI();break
    case 'plus':inspection.scaleBy(1.4);break
    case 'minus':inspection.scaleBy(1/1.4);break
    case 'resetZoom':inspection.reset();break
    case 'turn':view.side=view.side===0?1:0;showPanel('#turn');break
  }
})
modal.addEventListener('cancel',ev=>{
  if(view?.immersive){ev.preventDefault();returnDetail()}
})
modal.addEventListener('keydown',ev=>{
  if(!view||view.kind==='note'||ev.ctrlKey||ev.metaKey||ev.altKey)return
  const k=ev.key
  if(k==='ArrowRight'||k==='ArrowLeft'){ev.preventDefault();step(k==='ArrowRight'?1:-1)}
  if(!view.immersive)return
  if(['+','=','-','0','h','H'].includes(k)) {
    ev.preventDefault()
    if(k==='0')inspection.reset()
    else if(k.toLowerCase()==='h')hideUI()
    else inspection.scaleBy(k==='-'?1/1.4:1.4)
  }
})
modal.addEventListener('close',()=>{
  if(modal.open)return
  disposeStage()
  panel.replaceChildren()
  if(view?.kind!=='note')history.replaceState(null,'',sourceHash||location.pathname+location.search)
  view=null
  field.suspend(false)
  if(opener?.isConnected)opener.focus({preventScroll:true})
})
reduced.addEventListener('change',()=>{
  if(!modal.open||view?.kind!=='card')return
  if(reduced.matches&&view.mode==='auto')view.mode='free'
  showPanel()
})


// Full-window inspection. At 100% the card follows the pointer. Zooming
// suspends tilt so a single drag can only move the magnified artwork.
function inspector(viewport,board) {
  const active=new Map(),events=new AbortController()
  const on=(event,fn)=>viewport.addEventListener(event,fn,{passive:false,signal:events.signal})
  let zoom=1,x=0,y=0,anchor=null
  function draw() {
    const limitX=(board.offsetWidth*zoom-viewport.clientWidth)/2+36
    const limitY=(board.offsetHeight*zoom-viewport.clientHeight)/2+96
    x=zoom===1?0:clamp(x,-Math.max(0,limitX),Math.max(0,limitX))
    y=zoom===1?0:clamp(y,-Math.max(0,limitY),Math.max(0,limitY))
    board.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+zoom+')'
    viewport.classList.toggle('draggable',zoom>1)
    engine?.pause(zoom>1||active.size>1)
    if(zoom>1&&engine)for(const face of board.children)pointFace(face)
    $('#resetZoom').textContent=Math.round(zoom*100)+'%'
    $('#minus').disabled=zoom<=1
    $('#plus').disabled=zoom>=4
  }
  function zoomTo(n,px=0,py=0) {
    const next=clamp(n,1,4)
    x=px-(px-x)*next/zoom
    y=py-(py-y)*next/zoom
    zoom=next<1.005?1:next
    draw()
  }
  const coords=ev=>{
    const r=viewport.getBoundingClientRect()
    return {x:ev.clientX-r.left-r.width/2,y:ev.clientY-r.top-r.height/2}
  }
  function gesture() {
    const [p,q]=active.values()
    if(!p)return null
    return q?{x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.max(1,Math.hypot(p.x-q.x,p.y-q.y))}:{...p,d:0}
  }
  on('wheel',ev=>{
    ev.preventDefault()
    const p=coords(ev)
    zoomTo(zoom*Math.exp(-clamp(ev.deltaY*(ev.deltaMode?15:1),-160,160)*.0026),p.x,p.y)
  })
  on('dblclick',ev=>{
    ev.preventDefault()
    const p=coords(ev); zoomTo(zoom>1?1:2,p.x,p.y)
  })
  on('pointerdown',ev=>{
    if(ev.button!==0)return
    active.set(ev.pointerId,coords(ev))
    if(zoom>1||active.size>1) {
      viewport.setPointerCapture(ev.pointerId)
      viewport.classList.add('grabbing')
      engine?.pause()
    }
    anchor=gesture()
  })
  on('pointermove',ev=>{
    if(!active.has(ev.pointerId))return
    active.set(ev.pointerId,coords(ev))
    const m=gesture()
    if(!m||!anchor)return
    if(m.d&&anchor.d) {
      const next=clamp(zoom*m.d/anchor.d,1,4)
      x=m.x-(anchor.x-x)*next/zoom
      y=m.y-(anchor.y-y)*next/zoom
      zoom=next<1.005?1:next
      draw()
    } else if(zoom>1) {
      x+=m.x-anchor.x;y+=m.y-anchor.y;draw()
    }
    anchor=m
  })
  function release(ev) {
    if(!active.delete(ev.pointerId))return
    anchor=gesture()
    if(!active.size)viewport.classList.remove('grabbing')
    if(!active.size&&zoom===1)engine?.pause(false)
  }
  on('pointerup',release);on('pointercancel',release);on('lostpointercapture',release)
  const observer=new ResizeObserver(draw)
  observer.observe(viewport)
  draw()
  return {
    get zoomed(){return zoom>1},
    scaleBy:n=>zoomTo(zoom*n),
    reset:()=>zoomTo(1),
    destroy(){observer.disconnect();events.abort()}
  }
}

// Direct links open the exact card or ticket shown in a shared preview.
function followLink(){
  const match=location.hash.match(/^#(card|ticket)\/(\d+)\/(\d+)$/)
  if(!match||modal.open)return
  const i=+match[2],n=+match[3]
  if(match[1]==='card'&&people[i]&&editions[n]) {
    if(!visibleIDs.includes(i)){region='全部';$('input').value='';selectGroup($('#regions'),'region',region)}
    shelf=n;selectGroup($('#shelves'),'shelf',shelf);render()
    const card=$('#grid [data-card="'+i+'"]')
    if(card)card.scrollIntoView({block:'center'})
    openCard(i,n,allIDs,card)
  }
  if(match[1]==='ticket'&&tickets[i]&&sideNames[n]) {
    ticketSide=n;selectGroup($('#sides'),'side',n);paintTickets()
    const ticket=$('#tickets [data-ticket="'+i+'"]')
    ticket.scrollIntoView({block:'center'})
    openTicket(i,n,ticket)
  }
}
window.addEventListener('hashchange',followLink)
followLink()
