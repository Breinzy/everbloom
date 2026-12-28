'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const {spawnSync} = require('node:child_process');
const repo = path.resolve(__dirname,'../..');
const server = path.join(__dirname,'../desktop/server.cjs');
const study = path.join(__dirname,'../everbloom-director/references');
function setup(t, opts={}) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(),'eb-test-'));
  t.after(()=>fs.rmSync(home,{recursive:true,force:true}));
  const state=path.join(home,'.everbloom-studio');
  const env={...process.env,HOME:home,USERPROFILE:home,EB_ROOT:'',EB_OPENAI:'',EB_CODEX:'',EB_RUN:'',...opts};
  function rpc(method,params) {
    const req={jsonrpc:'2.0',id:3,method,params};
    const child=spawnSync(process.execPath,[server],{env,encoding:'utf8',input:JSON.stringify(req)+'\n'});
    assert.equal(child.status,0,child.stderr);
    const response=JSON.parse(child.stdout);
    assert.equal(response.id,3);
    assert(!response.error);
    return response.result;
  }
  const call=(name,args={})=>rpc('tools/call',{name,arguments:args});
  const data=(name,args)=>{const v=call(name,args);assert(!v.isError,v.content[0].text);return JSON.parse(v.content[0].text)};
  return {home,state,env,rpc,call,data};
}
test('handshake and default tools have no paid or execution capability',t=>{
  const {rpc,call,data,state}=setup(t);
  assert.equal(rpc('initialize',{protocolVersion:'2025-06-18'}).protocolVersion,'2025-06-18');
  assert.deepEqual(rpc('tools/list').tools.map(x=>x.name).sort(),['eb_art','eb_connections','eb_decide','eb_references','eb_start']);
  assert.equal(data('eb_start').status.checkout,'unselected');
  assert.match(call('eb_art').content[0].text,/Honey Bun/);
  assert.match(call('eb_connections').content[0].text,/api.pixellab.ai/);
  for(const name of ['eb_compose','eb_concept','eb_review','eb_export','eb_checks']) assert(call(name).isError);
  assert(!fs.existsSync(state));
});
test('practice PNGs read back byte for byte, no private images selected by default',t=>{
  const {call,data}=setup(t);
  const result=call('eb_references',{source:'studies'}).content.filter(x=>x.type==='image');
  assert.equal(result.length,2);
  ['path','motion'].forEach((id,i)=>assert.equal(result[i].data,fs.readFileSync(path.join(study,id+'.png'),'base64')));
  assert.deepEqual(data('eb_references',{source:'private'}).expectedPNG.player,[40,56]);
  assert(call('eb_references',{source:'../../secret'}).isError);
});
test('design choices persist, duplicate and credential-like text cannot add rows',t=>{
  const {call,data}=setup(t);
  const note={topic:'art',choice:'B',keep:'quiet ground',change:'paws'};
  assert(!call('eb_decide',note).isError);
  assert.match(call('eb_decide',note).content[0].text,/Already/);
  assert(call('eb_decide',{...note,keep:'Bearer dummy'}).isError);
  assert(call('eb_decide',{...note,file:'x'}).isError);
  const past=data('eb_start').decisions;
  assert.equal(past.length,1);
  assert.equal(past[0].change,'paws');
});
test('read-only creator and coat calculations match game data',t=>{
  const {data,call}=setup(t,{EB_ROOT:repo});
  const assets=data('eb_assets');
  assert.deepEqual(assets.player.cell,[40,56]);
  assert.deepEqual(assets.player.feet,[20,52]);
  assert.equal(assets.player.animations.down_walk.frames,8);
  for(const dog of ['Yuuki','Pika']){
    assert.deepEqual(assets[dog].cell,[30,26]);
    assert.deepEqual(assets[dog].feet,[14,24]);
  }
  const odds=data('eb_balance');
  assert.deepEqual([odds.meanEggs,odds.rows[4].cumulativePct,odds.rows[6].cumulativePct,odds.rows[9].cumulativePct],[6.373,22.62,66.48,100]);
  assert(call('eb_checks',{suite:'quick'}).isError);
});
test('bad dimensions fail before invoking Aseprite',t=>{
  const {state,call}=setup(t,{EB_RUN:'true'});
  fs.mkdirSync(state);
  fs.copyFileSync(path.join(study,'motion.png'),path.join(state,'scene.png'));
  const failure=call('eb_compose');
  assert(failure.isError);
  assert.match(failure.content[0].text,/195 × 144/);
  assert(call('eb_export',{kind:'../sprite'}).isError);
});
test('local test calls use the requested suite only and stop on failed saves',t=>{
  const {home,env,call,data}=setup(t,{EB_RUN:'true'});
  env.EB_ROOT=home;
  fs.mkdirSync(path.join(home,'game','zone'),{recursive:true});
  fs.mkdirSync(path.join(home,'tests'));
  for(const p of ['game/zone/game.js','tests/lib.js','tests/puzzles.js','tests/saves.js']) fs.writeFileSync(path.join(home,p),'');
  assert(data('eb_checks',{suite:'quick'}).pass);
  fs.writeFileSync(path.join(home,'tests/saves.js'),'process.exit(2)');
  const failed=call('eb_checks',{suite:'quick'});
  assert(failed.isError);
  assert.deepEqual(JSON.parse(failed.content[0].text).skipped,['puzzles']);
  assert(call('eb_checks',{suite:'../anything'}).isError);
  assert(call('eb_preview',{scene:'../anything'}).isError);
});
test('new coat code must be reviewed before reporting numbers',t=>{
  const {home,env,call}=setup(t);
  env.EB_ROOT=home;
  fs.mkdirSync(path.join(home,'game','zone'),{recursive:true});
  fs.mkdirSync(path.join(home,'tests'));
  for(const p of ['game/zone/game.js','tests/lib.js','game/zone/families.js']) fs.writeFileSync(path.join(home,p),'');
  assert.match(call('eb_balance').content[0].text,/rule changed/);
});
