// Simulate wx events against the real game.js entry and a drawing surface.
// This is deliberately not a substitute for checking in WeChat DevTools on a device.
const assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
const entry=require('../js/main')
let instance,screen,callback,ms=10000
const handlers={}
const storage=new Map()
const create=entry.create
entry.create=env=>{instance=create(env);return instance}
global.requestAnimationFrame=fn=>{callback=fn}
const oldNow=Date.now
Date.now=()=>ms
global.wx={
  getWindowInfo(){return {windowWidth:390,windowHeight:844,pixelRatio:2,safeArea:{top:44,bottom:810}}},
  getMenuButtonBoundingClientRect(){return {bottom:84}},
  createCanvas(){
    const canvas=createCanvas(1,1)
    if(!screen)screen=canvas
    return canvas
  },
  getStorageSync(k){return storage.get(k)||''},setStorageSync(k,v){storage.set(k,v)}
}
for(const name of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','Show','WindowResize']){
  wx['on'+name]=fn=>{handlers[name]=fn}
}
function step(count=1){
  for(let i=0;i<count;i++){
    ms+=40
    callback()
  }
}
function send(name,x,y){
  const g=instance.state
  handlers['Touch'+name]({changedTouches:[{identifier:1,clientX:(g.ox+x*g.scale)/g.dpr,clientY:(g.oy+y*g.scale)/g.dpr}]})
}
try{
  require('../game')
  step(2)
  const g=instance.state
  assert.equal(screen.width,780)
  assert.ok(g.oy/g.dpr>84)
  send('Start',142,310)
  send('Move',224,312)
  send('End',224,312)
  assert.equal(g.phase,'down')
  handlers.Hide();step(15)
  assert.equal(g.age,0)
  handlers.Show();step(58)
  assert.equal(g.run.tries,4)
  assert.ok(g.run.score>0)
  assert.equal(g.menu,'starter')
  assert.equal(g.run.charge,0)
  function press(key){
    const target=g.hits.find(hit=>hit.key===key)
    assert.ok(target)
    send('Start',target.x,target.cy)
    send('End',target.x,target.cy)
    step()
  }
  const offers=g.offers.slice()
  press('reroll')
  assert.equal(new Set(offers.concat(g.offers)).size,6)
  press(g.offers[0])
  step(26)
  assert.equal(g.run.upgrades,1)
  assert.equal(g.menu,'')
  assert.equal(g.phase,'aim')
  handlers.WindowResize()
  send('Start',224,310);handlers.TouchCancel()
  assert.equal(g.held,'')
  send('Start',380,145);send('End',380,145);step(2)
  assert.equal(g.menu,'pause')
  press('back')
  const switchMode=x=>{
    send('Start',x,g.h-3);send('End',x,g.h-3);step()
  }
  switchMode(321)
  assert.equal(g.menu,'kits')
  press('meteor')
  step(35)
  assert.equal(g.run.wave,1)
  assert.ok(g.localSave)
  assert.ok((g.oy+(g.h+50)*g.scale)/g.dpr<=810)
  send('Start',g.run.starX,330);send('End',g.run.starX,330)
  step(71)
  assert.equal(g.run.hits,1)
  const saved=JSON.parse(storage.get('grab.v1.endless'))
  assert.equal(saved.run.score,g.run.score)
  switchMode(124)
  assert.equal(g.run.wave,0)
  assert.equal(g.run.upgrades,1)
  switchMode(321)
  assert.equal(g.run.score,saved.run.score)
  assert.equal(g.run.tries,saved.run.tries)
  console.log('WeChat entry, simulated touch, mode switching, save, resume, install, resize, hide/show and pause passed.')
}finally{Date.now=oldNow}
