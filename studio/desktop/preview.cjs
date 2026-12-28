'use strict';
const path=require('node:path');
const {serve,phone,start}=require(path.join(process.cwd(),'tests','lib.js'));
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd()]}));
const [scene,out]=process.argv.slice(2);
(async()=>{
  if(!['home','whisperwood','town'].includes(scene)) throw new Error('Unknown scene');
  const browser=await chromium.launch();
  let server;
  try {
    server=await serve();
    const ctx=await phone(browser);
    const page=await start({ctx,url:server.url+'zone/'},['fox','bunny'],scene);
    await page.evaluate(()=>document.fonts.ready);
    if(page.errs.length) throw new Error(page.errs.slice(0,2).join('\n'));
    await page.screenshot({path:out,animations:'disabled',scale:'css'});
    await ctx.close();
  } finally {
    if(server) server.close();
    await browser.close();
  }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
