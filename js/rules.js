/* Pure game rules. Positions are in cabinet units. Rows count upwards from the floor. */
(function (root) {
  'use strict'
  const E=typeof module!=='undefined'&&module.exports?require('./endless'):root.EndlessRules
  const stages = [
    {name:'玩具乐园', scale:'10 厘米', goal:300, unit:1,
      pool:'bear bunny dino cat duck panda star bot gift capsule'.split(' '), rare:'gem'},
    {name:'街机大厅', scale:'2 米', goal:540, unit:3,
      pool:'gamepad soda tv vending machine guitar'.split(' '), rare:'machine'},
    {name:'繁华街区', scale:'20 米', goal:1200, unit:8,
      pool:'bus car truck train plane ship'.split(' '), rare:'plane'},
    {name:'城市上空', scale:'300 米', goal:1950, unit:20,
      pool:'tower house wheel castle tower house bus train'.split(' '), rare:'castle'},
    {name:'海岛世界', scale:'50 千米', goal:2750, unit:50,
      pool:'island mountain volcano castle ship tower'.split(' '), rare:'island'},
    {name:'星际漫游', scale:'1 万千米', goal:3800, unit:100,
      pool:'rocket moon planet ufo star'.split(' '), rare:'sun'}
  ]
  // Each pair shares a third ability. The draft shows the exact rule before selection.
  const mods={
    magnet:{color:'#ff706b',name:'超强磁铁',info:'吸走场上最值钱的 2 件物品',evo:'磁暴核心',plus:'直接吸走最值钱的 4 件物品'},
    spark: {color:'#72eafa',name:'连锁闪电',info:'电走 2 件，暴走时电走 4 件',evo:'雷霆风暴',plus:'闪电跳 5 次，暴走时跳 8 次'},
    twin:  {color:'#6ccdff',name:'分身小爪',info:'放出 2 只副爪，各抓 1 件',evo:'机械章鱼',plus:'同时放出 4 只副爪扫荡全场'},
    glue:  {color:'#ff9dd4',name:'黏黏糖浆',info:'主爪每抓 1 件，再黏 1 件',evo:'超级拉丝',plus:'主爪每抓 1 件，再黏 2 件'},
    nova:  {color:'#ff9353',name:'爆破回收',info:'抓中至少 2 件，再炸飞收走 3 件',evo:'连环爆破',plus:'抓中至少 2 件，连爆两次收走 6 件'},
    laser: {color:'#ff89aa',name:'贯穿激光',info:'打穿落点所在列，整列回收',evo:'双轨光炮',plus:'同时打穿最近的两列'},
    gold:  {color:'#ffcb3e',name:'点石成金',info:'金币雨！每次回收多得 60% 分数',evo:'黄金国度',plus:'回收分翻倍，稀有物再翻一倍'},
    lucky: {color:'#c4acff',name:'幸运代币',info:'每关多 1 爪，首爪分数 ×1.5',evo:'头等奖',plus:'每关多 2 爪，首爪分数 ×3'},
    size:  {color:'#7fe8a3',name:'巨型钳臂',info:'主爪最多夹 3 列，再震出 1 件',evo:'泰坦巨钳',plus:'主爪最多夹 5 列，再震出 2 件'},
    void:  {color:'#a493ff',name:'袖珍黑洞',info:'立即蓄满，暴走时额外吞 6 件',evo:'星系坍缩',plus:'立即蓄满，暴走时吞掉全场！'}
  }
  const pairs=[
    {a:'magnet',b:'spark',name:'电磁风暴',info:'每件磁吸物再放电 1 次'},
    {a:'twin',b:'glue',name:'黏爪军团',info:'每只副爪也能触发糖浆'},
    {a:'nova',b:'laser',name:'十字爆破',info:'激光再清掉一整横排'},
    {a:'gold',b:'lucky',name:'金币喷泉',info:'暴走时分数再翻倍'},
    {a:'size',b:'void',name:'引力坍缩',info:'普通爪也能额外吞 3 件'}
  ]
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
  const center=col=>65+col*63.6
  const rank=(r,k)=>r.ranks[k]||0
  const partner=k=>pairs.find(p=>p.a===k||p.b===k)
  const match=(r,k)=>{
    const pair=partner(k)
    if(!pair)return null
    return rank(r,k===pair.a?pair.b:pair.a)?pair:null
  }
  const activePairs=r=>pairs.filter(p=>rank(r,p.a)&&rank(r,p.b))
  const itemName=(r,k)=>E.supplies[k]?E.supplies[k].name:rank(r,k)===2?mods[k].evo:mods[k].name
  const powered=r=>r.charge===2
  function shuffle(list,rng){
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1))
      const t=list[i]; list[i]=list[j]; list[j]=t
    }
    return list
  }
  function draft(run,rng=Math.random,exclude=[]){
    // Early picks are all visible grab effects. Then prioritize a rank-up, a link
    // and a new direction. Rerolls always replace all three options.
    const initial=run.build.length===0
    const available=initial?['twin','magnet','laser','spark','glue','size']:Object.keys(mods)
    const deck=shuffle(available.filter(k=>rank(run,k)<2&&!exclude.includes(k)&&
      !(k==='void'&&rank(run,k)===1&&run.level<3)),rng)
    const offered=[]
    function take(test){
      const key=deck.find(k=>!offered.includes(k)&&test(k))
      if(key)offered.push(key)
    }
    take(k=>rank(run,k)===1)
    take(k=>!rank(run,k)&&match(run,k))
    take(k=>!rank(run,k)&&!match(run,k))
    while(offered.length<3&&offered.length<deck.length)take(()=>true)
    if(run.wave&&offered.length<3){
      const extras=shuffle(Object.keys(E.supplies).filter(k=>!exclude.includes(k)),rng)
      offered.push(...extras.slice(0,3-offered.length))
    }
    return offered
  }
  function equip(run,key){
    if(!mods[key]||rank(run,key)>=2)throw new Error('Invalid upgrade '+key)
    if(!rank(run,key))run.build.push(key)
    run.ranks[key]=rank(run,key)+1
    run.upgrades++
    if(key==='void')run.charge=2
    run.width=37+run.level*2.2+[0,42,102][rank(run,'size')]
  }
  function startStage(run,rng=Math.random){
    const s=run.wave?E.sector(run.wave):stages[run.level]
    run.goal=run.wave?E.quota(run.wave):s.goal*s.unit
    run.score=run.supply==='reserve'?24:0
    run.tries=5+rank(run,'lucky')+Number(run.supply==='tickets')
    if(run.wave)run.goal=Math.min(run.goal,run.tries*(24+E.starBonus(run)))
    run.turn=0
    run.reserve=[0,0,10,16,22,28][run.level]
    if(run.wave){
      run.reserve=0
      run.starX=95+rng()*258
      run.starDir=rng()<.5?-1:1
      if(run.supply==='battery')run.charge=2
    }
    run.items=[]
    run.width=37+run.level*2.2+[0,42,102][rank(run,'size')]
    const bag=shuffle(s.pool.slice(),rng)
    const highs=shuffle([0,1,2,3,4,5],rng).slice(0,[2,3,4,5,6,6][run.level])
    const precious=shuffle([0,1,2,3,4,5],rng).slice(0,2)
    for(let row=0;row<4;row++){
      for(let col=0;col<6;col++){
        const height=highs.includes(col)?4:3
        if(row>=height)continue
        const rare=(col===precious[0]&&row===height-1)||(col===precious[1]&&row===1)
        let id=rare?s.rare:bag.pop()
        if(!bag.length)bag.push(...shuffle(s.pool.slice(),rng))
        if(!run.level&&!row)id=['duck','bunny','bear','dino','cat','panda'][col]
        const value=(rare?40:16+Math.floor(rng()*9))*s.unit
        run.items.push({col,row,id,value,rare,x:center(col)+(rng()-.5)*9,
          lift:row*49+38+rng()*4,angle:(rng()-.5)*.54,size:67+rng()*9})
      }
    }
    return run
  }
  function create(rng=Math.random){
    return startStage({level:0,wave:0,total:0,count:0,bestChain:0,build:[],ranks:{},items:[],
      charge:2,upgrades:0,bursts:0,clears:0},rng)
  }
  function endless(kit,carry=null,rng=Math.random){
    if(!carry&&!E.kits[kit])throw new Error('Missing endless loadout')
    const run=carry||create(rng)
    if(!carry)for(const key of E.kits[kit].keys)equip(run,key)
    run.level=stages.length-1
    run.wave=1
    run.supply=''
    run.starRank=0
    run.hits=0
    run.streak=0
    run.bestStreak=0
    run.charge=2
    return startStage(run,rng)
  }
  function advance(run,key,rng=Math.random){
    if(run.wave){
      run.supply=''
      if(E.supplies[key]){
        run.starRank++
        run.supply=key
      }else equip(run,key)
      run.wave++
    }else{
      equip(run,key)
      run.level++
    }
    return startStage(run,rng)
  }
  // One deterministic plan powers the aim preview, timed chains and final score.
  // Each pick keeps its source for beams, strings, sub-claws and delayed explosions.
  function plan(run,x){
    const lv=k=>rank(run,k), hot=powered(run)
    const top=[]
    for(const o of run.items)if(!top[o.col]||o.row>top[o.col].row)top[o.col]=o
    const near=(a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)||b.lift-a.lift
    const surface=top.filter(Boolean).sort(near)
    const picks=[],used=new Set(),waves=[]
    let wave
    function add(obj,method,from=null,pass=0){
      if(!obj||used.has(obj))return false
      if(!wave||wave.method!==method||wave.pass!==pass){
        wave={method,pass,first:picks.length,count:0}
        waves.push(wave)
      }
      const p={obj,method,from,wave:waves.length-1,order:wave.count++}
      used.add(obj)
      picks.push(p)
      return true
    }
    for(const o of surface){
      if(Math.abs(o.x-x)<=run.width&&picks.length<[2,3,5][lv('size')])add(o,'main')
    }
    const primary=picks.length
    if(!primary)return {picks,waves,gain:0,mult:1,primary,hot,clear:false,link:null,energy:0,star:0}
    const lead=picks[0].obj
    const dist=(a,b)=>(a.x-b.x)**2+(a.lift-b.lift)**2
    const pool=run.items.slice().sort((a,b)=>dist(a,lead)-dist(b,lead))
    const nearest=source=>{
      let best=Infinity,found
      for(const o of pool)if(!used.has(o)){
        const d=dist(o,source)
        if(d<best){best=d;found=o}
      }
      return found
    }
    function extra(n,key,origin=lead,pass=0){
      for(const obj of pool)if(add(obj,key,origin,pass)&&--n===0)break
    }
    if(lv('twin')){
      // Spread helper claws across the open columns, then take a second row if needed.
      const open=surface.filter(o=>!used.has(o)).reverse()
      const count=lv('twin')*2
      for(let i=0;i<count;i++){
        let o
        if(open.length){
          const idx=i%2?open.length-1:0
          o=open.splice(idx,1)[0]
        }else o=pool.find(o=>!used.has(o))
        add(o,'twin')
      }
    }
    const arms=picks.slice()
    if(hot)extra(2,'power')
    if(lv('laser')){
      const cols=surface.slice(0,lv('laser')).map(o=>o.col)
      for(const o of pool)if(cols.includes(o.col))add(o,'laser',top[o.col])
      if(lv('nova'))for(const o of pool)if(o.row===lead.row)add(o,'cross',lead)
    }
    if(lv('size'))extra(lv('size'),'size')
    const magnets=[]
    if(lv('magnet')){
      const sorted=pool.filter(o=>!used.has(o)).sort((a,b)=>b.value-a.value)
      for(const o of sorted.slice(0,2*lv('magnet'))){
        if(add(o,'magnet',lead))magnets.push(o)
      }
    }
    if(lv('glue')){
      for(const p of arms){
        let prev=p.obj
        for(let i=0;i<lv('glue');i++){
          const next=nearest(prev)
          if(add(next,'glue',prev))prev=next
        }
      }
    }
    if(lv('spark')){
      let from=lead
      const jumps=lv('spark')===1?(hot?4:2):(hot?8:5)
      for(let i=0;i<jumps;i++){
        const o=nearest(from)
        if(!add(o,'spark',from))break
        from=o
      }
      for(const o of magnets)add(nearest(o),'storm',o)
    }
    if(lv('nova')&&picks.length>=2){
      extra(3,'nova')
      if(lv('nova')===2)extra(3,'nova',picks[picks.length-1].obj,1)
    }
    if(lv('void')&&(hot||lv('size')))extra(hot?(lv('void')===2?24:6):3,'void')
    const n=picks.length,clear=n===run.items.length
    const gold=lv('gold'),lucky=lv('lucky')
    const base=picks.reduce((v,p)=>v+p.obj.value*(gold===2&&p.obj.rare?2:1),0)
    const mult=(1+Math.min(12,n-1)*.1)*(hot?1.5:1)*[1,1.6,2][gold]*
      (run.turn===0?[1,1.5,3][lucky]:1)*(hot&&gold&&lucky?2:1)
    const value=Math.round(base*mult)
    let gain=value
    if(clear&&!run.wave)gain=Math.max(gain,run.goal-run.score)
    const methods=new Set(waves.map(w=>w.method))
    const link=methods.has('storm')?pairs[0]:methods.has('cross')?pairs[2]:
      lv('twin')&&lv('glue')&&methods.has('glue')?pairs[1]:
      hot&&gold&&lucky?pairs[3]:!hot&&methods.has('void')?pairs[4]:null
    const move={picks,waves,primary,hot,clear,link,gain,mult,base,clearBonus:gain-value}
    return run.wave?E.addEnergy(run,move,x):move
  }
  // Prize dispensers refill up to two rows at a time. Fully clearing the board
  // always ends the stage, even if there are items left in the reserve.
  function refill(run,heights,rng){
    const s=run.wave?E.sector(run.wave):stages[run.level]
    const rows=run.wave?4:2
    if(run.wave)run.reserve=24-run.items.length
    for(let pass=0;pass<rows&&run.reserve>0;pass++){
      const cols=shuffle([0,1,2,3,4,5],rng).sort((a,b)=>heights[a]-heights[b])
      for(const col of cols){
        if(!run.reserve||heights[col]>=4)continue
        const row=heights[col]++
        const rare=run.reserve%9===0
        const id=rare?s.rare:s.pool[Math.floor(rng()*s.pool.length)]
        run.items.push({id,col,row,rare,value:(rare?40:16+Math.floor(rng()*9))*s.unit,
          x:center(col)+(rng()-.5)*9,lift:row*49+38+rng()*4,angle:(rng()-.5)*.54,
          size:67+rng()*9,refill:1+pass})
        run.reserve--
      }
    }
    run.items.sort((a,b)=>a.row-b.row||a.col-b.col)
  }
  function settle(run,move,rng=Math.random){
    const taken=new Set(move.picks.map(p=>p.obj))
    run.items=run.items.filter(o=>!taken.has(o))
    const heights=[0,0,0,0,0,0]
    for(const o of run.items){
      const row=heights[o.col]++
      o.refill=0
      o.fall=(o.row-row)*49
      o.lift-=o.fall
      o.row=row
    }
    run.tries--
    run.turn++
    run.score+=run.wave?move.energy:move.gain
    run.total=Math.min(Number.MAX_SAFE_INTEGER,run.total+move.gain)
    run.count+=taken.size
    run.bestChain=Math.max(run.bestChain,taken.size)
    if(taken.size){
      if(move.hot)run.bursts++
      run.charge=move.hot?0:run.charge+1
      if(move.clear)run.clears++
    }
    if(run.wave){
      if(move.star)run.hits++
      run.streak=move.streak||0
      run.bestStreak=Math.max(run.bestStreak||0,run.streak)
      if(run.score>=run.goal)return 'choice'
      if(!run.tries)return 'lost'
      if(taken.size)refill(run,heights,rng)
      return 'aim'
    }
    if(run.score>=run.goal||!run.items.length)return run.level===stages.length-1?'earth':'choice'
    if(!run.tries)return 'lost'
    if(!run.upgrades&&taken.size)return 'starter'
    if(run.reserve&&taken.size)refill(run,heights,rng)
    return 'aim'
  }
  const api={create,endless,E,equip,advance,draft,plan,settle,stages,mods,pairs,rank,match,partner,activePairs,
    itemName,powered,clamp}
  if(typeof module!=='undefined'&&module.exports)module.exports=api
  else root.ClawRules=api
})(typeof globalThis!=='undefined'?globalThis:this)
