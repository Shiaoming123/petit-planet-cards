// Optional offline export. Usage is documented in README.md. No staging files
// or raw illustration sources are required in the deployed site.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {encodePair}=require('./spatial.cjs')
const root=path.resolve(__dirname,'..')
const work=fs.mkdtempSync(path.join(os.tmpdir(),'petit-planet-'))
const targets=process.argv.slice(2)
const stereo=targets.includes('--stereo')
const ids=targets.filter(s=>!s.startsWith('--'))

async function exportArtwork() {
  const browser=await chromium.launch()
  try {
    const p=await browser.newPage()
    p.on('pageerror',e=>{throw e})
    const entry=path.join(work,'export.html')
    fs.writeFileSync(entry,'<!doctype html><meta charset="utf-8"><base href="'+pathToFileURL(root+path.sep).href+'">'+
      '<link rel="stylesheet" href="prism.css"><style>body{margin:0}body.stereo{background:#10203b}</style>'+
      ['neighbors','cards','prism','tickets'].map(s=>'<script src="'+s+'.js"></script>').join('')+
      '<body class="'+(stereo?'stereo':'')+'"></body>')
    await p.goto(pathToFileURL(entry).href)
    const items=await p.evaluate(()=>[
      ...people.flatMap((_,i)=>editions.map((_,e)=>({i,e,id:i+'-'+e}))),
      ...tickets.flatMap((_,i)=>[false,true].map(back=>({i,back,id:'ticket-'+i+'-'+(back?'back':'front')})))
    ])
    const chosen=items.filter(v=>!ids.length||ids.includes(v.id))
    if(ids.some(id=>!items.find(v=>v.id===id)))throw Error('Unknown card identifier')
    fs.mkdirSync(path.join(root,stereo?'stereo':'cards/thumb'),{recursive:true})
    for(const item of chosen) {
      const ticket=item.back!==undefined
      const [width,height]=ticket?[2016,600]:stereo?[1120,1512]:[1200,1620]
      await p.setViewportSize({width,height})
      await p.evaluate(async({i,e,back})=>{
        const card=back===undefined?makeCard(i,e):ticketFace(i,back)
        document.body.replaceChildren(card)
        if(!await card.ready)throw Error('Missing artwork')
        if(back===false){
          window.ticketImage=new Image()
          ticketImage.src=tickets[i].art
          await ticketImage.decode()
        }
      },item)
      if(stereo){
        const tmp=path.join(work,item.id)
        for(const eye of [1,-1]) {
          await p.evaluate(({eye,i,back})=>{
            if(back===undefined) {
              // A rectified pair. Neither the lettering nor the frame moves.
              for(const el of document.querySelectorAll('.plane')){
                const depth=el.classList.contains('landscape')?-5:el.classList.contains('figure')?1:5
                el.style.transform='translateX('+(eye*depth)+'px)'
              }
            } else paintTicket(document.querySelector('canvas'),i,back,window.ticketImage,eye)
          },{...item,eye})
          await p.screenshot({path:tmp+(eye===1?'-L.png':'-R.png')})
        }
        encodePair(tmp,path.join(root,'stereo',item.id),width,height)
      } else {
        const shot=await p.screenshot({omitBackground:true})
        const versions=await p.evaluate(async({src,ticket})=>{
          const im=new Image()
          im.src='data:image/png;base64,'+src
          await im.decode()
          return (ticket?[2016]:[1200,480]).map(w=>{
            const c=document.createElement('canvas')
            c.width=w;c.height=Math.round(w*im.height/im.width)
            const g=c.getContext('2d')
            g.imageSmoothingQuality='high'
            g.drawImage(im,0,0,c.width,c.height)
            return c.toDataURL('image/webp',w===480?.90:ticket?.95:.948).split(',')[1]
          })
        },{src:shot.toString('base64'),ticket})
        versions.forEach((str,n)=>fs.writeFileSync(path.join(root,'cards',n?'thumb':'',item.id+'.webp'),Buffer.from(str,'base64')))
      }
      console.log(item.id)
    }
  } finally {
    await browser.close()
    for(const file of fs.readdirSync(work)) {
      if(file==='export.html'||/^[0-9a-z-]+-[LR]\.(png|mp4)$/.test(file))fs.unlinkSync(path.join(work,file))
    }
    if(!fs.readdirSync(work).length)fs.rmdirSync(work)
  }
}
exportArtwork().catch(error=>{console.error(error);process.exitCode=1})
