/* Timed effects for the claw, power discharge and upgrade chains.
   All geometry uses cabinet units. No imported textures or timers. */
(function(root){
  'use strict'
  const local=typeof module!=='undefined'&&module.exports
  const A=local?require('./art'):root.ClawArt
  const R=local?require('./rules'):root.ClawRules
  const {white,ink,PI,TAU}=A
  const sat=t=>Math.max(0,Math.min(t,1))
  const mix=(a,b,t)=>a+(b-a)*t
  const out=t=>1-(1-t)**3
  const glow={main:'#ffe25a',power:'#ffae26',magnet:'#56f8ff',twin:'#62deff',
    spark:'#73f4ff',storm:'#54ffeb',glue:'#ff87d5',laser:'#ff4365',cross:'#ff8f39',
    nova:'#ff7729',void:'#b777ff',size:'#78ffb2'}
  const tint=key=>glow[key]||'#fff276'
  function create(c){
    const {dot,oval,box,line,shape,star,glint,coin,label,grad,modIcon,bolt}=A.pen(c)
    function alpha(n){c.globalAlpha=sat(n)}
    function arc(x,y,r,start,end,w,color){
      c.beginPath()
      c.arc(x,y,Math.max(.1,r),start,end)
      c.strokeStyle=color;c.lineWidth=Math.max(.1,w);c.stroke()
    }
    function electric(x,y,tx,ty,t,col,w,seed=0){
      const length=Math.hypot(tx-x,ty-y)
      if(length<2)return
      const steps=Math.max(3,Math.min(12,Math.ceil(length/18)))
      const path=[x,y],dx=(tx-x)/length,dy=(ty-y)/length
      for(let i=1;i<steps;i++){
        const q=i/steps, offset=(i%2?1:-1)*Math.min(10,length*.08)*
          (.7+.4*Math.cos(2.73*i+seed+Math.floor(t*25)*1.67))
        path.push(mix(x,tx,q)+dy*offset,mix(y,ty,q)-dx*offset)
      }
      path.push(tx,ty)
      line(path,'#44358d',w*2.65);line(path,col,w*2);line(path,'#fffde5',w*.76)
    }
    function rays(x,y,r,angle,n,color,depth=1){
      c.save();c.translate(x,y);c.rotate(angle)
      for(let i=0;i<n;i++){
        c.rotate(TAU/n)
        const length=r*(i%2?.85:1)
        shape([0,-length*.08,length*.12,-length*depth,-length*.12,-length*depth],color)
      }
      c.restore()
    }
    function aura(x,y,s,t,hot,aim){
      if(!hot)return
      c.save();c.translate(x,y+4*s);c.scale(s,s)
      const pulse=Math.sin(t*6)
      // Alternating rings and wing-tip sparks. The face stays unobstructed.
      dot(0,6,60+3*pulse,'rgba(255,208,52,.23)')
      dot(0,6,47+2*pulse,'rgba(255,245,75,.42)')
      for(let i=0;i<3;i++){
        const a=i*TAU/3+t*1.9
        arc(0,6,48+3*pulse,a,a+1.23,6,'#fa843a')
        arc(0,6,48+3*pulse,a,a+1.23,3,'#fff88b')
        arc(0,6,56-pulse*2,-a,-a+.7,2,white)
      }
      for(const d of [-1,1]){
        c.save();c.scale(d,1)
        shape([22,-8,63,-23,52,-8,62,-9,43,6,27,6],'#ff8326',ink,2.8)
        shape([31,-6,57,-18,46,-4,53,-5,38,3,30,2],'#ffef48')
        c.restore()
        glint(d*63,-10+Math.cos(t*5)*5,6+1.5*pulse)
        if(aim){
          const u=(t*.82+(d===1?.5:0))%1
          glint(d*(48+18*u),30-69*u,Math.sin(u*PI)*6,'#ffff92')
        }
      }
      c.restore()
    }
    function dive(x,y,s,u,hot){
      if(u<.12)return
      const bottom=y+24*s, speed=sat((u-.12)*1.35)
      c.save()
      alpha(.3+speed*.62)
      for(let i=0;i<14;i++){
        const xx=x+((i*23)%105-53)*s
        const end=bottom-((i*43)%97)
        if(end<216)continue
        line([xx,Math.max(205,end-20-speed*(35+(i%3)*26)),xx,end],
          i%2===0?white:hot?'#ffe53d':'#9effff',i%4===0?4:2)
      }
      if(hot){
        for(const d of [-1,1]){
          const xx=x+d*41*s
          shape([xx-12,y+14,xx,Math.max(202,y-126*speed),xx+12,y+14],'rgba(255,116,24,.85)')
          shape([xx-7,y+14,xx,Math.max(207,y-74*speed),xx+7,y+14],'#fff597')
        }
      }
      c.restore()
    }
    function impact(x,y,time,hot,scale){
      const f=sat(time/.39)
      if(f>=1||time<0)return
      c.save()
      const r=(hot?160:100)*out(f)*scale
      alpha((1-f)*.75)
      oval(x,y,r+3,r*.63+2,null,hot?'#ff7422':'#15acde',12*(1-f))
      oval(x,y,r+3,r*.63+2,null,'#fffcca',5*(1-f))
      for(let i=0;i<15;i++){
        const a=i*TAU/15+.1
        const d=r*(i%2?1.12:.9)
        const dx=d*Math.cos(a),dy=d*Math.sin(a)
        line([x+dx*.65,y+dy*.65,x+dx,y+dy],i%3?white:'#ffea54',(1-f)*(i%2?6:4))
      }
      if(f<.55){
        alpha(.66*(1-f/.55))
        star(x,y,35+r*.7,hot?'#fff663':white,'#ffac25',5,11,.1,.58)
      }
      c.restore()
    }
    function speedField(g,stage,f,x,y){
      const m=g.move
      if(!m||!m.picks.length||(!m.hot&&m.picks.length<6))return
      c.save()
      const strength=stage==='down'?f:stage==='clamp'?1:stage==='up'?1-.5*f:stage==='cash'?.5*(1-f):0
      alpha((g.motion?.7:.32)*strength)
      const dark=m.waves.some(w=>w.method==='void')
      box(27,203,394,g.floor-207,6,dark?'rgba(37,10,91,.53)':'rgba(22,42,116,.23)')
      const cy=R.clamp(y,300,g.floor-100)
      const cx=mix(224,x,.38)
      for(let i=0;i<34;i++){
        const a=i*TAU/34, dx=Math.cos(a),dy=Math.sin(a)
        const radius=133+((i*13-g.t*(g.motion?216:20))%68+68)%68
        const x0=dx*radius+cx,y0=dy*radius*1.16+cy
        const color=i%3===0?dark?'#ca8aff':m.hot?'#fff48b':'#a3faff':'#ffffff'
        shape([x0,y0,cx+dx*520-dy*12,cy+dy*612+dx*12,
          cx+dx*520+dy*12,cy+dy*612-dx*12],color)
      }
      c.restore()
    }
    function portal(x,y,t,f){
      c.save();c.translate(x,y);c.rotate(-.24)
      const s=.18+.82*out(sat(f*3))
      c.scale(s,s*.77)
      dot(0,0,89,'rgba(102,31,193,.36)')
      dot(0,0,62,'#321465','#b36eff',9)
      dot(0,0,52,'#160d39','#f4cbff',4)
      for(let i=0;i<5;i++){
        const a=t*6+i*TAU/5
        arc(0,0,70+i%2*8,a,a+.93,4+i%2*2,i%2?'#e597ff':'#fffced')
        arc(0,0,34+i*2,-a,-a+.68,2,'#b886fa')
        glint(Math.cos(a)*92,Math.sin(a)*92,7,white)
      }
      c.restore()
    }
    function waves(g,age,head,y){
      const m=g.move
      for(const w of m.waves){
        const elapsed=age-w.at
        if(elapsed<0)continue
        const start=m.picks[w.first]
        const o=start.obj,b=g.floor
        const time=sat(elapsed/.41)
        const cx=o.x,cy=b-o.lift
        if(w.method==='void'){
          portal(head,Math.min(b-70,y+125),g.t,elapsed*2.9)
          continue
        }
        if(time>=1)continue
        c.save()
        if(w.method==='nova'){
          const r=out(time)*138+6
          const point=start.from||o
          const xx=point.x,yy=b-point.lift
          alpha(1-time*time)
          star(xx,yy,r,'#ff631f','#982949',3,12,.14,.59)
          star(xx,yy,r*.78,'#ffcc20','#ffe648',4,11,.36,.6)
          star(xx,yy,r*.51,'#ffffda',null,0,8,.22,.5)
          oval(xx,yy,r*1.19,r*.93,null,'#fff1a3',6*(1-time))
        }else if(w.method==='laser'||w.method==='cross'){
          const cols=new Set()
          alpha(1-time**3)
          for(let i=w.first;i<w.first+w.count;i++){
            const p=m.picks[i].obj
            if(cols.has(p.col))continue
            const path=w.method==='cross'?[15,cy,434,cy]:[p.x,201,p.x,b]
            const thick=1+Math.sin(time*PI)*27
            line(path,'rgba(255,59,85,.44)',thick*1.8)
            line(path,'#ff405a',thick)
            line(path,'#ffb955',thick*.7)
            line(path,white,thick*.35)
            glint(p.x,w.method==='cross'?cy:b-10,16,'#fff184')
            cols.add(p.col)
            if(w.method==='cross')break
          }
        }else if(w.method==='size'){
          const radius=out(time)*232
          alpha(1-time)
          oval(g.x,b-g.targetLift,radius+1,radius*.31+1,null,'#256598',13)
          oval(g.x,b-g.targetLift,radius+1,radius*.31+1,null,'#a4ffae',8)
          for(const side of [-1,1]){
            const edge=g.x+side*radius
            shape([edge-18,b,edge,b-116,edge+18,b],'#b6ff98')
            glint(edge,b-116,13,white)
          }
        }else if(w.method==='power'){
          alpha(1-time)
          electric(head,y+18,cx,cy,g.t,'#ffaf2e',4.3)
          impact(g.x,b-g.targetLift,elapsed,true,1.23)
        }
        c.restore()
      }
    }
    function trail(g,p,age,x,y,head,jaw,from){
      const color=tint(p.method), t=sat(age/.46)
      c.save()
      alpha((1-t)*.95)
      const sx=p.obj.x,sy=g.floor-p.obj.lift
      if(p.method==='magnet'){
        const d=(head-sx)*.15
        const l=[head,jaw,'Q',sx-d,jaw-64,x,y]
        line(l,'#ef3763',9);line(l,white,3)
        oval(x,y,38,36,null,'#ff355f',3)
      }else if(p.method==='glue'){
        const ax=from?from.x:head,ay=from?from.y:jaw
        const strand=[ax,ay,'Q',mix(x,ax,.5)+15,mix(y,ay,.5)+25,x,y]
        alpha(.95)
        line(strand,'#bf377d',16);line(strand,'#ff8cd2',12);line(strand,'#ffe0f4',3)
      }else if(p.method==='spark'||p.method==='storm'){
        const ax=from?from.x:head,ay=from?from.y:jaw
        electric(ax,ay,x,y,g.t,color,4,p.order)
        if(t<.5)electric(x,y,sx,sy,g.t,'#fff14a',2.5,p.order)
      }else if(p.method==='power'||p.method==='nova'||p.method==='size'){
        line([sx,sy,x,y],color,10);line([sx,sy,x,y],'#ffff96',3.5)
      }else if(p.method==='void'){
        line([sx,sy,'Q',x-75,y-46,x,y],'#e5caff',4)
      }
      if(t<.52){
        dot(x,y,p.obj.size*.64,null,color,4.2)
        glint(x-23,y-24,11,white)
      }
      c.restore()
    }
    function orbit(g,cx,cy,strength,front){
      // A last lap through the six environments around the final prize.
      const satellites=['bear','machine','car','tower','island','rocket']
      const radius=151+6*Math.sin(g.t*2)
      const a=g.t*.47+strength*PI*.93
      c.save()
      c.translate(cx,cy);c.rotate(-.21)
      if(!front){
        oval(0,0,radius,55,null,'rgba(203,247,255,.48)',2.3)
        oval(0,0,radius+8,60,null,'rgba(176,180,255,.35)',1.3)
      }
      for(let i=0;i<6;i++){
        const u=a+i*TAU/6
        if((Math.sin(u)>0)!==front)continue
        const px=Math.cos(u)*radius,py=Math.sin(u)*55
        const alphaScale=Math.min(1,Math.abs(px)/112+.1)
        const r=(front?29:22)*alphaScale*(1-.88*strength)
        alpha(alphaScale*(1-strength))
        if(r<2)continue
        for(let j=1;j<=4;j++){
          const q=u-j*.066
          dot(Math.cos(q)*radius,Math.sin(q)*55,(5-j)*.8,j%2?'#fff9a8':'#72f6ff')
        }
        g.sprite(satellites[i],px,py,r,.15+Math.sin(u)*.24)
      }
      c.restore()
    }
    function banner(g,m,age,stage,f){
      if(!m)return
      const n=m.picks.length
      const progress=stage==='result'?1-f:1
      const nr=stage==='clamp'?m.picks.filter(p=>p.at<=age).length:n
      if(stage==='clamp'&&(nr===0||age<.025))return
      c.save()
      alpha(sat(progress*2.6))
      const big=m.hot||n>=6
      const pop=sat(age/.15)
      if(m.clear&&stage!=='clamp'&&(stage!=='up'||f>.42)){
        // A cleared playfield has room beneath the haul. Keep the claws in view.
        c.translate(224,g.floor-68)
        const u=stage==='up'?sat((f-.42)*4):1
        c.scale(.78+.22*out(u),.78+.22*out(u))
        box(-168,-36,336,89,24,'#ce3c43',ink,4)
        box(-168,-43,336,88,24,'#ffcf3c',ink,4)
        box(-161,-37,322,74,18,'#29264e',ink,2)
        box(-89,-56,178,34,15,'#f65346',ink,3)
        label('全 场 清 空',0,-40,19,white,900,white,.45)
        for(const d of [-1,1])star(d*65,-40,7,'#ffe55e')
        label(n+' 连抓',-98,1,22,white,900,white,.4)
        label('+'+R.E.format(m.gain),53,0,m.gain>=1000000?27:30,'#ffe33f',900,'#ffe33f',.8)
        const credit=g.run.wave?(m.star?'金星命中！ ':'')+'星能 +'+m.energy:
          m.clearBonus?'清场奖励已补足目标分':'一件不剩！'
        label(credit,0,25,14,'#ffeba3')
        glint(-155,-31,11,white);glint(159,30,10,white)
        c.restore();return
      }
      const offset=stage==='up'?out(sat(f*1.4)):stage==='clamp'?0:1
      const px=g.earth?224:(g.x>224?125:323)
      const py=g.earth?g.floor-65:289+offset*(m.waves.some(w=>w.method==='twin')?83:35)
      c.translate(px,py-9*sat(age))
      const scale=.65+.35*out(pop)+Math.sin(pop*PI)*.17
      c.scale(scale,scale)
      c.rotate(g.earth?0:-.055)
      if(!n){
        label('抓空啦',0,0,26,white,900,ink,5)
        c.restore();return
      }
      if(!g.earth){
        const active=m.waves[Math.max(0,m.fired-1)]
        const key=active&&active.method
        const powered=m.hot
        const title=m.clear&&nr===n?'全场清空！':m.link&&nr===n?m.link.name:
          key==='void'?'黑洞吞噬':key==='nova'?'连环爆破':key==='spark'?'连锁闪电':
          key==='laser'?'激光贯穿':powered?'暴走！':n>=8?'大丰收！':n>=2?'漂亮！':'抓到了'
        if(big){
          const py=nr>=10?1:0
          c.save();c.translate(0,py)
          c.scale(1.43,.73)
          star(0,0,56,'#f34b3b',ink,3.6,12,.06,.66)
          star(0,0,47,'#ff8533','#ffdb50',2.3,12,.07,.67)
          c.restore()
        }
        if(n>=2||big){
          const note=m.link&&nr===n?'#d7fffd':'#fff5bf'
          label(title,0,-32,17,note,900,ink,4.6)
          label(nr+' 连抓',0,0,nr>=10?30:33,white,900,ink,6)
          if(big){
            glint(-69,-12,8+3*Math.sin(g.t*7),'#fff48c')
            glint(66,7,8+3*Math.cos(g.t*9),white)
          }
        }
      }
      if(stage!=='clamp'){
        const amount='+'+R.E.format(m.gain)
        const y=g.earth||n===1&&!big?0:41
        const textSize=Math.min(39,258/amount.length)
        label(amount,0,y,textSize,'#ff9d28',900,ink,6.2)
        label(amount,0,y-2,textSize,'#ffe847',900,'#fff2a0',.75)
        if(!g.earth&&n>=2&&!m.clear){
          const mult=g.run.wave?(m.star?'金星！':'')+'星能 +'+m.energy:'×'+Number(m.mult.toFixed(2))
          const w=g.run.wave?135:74
          box(-w/2,y+20,w,24,12,ink,'#fff1a8',1.6)
          label(mult,0,y+32,16,'#fff1a8')
        }
      }
      c.restore()
    }
    // The same item position used when the claw stops is the origin of its cash arc.
    function coins(g,locations,f){
      const m=g.move
      if(!m.picks.length)return
      const gold=R.rank(g.run,'gold')
      const n=Math.min(24,locations.length+(gold?8:m.hot?3:0))
      const toX=168,toY=133
      for(let i=0;i<n;i++){
        const start=locations[i%locations.length]
        const t=sat((f-.24*i/n)/.76)
        if(t<=0||t>=1)continue
        const side=i%2?-1:1,arc=Math.sin(PI*t)
        const cx=R.clamp(mix(start.x,toX,t)+side*arc*(20+(i*31)%75),37,412)
        const cy=mix(start.y,toY,t)-arc*(22+i%4*19)
        const r=(9+(i%3)*1.9)*(1-.27*t)
        c.save()
        alpha(sat(8*t))
        line([cx+(start.x-toX)*.06,cy+18,cx,cy],i%2?'#fff5aa':'#ffcd34',4)
        c.translate(cx,cy);c.scale(.41+.59*Math.abs(Math.cos(TAU*t+i)),1)
        coin(0,0,r)
        c.restore()
      }
      if(f>.56){
        for(let i=0;i<7;i++){
          const a=TAU*i/7+f*.83
          glint(toX+Math.cos(a)*19,toY+Math.sin(a)*18,3.9+Math.sin(i*5),i%2?'#ffb317':white)
        }
      }
    }
    function equip(g,u){
      const {key,evo,link}=g.install
      const starter=g.phase==='install'
      const v=starter?u:sat((u-.1)/.9)
      const sup=R.E.supplies[key]
      const icon=sup?sup.icon:key
      const title=sup?'补给到手':evo?'进化成功':link?'联动解锁':'改装完成'
      const name=link?link.name:R.itemName(g.run,key)
      const col=evo?'#ffde37':link?'#efa2ff':'#81ffff'
      c.save()
      alpha(sat(Math.min(v*7,(1-v)*8)))
      c.translate(224,g.h*.51+(starter?-22:151))
      const pop=.74+.26*out(sat(v*5))+.09*Math.sin(sat(v*4)*PI)
      c.scale(pop,pop)
      if(starter){
        box(-141,-99,282,216,32,'rgba(19,26,64,.88)',ink,3.5)
        rays(0,-26,70,g.t,12,'rgba(255,244,106,.45)')
        dot(0,-26,42,R.mods[key].color,ink,4)
        modIcon(key,0,-26,68)
        label(title,0,44,18,white)
        label(name,0,81,29,'#fff073',900,ink,4)
      }else{
        box(-126,-24,252,48,21,ink,col,2.5)
        dot(-98,0,17,(sup||R.mods[key]).color)
        modIcon(icon,-98,0,30)
        label(title+' · '+name,20,0,18,col,900,col,.3)
      }
      for(let i=0;i<7;i++){
        const a=TAU*i/7+v*.39
        glint(Math.cos(a)*(starter?99:141),Math.sin(a)*(starter?82:30),5+Math.sin(i+v*7)*2,white)
      }
      c.restore()
    }
    return {tint,aura,dive,impact,speedField,waves,trail,banner,coins,equip,orbit}
  }
  if(local)module.exports=create
  else root.ClawFX=create
})(typeof globalThis!=='undefined'?globalThis:this)
