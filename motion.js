// A single pointer/sensor field drives every card currently in view.
// Offscreen entries keep just the printed preview. No animation per grid item.
const field=(()=>{
  const entries=new Map(),visible=new Set()
  let raf=0,dirty=true,frozen=false,paused=false,last=0,time=0,source='idle'
  let px=0,py=0,touch=null
  const disabled=()=>document.hidden||frozen||paused||reduced.matches
  function updateBoxes() {
    for(const item of visible) {
      const r=item.node.getBoundingClientRect()
      item.center=[r.left+r.width/2,r.top+r.height/2]
      item.dim=[r.width,r.height]
    }
    dirty=false
  }
  function wake() {
    if(!disabled()&&!raf&&visible.size)raf=requestAnimationFrame(tick)
  }
  function tick(now){
    raf=0
    if(disabled())return
    const dt=Math.min(48,now-(last||now-17))
    if(dt<15){wake();return}
    last=now
    time+=dt*.001
    if(dirty)updateBoxes()
    const device=source==='sensor',rest=source==='idle'
    const gx=device?px:rest?.54*Math.sin(time*.82):clamp(px*2/innerWidth-1)
    const gy=device?py:rest?.38*Math.sin(time*1.2+.22):clamp(py*2/innerHeight-1)
    let moving=false
    for(const item of visible) {
      let x=gx,y=gy
      const {center:[cx,cy],dim:[w,h],node}=item
      if(source==='mouse'||source==='touch') {
        const dx=px-cx,dy=py-cy
        const weight=1/(1+(dx/(w*.93))**2+(dy/(h*.93))**2)
        x=clamp(gx*.33+clamp(dx*2/w)*.89*weight)
        y=clamp(gy*.31+clamp(dy*2/h)*.79*weight)
        if(Math.abs(dx)<w/2&&Math.abs(dy)<h/2){
          const near=clamp(1-Math.max(Math.abs(dx)/w,Math.abs(dy)/h)*1.7,0,1)
          x=x*(1-near)+dx*2/w*near
          y=y*(1-near)+dy*2/h*near
        }
      } else if(rest) {
        const scale=node.id==='cover'?1:.52
        x*=scale
        y*=scale
      }
      if(node.classList.contains('side')){x*=.68;y*=.68}
      const a=1-Math.exp(-dt/(device?86:73))
      item.x+=(x-item.x)*a;item.y+=(y-item.y)*a
      if(Math.abs(x-item.x)+Math.abs(y-item.y)<.002){item.x=x;item.y=y}
      else moving=true
      for(const face of item.faces)pointFace(face,item.x,item.y)
    }
    if(rest||moving)wake()
  }
  function add(item) {
    if(visible.has(item)||reduced.matches||paused)return
    const {node}=item
    if(node.matches('[data-ticket]'))item.faces=[...node.querySelectorAll('.foil-ticket')]
    else {
      const {card,edition}=node.dataset
      const face=makeCard(+card,+edition,node.id!=='cover')
      item.faces=[face]
      ;(node.querySelector('.card-preview')||node).append(face)
    }
    item.x=0;item.y=0
    visible.add(item)
    dirty=true;wake()
  }
  function remove(item) {
    for(const face of item.faces) {
      if(face.matches('.prism'))face.remove()
      else pointFace(face)
    }
    item.faces=[]
    visible.delete(item)
  }
  const observer=new IntersectionObserver(changes=>{
    for(const event of changes) {
      const item=entries.get(event.target)
      if(!item)continue
      item.inView=event.isIntersecting
      if(item.inView)add(item)
      else remove(item)
    }
  })
  function sync() {
    for(const [node,item] of entries)if(!node.isConnected){
      remove(item);observer.unobserve(node);entries.delete(node)
    }
    for(const node of document.querySelectorAll('.fan [data-card],#grid [data-card],#tickets [data-ticket]')){
      if(entries.has(node))continue
      entries.set(node,{node,faces:[],inView:false})
      observer.observe(node)
    }
  }
  function reposition(){dirty=true;wake()}
  function reset(){
    const b=$('#pause')
    b.hidden=reduced.matches
    b.title=paused?'恢复卡片联动':'暂停卡片联动'
    b.setAttribute('aria-label',b.title)
    b.innerHTML=svg(paused?'<path d="M6 4l14 8-14 8Z" fill="currentColor"/>':'<path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z"/>')
    for(const item of entries.values()) {
      if(reduced.matches||paused)remove(item)
      else if(item.inView)add(item)
    }
    $('#motionHint').textContent=reduced.matches?'点开卡片查看分层':paused?'联动已暂停':'移动鼠标，卡片会跟着转动'
    wake()
  }
  function init() {
    const cover=$('#cover')
    const point=ev=>{
      if(disabled()||!ev.isPrimary||tilt.active&&ev.pointerType==='mouse')return
      if(ev.pointerType!=='mouse'&&ev.pointerId!==touch)return
      px=ev.clientX;py=ev.clientY
      source=touch===null?'mouse':'touch'
      wake()
    }
    addEventListener('pointermove',point,{passive:true})
    cover.addEventListener('pointerdown',ev=>{
      if(!ev.isPrimary)return
      if(ev.pointerType!=='mouse'){touch=ev.pointerId;cover.setPointerCapture(touch)}
      point(ev)
    })
    const end=ev=>{
      if(touch===ev.pointerId){
        touch=null
        if(tilt.active)sensor(...tilt.pose)
        else {source='idle';wake()}
      }
    }
    addEventListener('pointerup',end);addEventListener('pointercancel',end)
    addEventListener('scroll',reposition,{passive:true})
    addEventListener('resize',reposition)
    document.addEventListener('visibilitychange',reposition)
    document.documentElement.addEventListener('pointerleave',()=>{if(!tilt.active){source='idle';wake()}})
    reduced.addEventListener('change',reset)
    $('#pause').onclick=()=>{paused=!paused;if(paused&&tilt.active)tilt.stop();reset()}
    reset()
    tilt.init()
  }
  function sensor(x,y){
    if(touch!==null)return
    source='sensor';px=x;py=y;wake()
  }
  return {
    init,sync,sensor,
    resume(){paused=false;reset()},
    idle(){source='idle';wake()},
    suspend(state){frozen=state;if(state){cancelAnimationFrame(raf);raf=0}else reposition()}
  }
})()

// Orientation is processed in memory, only after an explicit gesture.
const tilt=(()=>{
  const available=matchMedia('(pointer:coarse)').matches||typeof window.DeviceOrientationEvent?.requestPermission==='function'
  let active=false,waiting=false,home=null,timeout=0,generation=0,pose=[0,0],messageTimer
  const rad=Math.PI/180
  function message(text) {
    clearTimeout(messageTimer)
    const status=$('#status')
    ;(modal.open?modal:document.body).append(status)
    status.hidden=false;status.textContent=text
    messageTimer=setTimeout(()=>{status.hidden=true},3600)
  }
  function buttons() {
    const row=$('.gyro-row')
    row.hidden=!available||reduced.matches
    if(available&&!reduced.matches)$('#motionHint').hidden=true
    else $('#motionHint').hidden=false
    document.querySelectorAll('[data-sense]').forEach(b=>{
      b.hidden=reduced.matches||!available
      b.disabled=waiting
      b.setAttribute('aria-pressed',String(active))
      b.textContent=waiting?'请求中':b.closest('dialog')?'体感':active?'关闭体感':'开启体感'
    })
    $('[data-zero]').hidden=!active
  }
  function stop() {
    generation++;clearTimeout(timeout)
    active=waiting=false;home=null;pose=[0,0]
    window.removeEventListener('deviceorientation',orient)
    field.idle()
    if(modal.open)engine?.fromDevice(0,0)
    buttons()
  }
  function calibrate(){
    home=null
    clearTimeout(timeout)
    if(!active||document.hidden)return
    timeout=setTimeout(()=>{
      if(!home&&active){stop();message('没有收到方向数据，可以继续手动拖动。')}
    },4200)
  }
  function orient(ev) {
    if(!active||document.hidden||!Number.isFinite(ev.beta)||!Number.isFinite(ev.gamma))return
    const a=(ev.alpha||0)*rad,b=ev.beta*rad,c=ev.gamma*rad
    const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b),sc=Math.sin(c),cc=Math.cos(c)
    const normal=[ca*sc+sa*sb*cc,sa*sc-ca*sb*cc,cb*cc]
    if(!home){
      clearTimeout(timeout)
      home=[[ca*cc-sa*sb*sc,sa*cc+ca*sb*sc,-cb*sc],[-sa*cb,ca*cb,sb]]
      message('已校准。轻轻倾斜手机试试。')
    }
    const [u,v]=home.map(axis=>axis.reduce((sum,k,j)=>sum+k*normal[j],0))
    const angle=(screen.orientation?.angle??window.orientation??0)*rad
    const sx=u*Math.cos(angle)-v*Math.sin(angle),sy=u*Math.sin(angle)+v*Math.cos(angle)
    const scale=n=>Math.abs(n)<.012?0:clamp((n-Math.sign(n)*.012)*3.35)
    pose=[scale(sx),scale(-sy)]
    field.sensor(...pose)
    if(modal.open&&view?.mode==='free')engine?.fromDevice(...pose)
  }
  async function start(){
    if(waiting)return
    if(active){stop();message('体感已关闭');return}
    if(!isSecureContext||!window.DeviceOrientationEvent){
      message('当前浏览器无法读取设备方向，请用 HTTPS 打开或手动拖动。')
      return
    }
    const token=++generation
    waiting=true;buttons()
    try{
      const api=window.DeviceOrientationEvent
      if(typeof api.requestPermission==='function'&&await api.requestPermission()!=='granted')throw Error('denied')
      if(token!==generation)return
      waiting=false;active=true
      if(modal.open&&view?.kind==='card'&&view.mode!=='free'){view.mode='free';showPanel()}
      field.resume()
      buttons()
      calibrate()
      window.addEventListener('deviceorientation',orient,{passive:true})
    } catch {
      if(token!==generation)return
      stop();message('未获得运动权限，仍可手动拖动。')
    }
  }
  function init(){
    buttons()
    document.addEventListener('click',ev=>{
      if(ev.target.closest('[data-sense]'))start()
      if(ev.target.closest('[data-zero]'))calibrate()
    })
    document.addEventListener('visibilitychange',calibrate)
    screen.orientation?.addEventListener?.('change',calibrate)
    window.addEventListener('orientationchange',calibrate)
    window.addEventListener('pagehide',stop)
    reduced.addEventListener('change',stop)
  }
  return {init,buttons,stop,available,get active(){return active},get pose(){return pose}}
})()
