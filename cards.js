// All editions share one 800 × 1080 design space. The same art is used for
// the interactive view and for exporting a front-facing, downloadable card.
const editions = ['星轨烫金', '海风邮票', '糖晶彩窗', '奇遇画窗', '星落特典']
const scenes = ['星落果园', '温室剪影', '林间来信', '星际巡航', '赤霞练武场', '小小探虫家', '礼帽工坊', '绒线梦境', '踏雪寻梅', '晶洞回声']
const objects = ['苹果', '牛油果', '提灯', '路锥', '木偶', '雏菊', '礼帽', '绵羊玩偶', '红梅', '放大镜']
const palettes = [
  // Ink, reflected light, lettering, slant, individual letter rotations, fan HP
  ['#126478','#ffb353','Bubble', 0, [-6, 4], 120],
  ['#49743a','#d6ed79','Bubble', 0, [-4, 6], 100],
  ['#1a695d','#ffd074','Wen', -.10, [-4, 2, -2], 130],
  ['#294e91','#90dfff','Beam', -.10, [0, 0, 0], 140],
  ['#9e343d','#ff9979','Brush', -.12, [-5, 5], 150],
  ['#276b58','#ffca57','Bubble', -.06, [-8, 4, -3], 110],
  ['#754132','#f5bc82','Wen', 0, [0, -5, 3], 130],
  ['#9e4c75','#ffbbdb','Bubble', 0, [-5, 4, -4], 100],
  ['#634777','#ffadbe','Brush', 0, [-4, 2], 120],
  ['#166484','#7ff9f5','Beam', -.07, [-4, 2, -4], 110]
]
const cardNo = i => String(i+1).padStart(3, '0')

// Ten tiny enamel emblems. Each is drawn in a local 64 × 64 coordinate system.
function emblem(b,i,x,y,size,outline='#fff6cb') {
  const tone=palettes[i][1]
  b.save()
  b.translate(x,y)
  b.scale(size/64,size/64)
  b.lineCap=b.lineJoin='round'
  function stroke(d,fill=null,width=3.5,color=outline) {
    const path=new Path2D(d)
    if(fill) { b.fillStyle=fill; b.fill(path) }
    if(width) { b.strokeStyle=color; b.lineWidth=width; b.stroke(path) }
  }
  function dot(x,y,r,color=outline) {
    b.beginPath(); b.arc(x,y,r,0,Math.PI*2); b.fillStyle=color; b.fill()
  }
  switch(i) {
    case 0: // Persimmon with a pair of leaves
      stroke('M0 -9 C26 -18 31 13 11 22 Q0 28 -13 21 C-32 8 -21 -18 0 -9Z','#ff9551')
      stroke('M0 -10 Q-5 -31 -23 -21 Q-16 -8 0 -10 Q3 -28 22 -27 Q21 -12 0 -10Z','#70cf94',3)
      stroke('M-14 2 Q-14 -2 -9 -3',null,4)
      break
    case 1:
      stroke('M-8 7 Q-27 -12 -16 -26 L11 12 M8 6 Q25 -16 15 -26 L-13 13','#d7ea8b',3.2)
      for(const sign of [-1,1]) {
        b.beginPath(); b.arc(sign*14,15,9,0,Math.PI*2); b.lineWidth=5; b.strokeStyle=outline; b.stroke()
      }
      dot(0,-1,4,'#ffbf57')
      break
    case 2:
      b.beginPath(); b.arc(0,0,22,0,7); b.lineWidth=3; b.strokeStyle=outline; b.stroke()
      stroke('M19 -23 L6 7 L-19 23 L-6 -7Z',tone,3)
      stroke('M19 -23 L-6 -7 L6 7Z','#ff9264',0)
      stroke('M-28 0H-18 M18 0H28 M0 -28V-18 M0 18V28')
      dot(0,0,4)
      break
    case 3:
      b.rotate(-.4)
      b.beginPath(); b.arc(0,0,18,0,7); b.fillStyle='#77c6ff'; b.fill(); b.strokeStyle=outline; b.lineWidth=3; b.stroke()
      stroke('M-18 -7 C-48 -3 -28 12 4 8 C32 6 39 -4 18 -8 M24 -29 Q24 -20 34 -20 Q24 -20 24 -10 Q24 -20 14 -20 Q24 -20 24 -29Z',null,3)
      break
    case 4:
      stroke('M0 26 Q-31 15 -18 -12 Q-18 -1 -12 0 Q2 -13 -4 -28 Q12 -22 11 -5 L18 -15 Q33 12 0 26Z','#ff7846')
      stroke('M0 22 Q-13 13 0 -3 Q14 11 0 22Z','#ffea73',0)
      break
    case 5:
      for(let s of [-1,1]) {
        b.save(); b.scale(s,1)
        stroke('M1 0 C19 -36 38 -21 18 1 C31 18 12 30 2 8Z',s===1?'#ffc64d':'#82e1c7',3)
        stroke('M2 -6 Q2 -20 9 -23',null,3)
        dot(15,-9,3)
        b.restore()
      }
      stroke('M0 -7 V14',null,5)
      break
    case 6:
      b.rotate(-.25)
      stroke('M-20 -21 H20 L16 11 H-16Z','#734a41')
      stroke('M-16 -1 H16 L16 8 H-16Z',tone,2)
      stroke('M-29 9 Q-28 22 0 22 Q28 22 29 9Z','#b66e4a')
      stroke('M5 0 Q7 -23 29 -28 Q27 -10 5 0Z',tone,2.5)
      break
    case 7:
      stroke('M-22 16 Q-10 -8 5 15 T29 16',null,3)
      stroke('M-25 20 L22 -24 C28 -29 31 -22 26 -17Z','#fff9db',2)
      dot(22,-20,2.7,'#b6578a')
      stroke('M-8 2 C-29 -34 -39 12 -8 2 C14 -26 19 18 -8 2Z','#ff9fbd',3)
      dot(-8,2,4)
      break
    case 8:
      stroke('M-29 24 Q-6 3 19 2 M-20 17 Q-25 7 -24 -5')
      b.translate(6,-6)
      for(let k=0;k<5;k++) {
        b.rotate(Math.PI*.4)
        stroke('M0 0 C-30 -28 30 -28 0 0Z','#f78598',2.8)
      }
      dot(0,0,5,'#fff39d')
      break
    case 9:
      stroke('M-27 -6 L-13 -21 H13 L27 -6 L0 23Z','#74ebed')
      stroke('M-26 -6 H26 M0 23 L-10 -6 L0 -20 L10 -6 L0 23',null,2.5)
      stroke('M19 -19 H31 M25 -25 V-13',null,3)
      break
  }
  b.restore()
}

function signature(b,i,x,y,size,{center=false,paper=false,badge=true}={}) {
  const [ink,accent,font,slant,rotations]=palettes[i]
  const name=people[i][0], width=size*(font==='Beam'?.86:.96)
  const measure=width*name.length+(badge?size*.79:0)
  b.save()
  b.translate(x-(center?measure/2:0),y)
  b.font=size+'px '+font+', Wen, serif'
  b.textAlign='center'
  b.lineJoin=b.lineCap='round'
  b.shadowColor=paper?'#7d5c3233':'#10132f99'
  b.shadowBlur=size*.055
  b.shadowOffsetY=size*.052
  const gradient=b.createLinearGradient(0,-size*.44,0,size*.5)
  gradient.addColorStop(0,paper?ink:'#fffdea')
  gradient.addColorStop(.45,paper?ink:'#fff1c6')
  gradient.addColorStop(1,paper?ink:accent)
  for(const [k,char] of [...name].entries()) {
    b.save()
    const box=b.measureText(char)
    b.translate((k+.5)*width,(k%2===1?-.026:.018)*size)
    b.rotate(rotations[k]*Math.PI/180)
    b.transform(1,0,slant,1,0,0)
    const baseline=(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2
    b.strokeStyle=paper?'#fffbe1':ink
    b.lineWidth=size*(i===7?.14:.10)
    b.strokeText(char,0,baseline)
    b.shadowColor='transparent'
    b.fillStyle=gradient
    b.strokeStyle=gradient
    b.lineWidth=size*(font==='Brush'?.033:i===7?.039:font==='Wen'?.026:.012)
    b.strokeText(char,0,baseline)
    b.fillText(char,0,baseline)
    b.restore()
  }
  if(badge)emblem(b,i,width*name.length+size*.40,0,size*.78,paper?ink:'#fff4c7')
  b.restore()
}

// Keep the ink below the illustration and the frame above it. Only the
// separate image planes need to move when the viewing direction changes.
function paintFrame(canvas,i,edition,front=false) {
  const b=canvas.getContext('2d')
  const [name,en,job,area,birthday]=people[i]
  const [ink,accent,,,,hp]=palettes[i]
  b.setTransform(canvas.width/800,0,0,canvas.height/1080,0,0)
  b.clearRect(0,0,800,1080)
  b.lineJoin=b.lineCap='round'
  function gradient(x,y,X,Y,...colors) {
    const g=b.createLinearGradient(x,y,X,Y)
    colors.forEach((col,k)=>g.addColorStop(k/(colors.length-1),col))
    return g
  }
  function shape(p,fill,line,n=2) {
    if(fill) {b.fillStyle=fill;b.fill(p)}
    if(line) {b.strokeStyle=line;b.lineWidth=n;b.stroke(p)}
  }
  function rect(x,y,w,h,r,fill,line,n) {
    const p=new Path2D()
    p.roundRect(x,y,w,h,r)
    shape(p,fill,line,n)
  }
  function path(d,f,l,n) {shape(new Path2D(d),f,l,n)}
  function star(x,y,s,col) {
    b.save()
    b.translate(x,y); b.scale(s,s)
    path('M0 -1 Q.1 -.12 .86 0 Q.1 .12 0 1 Q-.1 .12 -.86 0 Q-.1 -.12 0 -1',col)
    b.restore()
  }
  function text(str,x,y,size,col,font='Wen',align='center') {
    b.textAlign=align
    b.fillStyle=col
    b.font='bold '+size+'px '+font+', serif'
    b.fillText(str,x,y)
  }
  const paper='#fff9e1'
  const gold=gradient(32,0,720,190,'#eeb75e','#fffbc8','#ffcc76','#fff5bd','#ffbb69','#fff6bb')
  const foil=gradient(0,100,746,940,'#ffe382','#9afff2','#eccdff','#fff4bc','#70cffe','#ffc7ef','#ffeb78')
  const space=gradient(40,24,430,1040,'#0d1b3d',ink,'#142148')
  let seed=2523+i*541
  function rnd() { seed=seed*16807%2147483647; return seed/2147483647 }
  function corners(ornate) {
    for(let j=0;j<4;j++) {
      b.save()
      b.translate(j%2?800:0,j>1?1080:0)
      b.scale(j%2?-1:1,j>1?-1:1)
      if(ornate) {
        path('M25 233 Q27 161 46 137 Q21 63 70 61 Q103 64 84 83 Q67 93 63 75 M43 134 Q63 27 177 24 M37 97 Q46 52 97 37',null,gold,3)
        star(48,48,16,paper);star(38,157,9,'#ffe899')
      } else {
        path('M26 284 Q68 27 202 29 Q63 23 51 103 C42 174 121 117 71 105 M28 190 Q70 63 301 27',null,gold,3.7)
        star(59,59,18,paper)
      }
      b.restore()
    }
  }
  function jewels(x,y) {
    for(let j=-1;j<=1;j++)star(x+j*29,y,j===0?22:13,paper)
  }

  if(!front) {
    rect(0,0,800,1080,46,edition===1?paper:foil)
    const base=edition===1?paper:edition===2?
      gradient(0,0,730,1030,'#f8efff','#aceaf4','#fbf8da','#ffcee2'):space
    rect(14,14,772,1052,34,base,edition===1?ink:'#fff9d2',4)
    if(edition===0) {
      for(let j=0;j<3;j++) {
        const p=new Path2D()
        p.ellipse(400,523,342-j*20,338-j*77,j*.7,0,Math.PI*2)
        shape(p,null,'#ffeba18c',2.2)
      }
      for(let j=0;j<122;j++)star(48+rnd()*704,155+rnd()*670,2+11*rnd()**4,j%2?'#fff9':'#fff6bb')
    }
    if(edition===1) {
      rect(64,65,672,772,152,gradient(75,65,720,845,'#fffbe1',ink+'67','#ffdcaa'),ink,4)
      for(let j=0;j<8;j++)path('M70 '+(310+j*55)+'q160 -69 330 0t330 0',null,'#fff9',3)
    }
    if(edition===2) {
      b.save()
      b.beginPath();b.roundRect(17,17,766,1046,32);b.clip()
      for(let j=0;j<28;j++) {
        b.save();b.translate(400,511);b.rotate(j*Math.PI/14)
        path('M0 0 L-69 -680 L69 -680Z',j%2?'#fff5':ink+'21','#fff9',3);b.restore()
      }
      path('M400 97 L732 315 V715 L400 944 L68 715 V315Z','#fff6','white',9)
      b.restore()
    }
    return
  }
  if(edition===0) {
    rect(26,26,748,1028,30,null,gold,3)
    corners(false)
    signature(b,i,118,109,80)
    text(en,662,124,en.length>7?37:40,paper,'Georgia','right')
    text(job,400,940,56,gold)
    text(area+'  ·  '+birthday,400,1007,33,paper)
    text(cardNo(i),154,977,34,gold,'Georgia')
    jewels(644,967)
  } else if(edition===1) {
    for(let j=0;j<44;j++)for(const x of [17,783])rect(x-6,37+23*j,12,12,6,ink)
    b.setLineDash([7,9]);rect(44,42,712,995,22,null,ink,3);b.setLineDash([])
    rect(244,79,312,64,32,ink)
    text(area+'   ✦   '+cardNo(i),400,125,34,paper)
    signature(b,i,80,898,88,{paper:true})
    text(en+'  /  '+job,89,998,34,ink,'Wen','left')
    b.save();b.translate(619,908);b.rotate(-.23)
    rect(-96,-96,192,192,96,null,ink,5);rect(-86,-86,172,172,86,null,ink)
    text(birthday,0,14,32,ink)
    star(0,-48,18,ink);star(0,49,18,ink)
    b.restore()
  } else if(edition===2) {
    rect(32,32,736,1016,32,null,'white',7)
    for(let j=0;j<8;j++) {
      b.save();b.translate(j%2?721:79,127+Math.floor(j/2)*267)
      path('M0 -40 L23 0 0 40 -23 0Z',ink,'#fff',5)
      path('M0 -38 L21 0 0 8Z','#fffa')
      b.restore()
    }
    text('✧   '+job+'   ✧',400,122,43,ink)
    rect(136,838,528,179,89,'#fffefaee',ink,4)
    signature(b,i,400,901,82,{center:true,paper:true})
    text(en+'    ✦    '+cardNo(i),400,985,33,ink,'Georgia')
  } else if(edition===3) {
    rect(25,27,750,1026,27,null,'#fff6bfbe',2.7)
    rect(27,141,746,808,[83,83,118,118],null,gold,6)
    signature(b,i,68,82,80)
    text(area+'  ✦  '+cardNo(i),729,99,36,paper,'Wen','right')
    const length=scenes[i].length*50
    text(scenes[i],400,1026,51,paper)
    for(const sign of [-1,1]) {
      const x=400+sign*(length/2+65)
      star(x,1008,23,gold)
      path('M'+(x+sign*28)+' 1008 h'+sign*52,null,gold,2.5)
    }
  } else {
    rect(7,7,786,1066,41,null,gold,9)
    rect(16,16,768,1048,35,null,foil,7)
    rect(25,25,750,1030,30,null,gold,2.6)
    rect(26,27,748,1026,28,gradient(0,30,0,272,'#0c1938','#11264eb3','#13255100'))
    rect(26,806,748,246,28,gradient(0,811,0,1046,'#15285500','#12254b80','#112344f5','#0c183a'))
    corners(true)
    for(let k=0;k<2;k++) {
      b.save()
      if(k){b.translate(800,0);b.scale(-1,1)}
      path('M25 351 Q42 409 26 474 L42 540 L26 606 Q42 671 25 729',null,gold,3)
      star(42,540,18,'#ffedaa');b.restore()
    }
    signature(b,i,83,92,84,{badge:false})
    text(en,name.length===3?348:280,103,30,gold,'Georgia','left')
    text('HP',545,103,24,gold,'Georgia')
    text(String(hp),609,109,49,paper,'Georgia')
    rect(658,63,60,60,30,ink,gold,3.6)
    emblem(b,i,688,93,55)
    path('M82 145 H398 L412 136 H706 M93 936 H348 L372 948 H428 L452 936 H707',null,gold,2.5)
    star(400,942,17,'#fff8c9')
    text(scenes[i],400,1015,52,gold)
    text(cardNo(i)+' / 010',165,1008,29,paper,'Georgia')
    jewels(648,997)
  }
  if(edition!==1)for(let j=0;j<9;j++) {
    const x=j%2?708-rnd()*60:78+rnd()*65
    star(x,194+rnd()*608,6+16*rnd()**2,j%3===0?accent:'#fffdeb')
  }
}
