(function(root){
  'use strict'
  const local=typeof module!=='undefined' && module.exports
  const {pen,ink,cream,white,blush,PI}=local?require('./art'):root.ClawArt
  const {E,stages,mods,clamp,rank,match,partner,activePairs}=local?require('./rules'):root.ClawRules
  function ui(c){
    const {box,dot,oval,shape,line,star,glint,label,grad,coin,alien,modIcon,bolt}=pen(c)
    function button(x,y,w,h,txt,color='gold',size=20,pressed=false){
      c.save()
      c.translate(x,y)
      const [shadow,face,lit]={
        gold:['#e5822a','#ffcf36','#fff583'],
        blue:['#3499cd','#68dafa','#cefcff'],
        red:['#c9375c','#ff7780','#ffb396'],
        white:['#d5aa86','#fff7df','#ffffff']
      }[color]
      const r=h*.39, lift=pressed?1:Math.round(h*.14)
      box(-w/2,-h/2+5,w,h,r,shadow,ink,3.4)
      c.translate(0,5-lift)
      box(-w/2,-h/2,w,h,r,face,ink,3.4)
      box(-w/2+3,-h/2+2,w-6,h*.71,r-1,lit)
      box(-w/2+3,5-h/2,w-6,h-8,r-1,face)
      line([-w*.36,7-h/2,-w*.24,7-h/2],white,h*.06)
      if(txt)label(txt,0,.5,size,ink,900,ink,size*.026)
      c.restore()
    }
    function modes(g){
      const y=g.h-3, endless=g.run.wave>0
      box(18,y-25,412,50,21,'#373265',ink,3)
      for(let i=0;i<2;i++){
        const selected=Boolean(i)===endless,x=i?324:124
        if(selected){
          box(x-97,y-20,194,40,16,i?'#64e4e9':'#ffcf37',ink,2)
          line([x-75,y-16,x+72,y-16],i?'#c4ffff':'#fff999',2.5)
        }
        const color=selected?ink:white
        const text=i?(!endless&&g.savedWave?'无尽续玩':'无尽模式'):'闯关模式'
        if(i)label('∞',x-51,y-1,32,color,900,color,.55)
        else star(x-51,y,12,'#ffcf36',selected?ink:'#fff5bf',2.5)
        label(text,x+12,y,19,color,900,color,.43)
        if(i&&!selected){
          dot(x+71,y,4.5,'#f88074')
          dot(x+70,y-1,2.2,'#ffead0')
        }
      }
    }
    function kitCard(key,top,age){
      const kit=E.kits[key],x=59,w=330,h=94
      const y=top+Math.max(0,1-age*6)**2*9
      box(x,y+4,w,h,19,'#6d5b83',ink,2.5)
      box(x,y,w,h,19,'#fffef5',ink,2.6)
      dot(x+36,y+45,26,kit.color,ink,2.6)
      modIcon(kit.icon,x+36,y+45,42)
      glint(x+17,y+30,6,white)
      label(kit.name,x+74,y+25,21,ink,900,ink,.5,'left')
      label(kit.desc,x+74,y+50,Math.min(14,239/kit.desc.length),'#614563',700,'',0,'left')
      const unique=[...new Set(kit.keys)]
      unique.forEach((k,i)=>{
        const cx=x+86+i*28
        dot(cx,y+74,10.5,mods[k].color,ink,1.2)
        modIcon(k,cx,y+74,18)
        if(kit.keys.filter(id=>id===k).length===2)star(cx+8,y+67,4.5,'#ffdf48',ink,1.1)
      })
      box(x+234,y+63,79,21,10,kit.color,ink,1.5)
      label('选这套',x+273,y+74,14)
    }
    function supplyCard(x,y,key,r){
      const s=E.supplies[key]
      box(x,y+4,330,101,17,'#403e83',ink,2.6)
      box(x,y,330,101,17,'#e4fcff',ink,2.6)
      dot(x+36,y+50,25,s.color,ink,2.5)
      modIcon(s.icon,x+36,y+50,39)
      label(s.name,x+73,y+25,20,ink,900,ink,.4,'left')
      box(x+250,y+13,64,24,11,'#54e1e5',ink,2)
      label('补给',x+282,y+25,14)
      label('下波 · '+s.info,x+73,y+53,Math.min(14,237/(s.info.length+4)),'#474365',700,'',0,'left')
      label('本局得分加成升至 +'+((r.starRank+1)*10)+'%',x+73,y+78,14,'#096a7a',700,'',0,'left')
    }
    // Separate the stage goal from the two-hit charge and the installed components.
    function energy(g,y){
      const r=g.run, hot=g.earth||r.charge===2
      const busy=g.phase!=='aim'&&g.phase!=='result'&&g.phase!=='intro'&&g.phase!=='install'
      const charge=g.earth?2:busy&&hot&&g.move.picks.length?0:r.charge
      box(26,y-38,396,33,8,'#262448',ink,3)
      line([33,y-36,415,y-36],'#575378',2)
      if(hot&&!busy){
        const glow=.35+.3*Math.sin(g.t*6)
        c.save();c.globalAlpha=glow
        box(34,y-33,148,24,12,'#ff6d33')
        c.restore()
      }
      bolt(48,y-21,10,charge?'#ffe243':'#8da1cf',charge===2?'#ff883e':ink,1.3)
      label(charge===2?'暴走':'蓄能',78,y-20,15,charge===2?'#ffec79':'#fff7dd')
      for(let i=0;i<2;i++){
        const x=106+i*34
        box(x,y-28,31,14,4,i<charge?'#fe8438':'#555476',ink,1.8)
        if(i<charge){
          box(x+1,y-27,29,9,3,'#ffe052')
          line([x+5,y-25,x+23,y-25],'#fffeb0',2)
        }
      }
      if(g.earth){
        label('终极一爪',355,y-20,15,'#ffe873')
      }else if(busy&&g.move.fired>0&&g.move.waves.length>1){
        const w=g.move.waves[g.move.fired-1], powers=g.move.waves.length-1
        const effect=g.phase==='clamp'?w.method:''
        const extra={power:'暴走',main:'主爪',cross:'十字爆破',storm:'电磁风暴'}
        const name=effect?(extra[effect]||(rank(r,effect)===2?mods[effect].evo:mods[effect].name)):
          g.move.link?g.move.link.name:g.move.clear?'全场清空':powers+' 段连锁'
        const x=285
        label(name,x,y-20,15,'#ffef99')
        for(let i=0;i<powers;i++){
          const key=g.move.waves[i+1].method
          dot(357+(i-(powers-1)*.5)*Math.min(11,82/powers),y-21,3.6,
            i<g.move.fired-1?(mods[key]?mods[key].color:'#ffdf49'):'#726995')
        }
      }else if(r.wave){
        coin(196,y-21,10)
        label(E.format(r.total),212,y-20,16,'#fff7ba',900,'',0,'left')
        if(r.streak){
          star(312,y-21,10,'#ffe437',white,1.6)
          label('连中 '+r.streak,361,y-20,r.streak>=1000?13:15,'#ffea6a')
        }else label(E.shower(r.wave)?'流星雨':'金星 +'+E.starBonus(r),361,y-20,15,white)
      }else if(!r.upgrades){
        label('首抓送改装',350,y-21,15,'#ffef99')
        glint(295,y-21,5,'#ffcf54')
      }else{
        const spacing=Math.min(28,203/Math.max(1,r.build.length-1))
        const left=399-(r.build.length-1)*spacing
        r.build.forEach((key,i)=>{
          const x=left+i*spacing, evolved=rank(r,key)===2
          dot(x,y-21,11.5,mods[key].color,evolved?'#ffda52':white,evolved?2:1)
          modIcon(key,x,y-21,20)
          if(evolved)star(x+8,y-28,5,'#fffc9d','#a24625',1)
        })
        if(!g.earth&&left>321){
          label(charge===2?'回收 ×1.5':'再抓 '+(2-charge)+' 次暴走',245,y-20,14,charge===2?'#ffe873':'#fbf9ff')
        }
      }
    }
    function hud(g){
      const r=g.run, y=g.h-160, s=r.wave?E.sector(r.wave):stages[r.level]
      const end=g.earth
      modes(g)
      box(43,116,86,24,12,r.wave?'#6654b7':'#f84d62')
      const badge=end?'终极挑战':r.wave?'第 '+r.wave+' 波':'第 '+(r.level+1)+' 关'
      label(badge,86,128,Math.min(15,109/badge.length),white)
      label(end?'摘下地球':s.name,86,159,19,ink,900,ink,.45)
      line([142,122,142,167],'#dfb997',2)
      const progress=end?1:clamp(g.value/r.goal,0,1)
      if(r.wave)star(168,133,14+g.coinKick*3,'#ffe13c',ink,2.4)
      else coin(168,133,12.5+g.coinKick*3)
      const digits=String(r.goal).length
      if(end){
        label('最后一爪',255,134,22)
      }else{
        const score=String(Math.round(g.value))
        const font=r.wave?20:digits===6?16:digits===5?18:23
        const sx=(r.wave?235:255)+(score.length-digits)*font*.24
        label(score,sx,134,font,g.coinKick>.45?'#de4929':ink,900,ink,.55,'right')
        label('/ '+r.goal,sx+5,135,font-2,'#76617b',800,'',0,'left')
      }
      if(r.wave)label('星能',315,134,15,'#604299')
      box(156,153,177,16,8,'#d6b097',ink,2.5)
      box(158,156,173,11,5.5,'#f6dfc9')
      if(progress>0){
        const w=Math.max(7,173*progress)
        box(158,155,w,12,6,progress===1?'#ffc133':'#31c2a4')
        box(159,156,w-2,5,2.5,progress===1?'#fff89b':'#7fffce')
      }
      dot(380,147,23,'#cf8e54',ink,3)
      dot(380,143,23,'#ffce43',ink,3)
      line([366,132,'Q',372,125,380,126],'#fff793',3.5)
      for(const i of [-1,1])box(377+5.5*i,133,6.2,20,2.5,ink)
      energy(g,y)
      // Small raised counter and inventory button on either side of the plunger.
      const tries=r.tries
      const ready=g.phase==='aim'
      const remaining=['aim','intro','install','result'].includes(g.phase)?tries:Math.max(0,tries-1)
      label('剩余爪数',77,y+28,16,ink,900,ink,.32)
      box(37,y+44,81,38,16,'#9d3655','#ffada0',2)
      box(37,y+41,81,38,16,'#3f3859',ink,2.6)
      coin(56,y+60,11)
      label('×',79,y+61,20,white)
      label(String(remaining),98,y+61,26,remaining===1?'#ffe355':white,900)
      const down=g.held==='button'||['down','clamp','up'].includes(g.phase)
      box(124,y+12,200,74,34,'#bd3957',ink,3)
      const hot=ready&&(g.earth||r.charge===2)
      if(hot)box(121,y+5,206,84,35,null,'#ffef72',3+Math.sin(g.t*6))
      button(224,y+42,191,64,'','gold',36,down)
      const mid=y+42+(down?4:-4)
      const buttonText=hot?'暴走下爪':ready?'下爪':g.phase==='install'||g.phase==='intro'?
        (end?'就位中':'改装中'):g.phase==='result'&&['choice','earth','won'].includes(g.next)?'达成！':'回收中'
      label(buttonText,224,mid,hot?28:ready?36:27,ink,900,ink,1.1)
      for(const sign of [-1,1]){
        const x=224+sign*(hot?71:62)
        if(hot){bolt(x,mid,12,'#ff6335',ink,2.1);continue}
        shape([x-9,mid-5,x+9,mid-5,x,mid+5],'#e2762d',ink,2.5)
      }
      const caption=g.phase==='intro'||g.phase==='install'?'机械爪升级中':!ready?'正在回收…':
        end?'按下爪，带走地球！':r.wave?'对准金星下爪 +'+E.starBonus(r):g.held?'松开立即下爪':'拖动瞄准 · 松手抓取'
      label(caption,224,y+102,16,ink,800,ink,.3)
      button(370,y+40,62,54,'','blue')
      modIcon('tools',370,y+38,41)
      if(r.build.length){
        dot(398,y+17,11,'#ffe256',ink,2)
        label(String(r.upgrades),398,y+18,r.upgrades>=10?12:15)
      }
      label('改装',370,y+84,15,ink,900,ink,.38)
    }
    function panel(top,h,title,tag){
      box(36,top+6,376,h,31,'#ac325c',ink,4)
      box(36,top,376,h,31,'#ff6469',ink,4)
      box(44,top+8,360,h-16,25,cream,ink,3)
      box(98,top-20,252,58,23,'#e68735',ink,4)
      box(98,top-25,252,58,23,'#ffcf3e',ink,4)
      line([119,top-19,323,top-19],'#fff590',3)
      star(119,top+5,9,white)
      star(329,top+5,9,white)
      label(title,224,top+5,27,ink,900,ink,.85)
      if(tag)label(tag,224,top+63,17,'#634558')
    }
    function card(x,y,key,choice,r,t){
      const m=mods[key],w=330,h=choice?101:60
      const pair=partner(key),linked=match(r,key)
      const old=rank(r,key),evo=choice?old===1:old===2
      const title=evo?m.evo:m.name, copy=evo?m.plus:m.info
      const shade=evo?'#ac4d24':linked?'#654093':'#384064'
      if(choice)box(x,y+4,w,h,17,shade,ink,2.5)
      box(x,y,w,h,17,choice?(evo?'#fff4c2':linked?'#f0e5ff':'#fffef4'):'#fffef6',ink,choice?2.8:1.9)
      const cy=y+h/2, cx=x+36
      dot(cx,cy,choice?25:21,m.color,ink,2.4)
      if(evo)dot(cx,cy,choice?28.5:24,null,'#ffa323',2.2)
      modIcon(key,cx,cy,choice?41:34)
      if(choice||evo){
        glint(cx+18,cy-17,5+Math.sin(t*6+cx)*1.7,white)
        glint(cx-18,cy+12,4+Math.cos(t*5)*1.3,white)
      }
      label(title,x+73,cy-(choice?25:11),choice?21:17,ink,900,ink,.38,'left')
      label(copy,x+73,cy+(choice?3:12),Math.min(14.5,240/copy.length),'#463553',700,'',0,'left')
      if(choice){
        const badge=evo?'进化':linked?'联动':'新装'
        const tag=evo?'#ffba26':linked?'#9865da':'#47cebf'
        box(x+251,cy-37,62,24,11,tag,ink,1.8)
        label(badge,x+282,cy-25,14,linked&&!evo?white:ink)
        const other=mods[key===pair.a?pair.b:pair.a].name
        const hint=linked?pair.name+' · '+pair.info:'搭配'+other+' → '+pair.name
        label(hint,x+73,cy+27,Math.min(13.5,235/hint.length),linked?'#753caa':'#785367',700,'',0,'left')
      }else{
        if(evo)star(x+302,cy-11,10,'#ffdf37',ink,1.8)
        else if(linked)label('联动',x+300,cy-11,13,'#6735aa')
      }
    }
    function overlay(g){
      const m=g.menu, r=g.run, y=g.h/2
      const hits=[]
      const hit=(x,cy,w,h,key)=>hits.push({x,cy,w,h,key})
      const btn=(x,cy,w,h,txt,action,color,size)=>{
        button(x,cy,w,h,txt,color,size)
        hit(x,cy,w+4,h+9,action)
      }
      box(0,0,448,g.h+50,20,'rgba(26,22,56,.54)')
      if(m==='kits'){
        const top=y-245
        panel(top,535,'无尽星海','任选一套，开局自带 6 次改装')
        Object.keys(E.kits).forEach((key,i)=>{
          const cy=top+86+107*i
          kitCard(key,cy,g.menuAge-i*.035)
          hit(224,cy+47,330,98,key)
        })
        label('每件奖品 1 星能，瞄准移动金星额外 +15',224,top+423,15,'#594260')
        label('历史最高通过 '+g.waveBest+' 波   ·   '+E.format(g.endBest)+' 分',224,top+447,14,'#8c4361')
        btn(224,top+489,177,43,'返回','back','white',17)
      }else if(m==='replace'){
        const top=y-173
        panel(top,354,'已有无尽存档','已有第 '+g.savedWave+' 波进度，接续闯关会覆盖它')
        btn(224,top+124,282,52,'续玩原来的无尽存档','resume','blue',19)
        btn(224,top+205,282,52,'带本局改装重新出发','overwrite','gold',19)
        btn(224,top+287,185,45,'取消','cancelReplace','white',18)
      }else if(m==='choice'||m==='starter'){
        const top=y-245
        const next=r.wave?E.sector(r.wave+1).name:stages[r.level+1].name
        const name=m==='starter'?'首抓奖励':r.wave?'第 '+r.wave+' 波通过':'第 '+(r.level+1)+' 关通过'
        panel(top,522,name,m==='starter'?'任选一件改装，下一爪就能用':
          r.wave?'下一波 · '+next+'    本局 '+E.format(r.total)+' 分':'任选一件带进  ·  '+next)
        g.offers.forEach((key,i)=>{
          const yy=top+87+i*115
          const a=clamp(g.menuAge*6-i*.24,0,1)
          c.save();c.translate(0,10*(1-a)*(1-a))
          if(E.supplies[key])supplyCard(59,yy,key,r)
          else card(59,yy,key,true,r,g.menuAge+i)
          c.restore()
          hit(224,yy+51,330,107,key)
        })
        if(g.reroll)btn(224,top+467,211,47,'免费换一批  ×1','reroll','blue',18)
        else label('本次换牌已用完',224,top+467,16,'#795266')
      }else if(m==='build'){
        const links=activePairs(r),paged=r.build.length>5
        const list=paged?r.build.slice(g.buildPage*5,g.buildPage*5+5):r.build
        const h=Math.max(322,176+(paged?5:list.length)*66+links.length*24+(r.supply?30:0)),top=y-h/2
        const tag=r.wave?'已改装 '+r.upgrades+' 次  ·  无尽得分加成 +'+(r.starRank*10)+'%':
          '机械爪跨度  '+(g.earth?'1.3 万千米':stages[r.level].scale)
        panel(top,h,'我的改装',tag)
        list.forEach((key,i)=>card(59,top+82+i*66,key,false,r,g.t))
        const bottom=top+96+(paged?5:list.length)*66
        links.forEach((p,i)=>label(p.name+'  ·  '+p.info,224,bottom+i*24,15,'#863f9f'))
        if(r.supply){
          const sup=E.supplies[r.supply]
          label(sup.name+' · '+sup.info,224,bottom+links.length*24+4,14,'#10677d')
        }
        if(!r.build.length){
          modIcon('tools',224,top+131,64)
          label('第一次抓中就能三选一改装',224,top+193,17)
        }
        if(paged)btn(144,top+h-47,140,46,g.buildPage?'上一页':'下一页','nextPage','white',17)
        btn(paged?305:224,top+h-47,paged?140:205,46,'返回游戏','back','blue',18)
      }else if(m==='pause'){
        const top=y-(r.wave?266:228)
        panel(top,r.wave?573:502,'暂停一下',r.wave?'第 '+r.wave+' 波 · 本局 '+E.format(r.total)+' 分':'最高回收分  '+E.format(g.best))
        const lines=r.wave?['每件 1 星能，集满过波。清屏自动补满。','瞄准金星额外 +'+E.starBonus(r)+' 星能，每 5 波有流星雨。','连续命中金星，每次多 10% 分，最高翻倍。',
          '最佳通过 '+g.waveBest+' 波   ·   最高 '+E.format(g.endBest)+' 分',g.localSave?'每爪结算后自动保存，可随时续玩。':'本机未能保存，关闭页面前请留意。']:
          ['在玻璃区拖动瞄准，松手就能抓取。','瞄准物品之间的空隙，有机会一爪双抓。','开局自带暴走，之后每抓中两次充满。','暴走多抓两件，回收分再乘 1.5 倍。','攒够目标分或清空机器，过关选改装。']
        lines.forEach((s,i)=>label(s,224,top+104+i*28,Math.min(16,310/s.length),ink,700))
        btn(224,top+278,288,55,'继续游戏','back','gold',23)
        btn(147,top+354,134,47,g.sound?'音效  开':'音效  关','sound','blue',18)
        btn(301,top+354,134,47,g.motion?'震屏  开':'震屏  关','motion','blue',18)
        if(r.wave)btn(224,top+430,281,46,g.fast?'回收速度  ×1.6':'回收速度  ×1','speed','blue',18)
        btn(224,top+(r.wave?509:435),210,45,'重新开始','restart','white',17)
      }else if(m==='confirm'){
        const top=y-110
        panel(top,238,'重新开始',r.wave?'选择新流派后，将替换当前无尽存档':'本局的改装和进度将会重置')
        btn(144,top+153,134,54,'取消','cancel','white')
        btn(303,top+153,134,54,r.wave?'选择流派':'重新开始','reset','red')
      }else if(m==='lost'||m==='won'){
        const won=m==='won',top=y-238
        const title=won?'地球到手！':r.wave?'无尽结算':'还差一点'
        const tag=won?'六关全通！可带着本局改装继续':
          r.wave?'通过 '+(r.wave-1)+' 波 · 第 '+r.wave+' 波还差 '+(r.goal-r.score)+' 星能':
          '第 '+(r.level+1)+' 关 · '+stages[r.level].name+'    还差 '+(r.goal-r.score)+' 分'
        panel(top,won||r.wave?513:453,title,tag)
        if(won)g.sprite('earth',224,top+127,104,-.15+.12*Math.sin(g.menuAge*2))
        else if(r.wave)g.sprite(E.sector(r.wave).object,224,top+128,104,Math.sin(g.menuAge*2)*.13)
        else alien(224,top+127,1.18,.15*Math.sin(g.menuAge*2))
        glint(157,top+128,11,'#ffba1a');glint(291,top+111,8,'#f56b5c')
        label('本局回收分',224,top+201,16,'#775976')
        const score=String(r.total)
        label(score,224,top+238,Math.min(44,480/score.length),ink,900,ink,.8)
        label(r.wave?'回收 '+E.format(r.count)+' 件   ·   金星最高连中 '+(r.bestStreak||0)+' 次':
          '抓到 '+E.format(r.count)+' 件     最高连抓 '+r.bestChain+' 件',224,top+286,17)
        label(r.wave?'历史最佳 '+g.waveBest+' 波  ·  '+E.format(g.endBest)+' 分':
          '暴走 '+r.bursts+' 次   ·   清场 '+r.clears+' 次   ·   最高 '+E.format(g.best),224,top+321,15,'#bd4a54')
        if(won){
          btn(224,top+381,288,56,'带改装进入无尽','continue','gold',23)
          btn(224,top+457,209,43,'再闯六关','reset','white',17)
        }else if(r.wave){
          btn(224,top+381,253,56,'再战无尽','reset','gold',23)
          btn(224,top+457,209,43,'返回闯关','classic','white',17)
        }else btn(224,top+386,239,58,'再来一局','reset','gold',25)
      }
      return hits
    }
    function zoom(g,u){
      const t=Math.min(1,Math.min(u*8,(1-u)*5))
      const wave=g.run.wave
      const target=wave?E.sector(wave).object:g.earth?'earth':['bear','machine','car','tower','island','planet'][g.run.level]
      c.save();c.globalAlpha=t
      box(27,204,394,g.h-371,8,'rgba(45,25,82,.61)')
      const y=g.h*.51
      if(g.run.level!==1||u>.34)g.sprite(target,224,y-5,125+108*Math.pow(1-u,5),Math.sin(u*PI)*-.12)
      if(wave){
        const text='第 '+wave+' 波  '+E.sector(wave).name
        label(text,224,y-110,Math.min(28,392/text.length),'#fff032',900,ink,5)
        const extra=E.shower(wave)?'流星雨！金星 +':'瞄准金星 +'
        label('目标 '+g.run.goal+' 星能  ·  '+extra+E.starBonus(g.run),224,y+90,18,white,900,ink,4)
        c.restore();return
      }
      const s=stages[g.run.level]
      label(g.earth?'终极一爪':'第 '+(g.run.level+1)+' 关  '+s.name,224,y-110,29,'#fff032',900,ink,6)
      label(g.earth?'带走整颗地球！':'机械爪长到 '+s.scale+' 了！',224,y+90,21,white,900,ink,5)
      c.restore()
    }
    return {hud,overlay,zoom}
  }
  if(local)module.exports=ui
  else root.ClawUI=ui
})(typeof globalThis!=='undefined'?globalThis:this)
