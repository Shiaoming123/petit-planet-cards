// A full illustration has a registered stage and cutouts. The two scene
// editions use the same cutouts but frame them for a closer portrait.
const cardFonts=Promise.all(['Wen','Beam','Brush','Bubble'].map(name=>
  document.fonts.load('64px '+name).catch(()=>[])))
const clamp=(n,lo=-1,hi=1)=>Math.max(lo,Math.min(hi,n))
const cardFile=(i,e)=>'cards/'+i+'-'+e+'.webp'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const faceName=(i,e)=>people[i][0]+' · '+editions[e]

function geometry(i,e) {
  const box=cutouts[i], full=e===4
  if(e<3) {
    const [x,y,w]=[[15,109,770],[48,130,704],[58,119,684]][e]
    const k=w/1904
    const layers=[[0,0,800,1080],'stage',[x,y,w,1990*k,-2.6]]
    for(const [name,[a,b,c,d]] of Object.entries(box)) {
      layers.push(name,[x+a*k,y+b*k,c*k,d*k,name==='figure'?1.45:name==='dew'?2.9:name==='left'?4.6:5.45])
    }
    return layers
  }
  const bounds=full?[23,24,754,1032]:[27,141,746,808]
  const [, ,w,h]=bounds
  const [x,y,c,d]=box.figure
  const k=Math.min((full?651:625)/c,(full?725:625)/d)
  const cx=[-.013,0,.012,.022,.025,-.017,-.03,.015,.022,0][i]*w+w*.5
  const bottom=(full?.841:.851)*h
  const px=cx-c*k/2,py=bottom-d*k
  const width=full?940:920
  const layers=[bounds,'scene',[(w-width)/2,-66,width,h+132,-7.4],
    'figure',[px,py,c*k,d*k,2.25]]
  const [, ,pw,ph]=box.prop
  const propWidth=[.174,.188,.167,.197,.154,.154,.246,.217,.155,.224][i]*w
  const propHeight=propWidth*ph/pw
  const left=[.557,.22,.773,.204,.204,.222,.249,.217,.194,.227][i]*w-propWidth/2
  const floor=full?.846:.915
  layers.push('prop',[left,floor*h-propHeight,propWidth,propHeight,6.6])
  if(i===0) {
    for(const [key,depth] of [['left',5.4],['right',4.2],['dew',3.2]]) {
      const [a,b,c,d]=box[key]
      layers.push(key,[px+(a-x)*k,py+(b-y)*k,c*k,d*k,depth])
    }
  }
  return layers
}

function positionBox(el,[x,y,w,h],W=800,H=1080) {
  el.style.left=x/W*100+'%'
  el.style.top=y/H*100+'%'
  el.style.width=w/W*100+'%'
  el.style.height=h/H*100+'%'
}

function makeCard(i,e,small=false) {
  const face=document.createElement('div')
  face.className='prism edition-'+e+' neighbor-'+i
  face.setAttribute('role','img')
  face.setAttribute('aria-label',faceName(i,e))
  face.style.setProperty('--tone',palettes[i][0])
  face.style.setProperty('--accent',palettes[i][1])
  const [bounds,...items]=geometry(i,e)
  const window=document.createElement('div')
  window.className='window'
  positionBox(window,bounds)
  const loaded=[]
  for(let n=0;n<items.length;n+=2) {
    const key=items[n],box=items[n+1]
    const layer=document.createElement('div')
    layer.className='plane '+(n===0?'landscape':key==='figure'?'figure':'prop')+' '+(key==='prop'?'lead':key==='figure'?'portrait':key)
    layer.style.setProperty('--rate',box[4])
    positionBox(layer,box,bounds[2],bounds[3])
    const img=new Image()
    img.draggable=false
    img.alt=''
    img.src='depth/'+i+'-'+key+'.webp'
    loaded.push(img.decode())
    layer.append(img)
    window.append(layer)
  }
  const frame=()=>Object.assign(document.createElement('canvas'),{width:small?480:1200,height:small?648:1620})
  const back=frame(),front=frame()
  front.className='frame'
  const shimmer=document.createElement('div')
  shimmer.className='shimmer'
  shimmer.innerHTML='<i class="spectrum"></i><i class="dust"></i><i class="light"></i>'
  face.append(back,window,front,shimmer)
  face.ready=Promise.all([cardFonts,...loaded]).then(()=>{
    paintFrame(back,i,e)
    paintFrame(front,i,e,true)
    face.classList.add('ready')
    return true
  }).catch(()=>{
    const fallback=new Image()
    fallback.alt=faceName(i,e)
    fallback.src=cardFile(i,e)
    face.replaceChildren(fallback)
    face.classList.add('ready','fallback')
    face.dispatchEvent(new CustomEvent('missingplane',{bubbles:true}))
    return false
  })
  return face
}

function pointFace(face,x=0,y=0) {
  face.style.setProperty('--x',x.toFixed(4))
  face.style.setProperty('--y',y.toFixed(4))
}

// Share one controller across the active card or both sides of a ticket.
function motion(surface,face,{auto=false}={}) {
  const faces=Array.isArray(face)?face:[face]
  let devicePose=[0,0]
  let x=0,y=0,tx=0,ty=0,time=0,last=0,raf=0,tracking=false,pointer=null
  let showing=true,paused=false,alive=true
  const observers=new AbortController()
  const listen=(node,event,handler)=>node.addEventListener(event,handler,{signal:observers.signal})
  const animate=()=>auto&&!tracking&&!reduced.matches
  function wake() {
    if(!raf&&alive&&showing&&!paused&&!document.hidden)raf=requestAnimationFrame(render)
  }
  function render(now) {
    raf=0
    const delta=Math.min(64,now-(last||now-16))
    if(delta<16){wake();return}
    last=now
    const play=animate()
    if(play) {
      time+=delta*.001
      tx=.72*Math.sin(time*.88)
      ty=.47*Math.sin(time*1.23+.23)
    }
    const a=reduced.matches?1:1-Math.exp(-delta/67)
    x+=a*(tx-x); y+=a*(ty-y)
    if(Math.abs(x-tx)+Math.abs(y-ty)<.0008){x=tx;y=ty}
    for(const target of faces)pointFace(target,x,y)
    if(play||x!==tx||y!==ty)wake()
  }
  function move(ev) {
    if(paused||!ev.isPrimary||((reduced.matches||ev.pointerType!=='mouse')&&ev.pointerId!==pointer))return
    const r=surface.getBoundingClientRect()
    if(!r.width||!r.height)return
    tracking=true
    tx=clamp((ev.clientX-r.left)*2/r.width-1)
    ty=clamp((ev.clientY-r.top)*2/r.height-1)
    wake()
  }
  function leave(ev) {
    if(pointer!==null&&pointer!==ev.pointerId)return
    if(ev.type==='pointerleave'&&pointer!==null)return
    tracking=false;pointer=null
    if(!auto||reduced.matches)[tx,ty]=devicePose
    wake()
  }
  listen(surface,'pointerdown',ev=>{
    if(paused||!ev.isPrimary||ev.button!==0)return
    pointer=ev.pointerId
    surface.setPointerCapture(pointer)
    move(ev)
  })
  listen(surface,'pointermove',move)
  for(const evt of ['pointerup','pointercancel','pointerleave','lostpointercapture'])listen(surface,evt,leave)
  listen(document,'visibilitychange',wake)
  listen(reduced,'change',()=>{
    if(reduced.matches){tx=0;ty=0}
    wake()
  })
  const visibility=new IntersectionObserver(([entry])=>{showing=entry.isIntersecting;wake()})
  visibility.observe(surface)
  wake()
  return {
    fromDevice(a,b){
      devicePose=[a,b]
      if(tracking||paused||auto||pointer!==null)return
      tx=a;ty=b;wake()
    },
    pause(stop=true) {
      paused=stop
      tracking=false;pointer=null
      if(stop){cancelAnimationFrame(raf);raf=0}
      else {last=0;[tx,ty]=devicePose;wake()}
    },
    destroy() {
      alive=false
      observers.abort()
      visibility.disconnect()
      cancelAnimationFrame(raf)
    }
  }
}
