// Static card print renderer. Each motif uses a separate composition.
const editions=['星轨烫金','海风邮票','糖晶彩窗']
const themes=['#286882','#72983f','#337766','#496198','#ae4643','#388471','#9b5b38','#b46991','#685886','#267e9b']
function paint(c,r,i,e,img){
 const b=c.getContext('2d'),id=String(i+1).padStart(3,'0'),[name,en,job,sector,birthday]=r,ink=themes[i],paper='#fff9dd'
 c.width=800;c.height=1080
 function grad(x,y,X,Y,...colors){const g=b.createLinearGradient(x,y,X,Y);colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g}
 const gold=grad(0,0,720,250,'#d4983f','#fffac2','#ffd17e','#fffcd4','#ffa952','#fff6b0'),foil=grad(0,0,800,1080,'#ffd884','#b0ffed','#e2c0ff','#ffdaa2','#c8fdfc','#febeff','#ffec96')
 function rect(x,y,w,h,r,fill,line,n=2){b.beginPath();b.roundRect(x,y,w,h,r);if(fill){b.fillStyle=fill;b.fill()}if(line){b.lineWidth=n;b.strokeStyle=line;b.stroke()}}
 function path(d,f,l,n=2){const p=new Path2D(d);if(f){b.fillStyle=f;b.fill(p)}if(l){b.strokeStyle=l;b.lineWidth=n;b.stroke(p)}}
 function txt(t,x,y,size,col,font='Wen',align='center'){b.textAlign=align;b.fillStyle=col;b.font='bold '+size+'px '+font;b.fillText(t,x,y)}
 function star(x,y,s,col){b.save();b.translate(x,y);b.scale(s,s);path('M0 -1 Q.1 -.1 .86 0 Q.1 .1 0 1 Q-.1 .1 -.86 0 Q-.1 -.1 0 -1',col);b.restore()}
 let seed=331+i
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 rect(1,1,798,1078,46,e===1?paper:foil);b.clip()
 const base=e===0?grad(0,35,230,1000,'#11234b',ink,'#14234d'):e===1?paper:grad(0,0,700,940,'#f8efff','#aceaf4','#fbf8da','#ffcee2')
 rect(14,14,772,1052,35,base,e===1?ink:'#ffffff',4)
 if(e===0){
 rect(26,26,748,1028,30,null,gold,3)
 for(let j=0;j<3;j++){b.beginPath();b.ellipse(400,523,342-j*20,338-j*77,j*.7,0,7);b.strokeStyle='#ffeba199';b.lineWidth=2;b.stroke()}
 for(let j=0;j<4;j++){b.save();b.translate(j%2?800:0,j>1?1080:0);b.scale(j%2?-1:1,j>1?-1:1);path('M25 285 Q75 27 202 29 Q63 23 51 103 C42 174 121 117 71 105 M28 190 Q70 63 301 27',null,gold,4);star(59,60,19,paper);b.restore()}
 txt(name,130,141,76,gold,'Wen','left');txt(en,657,125,39,paper,'Georgia','right')
 txt(job,400,940,55,gold);txt(sector+'  ·  '+birthday,400,1005,32,paper)
 txt(id,160,975,34,gold,'Georgia');for(let j=0;j<3;j++)star(608+j*24,969,j===1?22:14,paper)
 }else if(e===1){
 for(let j=0;j<44;j++){for(let x of [17,783])rect(x-6,37+23*j,12,12,6,ink)}
 b.setLineDash([7,9]);rect(44,42,712,995,22,null,ink,3);b.setLineDash([])
 rect(64,65,672,772,160,grad(75,65,720,835,'#fffddc',ink+'66','#ffdfaa'),ink,4)
 for(let j=0;j<8;j++)path('M70 '+(300+j*54)+' q160 -69 330 0 t330 0',null,'#fffc',3)
 rect(244,79,312,64,32,ink);txt(sector+'   ✦   '+id,400,125,34,paper)
 txt(name,85,939,78,ink,'Wen','left');txt(en+'  /  '+job,89,999,35,ink,'Wen','left')
 b.save();b.translate(619,908);b.rotate(-.23);rect(-96,-96,192,192,96,null,ink,5);rect(-86,-86,172,172,86,null,ink);txt(birthday,0,14,32,ink);star(0,-48,18,ink);star(0,49,18,ink);b.restore()
 }else{
 for(let j=0;j<28;j++){b.save();b.translate(400,511);b.rotate(j*Math.PI/14);path('M0 0 L-65 -570 L65 -570 Z',j%2?'#fff5':ink+'18','#ffffffe0',3);b.restore()}
 rect(32,32,736,1016,32,null,'white',7)
 path('M400 97 L732 315 V715 L400 944 L68 715 V315Z','#fff6','white',9)
 for(let j=0;j<8;j++){b.save();b.translate(j%2?721:79,127+Math.floor(j/2)*267);path('M0 -40 L23 0 0 40 -23 0Z',ink,'#fff',5);path('M0 -38 L21 0 0 8Z','#fffa');b.restore()}
 txt('✧   '+job+'   ✧',400,123,42,ink)
 rect(136,838,528,179,89,'#ffffffdf',ink,4);txt(name,400,934,79,ink);txt(en+'    ✦    '+id,400,986,34,ink,'Georgia')
 }
 for(let j=0;j<105;j++)star(60+rnd()*680,159+rnd()*659,3+12*rnd()**4,j%2?'#fff9':'#fff6bb')
 b.save();b.shadowColor='#15234a44';b.shadowBlur=20;b.shadowOffsetY=14
 const sz=e===1?715:774
 b.drawImage(img,(800-sz)/2,e===1?134:102,sz,sz*1990/1904);b.restore()
 b.save();b.beginPath();b.roundRect(17,17,766,1046,34);b.clip()
 b.globalCompositeOperation='screen'
 for(const [s,r] of [[-180,118],[45,35],[745,150],[930,45]]){
 b.fillStyle=grad(s,0,s+r,r*.61,'#ffffff00','#da71ff33','#4bfaff55','#ffffad40','#ffc6c000');b.fillRect(0,0,800,1080)}
 b.restore()
 for(let j=0;j<10;j++){let x=j%2?698-rnd()*71:81+rnd()*92,y=190+rnd()*585;star(x,y,10+rnd()*24,'#fffce6')}
}
