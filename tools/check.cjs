// Run against the local album or pass a published album URL as argument.
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const root=path.resolve(__dirname,'..')
const base=process.argv[2]||pathToFileURL(path.join(root,'index.html')).href
const failures=[]
const allFiles=new Set()
function observe(page) {
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>failures.push(e.message))
  page.on('response',r=>{if(r.status()>=400)failures.push(r.status()+' '+r.url())})
}
async function ready(page) {
  const results=await page.locator('#board').evaluate(el=>Promise.all([...el.children].map(face=>face.ready)))
  assert.ok(results.length&&results.every(Boolean),'Missing layer or fallback image')
}
async function downloads(page,ids) {
  await page.click('#save')
  const actual=await page.locator('#save-sheet a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))
  assert.deepEqual(actual,ids.flatMap(id=>['cards/'+id+'.webp','stereo/'+id+'.heic','stereo/'+id+'.jpg']))
  for(const rel of actual){
    assert.ok(fs.statSync(path.join(root,rel)).size>1024,rel)
    allFiles.add(rel)
  }
  await page.click('#save-close')
}
async function checkServerFiles(page) {
  if(!/^https?:/.test(base))return
  const {createHash}=require('node:crypto')
  const paths=[...allFiles].map(rel=>[rel,createHash('sha256').update(fs.readFileSync(path.join(root,rel))).digest('hex')])
  const errors=await page.evaluate(async queue=>{
    const failed=[]
    async function worker() {
      while(queue.length){
        const [rel,want]=queue.shift()
        try {
          const response=await fetch(rel,{cache:'reload'})
          if(!response.ok)throw new Error('HTTP '+response.status)
          const bytes=await response.arrayBuffer()
          const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
          const actual=Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('')
          if(actual!==want)throw new Error('SHA-256 mismatch')
        }catch(e){failed.push([rel,e.message])}
      }
    }
    await Promise.all(Array.from({length:4},worker))
    return failed
  },paths)
  assert.deepEqual(errors,[])
  console.log('Server: 162 downloads match the local files byte for byte')
}
async function inspect(page) {
  await page.click('#inspect')
  await page.click('#plus')
  assert.equal(await page.textContent('#resetZoom'),'140%')
  await page.click('#resetZoom')
  await page.click('#hide')
  assert.equal(await page.isVisible('#back'),false)
  await page.keyboard.press('h')
  assert.equal(await page.isVisible('#back'),true)
  await page.keyboard.press('Escape')
  await page.waitForSelector('#inspect')
}
async function desktop(browser) {
  const page=await browser.newPage({viewport:{width:1440,height:1040}})
  observe(page)
  const count=selector=>page.locator(selector).count()
  const click=selector=>page.locator(selector).click()
  await page.goto(base)
  await page.waitForSelector('#cover .ready')
  assert.equal(await count('#grid button'),10)
  await click('#sky')
  assert.ok(await page.locator('body.night').count())
  await click('#sky')
  await click('[data-region="诺森"]')
  assert.equal(await count('#grid button'),2)
  await page.fill('input','玩偶')
  assert.equal(await count('#grid button'),1)
  await click('#grid button')
  assert.equal(await count('#next'),0)
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.textContent('.bio h2'),'绵朵莉')
  await click('#close')
  await page.fill('input','不存在的友邻')
  await click('#reset')
  assert.equal(await count('#grid button'),10)
  await click('[data-shelf="-1"]')
  assert.equal(await page.locator('#grid button').evaluateAll(nodes=>new Set(nodes.map(n=>n.dataset.edition)).size),5)
  await click('[data-shelf="3"]')
  await page.locator('#grid').evaluate(el=>el.scrollIntoView({block:'center'}))
  await page.waitForFunction(()=>document.querySelectorAll('#grid .ready').length===10)
  const positions=()=>page.locator('#grid .prism').evaluateAll(nodes=>nodes.map(n=>Number(n.style.getPropertyValue('--x'))))
  await page.mouse.move(35,100)
  await page.waitForFunction(()=>[...document.querySelectorAll('#grid .prism')].every(n=>Number(n.style.getPropertyValue('--x'))<-.1))
  const start=await positions()
  await page.mouse.move(1405,919,{steps:5})
  await page.waitForFunction(()=>[...document.querySelectorAll('#grid .prism')].every(n=>Number(n.style.getPropertyValue('--x'))>.1))
  const end=await positions()
  assert.equal(start.filter((x,i)=>end[i]-x>.2).length,10)
  await click('#grid [data-card="0"]')
  await click('#gloss')
  const faces=new Set()
  for(let i=0;i<10;i++) {
    for(let e=0;e<5;e++) {
      await click('[data-finish="'+e+'"]')
      await ready(page)
      assert.equal(new URL(page.url()).hash,'#card/'+i+'/'+e)
      assert.equal(await count('#board .neighbor-'+i+'.edition-'+e),1)
      const label=await page.getAttribute('#board .prism','aria-label')
      assert.ok(label.startsWith(await page.textContent('.bio h2')))
      faces.add(label)
      await downloads(page,[i+'-'+e])
    }
    if(i<9)await click('#next')
  }
  assert.equal(faces.size,50)
  await page.keyboard.press('ArrowRight')
  await ready(page)
  assert.equal(await page.textContent('.bio h2'),'云果')
  assert.equal(await page.isVisible('#board .shimmer'),false)
  await click('[data-mode="pair"]')
  await ready(page)
  const pair=await page.locator('#board .prism').evaluateAll(cards=>cards.map(c=>
    ['.landscape','.figure','.lead'].map(s=>new DOMMatrixReadOnly(getComputedStyle(c.querySelector(s)).transform).m41)))
  assert.equal(pair.length,2)
  for(const [bg,figure,prop] of pair){
    assert.ok(bg*figure<0&&Math.abs(prop)>Math.abs(figure))
  }
  assert.ok(pair[0][0]*pair[1][0]<0)

  await click('#split')
  for(const [n,part] of ['.landscape','.figure','.lead'].entries()){
    await click('[data-layer="'+(n+1)+'"]')
    await ready(page)
    assert.equal(await page.isVisible('#board '+part),true)
  }
  await click('#split')
  await click('#gloss')
  await inspect(page)
  await click('#close')
  await click('[data-side="2"]')
  assert.equal(await count('#tickets .foil-ticket'),4)
  await click('#tickets [data-ticket="0"]')
  for(let i=0;i<2;i++){
    await ready(page)
    await downloads(page,['ticket-'+i+'-front','ticket-'+i+'-back'])
    await click('[data-face="0"]')
    await ready(page)
    await click('#inspect')
    await click('#turn')
    await ready(page)
    assert.match(await page.getAttribute('#board .foil-ticket','aria-label'),/背面$/)
    await click('#back')
    await click('[data-face="2"]')
    if(!i)await click('#next')
  }
  await inspect(page)
  assert.equal(allFiles.size,162)
  await click('#close')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>!document.querySelector('.fan .prism,#grid .prism'))
  await click('#play')
  assert.equal(await count('#auto'),0)
  await click('#close')
  await checkServerFiles(page)
  await page.close()
  console.log('Desktop: 10 moving cards, 50 faces, 2 double-sided tickets, 162 file links, layers, inspection, filters, reduced motion')
}

async function mobile(browser) {
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  observe(p)
  const tap=s=>p.locator(s).tap()
  await p.goto(base.split('#')[0]+'#card/3/4')
  await ready(p)
  assert.equal(await p.textContent('.bio h2'),'哈佩诺')
  await tap('#inspect')
  const cdp=await p.context().newCDPSession(p)
  const gesture=(type,coords)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map(([x,y],id)=>({x,y,id}))})
  await gesture('touchStart',[[148,400],[242,400]])
  await gesture('touchMove',[[95,400],[295,400]])
  await gesture('touchEnd',[])
  assert.ok(parseInt(await p.textContent('#resetZoom'))>165,'Pinch to zoom')
  const initial=await p.locator('#board').boundingBox()
  await gesture('touchStart',[[196,350]])
  await gesture('touchMove',[[250,360]])
  await gesture('touchEnd',[])
  const moved=await p.locator('#board').boundingBox()
  assert.ok(moved.x-initial.x>30,'Pan zoomed image')
  await tap('#resetZoom')
  await tap('#back')
  await tap('#close')
  await p.waitForFunction(()=>location.hash==='#album')
  const box=await p.locator('#grid [data-card="3"]').boundingBox()
  assert.ok(box.y>=0&&box.y+box.height<=844,'Return to linked card')
  await p.evaluate(()=>{DeviceOrientationEvent.requestPermission=async()=>'denied'})
  await tap('.gyro-row [data-sense]')
  await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('未获得'))
  await p.evaluate(()=>{DeviceOrientationEvent.requestPermission=async()=>'granted'})
  await tap('.gyro-row [data-sense]')
  const tilt=gamma=>p.evaluate(g=>dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:45,gamma:g})),gamma)
  await tilt(0)
  await tilt(17)
  await p.waitForFunction(()=>Number(document.querySelector('#grid .ready')?.style.getPropertyValue('--x'))>.6)
  await tap('#grid [data-card="0"]')
  await tilt(-18)
  await p.waitForFunction(()=>Number(document.querySelector('#board .ready')?.style.getPropertyValue('--x'))<-.6)
  await tap('#close')
  await tap('[data-side="2"]')
  await tap('[data-ticket="1"]')
  await ready(p)
  const ticket=await p.locator('#board').boundingBox()
  const touch=[[ticket.x+ticket.width*.9,ticket.y+ticket.height*.5]]
  await gesture('touchStart',touch)
  const xAbove=()=>[...document.querySelectorAll('#board .foil-ticket')].every(t=>Number(t.style.getPropertyValue('--x'))>.55)
  await p.waitForFunction(xAbove)
  await tilt(-21)
  await p.waitForTimeout(270)
  assert.ok(await p.evaluate(xAbove),'Touch takes priority over tilt on both ticket sides')
  await gesture('touchEnd',[])
  await p.waitForFunction(()=>[...document.querySelectorAll('#board .foil-ticket')].every(t=>Number(t.style.getPropertyValue('--x'))<-.6))
  await tap('#viewer [data-sense]')
  assert.equal(await p.getAttribute('#viewer [data-sense]','aria-pressed'),'false')
  await p.close()
  console.log('Mobile emulation: share link, pinch and pan, orientation events, touch override on both ticket sides, denied/granted permission')
}

;(async()=>{
  const b=await chromium.launch()
  try{
    await desktop(b)
    await mobile(b)
    assert.deepEqual(failures,[])
    console.log('OK')
  } finally {await b.close()}
})().catch(e=>{console.error(e,failures);process.exitCode=1})
