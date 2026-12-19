// Pure gameplay tests. No dependencies. Run with node tests/rules.cjs.
const assert=require('node:assert/strict')
const R=require('../js/rules')
let seed=1234567
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const choices=(r)=>{
  const first=R.draft(r,rng)
  const second=R.draft(r,rng,first)
  assert.equal(new Set([...first,...second]).size,6)
  for(const k of [...first,...second])assert.ok(R.rank(r,k)<2)
  return rng()<.75?first:second
}
const best=r=>Array.from({length:45},(_,i)=>R.plan(r,48+8*i)).sort((a,b)=>b.gain-a.gain)[0]
let won=0,clears=0,chain=0,shots=0
for(let i=0;i<250;i++){
  const r=R.create(rng)
  let state='aim',picks=0,spent=0
  while(state!=='earth'&&state!=='lost'){
    assert.ok(r.turn<5+R.rank(r,'lucky')&&r.tries>0)
    const n=r.items.length+r.reserve
    const oldScore=r.total,charge=r.charge
    const m=best(r)
    assert.ok(m.picks.length>0&&m.gain>0)
    assert.equal(m.hot,charge===2)
    assert.equal(new Set(m.picks.map(p=>p.obj)).size,m.picks.length)
    assert.equal(m.waves.reduce((a,w)=>a+w.count,0),m.picks.length)
    m.picks.forEach((p,j)=>{
      const w=m.waves[p.wave]
      assert.equal(w.method,p.method)
      assert.equal(w.first+p.order,j)
    })
    state=R.settle(r,m,rng)
    shots++;spent+=m.picks.length
    assert.equal(r.items.length+r.reserve,n-m.picks.length)
    assert.equal(r.total,oldScore+m.gain)
    assert.equal(r.charge,(charge+1)%3)
    assert.equal(r.count,spent)
    for(let col=0;col<6;col++){
      const items=r.items.filter(o=>o.col===col)
      assert.ok(items.length<=4)
      items.forEach((o,j)=>assert.equal(o.row,j))
    }
    assert.ok(r.tries>=0)
    if(state==='choice'||state==='starter'){
      const list=choices(r)
      const key=list[Math.floor(rng()*3)]
      picks++
      if(state==='starter'){
        assert.equal(r.level,0)
        assert.equal(r.turn,1)
        assert.equal(r.upgrades,0)
        R.equip(r,key)
      }else{
        const level=r.level
        R.advance(r,key,rng)
        assert.equal(r.level,level+1)
        assert.equal(r.tries,5+R.rank(r,'lucky'))
      }
      assert.equal(picks,r.upgrades)
      assert.equal(r.build.length,new Set(r.build).size)
    }
  }
  if(state==='earth'){
    assert.equal(r.level,5)
    assert.equal(r.upgrades,6)
    won++
  }
  clears+=r.clears
  chain=Math.max(chain,r.bestChain)
}
assert.ok(won>=235)
assert.equal(chain,24)
assert.ok(clears>100)
const miss=R.create(rng)
miss.items=miss.items.filter(o=>o.col>0)
for(let i=0;i<5;i++)assert.equal(R.settle(miss,R.plan(miss,50),rng),i===4?'lost':'aim')
assert.equal(miss.score,0)
assert.equal(miss.charge,2)
function make(keys,charge=2){
  const r=R.create(()=>.5)
  for(const k of keys)R.equip(r,k)
  r.charge=charge
  return r
}
for(const key of Object.keys(R.mods)){
  const r=make([key])
  const before=R.plan(r,224)
  R.equip(r,key)
  assert.equal(R.rank(r,key),2)
  assert.equal(R.itemName(r,key),R.mods[key].evo)
  assert.ok(R.plan(r,224).gain>=before.gain)
  assert.throws(()=>R.equip(r,key),/Invalid upgrade/)
}
for(const p of R.pairs){
  const r=make([p.a,p.b],p.a==='size'?0:2)
  assert.equal(R.activePairs(r)[0],p)
  assert.equal(R.match(r,p.a),p)
  assert.equal(R.plan(r,224).link,p)
}
const methods=(keys,k,charge=0)=>R.plan(make(keys,charge),224).picks.filter(p=>p.method===k).length
assert.equal(methods(['magnet','spark'],'storm'),2)
assert.equal(methods(['magnet','magnet','spark'],'storm'),4)
assert.equal(methods(['twin','glue'],'glue'),4)
assert.equal(methods(['twin','twin','glue'],'glue'),6)
assert.ok(methods(['laser','nova'],'cross')>0)
assert.equal(methods(['size','void'],'void'),3)
assert.equal(methods(['size','size'],'size'),2)
assert.equal(methods(['void'],'void',2),6)
assert.equal(methods(['spark','spark'],'spark',2),8)
assert.equal(methods(['nova','nova'],'nova'),6)
assert.equal(R.plan(make(['void','void']),224).clear,true)
const empty=make([],0)
R.equip(empty,'void')
assert.equal(empty.charge,2)
assert.equal(R.plan(make(['gold','lucky']),224).mult,1.3*1.5*1.6*1.5*2)
console.log({runs:250,won,clears,chain,shots})
console.log('Passed charge cycles, prize reserves, rerolls, upgrades, links, and empty drops.')
