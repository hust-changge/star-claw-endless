// Playwright + local Chrome. Freeze only the animation clock, send real browser input.
const {chromium}=require('playwright')
const path=require('node:path')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {tmpdir}=require('node:os')
;(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true})
  try{
    const p=await b.newPage({viewport:{width:430,height:824},hasTouch:true})
    const errors=[]
    p.on('pageerror',err=>errors.push(err.message))
    p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    await p.addInitScript(()=>{
      let api
      Object.defineProperty(window,'ClawGame',{get:()=>api,set:val=>{
        api={create(env){window.app=val.create(env);return window.app}}
      }})
      let seed=610
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      window.requestAnimationFrame=f=>{window.raf=f}
      window.step=s=>{
        for(let i=0;i<Math.round(s*60);i++)window.app.tick(1/60)
        window.app.draw()
      }
    })
    const pageURL=pathToFileURL(path.resolve(__dirname,'../play/index.html'))
    pageURL.hash='classic'
    await p.goto(pageURL.href)
    const step=async s=>p.evaluate(s=>window.step(s),s)
    const capture=async name=>{if(process.env.CLAW_SHOTS)await p.screenshot({path:path.join(tmpdir(),'claw-'+name+'.png')})}
    const status=()=>p.evaluate(()=>{
      const g=app.state,r=g.run
      return {phase:g.phase,menu:g.menu,earth:g.earth,level:r.level,score:r.score,
        tries:r.tries,offers:g.offers,best:g.best,build:r.build,count:r.count,sound:g.sound,upgrades:r.upgrades,ranks:r.ranks,
        motion:g.motion,reroll:g.reroll,wave:r.wave,starX:r.starX,streak:r.streak,items:r.items.length,
        total:r.total,fast:g.fast,waveBest:g.waveBest,savedWave:g.savedWave}
    })
    const xy=(x,y)=>p.evaluate(([x,y])=>{
      const g=app.state
      return [(g.ox+x*g.scale)/g.dpr,(g.oy+(y==='deck'?g.h-120:y)*g.scale)/g.dpr]
    },[x,y])
    const tap=async(x,y)=>{await p.touchscreen.tap(...await xy(x,y));await step(0)}
    const action=async key=>{
      const pos=await p.evaluate(k=>{
        const a=app.state.hits.find(z=>z.key===k)
        if(!a)throw new Error('Missing action '+k)
        return [a.x,a.cy]
      },key)
      await tap(...pos)
    }
    const tab=async endless=>tap(endless?320:125,await p.evaluate(()=>app.state.h-3))
    const aim=async (star=true)=>{
      const r=await status()
      await tap(star?r.starX:r.starX<224?391:55,350)
      await step(r.fast?1.84:2.8)
    }
    await tab(true)
    assert.equal((await status()).menu,'kits')
    await capture('kits')
    await action('octo')
    await step(1.46)
    assert.equal((await status()).wave,1)
    assert.equal((await status()).upgrades,6)
    await aim()
    const once=await status()
    assert.equal(once.score,39)
    assert.equal(once.items,24)
    assert.equal(once.streak,1)
    await p.reload()
    await step(0)
    assert.equal((await status()).score,once.score)
    assert.equal((await status()).total,once.total)
    await tab(false)
    assert.equal((await status()).wave,0)
    await tab(true)
    assert.equal((await status()).wave,1)
    assert.equal((await status()).score,once.score)
    await tab(false)
    await step(.1)
    assert.equal((await status()).tries,5)
    await tap(370,'deck');assert.equal((await status()).menu,'build')
    await capture('empty')
    await action('back')
    await tap(380,145);assert.equal((await status()).menu,'pause')
    await capture('pause')
    await action('sound');assert.equal((await status()).sound,false)
    await action('motion');assert.equal((await status()).motion,false)
    await action('motion');assert.equal((await status()).motion,true)
    await action('back')
    await tap(224,'deck')
    await step(.2);assert.equal((await status()).phase,'down')
    await capture('collision')
    await p.keyboard.press('Escape')
    await step(3); assert.equal((await status()).phase,'down')
    await p.keyboard.press('Escape')
    await step(.63);await capture('up')
    await step(1.4)
    assert.equal((await status()).tries,4)
    const initial=await status()
    assert.equal(initial.menu,'starter')
    await action('reroll')
    assert.equal((await status()).reroll,false)
    assert.equal(new Set(initial.offers.concat((await status()).offers)).size,6)
    await p.keyboard.press('1');await step(1.1)
    assert.equal((await status()).upgrades,1)
    await p.keyboard.press('Escape');await step(0)
    await action('restart');await action('reset')
    assert.equal((await status()).tries,5)
    for(let i=0;i<5;i++){
      await tap(48,360);await step(2.5)
      if(i===0){
        let options=(await status()).offers
        if(!options.includes('size')){await action('reroll');options=(await status()).offers}
        await action('size');await step(1)
      }
    }
    assert.equal((await status()).menu,'lost')
    await capture('lost')
    await action('reset')
    let id=0
    while(id++<46){
      const st=await status()
      if(st.menu==='won')break
      if(st.menu==='choice'||st.menu==='starter'){
        await capture('choice'+st.level)
        const key=['twin','glue','magnet','spark','nova','laser','void','size','gold','lucky'].find(k=>st.offers.includes(k))
        await action(key)
        await step(.46);await capture('intro'+st.level)
        await step(.9)
        continue
      }
      assert.equal(st.menu,'')
      if(st.phase==='intro'){await step(1.45);continue}
      assert.equal(st.phase,'aim')
      if(st.earth){
        await capture('earth')
        await p.keyboard.press('Space')
        await step(.9);await capture('earth-up')
        await step(1.95)
        continue
      }
      const x=await p.evaluate(()=>{
        const r=app.state.run
        return Array.from({length:88},(_,i)=>50+4*i).sort((a,b)=>ClawRules.plan(r,b).gain-ClawRules.plan(r,a).gain)[0]
      })
      if(st.tries===5){
        console.log('stage',st.level+1,st.build.join(','))
        if(st.level===5){await tap(370,'deck');await capture('full');await action('back')}
        await capture('stage'+st.level)
      }
      await p.mouse.move(...await xy(224,355))
      await p.mouse.down()
      await p.mouse.move(...await xy(x,480))
      await step(0)
      if(st.tries===5)await capture('drag'+st.level)
      await p.mouse.up()
      await step(.9)
      if(st.tries===5)await capture('pull'+st.level)
      await step(1.78)
    }
    const final=await status()
    await capture('won')
    assert.equal(final.menu,'won')
    assert.equal(final.upgrades,6)
    assert.ok(final.best>100000)
    await capture('earthWin')
    await action('continue')
    assert.equal((await status()).menu,'replace')
    await action('cancelReplace')
    assert.equal((await status()).menu,'won')
    await action('continue');await action('overwrite')
    await step(1.5)
    const carry=await status()
    assert.equal(carry.wave,1)
    assert.equal(carry.earth,false)
    for(const prop of ['ranks','total','count','best'])assert.deepEqual(carry[prop],final[prop])
    await tap(380,145)
    await action('speed')
    assert.equal((await status()).fast,true)
    await action('back')
    let turn=0,supplies=0
    while(turn++<260){
      let before=await status()
      if(before.wave===30)break
      if(before.menu==='choice'){
        if(before.wave===1){
          await action('reroll')
          const changed=await status()
          await p.reload();await step(0)
          before=await status()
          assert.equal(before.reroll,false)
          assert.equal(before.menu,'choice')
          assert.deepEqual(before.offers,changed.offers)
          assert.equal(before.fast,true)
        }
        if(before.upgrades===20)supplies++
        if(before.wave===29&&!before.offers.includes('focus')){
          await action('reroll');before=await status()
        }
        const key=before.wave===29?'focus':before.offers[0]
        await action(key)
        await step(.5)
        await step(.94)
        assert.equal((await status()).wave,before.wave+1)
      }else{
        assert.equal(before.menu,'')
        assert.equal(before.phase,'aim')
        await aim()
        const after=await status()
        assert.ok(after.total>before.total)
        assert.equal(after.streak,before.streak+1)
      }
    }
    const late=await status()
    assert.equal(late.wave,30)
    assert.equal(late.upgrades,20)
    assert.ok(supplies>0)
    await capture('late')
    await tap(370,'deck');await capture('buildI')
    await action('nextPage');await capture('buildII')
    await action('back')
    for(let i=0;i<late.tries;i++)await aim(false)
    const lost=await status()
    assert.equal(lost.menu,'lost')
    assert.equal(lost.waveBest,29)
    assert.equal(lost.savedWave,0)
    await capture('endStats')
    await action('reset');await action('tesla')
    await step(1.4)
    assert.equal((await status()).wave,1)
    await p.reload();await step(.2)
    const fresh=await status()
    assert.equal(fresh.wave,1)
    assert.equal(fresh.waveBest,29)
    assert.equal(fresh.best,final.best)
    assert.equal(fresh.sound,false)
    assert.deepEqual(errors,[])
    console.log('Passed Chrome UI including Earth hand-off, wave 30, saving, loss and restart.',
      {waves:lost.waveBest,suppliesPlayed:supplies,score:lost.total})
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
