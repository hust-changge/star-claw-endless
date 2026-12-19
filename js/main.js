(function(root){
  'use strict'
  const local=typeof module!=='undefined' && module.exports
  const R=local?require('./rules'):root.ClawRules
  const A=local?require('./art'):root.ClawArt
  const Park=local?require('./park'):root.ParkArt
  const Toys=local?require('./toys'):root.ToyArt
  const World=local?require('./world'):root.WorldArt
  const factory=local?require('./ui'):root.ClawUI
  const effects=local?require('./fx'):root.ClawFX
  const Galaxy=local?require('./galaxy'):root.GalaxyArt
  const {E}=R
  const {ink,white,PI,TAU}=A
  const {clamp}=R
  const toys=new Set(['bear','bunny','dino','cat','duck','star','bot','gift','gem','capsule','panda','coin'])
  const ease=t=>1-(1-t)**3
  const mix=(a,b,t)=>a+(b-a)*t
  const curve=t=>.5-.5*Math.cos(PI*t)
  const rand=(a,b)=>mix(a,b,Math.random())
  const lengths={intro:1.27,install:.86}

  function create(env){
    const canvas=env.canvas, c=canvas.getContext('2d')
    const ui=factory(c),fx=effects(c)
    const {dot,oval,box,line,shape,glint,star,coin,label,arm}=A.pen(c)
    const g={run:R.create(),t:0,age:0,x:224,dir:1,value:0,phase:'aim',menu:'',held:'',
      earth:false,still:.62,sound:env.get('mute')!=='1',best:Number(env.get('best'))||0,
      hits:[],particles:[],shake:0,menuAge:0,coinKick:0,motion:env.get("shake")!=="0"}
    let backdrop, heldX=0, left=false,right=false, lastTime=0, prevMachine=null
    const sprites={}
    const sfx=(name,n)=>{if(g.sound && env.play)env.play(name,n)}
    const make=(w,h)=>env.makeCanvas(Math.round(w),Math.round(h))
    function sprite(id,x,y,size,angle=0){
      if(!sprites[id]){
        const n=id==='earth'?512:192
        const source=make(n,n), p=source.getContext('2d')
        p.translate(n/2,n/2);p.scale(n/108,n/108)
        ;(toys.has(id)?Toys:Galaxy.has(id)?Galaxy:World).draw(p,id)
        sprites[id]=source
      }
      const side=size*1.08
      c.save();c.translate(x,y);c.rotate(angle)
      c.drawImage(sprites[id],-side/2,-side/2,side,side)
      c.restore()
    }
    g.sprite=sprite
    function paintBackdrop(){
      const w=canvas.width,h=canvas.height
      if(!backdrop||backdrop.width!==w||backdrop.height!==h) backdrop=make(w,h)
      const p=backdrop.getContext('2d')
      p.save()
      Park.draw(p,w,h)
      p.translate(g.ox,g.oy);p.scale(g.scale,g.scale)
      const a=A.pen(p)
      a.oval(224,g.h+40,221,10,'rgba(25,85,102,.17)')
      a.cabinet(g.h);a.field(g.h,g.run.level,g.run.wave?E.sector(g.run.wave).sky:null)
      if(g.run.wave)Galaxy.background(p,g.h,g.run.wave)
      p.restore()
    }
    function resize(w,h,dpr,padTop=0,padBottom=0){
      const ww=Math.max(1,Math.round(w*dpr)), hh=Math.max(1,Math.round(h*dpr))
      canvas.width=ww;canvas.height=hh
      c.lineJoin=c.lineCap='round'
      const available=hh-(padTop+padBottom)*dpr
      const gap=Math.min(available*.019,ww*.01)
      const scale=Math.min((ww-2*gap)/448,(available-2*gap)/874)
      const height=clamp((available-2*gap)/scale-50,824,968)
      g.ox=(ww-448*scale)/2; g.oy=padTop*dpr+(available-(height+50)*scale)/2
      g.scale=scale;g.h=height;g.floor=height-192
      g.dpr=dpr
      paintBackdrop()
      draw()
    }
    const point=(x,y)=>[(x*g.dpr-g.ox)/g.scale,(y*g.dpr-g.oy)/g.scale]
    const phase=name=>{g.age=0;g.phase=name}
    function menu(name){
      g.menu=name;g.menuAge=0;g.hits=[];cancel()
      if(name==='build')g.buildPage=0
      if(name==='lost'&&g.run.wave){
        record(true);sfx('lost')
      }else if(name==='lost'||name==='won'){
        g.best=Math.max(g.best,g.run.total)
        env.set('best',String(g.best))
        sfx(name)
        if(name==='won')burst(224,g.h/2,90,450)
      }
    }
    // Save only stable boundaries. Interrupted animation can never double-credit a catch.
    let campaignSlot=null
    let slot=readSlot()
    g.savedWave=slot?slot.run.wave:0
    g.waveBest=Number(env.get('waveBest'))||0
    g.endBest=Number(env.get('endBest'))||0
    g.localSave=true
    g.fast=env.get('fast')==='1'
    g.buildPage=0
    function readSlot(){
      try{
        const saved=JSON.parse(env.get('endless')||'null')
        if(!saved||saved.version!==1)return null
        const r=saved.run
        if(!Number.isSafeInteger(r.wave)||r.wave<1||r.level!==5||!Number.isFinite(r.total)||
          !Array.isArray(r.build)||!Array.isArray(r.items)||!r.ranks||r.items.length>24||
          r.build.some(k=>!R.mods[k]||![1,2].includes(r.ranks[k]))||
          (r.supply&&!E.supplies[r.supply])||!Number.isFinite(r.starX)||
          r.items.some(o=>!o||!Number.isFinite(o.x)||!Number.isFinite(o.lift)||o.col<0||o.col>5))return null
        if(saved.menu==='choice'){
          if(r.score<r.goal||!Array.isArray(saved.offers)||saved.offers.length!==3||
              saved.offers.some(k=>!(E.supplies[k]||R.mods[k]&&R.rank(r,k)<2)))return null
        }else if(saved.menu||r.tries<=0||!r.items.length)return null
        return saved
      }catch(e){return null}
    }
    function checkpoint(choice=false){
      if(!g.run.wave)return
      const data=JSON.stringify({version:1,run:g.run,x:g.x,menu:choice?'choice':'',
        offers:choice?g.offers:[],reroll:!!(choice&&g.reroll)})
      slot=JSON.parse(data)
      g.savedWave=g.run.wave
      env.set('endless',data)
      g.localSave=env.get('endless')===data
    }
    function record(lost=false){
      if(!g.run.wave)return
      const r=g.run
      g.waveBest=Math.max(g.waveBest,r.wave-1+Number(r.score>=r.goal))
      g.endBest=Math.max(g.endBest,r.total)
      env.set('waveBest',String(g.waveBest))
      env.set('endBest',String(g.endBest))
      if(lost){slot=null;g.savedWave=0;env.set('endless','')}
    }
    function mount(run,phaseName='aim',screen='',x=224){
      g.run=run
      g.earth=false;g.x=x;g.dir=1;g.value=run.score;g.still=.6
      g.shake=0;g.particles=[];g.move=null;g.install=null;g.coinKick=0
      g.next='';g.buildPage=0;g.offers=[];g.reroll=false;prevMachine=null
      menu(screen);phase(phaseName)
      env.set('lastMode',run.wave?'endless':'classic')
      if(backdrop)paintBackdrop()
    }
    function offerKits(back=''){
      g.kitBack=back
      menu('kits')
    }
    function beginEndless(kit,carry=false){
      if(carry&&slot){menu('replace');return}
      if(!g.run.wave&&!g.earth&&!carry&&g.phase==='aim')campaignSlot={run:g.run,x:g.x}
      if(carry)campaignSlot=null
      const r=R.endless(kit,carry?g.run:null)
      mount(r,'intro')
      checkpoint()
      sfx('evolve')
    }
    function swap(want){
      if(want===!!g.run.wave||g.phase!=='aim'||g.held)return
      if(want){
        if(!slot){offerKits();return}
        if(!g.earth)campaignSlot={run:g.run,x:g.x}
        const saved=slot
        const r=JSON.parse(JSON.stringify(saved.run))
        for(const o of r.items){o.refill=0;o.fall=0}
        mount(r,'aim',saved.menu,saved.x)
        g.offers=saved.offers.slice();g.reroll=saved.reroll
      }else{
        if(g.menu!=='lost')checkpoint(g.menu==='choice')
        const old=campaignSlot
        campaignSlot=null
        mount(old?old.run:R.create(),'aim','',old?old.x:224)
      }
    }
    function reset(){
      if(g.run.wave){offerKits(g.menu==='lost'?'lost':'pause');return}
      mount(R.create())
    }
    function begin(key){
      const starter=g.menu==='starter'
      const old=key==='earth'?0:R.rank(g.run,key)
      g.install=key==='earth'?null:{key,evo:old===1,link:!old&&R.match(g.run,key)}
      if(starter){
        R.equip(g.run,key)
        menu('');phase('install')
        g.still=.4;g.particles=[];g.x=224
        sfx('equip')
        return
      }
      if(!g.run.level){
        prevMachine=make(224,Math.round(g.h/2))
        const p=prevMachine.getContext('2d')
        p.drawImage(backdrop,g.ox,g.oy,448*g.scale,g.h*g.scale,0,0,224,prevMachine.height)
        p.save();p.scale(.5,.5)
        A.pen(p).arm(224,264,1,0)
        for(const o of g.run.items.slice().reverse()){
          if(sprites[o.id])p.drawImage(sprites[o.id],o.x-36,g.floor-o.lift-36,72,72)
        }
        p.restore()
      }else prevMachine=null
      if(key==='earth'){
        g.earth=true;g.run.tries=1
        g.run.items=[{id:'earth',x:224,lift:132,size:226,angle:0}]
      }else{
        R.advance(g.run,key)
      }
      menu('');phase('intro')
      g.x=224;g.value=g.earth?0:g.run.score;g.still=.2;g.particles=[];g.move=null
      if(g.run.wave)checkpoint()
      paintBackdrop()
      sfx(g.install&&g.install.evo?'evolve':g.install&&g.install.link?'link':'level')
    }
    function activate(key){
      if(g.menu==='kits'){
        if(key==='back'){
          const back=g.kitBack
          if(back==='lost'){g.menu='lost';g.hits=[]}else menu(back)
        }else if(E.kits[key])beginEndless(key)
        return
      }
      if(key==='continue'){beginEndless(null,true);return}
      if(key==='overwrite'){slot=null;beginEndless(null,true);return}
      if(key==='resume'){swap(true);return}
      if(key==='classic'){swap(false);return}
      if(key==='cancelReplace'){g.menu='won';g.hits=[];return}
      if(key==='nextPage'){g.buildPage=1-g.buildPage;sfx('ui');return}
      if(g.menu==='choice'||g.menu==='starter'){
        if(key==='reroll'&&g.reroll){
          g.offers=R.draft(g.run,Math.random,g.offers);g.reroll=false
          g.menuAge=0;g.hits=[];sfx('reroll');checkpoint(true)
        }else if(g.offers.includes(key))begin(key)
        return
      }
      if(key!=='sound')sfx('ui')
      if(key==='motion'){g.motion=!g.motion;env.set('shake',g.motion?'1':'0');g.shake=0}
      if(key==='speed'){g.fast=!g.fast;env.set('fast',g.fast?'1':'0')}
      if(key==='sound'){g.sound=!g.sound;env.set('mute',g.sound?'0':'1');sfx('ui')}
      if(key==='back')menu('')
      if(key==='restart')menu('confirm')
      if(key==='cancel')menu('pause')
      if(key==='reset')reset()
    }
    function inGlass(x,y){return x>=25 && x<=423 && y>179 && y<g.floor-4}
    function down(px,py){
      const [x,y]=point(px,py)
      if(env.unlock)env.unlock()
      if(g.menu){
        const hit=g.hits.find(b=>Math.abs(x-b.x)<b.w/2 && Math.abs(y-b.cy)<b.h/2)
        if(hit)activate(hit.key)
        return
      }
      if(x>=24&&x<=424&&y>=g.h-25&&y<=g.h+22){
        if(g.phase==='aim'){sfx('ui');swap(x>224)}
        return
      }
      if(Math.hypot(x-380,y-144)<=33){menu('pause');sfx('ui');return}
      if(x<422&&((x>329&&y>g.floor+32&&y<g.floor+129)||(x>26&&y>=g.floor-4&&y<=g.floor+32))){menu('build');sfx('ui');return}
      if(g.phase!=='aim'||g.held)return
      if(inGlass(x,y)){
        g.held='glass'
        if(!g.earth)g.x=clamp(x,48,400)
      }else if(x>120 && x<328 && y>=g.floor+32 && y<g.floor+134){
        g.held='button'
      }
      heldX=x
    }
    function move(px,py){
      if(!g.held||g.earth)return
      const [x]=point(px,py)
      if(g.held==='glass')g.x=clamp(x,48,400)
      else if(g.held==='button'){
        g.x=clamp(g.x+(x-heldX)*1.5,48,400)
        heldX=x
      }
    }
    function up(){
      if(!g.held)return
      g.held=''
      drop()
    }
    function cancel(){
      g.held='';left=false;right=false
    }
    function keyboard(key,on,repeat){
      if(key==='ArrowLeft'||key==='a')left=on
      if(key==='ArrowRight'||key==='d')right=on
      if(!on||repeat)return
      if(env.unlock)env.unlock()
      if(key==='m'&&!g.menu){swap(!g.run.wave);return}
      if(g.menu==='kits'){
        if(['1','2','3'].includes(key))activate(Object.keys(E.kits)[Number(key)-1])
        else if(key==='Escape')activate('back')
        return
      }
      if(g.menu==='replace'&&key==='Escape'){activate('cancelReplace');return}
      if(key==='Escape'||key==='p'){
        if(!g.menu)menu('pause')
        else if(['pause','build'].includes(g.menu))menu('')
        else if(g.menu==='confirm')menu('pause')
      }
      if(g.menu==='choice'||g.menu==='starter'){
        if(['1','2','3'].includes(key))activate(g.offers[Number(key)-1])
        if(key==='r')activate('reroll')
        return
      }
      if(key===' '||key==='Enter'){
        if(g.menu==='lost')reset()
        else if(g.menu==='won')activate('continue')
        else if(g.menu==='pause'||g.menu==='build')menu('')
        else drop()
      }
    }
    function duration(){
      if(g.phase==='aim')return Infinity
      if(g.phase==='intro'||g.phase==='install')return lengths[g.phase]
      return g.move.timing[g.phase]
    }
    function drop(){
      if(g.phase!=='aim'||g.menu)return
      g.held=''
      g.move=g.earth?{picks:[{obj:g.run.items[0],method:'main',wave:0,order:0}],
        primary:1,waves:[{method:'main',first:0,count:1}],hot:true,clear:false,gain:100000,mult:1}:
        R.plan(g.run,g.x)
      const m=g.move,n=m.picks.length
      const first=m.picks[0]
      g.targetLift=first?first.obj.lift:36
      g.base=idleHeight()
      // Single grabs are snappy. A big chain gets a few extra beats to read its effects.
      const step=Math.min(.102,.44/Math.max(m.waves.length-1,1))
      m.waves.forEach((w,i)=>{w.at=i*step})
      m.picks.forEach(p=>{p.at=m.waves[p.wave].at+Math.min(.095,p.order*.024)})
      m.fired=0
      m.timing={
        down:m.hot?.31:.255,
        clamp:!n?.09:g.earth?.34:.17+Math.min(.44,step*(m.waves.length-1))+(m.hot?.06:0),
        up:!n?.27:g.earth?.7:.37+Math.min(.2,n*.024),
        cash:!n?.05:g.earth?.62:.33+Math.min(.21,n*.021),
        result:g.earth?.39:n?.275:.19
      }
      g.coinKick=0
      phase('down');sfx(m.hot?'launch':'drop')
      if(m.star)sfx('target')
    }
    function burst(x,y,n,speed,color){
      const max=g.motion?140:60
      const count=g.motion?n:Math.ceil(n*.55)
      for(let i=0;i<count&&g.particles.length<max;i++){
        const a=rand(-PI,PI), v=rand(.3,1)*speed
        g.particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a)-90,life:rand(.38,.83),
          r:rand(3,8),color:i%2&&color?color:['#ffe545','#ff765b','#fffce1','#6cffff','#ff9ac8'][i%5],a,k:i%4})
      }
    }
    function fireWaves(){
      const m=g.move
      while(m.fired<m.waves.length&&m.waves[m.fired].at<=g.age){
        const w=m.waves[m.fired++],p=m.picks[w.first]
        const o=p.obj
        const impact=w.method==='main'
        if(impact){
          sfx(m.hot?'smash':'hit')
          if(env.buzz&&g.motion)env.buzz(m.hot)
        }else sfx(w.method,m.fired)
        const large=impact&&m.hot||['nova','storm','void','cross','size'].includes(w.method)
        if(g.motion)g.shake=Math.max(g.shake,large?7:impact?4:1.7)
        burst(o.x,g.floor-o.lift,large?20:impact?11:6,large?340:205,fx.tint(w.method))
      }
    }
    function finishPhase(){
      const m=g.move,n=m?m.picks.length:0
      if(g.phase==='intro'||g.phase==='install'){
        phase('aim');prevMachine=null
      }else if(g.phase==='down'){
        phase('clamp')
        if(n)fireWaves()
        else sfx('miss')
      }else if(g.phase==='clamp'){
        phase('up')
        if(n)sfx(m.clear?'jackpot':n>3?'chain':'grab',n)
      }else if(g.phase==='up'){
        phase('cash')
        if(n){
          sfx('coin',n)
          burst(g.x,g.base+65,Math.min(35,10+2*n),220,'#ffda31')
        }
      }else if(g.phase==='cash'){
        if(g.earth){
          g.run.total+=m.gain;g.run.count++;g.run.items=[];g.run.tries=0;g.next='won'
        }else g.next=R.settle(g.run,m)
        g.value=g.run.score
        if(g.next==='choice'||g.next==='starter'){g.offers=R.draft(g.run);g.reroll=true}
        if(g.run.wave){
          record(g.next==='lost')
          if(g.next!=='lost')checkpoint(g.next==='choice')
        }
        phase('result')
        if(g.next==='choice'||g.next==='earth'||g.next==='starter'){
          burst(224,g.h*.48,30,340);sfx('clear')
        }else if(g.next==='aim'&&g.run.charge===2&&n){
          burst(110,g.floor+12,12,168,'#ffe647');sfx('ready')
        }
      }else if(g.phase==='result'){
        g.run.items.forEach(o=>{o.fall=0;o.refill=0})
        phase('aim');g.still=.16
        if(g.next==='choice'||g.next==='starter'){
          menu(g.next)
        }else if(g.next==='earth')begin('earth')
        else if(g.next!=='aim')menu(g.next)
      }
    }
    function tick(dt){
      g.menuAge+=dt
      if(!g.menu){
        if(g.fast&&g.run.wave&&g.phase!=='aim'&&g.phase!=='intro')dt*=1.6
        g.t+=dt
        g.age+=dt
        if(g.phase==='aim'&&!g.earth){
          if(g.run.wave)E.tickStar(g.run,dt)
          const dir=Number(right)-Number(left)
          if(dir&&!g.held){
            g.x=clamp(g.x+dir*242*dt,48,400);g.still=1.1;g.dir=dir
          }else if(!g.held&&(g.still-=dt)<=0){
            g.x+=g.dir*dt*(107+13*g.run.level)
            if(g.x>=399||g.x<=49){g.x=clamp(g.x,49,399);g.dir=g.x>224?-1:1}
          }
        }else{
          if(g.phase==='clamp')fireWaves()
          if(g.age>=duration())finishPhase()
        }
        if(g.phase==='cash'){
          const u=clamp(g.age/duration(),0,1)
          g.value=g.run.score+(g.run.wave?g.move.energy:g.move.gain)*curve(clamp((u-.26)/.74,0,1))
          if(g.move.picks.length&&u>.55)g.coinKick=.7+.3*Math.sin(u*33)
        }else g.coinKick=Math.max(0,g.coinKick-6*dt)
        g.shake=Math.max(0,g.shake-33*dt)
      }
      if(g.menu==='pause'||g.menu==='build'||g.menu==='confirm')return
      for(const z of g.particles){
        z.x+=z.vx*dt;z.y+=z.vy*dt;z.vy+=570*dt;z.life-=dt;z.a+=dt*6
      }
      if(g.particles.length)g.particles=g.particles.filter(z=>z.life>0)
    }
    function idleHeight(){return g.earth?277:264+Math.sin(g.t*3.25)*3}
    function size(hot){
      return g.earth?1.98:1+g.run.level*.05+[0,.29,.48][R.rank(g.run,'size')]+(hot?.12:0)
    }
    function renderSet(){
      const r=g.run,floor=g.floor,stage=g.phase,t=g.t,active=g.move
      const f=clamp(g.age/duration(),0,1)
      const aiming=stage==='aim'&&r.items.length>0&&!['won','lost','choice','starter'].includes(g.menu)
      const busy=stage==='down'||stage==='clamp'||stage==='up'||stage==='cash'
      const attached=busy&&stage!=='down'
      const actual=aiming?(g.earth?{picks:[{obj:r.items[0],method:'main'}],gain:100000}:R.plan(r,g.x)):
        busy?active:{picks:[]}
      const picks=actual.picks,n=picks.length
      const hot=g.earth||(busy?active.hot:R.powered(r))
      const lead=picks[0],target=lead?floor-lead.obj.lift:floor-36
      const factor=size(hot),home=busy?g.base:idleHeight()
      const closed=stage==='clamp'?ease(clamp(f*2.6,0,1)):stage==='up'?1:stage==='cash'?1-curve(f):0
      // Anticipation, sudden contact, then an accelerating lift with a small spring at the top.
      const drop=stage==='down'?Math.pow(clamp((f-.10)/.90,0,1),1.76):0
      const depth=stage==='down'?drop:stage==='clamp'?1:stage==='up'?1-curve(f):0
      const recoil=stage==='down'?-Math.sin(Math.min(1,f*3.6)*PI)*6:stage==='clamp'?
        Math.sin(Math.min(1,f*2.5)*PI)*7:stage==='up'?-Math.sin(PI*f)*8:0
      const y=mix(home,target-(g.earth?120:55*factor),depth)+recoil
      const x=g.x,head=clamp(x,31+factor*35,417-factor*35)
      const age=attached?g.age+(stage==='clamp'?0:active.timing.clamp)+(stage==='cash'?active.timing.up:0):0
      const byObject=new Map(picks.map(p=>[p.obj,p]))
      const helpers=picks.filter(p=>p.method==='twin')
      const helperY=o=>mix(235,floor-o.lift-30,depth)
      // A helper keeps its own string of prizes, even if the main claw swings away.
      const bundles=new Map()
      if(helpers.length){
        const ports=[64,128,192,256,320,384].filter(px=>Math.abs(px-head)>61)
        for(const p of helpers){
          const o=p.obj
          ports.sort((a,b)=>Math.abs(a-o.x)-Math.abs(b-o.x))
          const port=ports.shift()||o.x
          bundles.set(o,{x:mix(port,o.x,depth),y:helperY(o),tier:0})
        }
        for(const p of picks){
          const root=bundles.get(p.from)
          if(root&&p.method==='glue')bundles.set(p.obj,{x:root.x,y:root.y,tier:root.tier+1})
        }
      }
      const cargoCount=n-bundles.size
      const locations=[],points=new Map()
      const shake=g.motion?g.shake:0
      const dx=Math.sin(t*129)*shake,dy=Math.cos(t*114)*shake*.68
      c.save()
      box(27,203,394,floor-206,9,null);c.clip()
      c.translate(dx,dy)
      if(r.wave&&E.shower(r.wave))Galaxy.meteors(c,g.motion?t:t*.3)
      if(busy)fx.speedField(g,stage,f,x,target)
      if(aiming){
        const top=y+28*factor,bottom=target-(g.earth?98:28),w=r.width
        const col=!lead?'#ff585d':hot?'#ffeb35':'#fffde2'
        shape([head-9,top,head+9,top,x+w,bottom+24,x-w,bottom+24],
          !lead?'rgba(255,100,99,.22)':hot?'rgba(255,244,98,.36)':'rgba(255,255,193,.25)')
        for(let i=top+(t*59)%17;i<bottom-12;i+=17){
          const a=mix(head,x,(i-top)/(bottom-top))
          line([a,i,a,i+7],col,3.6)
        }
        const yy=bottom-15+Math.sin(t*7)*3
        if(r.ranks.laser&&lead&&!g.earth){
          const targets=[lead,...picks.filter(p=>p.method==='laser'&&p.obj.col!==lead.obj.col)]
          const columns=new Set()
          for(const p of targets){
            if(columns.has(p.obj.col)||columns.size===r.ranks.laser)continue
            const px=p.obj.x
            line([head+(columns.size?7:-7)*factor,y+26*factor,px,floor-15],'rgba(245,36,74,.51)',2.8)
            columns.add(p.obj.col)
          }
        }
        if(!g.earth)shape([x-12,yy-9,x+12,yy-9,x,yy+4],lead?'#ffdf3f':'#ff5959',ink,2.6)
      }
      if(stage==='down')fx.dive(head,y,factor,f,hot)
      const orbit=g.earth&&r.items.length&&stage!=='intro'&&(aiming||stage==='down'||stage==='clamp')
      const orbitY=floor-132,orbitPull=stage==='clamp'?f:0
      if(orbit)fx.orbit(g,224,orbitY,orbitPull,false)
      for(let j=r.items.length-1;j>=0;j--){
        const o=r.items[j],p=byObject.get(o)
        if(attached&&p&&age>=p.at)continue
        const refill=o.refill&&stage==='result'
        const dropF=refill?clamp((f-.055*(o.refill-1)-o.col*.022)/.72,0,1):0
        const extra=stage==='result'?(o.fall||0)*(1-ease(Math.min(f*2,1))):0
        if(stage==='intro'&&g.earth)continue
        const oy=floor-o.lift-extra+(g.earth?4*Math.sin(t*2):0)-(refill?(1-ease(dropF))*165:0)
        const highlight=aiming&&p
        const radius=o.size*.5
        if(highlight||o.rare){
          const ring=radius+(highlight?3+1.6*Math.sin(t*6):0)
          if(!g.earth){
            const primary=highlight&&p.method==='main'
            const tint=highlight?fx.tint(p.method):'#fff797'
            dot(o.x,oy,ring,primary?'#ffea58':tint,primary?'#ff8c20':'#fffbe0',highlight?3:1.8)
            if(highlight)dot(o.x,oy,ring-2,null,white,2.3)
          }else{
            dot(o.x,oy,101+3*Math.sin(t*3),null,'rgba(104,224,255,.28)',11)
            dot(o.x,oy,99,null,'#b4fbff',4)
            glint(o.x+74,oy-65,13,'#ffeb87')
            glint(o.x-85,oy+49,9,'#e5ffff')
          }
        }
        sprite(o.id,o.x,oy,refill?o.size*(.3+.7*ease(dropF)):o.size,o.angle+(g.earth?Math.sin(t*2)*.1:0))
        if(o.rare){
          glint(o.x+19,oy-19,7+Math.sin(t*6)*3,'#fffdf1')
          glint(o.x-25,oy-3,5+Math.cos(t*6)*2,'#fff27a')
        }
      }
      if(attached){
        if(n&&stage!=='cash'){
          fx.waves(g,age,head,y)
          fx.impact(x,target,age,hot,g.earth?1.75:1)
        }
        // Build a hanging pyramid. Never draw twenty prizes at exactly the same point.
        let index=0
        const pitch=cargoCount<=3?48:cargoCount<=8?45:cargoCount<=15?40:35
        const baseY=y+(g.earth?120:55*factor)
        for(const p of picks){
          if(age<p.at)continue
          const o=p.obj,side=bundles.get(o),life=age-p.at
          const row=side?0:cargoCount<=3?0:Math.floor((Math.sqrt(8*index+1)-1)/2)
          const start=row*(row+1)/2
          const count=cargoCount<=3?cargoCount:Math.min(row+1,cargoCount-start)
          const width=(count-1)*pitch*.5
          const off=(index-start)*pitch-width
          const delay=Math.min(.11,row*.018)
          const progress=clamp((life-delay)/(.26+Math.min(.11,row*.03)),0,1)
          const pull=ease(progress)
          const sway=stage==='up'?Math.sin(f*PI)*(6+row*2)*Math.sin(f*6-row*.4):0
          const ax=side?side.x+sway*side.tier*.45:clamp(head+sway,52+width,396-width)+off
          const ay=side?Math.min(floor-22,side.y+30+side.tier*36):Math.min(floor-28,baseY+row*pitch*.81)
          const bend=Math.sin(progress*PI)
          const dir=o.x>=head?1:-1
          let sx=mix(o.x,ax,pull),sy=mix(floor-o.lift,ay,pull)
          if(p.method==='void'){
            sx+=Math.sin(progress*TAU+index)*bend*64
            sy+=Math.cos(progress*TAU+index)*bend*62
          }else if(p.method==='nova'||p.method==='size'){
            sx+=dir*44*bend
            sy-=bend*(80+(index%3)*24)
          }else if(p.method==='magnet'||p.method==='spark'||p.method==='storm'){
            sx+=dir*bend*18
            sy-=bend*67
          }else if(p.method==='laser'||p.method==='cross')sy-=bend*84
          else sy-=bend*17
          const goal=g.earth?.98:side?.6:cargoCount<3?.90:cargoCount<6?.81:pitch/74
          const sc=mix(1,goal,pull)*(1+.11*bend)
          const loc={x:sx,y:sy,p,life,sc,angle:o.angle+dir*bend*(p.method==='main'?.15:.4)+Math.sin(t*7+index)*.07*pull}
          points.set(o,loc);locations.push(loc)
          if(!side)index++
        }
        if(stage!=='cash'){
          for(const v of locations)fx.trail(g,v.p,v.life,v.x,v.y,head,y+34,points.get(v.p.from))
        }
        for(let i=locations.length-1;i>=0;i--){
          const v=locations[i],o=v.p.obj
          const fly=stage==='cash'?clamp((f-.24*i/n)*3.7,0,1):0
          if(fly>=1)continue
          if(!g.earth&&v.life<.33)glint(v.x+20,v.y-19,8,white)
          sprite(o.id,v.x,v.y,o.size*v.sc*(1-fly),v.angle+fly*.7)
        }
      }
      if(orbit)fx.orbit(g,224,orbitY,orbitPull,true)
      c.restore()
      c.save()
      box(27,176,394,floor-180,9,null);c.clip()
      c.translate(dx,dy)
      for(const helper of helpers){
        const helperArm=bundles.get(helper.obj)
        arm(helperArm.x,helperArm.y,.55,closed,0,'#56d3fb',true,hot,false,{glue:r.ranks.glue},t)
      }
      if(hot)fx.aura(head,y,factor,t,hot,aiming)
      const tilt=aiming&&!g.held?.031*Math.sin(t*4):0
      const tone=hot?'#ffae29':r.build.length?R.mods[r.build[r.build.length-1]].color:'#ffcb32'
      arm(head,y,factor,closed,tilt,tone,false,hot,g.earth,r.ranks,t)
      c.restore()
      if(r.wave&&(aiming||stage==='down'&&f<.62))Galaxy.target(c,g,actual.star>0)
      if(r.wave&&active&&active.star&&(stage==='down'||stage==='clamp')){
        const age=stage==='down'?g.age:g.age+active.timing.down
        Galaxy.collect(c,g,age)
      }
      if(aiming&&g.held&&!g.earth){
        const text=lead?r.wave?n+' 件  +'+actual.energy+' 星能':n+' 件  +'+actual.gain:'未瞄准'
        const bw=lead?158:94,bx=clamp(x,42+bw*.5,406-bw*.5)
        const by=r.wave?g.floor-220:Math.min(y+factor*77+27,target-41)
        box(bx-bw/2,by-15,bw,30,15,ink)
        label(text,bx,by,17,lead?'#ffeb7b':'#ff8791')
      }
      if(attached||stage==='result'){
        fx.banner(g,active,stage==='result'?2:age,stage,f)
        if(stage==='cash')fx.coins(g,locations,f)
      }
    }
    function particles(){
      c.save()
      for(const z of g.particles){
        c.globalAlpha=clamp(z.life*3,0,1)
        if(z.k===0)star(z.x,z.y,z.r,z.color,ink,1,5,z.a)
        else if(z.k===1)glint(z.x,z.y,z.r,z.color)
        else if(z.k===2)dot(z.x,z.y,z.r*.6,z.color)
        else line([z.x,z.y,z.x-z.vx*.035,z.y-z.vy*.035],z.color,2.5)
      }
      c.restore()
    }
    function draw(){
      if(!backdrop)return
      c.drawImage(backdrop,0,0)
      c.save()
      c.translate(g.ox,g.oy);c.scale(g.scale,g.scale)
      ui.hud(g);renderSet()
      if(g.phase==='intro'){
        const u=clamp(g.age/duration(),0,1)
        ui.zoom(g,u)
        if(prevMachine && u<.56){
          c.save();c.translate(224,g.h*.51)
          const v=u/.56, s=mix(2,.29,ease(v))
          c.scale(s,s);c.rotate(-.10*Math.sin(v*PI))
          c.globalAlpha=clamp((.8-v)*3.5,0,1)
          c.drawImage(prevMachine,-112,-prevMachine.height/2)
          c.restore()
        }
      }
      if(g.phase==='install'||g.phase==='intro'&&g.install)fx.equip(g,clamp(g.age/duration(),0,1))
      particles()
      if(g.menu)g.hits=ui.overlay(g)
      c.restore()
    }
    function frame(ms){
      const dt=lastTime?clamp((ms-lastTime)/1000,0,.05):0
      lastTime=ms;tick(dt);draw()
    }
    if(env.openEndless||env.get('lastMode')==='endless')swap(true)
    return {resize,frame,down,move,up,cancel,keyboard,state:g,draw,tick}
  }
  if(local)module.exports={create}
  else root.ClawGame={create}
})(typeof globalThis!=='undefined'?globalThis:this)
