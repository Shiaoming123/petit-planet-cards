// Souvenir ticket fronts and backs use identical trim and perforation positions.
const tickets=[
  {name:'幻雪',theme:'雪夜星图',art:'art/pic4.png',code:'PP · SNOW · 01',tones:['#10265c','#29789d','#aaf3ff','#ffdc9b']},
  {name:'纳蕾娜',theme:'月光小夜曲',art:'art/pic6.png',code:'PP · LUNA · 02',tones:['#321d64','#805da8','#f9b9ed','#aeffef']}
]
const ticketFile=(i,back)=>'cards/ticket-'+i+'-'+(back?'back':'front')+'.webp'

function paintTicket(canvas,i,back,img,eye=0) {
  const g=canvas.getContext('2d'),t=tickets[i]
  const [deep,tint,light,other]=t.tones
  const pearl='#fffbdf'
  g.setTransform(canvas.width/1344,0,0,canvas.height/400,0,0)
  g.clearRect(0,0,1344,400)
  g.save()
  const grad=(x,y,X,Y,...colors)=>{
    const a=g.createLinearGradient(x,y,X,Y)
    colors.forEach((c,j)=>a.addColorStop(j/(colors.length-1),c))
    return a
  }
  const iris=grad(24,50,1280,350,other,light,'#f7fee4','#ffb7e1','#a2e4ff','#fff9b6','#e6c2ff',other)
  const base=grad(30,70,1220,370,deep,tint,deep,tint,deep)
  const panel=grad(900,0,1300,400,deep,tint,deep)
  function stroke(path,line,width=2,fill=null) {
    const p=typeof path==='string'?new Path2D(path):path
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke(p)}
  }
  function circle(x,y,r,col,outline,n) {
    const p=new Path2D()
    p.arc(x,y,r,0,Math.PI*2)
    stroke(p,outline,n,col)
  }
  function type(str,x,y,size,col,font='Wen',align='center') {
    g.fillStyle=col;g.textAlign=align
    g.font='bold '+size+'px '+font+', serif'
    g.fillText(str,x,y)
  }
  function spark(x,y,r,col) {
    g.save(); g.translate(x,y); g.scale(r,r)
    stroke('M0 -1 Q.1 -.1 .86 0 Q.1 .1 0 1 Q-.1 .1 -.86 0 Q-.1 -.1 0 -1',null,0,col)
    g.restore()
  }
  function seal(x,y,r) {
    g.save();g.translate(x+eye*2,y);g.scale(r/100,r/100)
    circle(0,0,98,deep,light,3.2)
    circle(0,0,89,null,other,1.5)
    for(let k=0;k<40;k++) {
      g.rotate(Math.PI/20)
      stroke('M0 -84v'+(k%5===0?11:5),light,1.8)
    }
    if(i===0) {
      for(let k=0;k<6;k++) {
        g.rotate(Math.PI/3)
        stroke('M0 -63 V0 M-14 -47 L0 -34 L14 -47 M-9 -59 L0 -50 L9 -59',light,4)
        spark(24,-44,7,other)
      }
      stroke('M0 -22 L19 -11 V11 L0 22 L-19 11 V-11Z',other,3,deep)
      spark(0,0,15,pearl)
    } else {
      stroke('M-46 -22 Q-39 37 26 33 Q-10 65 -44 29 Q-59 11 -46 -22Z',other,3,other)
      stroke('M-5 7 V-37 L38 -51 V-5 M-5 -28 L38 -42',light,6)
      for(let j=0;j<2;j++){
        g.beginPath();g.ellipse(-15+j*43,7-j*12,14,10,-.5,0,7);g.fillStyle=pearl;g.fill()
      }
      spark(-34,-35,10,other);spark(48,18,12,other)
    }
    g.restore()
  }
  g.lineJoin=g.lineCap='round'
  const edge=new Path2D()
  edge.roundRect(0,0,1344,400,32)
  g.clip(edge)
  g.fillStyle=iris;g.fillRect(0,0,1344,400)
  const inside=new Path2D()
  inside.roundRect(9,9,1326,382,24)
  stroke(inside,'#ffffce',1.7,base)
  g.save();g.clip(inside)
  for(let j=0;j<28;j++){
    const wave=new Path2D()
    for(let x=0;x<1360;x+=3) {
      const y=206+(99+j*2)*Math.sin((x+j*12)/130)+Math.sin(x/66+j*.09)*42
      if(x===0)wave.moveTo(x,y)
      else wave.lineTo(x,y)
    }
    stroke(wave,light+'29',1.2)
  }
  // Foil stub, kept clear of the illustration.
  g.fillStyle=panel;g.fillRect(1084,7,268,385)
  for(let y=-260;y<530;y+=10)stroke('M1084 '+y+'l260 215',light+'16',1.7)
  g.setLineDash([8,9]);stroke('M1084 27 V373',pearl,3);g.setLineDash([])
  for(const x of [29,1320])for(const y of [30,370])spark(x,y,9,pearl)
  if(!back) {
    const crop=new Path2D()
    crop.roundRect(26,62,1033,272,18)
    g.save();g.clip(crop)
    g.fillStyle=deep;g.fillRect(26,62,1033,272)
    const scale=Math.min(1033/img.naturalWidth,272/img.naturalHeight)*(eye?1.008:1)
    const w=img.naturalWidth*scale,h=img.naturalHeight*scale
    g.drawImage(img,542.5-w/2-eye*3,198-h/2,w,h)
    g.restore()
    stroke(crop,iris,3)
    type('星 海 纪 念 票',56,46,30,pearl,'Wen','left')
    type('P E T I T   P L A N E T    /    S T A R L I G H T',1028,45,19,light,'Georgia','right')
    type(t.name+'   ✦   '+t.theme,55,375,32,pearl,'Wen','left')
    type(t.code,1027,373,25,other,'Georgia','right')
    seal(1209,166,78)
    type(t.name,1209,303,45,pearl)
    type('Nº  00'+(i+1),1209,354,27,other,'Georgia')
    type('✦   ✧   ✦',1209,56,23,other)
  } else {
    g.save();g.globalAlpha=.66
    for(let j=0;j<73;j++){
      const x=47+(((j*1349+71)%307)/307)*995,y=30+((j*541%257)/257)*327
      spark(x,y,j%6===1?8:3.3,j%2?light:pearl)
    }
    g.restore()
    g.save();g.translate(-eye*2,0)
    if(i===0) {
      const constellation=[[553,131],[648,102],[704,217],[806,154],[861,230],[975,154],[941,94]]
      stroke('M'+constellation.map(c=>c.join(' ')).join('L'),light,2.7)
      for(const [k,[x,y]] of constellation.entries()) {
        circle(x,y,12,deep,light,2)
        spark(x,y,k%2===0?19:15,pearl)
      }
      stroke('M521 271 Q692 205 835 267 T1038 246',other,2)
    } else {
      for(let j=0;j<5;j++)stroke('M502 '+(172+j*15)+' C655 16 794 '+(347+j*15)+' 1030 '+(111+j*15),light,2)
      for(const [x,y] of [[563,184],[641,154],[738,230],[815,224],[902,227],[985,195]]) {
        g.save();g.translate(x,y);g.rotate(-.11)
        g.beginPath();g.ellipse(0,0,14,9,-.32,0,7);g.fillStyle=pearl;g.fill()
        stroke('M12 -3 V-65 Q33 -55 32 -42',pearl,4);g.restore()
      }
    }
    g.restore()
    seal(165,196,109)
    type(t.name,302,181,57,pearl,'Wen','left')
    type(t.theme,304,241,34,light,'Wen','left')
    type('星 布 谷 地    /    友 邻 闪 卡 集',62,58,25,pearl,'Wen','left')
    type('PETIT PLANET    ✧    '+t.code,65,354,25,other,'Georgia','left')
    type('非官方同人纪念票',1024,354,23,pearl,'Wen','right')
    type('收 藏 联',1209,76,29,other)
    seal(1209,190,70)
    type('0'+(i+1)+'  /  02',1209,319,32,pearl,'Georgia')
    for(let k=0;k<9;k++)spark(1137+18*k,350,k===4?10:5,light)
  }
  g.restore()
  for(const y of [0,400]) {
    g.globalCompositeOperation='destination-out';circle(1084,y,21,'black')
    g.globalCompositeOperation='source-over';circle(1084,y,23,null,iris,4)
  }
  g.restore()
}

function ticketFace(i,back=false) {
  const face=document.createElement('div')
  face.className='foil-ticket'
  face.setAttribute('role','img')
  face.setAttribute('aria-label',tickets[i].name+'纪念票'+(back?'背面':'正面'))
  const canvas=Object.assign(document.createElement('canvas'),{width:2016,height:600})
  const shine=document.createElement('div')
  shine.className='shimmer'
  shine.innerHTML='<i class="spectrum"></i><i class="dust"></i><i class="light"></i>'
  face.append(canvas,shine)
  const im=new Image()
  if(!back)im.src=tickets[i].art
  face.ready=Promise.all([cardFonts,back?null:im.decode()]).then(()=>{
    paintTicket(canvas,i,back,im)
    return true
  }).catch(()=>{
    const fallback=new Image()
    fallback.alt=face.getAttribute('aria-label')
    fallback.src=ticketFile(i,back)
    face.replaceChildren(fallback)
    return false
  })
  return face
}
