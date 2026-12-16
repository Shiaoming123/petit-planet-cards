// Ten different neighbours per round. Each pass advances everyone's edition.
// The first spread keeps Tika, Yunguo and Medowlyn in their original positions.
;(()=>{
  const opening=[[0,4],[7,0],[3,2],[8,3],[5,1],[4,0],[9,1],[6,2],[2,3],[1,4]]
  const sequence=editions.flatMap((_,round)=>opening.map(([i,e])=>[i,(e+round)%editions.length]))
  const at=n=>sequence[(n+sequence.length)%sequence.length]
  const number=n=>String(n).padStart(2,'0')
  const hero=$('.hero-inner'),deck=$('#deck'),play=$('#play'),rotation=$('#rotateDeck')
  const slots=[...deck.querySelectorAll('[data-slot]')]
  const duration=5500
  let index=0,clock,paused=false,inView=false,hovered=false,transition=0
  let gesture=null,consumed=null,prepared=[]

  // Only warm the two adjacent thumbnails. Do not preload hidden prisms.
  function thumbnail(n){
    const [i,e]=at(n),path='cards/thumb/'+i+'-'+e+'.webp'
    const cached=prepared.find(img=>img.getAttribute('src')===path)
    if(cached)return cached
    const img=new Image(480,648)
    img.draggable=false;img.alt='';img.fetchPriority='low';img.src=path
    return img
  }
  function prepare(){
    if(inView&&!document.hidden&&!modal.open&&!navigator.connection?.saveData)
      prepared=[thumbnail(index-2),thumbnail(index+2)]
  }

  // The progress stroke doubles as the only clock. Cancellation always
  // discards the pending advance, including when opening a shared card.
  function schedule(){
    if(clock){clock.onfinish=null;clock.cancel();clock=null}
    const focus=hero.querySelector(':focus-visible')
    if(paused||!inView||hovered||gesture||modal.open||document.hidden||reduced.matches||
      (focus&&focus!==rotation))return
    clock=$('#fanClock').animate([{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%'}],duration)
    clock.onfinish=()=>step(1,true)
  }
  function controls(){
    const label=paused?'继续轮播':'暂停轮播'
    rotation.hidden=reduced.matches
    rotation.title=label
    rotation.setAttribute('aria-label',label)
    rotation.innerHTML=icon(paused?'auto':'pause')
    schedule()
  }
  function focusCard(from){
    const [i,e]=at(index)
    openCard(i,e,allIDs,from)
  }
  function renderSlide(advance,announce){
    $('#cover').removeAttribute('id')
    for(const node of slots){
      const dest=Number(node.dataset.slot)-advance
      const slot=Math.abs(dest)>1?advance:dest
      const [i,e]=at(index+slot)
      const middle=slot===0
      node.classList.toggle('entering',Math.abs(dest)>1&&!reduced.matches)
      node.classList.toggle('side',!middle)
      node.dataset.slot=slot
      node.setAttribute('aria-label',(middle?'查看':'切到')+faceName(i,e))
      if(middle){
        node.id='cover'
        node.setAttribute('aria-haspopup','dialog')
      }else node.removeAttribute('aria-haspopup')
      if(+node.dataset.card===i&&+node.dataset.edition===e)continue
      // Keep the two moving prisms intact. Reuse only the far-side slot.
      node.dataset.card=i
      node.dataset.edition=e
      const thumb=thumbnail(index+slot)
      thumb.fetchPriority='auto'
      node.querySelector('img').replaceWith(thumb)
      field.refreshCard(node)
    }
    const [i,e]=at(index)
    $('#playLabel').textContent='翻开'+people[i][0]+'的'+editions[e]
    $('#fanNumber').textContent=number(index+1)
    if(announce)$('#fanStatus').textContent=faceName(i,e)+'，第 '+(index+1)+' 张，共 '+sequence.length+' 张'
  }
  function step(dir,automatic=false){
    if(modal.open||gesture)return
    clearTimeout(transition)
    field.holdFan(true)
    index=(index+dir+sequence.length)%sequence.length
    renderSlide(dir,!automatic)
    prepare()
    if(reduced.matches)field.holdFan(false)
    else transition=setTimeout(()=>{if(!gesture)field.holdFan(false)},460)
    schedule()
  }

  play.onclick=()=>focusCard(play)
  $('#fanPrev').onclick=()=>step(-1)
  $('#fanNext').onclick=()=>step(1)
  rotation.onclick=()=>{paused=!paused;controls()}
  function activate(card){
    if(!card||modal.open)return
    const slot=Number(card.dataset.slot)
    if(slot)step(slot)
    else focusCard(card)
  }
  deck.addEventListener('click',ev=>activate(ev.target.closest('[data-slot]')))
  hero.addEventListener('keydown',ev=>{
    if(ev.altKey||ev.metaKey||ev.ctrlKey||!['ArrowLeft','ArrowRight'].includes(ev.key))return
    ev.preventDefault()
    const onCard=deck.contains(ev.target)
    step(ev.key==='ArrowLeft'?-1:1)
    if(onCard)$('#cover').focus({preventScroll:true})
  })
  for(const node of [deck,play]){
    node.addEventListener('pointerenter',ev=>{
      if(ev.pointerType==='mouse'){hovered=true;schedule()}
    })
    node.addEventListener('pointerleave',ev=>{
      if(ev.pointerType==='mouse'){hovered=false;schedule()}
    })
  }
  hero.addEventListener('focusin',schedule)
  hero.addEventListener('focusout',()=>queueMicrotask(schedule))
  document.addEventListener('visibilitychange',schedule)
  reduced.addEventListener('change',controls)
  new MutationObserver(schedule).observe(modal,{attributes:true,attributeFilter:['open']})
  new IntersectionObserver(([entry])=>{
    inView=entry.intersectionRatio>=.4
    prepare()
    schedule()
  },{threshold:.4}).observe(deck)
  $('#fanTotal').textContent=number(sequence.length)
  renderSlide(0,false)
  controls()

  // Let native vertical scrolling and pinch zoom win. A horizontal drag
  // owns one change at most, and cannot turn into a click on the new centre.
  // A browser can omit a compatibility click after a swipe, or retarget
  // it into the newly opened dialog. Consume only that release's click.
  document.addEventListener('pointerdown',()=>{consumed=null},true)
  document.addEventListener('click',ev=>{
    if(!consumed||!ev.detail||ev.timeStamp-consumed.timeStamp>700)return
    const sameId=ev.pointerId>0&&ev.pointerId===consumed.pointerId
    const near=Math.hypot(ev.clientX-consumed.clientX,ev.clientY-consumed.clientY)<18
    if(!sameId&&!near)return
    consumed=null
    ev.preventDefault()
    ev.stopImmediatePropagation()
  },true)
  deck.addEventListener('pointerdown',ev=>{
    if(!ev.isPrimary){if(gesture)gesture.axis='cancel';return}
    if(ev.button!==0)return
    gesture={id:ev.pointerId,x:ev.clientX,y:ev.clientY,axis:null,start:ev.timeStamp,
      card:ev.target.closest('[data-slot]')}
    if(ev.pointerType==='mouse')ev.target.setPointerCapture(ev.pointerId)
    field.holdFan(true)
    schedule()
  })
  deck.addEventListener('pointermove',ev=>{
    if(gesture?.id!==ev.pointerId)return
    const x=ev.clientX-gesture.x,y=ev.clientY-gesture.y
    if(!gesture.axis&&Math.hypot(x,y)>8)gesture.axis=Math.abs(x)>Math.abs(y)*1.2?'x':'y'
    if(gesture.axis!=='x'||reduced.matches)return
    deck.classList.add('dragging')
    deck.style.setProperty('--pull',clamp(x*.38,-52,52)+'px')
  })
  function finish(ev){
    if(gesture?.id!==ev.pointerId)return
    const {x,y,start,axis,card}=gesture
    const dx=ev.clientX-x,dy=ev.clientY-y
    const tap=ev.type==='pointerup'&&!axis&&Math.hypot(dx,dy)<=8
    const touch=ev.pointerType==='touch'
    if(touch||!tap)consumed={pointerId:ev.pointerId,timeStamp:ev.timeStamp,clientX:ev.clientX,clientY:ev.clientY}
    gesture=null
    deck.classList.remove('dragging')
    deck.style.removeProperty('--pull')
    const threshold=ev.timeStamp-start<240?22:Math.min(48,deck.clientWidth*.11)
    if(ev.type==='pointerup'&&axis!=='cancel'&&axis!=='y'&&Math.abs(dx)>Math.max(threshold,Math.abs(dy)*1.2)){
      step(dx<0?1:-1)
    }else{
      field.holdFan(false)
      if(touch&&tap&&card&&ev.timeStamp-start<600&&
        document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]')===card)activate(card)
      schedule()
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])deck.addEventListener(name,finish)
})()
