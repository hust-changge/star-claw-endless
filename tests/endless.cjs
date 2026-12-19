// No dependencies. Exercise the regular loadouts, the Earth hand-off, and repeated
// late-wave supply drafts long after every normal upgrade is exhausted.
const assert=require('node:assert/strict')
const R=require('../js/rules')
const {E}=R
let seed=109
const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const supplies=new Set(),sectors=new Set()
function precise(r){
  return R.plan(r,r.starX)
}
function choose(r){
  const a=R.draft(r,rng),b=R.draft(r,rng,a)
  assert.equal(a.length,3)
  assert.equal(b.length,3)
  assert.equal(new Set(a.concat(b)).size,6)
  if(r.upgrades===20)assert.ok(a.concat(b).every(k=>E.supplies[k]))
  const normal=a.concat(b).find(k=>R.mods[k]&&R.rank(r,k)<2)
  const key=normal||a[Math.floor(rng()*3)]
  if(!normal)supplies.add(key)
  return key
}
function simulate(r,limit){
  let drops=0
  const score0=r.total
  while(r.wave<=limit){
    const wave=r.wave
    sectors.add(E.sector(wave).name)
    assert.ok(r.tries>=5&&r.tries<=8)
    assert.ok(r.goal>=44&&r.goal<=230)
    assert.ok(r.goal<=r.tries*(24+E.starBonus(r)))
    let state
    do{
      assert.equal(r.items.length,24)
      for(let col=0;col<6;col++){
        const rows=r.items.filter(o=>o.col===col).map(o=>o.row)
        assert.deepEqual(rows,[0,1,2,3])
      }
      E.tickStar(r,rng()*.04)
      const m=precise(r)
      assert.equal(m.star,E.starBonus(r))
      assert.ok(m.energy>=m.picks.length+m.star)
      assert.ok(Number.isSafeInteger(m.gain)&&m.gain>0)
      const value=r.score,total=r.total
      state=R.settle(r,m,rng)
      drops++
      assert.equal(r.score,value+m.energy)
      assert.equal(r.total,total+m.gain)
      assert.ok(r.tries>=0)
      if(state==='aim')assert.ok(r.score<r.goal)
    }while(state==='aim')
    assert.equal(state,'choice','Accurate aim failed on wave '+wave)
    assert.ok(r.score>=r.goal)
    R.advance(r,choose(r),rng)
    assert.equal(r.wave,wave+1)
    assert.equal(r.upgrades+r.starRank,r.wave+5)
    assert.ok(r.upgrades<=20)
    assert.equal(r.build.length,new Set(r.build).size)
    assert.ok(r.total>score0)
  }
  assert.equal(r.streak,drops)
  assert.ok(r.starRank>0)
  return drops
}
let total=0
for(const kit of Object.keys(E.kits)){
  const r=R.endless(kit,null,rng)
  assert.equal(r.upgrades,6)
  assert.equal(r.charge,2)
  total+=simulate(r,1000)
}
const old=R.create(rng)
for(const k of ['magnet','laser','glue','size','gold','twin'])R.equip(old,k)
old.total=700009;old.count=151;old.clears=3;old.bestChain=24;old.bursts=8
const ranks=JSON.stringify(old.ranks)
const carry=R.endless(null,old,rng)
assert.equal(JSON.stringify(carry.ranks),ranks)
assert.equal(carry.count,151)
assert.equal(carry.total,700009)
assert.equal(carry.bestChain,24)
assert.equal(carry.clears,3)
assert.equal(carry.bursts,8)
total+=simulate(carry,50)
const test=R.endless('octo',null,rng)
let m=precise(test)
assert.equal(m.clear,true)
assert.equal(R.settle(test,m,rng),'aim')
assert.equal(test.items.length,24)
assert.equal(test.streak,1)
const miss=R.plan(test,test.starX>224?50:400)
assert.equal(miss.star,0)
R.settle(test,miss,rng)
assert.equal(test.streak,0)
let loss='aim'
while(loss==='aim')loss=R.settle(carry,R.plan(carry,carry.starX>224?50:400),rng)
assert.equal(loss,'lost')
assert.equal(carry.tries,0)
assert.equal(sectors.size,8)
assert.equal(supplies.size,6)
console.log('Endless rules passed',{waves:3050,drops:total,sectors:sectors.size,supplies:supplies.size})
