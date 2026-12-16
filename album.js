const $=selector=>document.querySelector(selector)
const modal=$('#viewer'),panel=$('#inside')
const shelfOrder=[3,0,4,1,2], picks=[0,1,3,4,0,2,1,2,4,3]
const sideNames=['正面','背面','双面']
const buttonGroup=(values,labels,active,key)=>values.map((n,k)=>
  '<button data-'+key+'="'+n+'" aria-pressed="'+(n===active)+'">'+labels[k]+'</button>').join('')
const selectGroup=(root,key,value)=>root.querySelectorAll('button').forEach(b=>
  b.setAttribute('aria-pressed',String(value)===b.dataset[key]))
const svg=(path,box=24)=>'<svg aria-hidden="true" viewBox="0 0 '+box+' '+box+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>'
const symbols=[
  '<circle cx="12" cy="12" r="7.5" fill="#6894da"/><ellipse cx="12" cy="12" rx="11" ry="3.3" transform="rotate(-31 12 12)" stroke="#ffda86"/><path d="M18 1v5m-2-2.5h4"/>',
  '<path d="M3 5h18v14H3Z" fill="#ffe4bd" stroke="#f6a175"/><path d="m3 6 9 7 9-7" stroke="#256875"/><path d="M5 17l4-4m10 4-4-4" stroke="#f6a175"/>',
  '<path d="M4 8l5-5h6l5 5-8 13Z" fill="#87e4f3" stroke="#5796ad"/><path d="M4 8h16M12 3 9 8l3 13 3-13z" stroke="#fff" stroke-width="1.3"/>',
  '<rect x="3" y="2" width="18" height="20" rx="4" fill="#7dd2e8" stroke="#45958f"/><circle cx="15.5" cy="7" r="2.8" stroke="none" fill="#ffdf8f"/><path d="M4 17 9 10 14 16 18 13 20 19 H4Z" stroke="#45958f" fill="#72bd79"/>',
  '<path d="M12 1Q13 10 22 12Q13 13 12 23Q11 13 2 12Q11 10 12 1Z" fill="#ffdf7a" stroke="#e7a44f"/><path d="M19 1v6M16 4h6M5 17v5M2.5 19.5h5" stroke="#e59194"/>',
  '<rect width="12" height="16" rx="2" x="3" y="4" transform="rotate(-17 9 12)" fill="#6db9b5" stroke="#389188"/><rect width="12" height="16" rx="2" x="9" y="4" transform="rotate(12 15 12)" fill="#f5bbd7" stroke="#ba739a"/><path d="m15 9 2 3-2 3-2-3Z" fill="white" stroke="white"/>'
]
let region='全部',shelf=3,ticketSide=0
const allIDs=people.map((_,i)=>i)
let visibleIDs=allIDs
function initShelf() {
  const regions=['全部','禾夏','塔法','诺森']
  $('#regions').innerHTML=buttonGroup(regions,regions,region,'region')
  const sets=[...shelfOrder,-1]
  $('#shelves').innerHTML=buttonGroup(sets,sets.map(e=>svg(symbols[e<0?5:e])+(editions[e]||'精选混排')),shelf,'shelf')
  $('#sides').innerHTML=buttonGroup([0,1,2],sideNames,ticketSide,'side')
}
function render(){
  const query=$('input').value.trim().toLowerCase()
  visibleIDs=allIDs.filter(i=>(region==='全部'||people[i][3]===region)&&
    people[i].join(' ').toLowerCase().includes(query))
  $('#grid').innerHTML=visibleIDs.map(i=>{
    const [name,,job]=people[i]
    const e=shelf<0?picks[i]:shelf
    return '<button class="gallery-item" data-card="'+i+'" data-edition="'+e+'" aria-label="'+faceName(i,e)+'，'+job+'">'+
      '<span class="card-preview"><img loading="lazy" decoding="async" width="480" height="648" alt="" src="cards/thumb/'+i+'-'+e+'.webp"></span>'+
      '<span class="metadata"><strong>'+name+'</strong><small>'+(shelf<0?editions[e]:job)+'</small></span></button>'
  }).join('')
  $('#results').textContent=visibleIDs.length+' 位友邻 · '+(editions[shelf]||'精选混排')
  $('#empty').hidden=visibleIDs.length>0
  field.sync()
}
function paintTickets() {
  const list=$('#tickets')
  list.replaceChildren()
  tickets.forEach((ticket,i)=>{
    const b=document.createElement('button')
    b.className='ticket-item'
    b.dataset.ticket=i
    for(const side of ticketSide===2?[0,1]:[ticketSide])b.append(ticketFace(i,side===1))
    const meta=document.createElement('span')
    meta.className='metadata'
    meta.innerHTML='<strong>'+ticket.name+'</strong><small>'+ticket.theme+'　·　'+sideNames[ticketSide]+' ›</small>'
    b.append(meta)
    list.append(b)
  })
  field.sync()
}

$('#regions').onclick=ev=>{
  const b=ev.target.closest('button')
  if(!b)return
  region=b.dataset.region
  selectGroup($('#regions'),'region',region)
  render()
}
$('#shelves').onclick=ev=>{
  const b=ev.target.closest('button')
  if(!b)return
  shelf=+b.dataset.shelf
  selectGroup($('#shelves'),'shelf',shelf)
  render()
}
$('#sides').onclick=ev=>{
  const b=ev.target.closest('button')
  if(!b)return
  ticketSide=+b.dataset.side
  selectGroup($('#sides'),'side',ticketSide)
  paintTickets()
}
$('input').oninput=render
$('#reset').onclick=()=>{
  region='全部'
  $('input').value=''
  selectGroup($('#regions'),'region',region)
  render()
  $('input').focus({preventScroll:true})
}
function theme(night) {
  document.body.classList.toggle('night',night)
  $('#sky').innerHTML=night?'<span aria-hidden="true">☀</span> 晴昼':'<span aria-hidden="true">☾</span> 星夜'
  $('#sky').setAttribute('aria-label',night?'切换到晴昼':'切换到星夜')
  $('meta[name="theme-color"]').content=night?'#172c4f':'#dff3fc'
}
try {theme(localStorage.getItem('album-sky')==='night')} catch {theme(false)}
$('#sky').onclick=()=>{
  const night=!document.body.classList.contains('night')
  theme(night)
  try{localStorage.setItem('album-sky',night?'night':'day')}catch{}
}

const cover=$('#cover')
let dragStart,dragged=false
cover.onpointerdown=ev=>{dragStart=[ev.clientX,ev.clientY];dragged=false}
cover.onpointermove=ev=>{
  if(dragStart&&Math.hypot(ev.clientX-dragStart[0],ev.clientY-dragStart[1])>6)dragged=true
}
cover.onpointerup=cover.onpointercancel=()=>{dragStart=null}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button')
  if(!b||modal.contains(b)||modal.open)return
  if(b===cover&&ev.detail&&dragged)return
  if(b.dataset.card!==undefined) openCard(+b.dataset.card,+b.dataset.edition,b.closest('#grid')?visibleIDs:allIDs,b)
  if(b.dataset.ticket!==undefined) openTicket(+b.dataset.ticket,ticketSide,b)
  if(b.id==='play')openCard(0,4,allIDs,b)
  if(b.id==='info')openNote(b)
})
initShelf()
field.init()
render()
paintTickets()
