// Exercise intermediate animation frames with real Canvas 2D paths, without a browser.
const assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
const Game=require('../js/main')
const R=require('../js/rules')
const playAudio=require('../js/sound')
let draws=0,notes=0
const noop=()=>{}
const param={setValueAtTime:noop,exponentialRampToValueAtTime:noop,linearRampToValueAtTime:noop}
const mixer=playAudio(()=>({
  currentTime:0,destination:{},
  createOscillator:()=>({frequency:param,connect:noop,stop:noop,start:()=>{notes++}}),
  createGain:()=>({gain:param,connect:noop})
}))
const triggers=new Set()
const game=Game.create({canvas:createCanvas(1,1),makeCanvas:createCanvas,
  get:()=>'',set:noop,play(key,n){
    const prev=notes
    mixer.play(key,n)
    assert.ok(notes>prev,'Missing cue '+key)
    triggers.add(key)
  }
})
const g=game.state
function shot(keys,x,charge=2,earth=false){
  const r=R.create(()=>.5)
  for(const [i,k] of keys.entries())if(i)R.advance(r,k,()=>.5);else R.equip(r,k)
  Object.assign(g,{phase:'aim',age:0,menu:'',value:0,still:.8,move:null,run:r,earth,x,particles:[]})
  r.charge=charge
  if(earth){r.tries=1;r.items=[{id:'earth',x:224,lift:132,size:226,angle:0}]}
  game.resize(448,824,1)
  game.keyboard(' ',true,false)
  const planned=g.move
  for(let frame=0;frame<160;frame++){
    game.tick(1/60)
    if(frame===35)game.resize(390,844,1.25)
    if(frame%3===0){game.draw();draws++}
    if(g.phase==='aim'||g.phase==='intro')break
  }
  assert.equal(planned.fired,planned.waves.length)
  assert.equal(planned.gain,r.total)
  assert.ok(Number.isFinite(g.value))
}
shot([],224)
shot(['twin','twin','glue','glue','magnet','spark'],224)
shot(['twin','glue','size','size','twin','glue'],48)
shot(['laser','nova','laser','nova','magnet','glue'],400)
shot(['magnet','spark','magnet','spark','nova','gold'],188)
shot(['void','size','size','gold','void','spark'],341)
shot(['size','void','lucky','gold','lucky','gold'],224,0)
shot(['twin','glue','magnet','spark','laser','nova'],224,2,true)
assert.equal(g.menu,'won')
for(const key of ['twin','glue','laser','nova','cross','magnet','spark','storm','smash','power','void','jackpot','won']){
  assert.ok(triggers.has(key),'Missed '+key)
}
console.log('Passed animated chain, audio and resize checks.',{draws,notes})
