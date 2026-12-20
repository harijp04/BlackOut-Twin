import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5179'],{stdio:'inherit'})
let browser
try {
 for(let i=0;i<30;i++){try{if((await fetch('http://127.0.0.1:5179/')).ok)break}catch{} await new Promise(r=>setTimeout(r,300))}
 let launch={headless:true,args:['--no-sandbox']}
 if(process.env.CHROMIUM_ADAPTER==='sparticuz'){const adapter=(await import('@sparticuz/chromium')).default;launch={...launch,executablePath:await adapter.executablePath(),args:adapter.args}}
 browser=await chromium.launch(launch)
 const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await mkdir('screenshots',{recursive:true})
 await page.goto('http://127.0.0.1:5179/');await page.getByRole('heading',{name:'Emergency operations'}).waitFor()
 await page.screenshot({path:'screenshots/dashboard.png',fullPage:true})
 await page.getByRole('button',{name:'Apply optimized plan'}).click()
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:'screenshots/recovery.png',fullPage:true})
 await page.getByRole('button',{name:'Crisis Simulator'}).click()
 await page.getByRole('combobox',{name:'Winter scenario'}).selectOption('blackout')
 await page.getByRole('button',{name:'Play',exact:true}).click()
 await page.waitForTimeout(900)
 await page.getByRole('button',{name:'Pause',exact:true}).click()
 await page.getByRole('button',{name:'Reset simulation'}).click()
 await page.getByRole('button',{name:'Digital Twin'}).click()
 await page.getByText('Water Works',{exact:true}).first().click()
 await page.getByRole('button',{name:'Impact Analytics'}).click()
 await page.getByRole('heading',{name:'Community impact at T+0h'}).waitFor()
 await page.getByRole('button',{name:'Disaster Time Machine'}).click()
 await page.getByRole('heading',{name:'Disaster time machine',level:2}).waitFor()
 await page.getByRole('heading',{name:'Failure countdown'}).waitFor()
 await page.getByRole('slider',{name:'Response delay'}).fill('12')
 await page.getByRole('heading',{name:'Why this plan?'}).waitFor()
 await page.getByRole('button',{name:'Apply early response to digital twin'}).click()
 await page.getByRole('heading',{name:'Digital Twin',exact:true}).waitFor()
 await page.getByRole('button',{name:'AWS Architecture'}).click()
 await page.getByText('Current execution source:',{exact:false}).waitFor()
 await page.getByRole('button',{name:'Overview'}).click()
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export report'}).filter({visible:true}).click();await download
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(500);await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 await page.screenshot({path:'screenshots/mobile.png',fullPage:true})
 assert.deepEqual(errors,[])
 console.log('Browser smoke checks completed: 7 sections including time machine, playback, scenario selection, optimizer, node selection and report export; no runtime errors.')
}finally{await browser?.close();server.kill()}
