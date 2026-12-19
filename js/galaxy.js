/* The eight prizes and orbit effects unique to the endless cabinet. */
(function(root){
  'use strict'
  const local=typeof module!=='undefined'&&module.exports
  const A=local?require('./art'):root.ClawArt
  const E=local?require('./endless'):root.EndlessRules
  const {ink,white,PI,TAU}=A
  const has=id=>E.sectors.some(s=>s.object===id)
  function draw(c,id){
    const {box,dot,oval,shape,line,star,glint,grad,coin}=A.pen(c)
    const gold='#ffd341',aqua='#51dfed',pink='#ff7b99'
    function face(x,y,w=11){
      for(const d of [-1,1]){
        oval(x+d*w,y,3.7,5.2,ink)
        dot(x+d*w-1,y-2,1.3,white)
        oval(x+d*(w+6),y+6,4.5,2.7,'#fe89a3')
      }
      line([x-4,y+4,'Q',x,y+10,x+4,y+4],ink,2.4)
    }
    c.save()
    if(id==='whale'){
      shape([14,5,32,0,'Q',22,-22,36,-28,'Q',42,-14,38,-9,'Q',55,-11,50,-1,'Q',46,14,30,19,18,21],aqua,ink,3.7)
      oval(-9,7,36,29,grad(-24,34,'#8ff9ff','#489bf1'),ink,4)
      shape([-41,16,'Q',-9,25,22,12,'Q',15,33,-7,34,'Q',-34,32,-41,16],'#fff5cb')
      oval(14,15,9,6,'#497edd',ink,2.8)
      line([-13,-21,'Q',-14,-35,-26,-35],ink,7)
      line([-13,-21,'Q',-13,-40,0,-39],ink,7)
      dot(-25,-35,4.4,'#7eeaff',ink,2.1);dot(1,-39,4.6,'#7eeaff',ink,2.1)
      line([-31,-10,'Q',-28,-14,-20,-16],white,4)
      face(-14,4)
      glint(9,-8,6)
    }else if(id==='candy'){
      for(const d of [-1,1]){
        c.save();c.scale(d,1)
        shape([18,-13,40,-25,48,-17,43,-5,49,5,41,22,13,13],aqua,ink,4)
        line([29,-3,40,-10],white,4)
        c.restore()
      }
      dot(0,0,33,pink,ink,4)
      c.save();dot(0,0,31,null);c.clip()
      for(let i=0;i<6;i++){
        c.rotate(TAU/6)
        shape([0,0,'Q',7,-26,29,-27,45,-14,'Q',16,-15,0,0],white)
      }
      c.restore()
      dot(0,0,19,'#ffe480',ink,2.5)
      face(0,-3,8)
      glint(-15,-18,8)
    }else if(id==='satellite'){
      c.rotate(-.35)
      for(const d of [-1,1]){
        const x=d===1?19:-46
        box(x,-17,27,36,3,'#4ea1ff',ink,4)
        for(let i=1;i<=2;i++)line([x+3,-17+i*12,x+24,-17+i*12],'#bbffff',1.9)
        line([x+13,-14,x+13,16],'#bbffff',2)
      }
      line([0,-20,0,-41],ink,4);dot(0,-39,6,pink,ink,3)
      box(-20,-24,40,51,10,'#f6f6de',ink,4)
      box(-17,8,34,13,5,gold)
      box(-14,-16,28,21,7,ink)
      for(const i of [-1,1])box(i*7-2.5,-11,5,10,2,aqua)
      shape([-10,27,10,27,14,37,-14,37],'#9b93db',ink,3.6)
    }else if(id==='comet'){
      shape([-35,-8,-18,-33,-11,-20,19,-43,18,-31,46,-42,36,-14,47,-14,25,8,35,10,7,33],'#ff713b',ink,4)
      shape([-15,-8,27,-31,16,-11,34,-17,6,22],'#ffdf3d')
      dot(-10,12,32,'#f5896d',ink,4)
      dot(-13,8,27,'#ffc868')
      dot(2,-6,6,'#e17848');dot(-26,25,4,'#e17848')
      face(-10,11)
      line([-31,-2,-24,-8],white,4)
    }else if(id==='jelly'){
      for(let i=-2;i<=2;i++){
        const x=i*12,leg=[x,10,'Q',x-6,24,x+2,29,'Q',x+7,36,x,40-Math.abs(i)*5]
        line(leg,ink,10);line(leg,i%2?pink:aqua,5)
      }
      shape([-40,11,'C',-40,-58,39,-58,40,11,'Q',34,24,23,14,'Q',11,25,0,15,
        'Q',-12,25,-22,14,'Q',-32,24,-40,11],grad(-39,18,'#f8c7ff','#ad78f4'),ink,4)
      face(0,-3,14)
      line([-25,-17,'Q',-21,-25,-12,-26],white,5);glint(15,-19,7)
    }else if(id==='crown'){
      shape([-38,23,-44,-24,-18,-6,0,-36,18,-6,44,-24,38,23],
        grad(-31,24,'#fff487','#ffa323'),ink,4)
      box(-37,16,74,20,7,gold,ink,4)
      for(let i=-1;i<=1;i++){
        dot(i*43,i===0?-36:-22,6.8,i?pink:aqua,ink,3)
        dot(i*25,26,5,i?aqua:pink,ink,2.3)
      }
      face(0,0,12)
    }else if(id==='chest'){
      box(-42,-30,84,65,13,'#be5b33',ink,4)
      box(-42,-30,84,31,12,'#ff8451',ink,4)
      for(let d of [-1,1])box(d*29-5,-28,10,60,4,gold,ink,3)
      box(-44,-7,88,13,4,gold,ink,3)
      box(-11,-7,22,23,5,'#ffed97',ink,3)
      dot(0,2,4,ink);line([0,4,0,9],ink,3)
      coin(20,-32,13);glint(-12,-17,9)
    }else if(id==='vortex'){
      c.rotate(-.36)
      dot(0,0,36,'#5b3e9e',ink,4)
      oval(0,0,48,15,null,ink,10)
      oval(0,0,48,15,null,'#ef91fa',6)
      dot(0,-3,25,'#302458','#bc9dff',2.8)
      for(const d of [-1,1])oval(d*9,-7,3,6,'#ffed70')
      line([-4,2,'Q',0,6,4,2],white,2.6)
      star(31,-20,11,gold,ink,2.3)
      glint(-26,17,8)
    }
    c.restore()
  }
  function background(c,h,wave){
    const {box,oval,dot,line,glint,grad,shape}=A.pen(c)
    const floor=h-192,s=E.sector(wave)
    c.save()
    box(27,203,394,floor-209,9,null);c.clip()
    const x=wave%2?397:48,y=316+(wave%3)*13
    c.globalAlpha=.32
    c.translate(x,y);c.rotate(wave%2?-.39:.26)
    oval(0,0,140,24,null,s.accent,9)
    dot(0,0,78,grad(-70,74,s.accent,s.sky[1]),s.accent,2)
    line([-69,-25,'Q',-24,8,74,-18],s.sky[0],9)
    line([-64,28,'Q',-22,57,65,29],s.sky[0],5)
    line([-140,0,'C',-143,32,143,32,140,0],s.accent,8)
    c.restore()
    c.save()
    box(27,203,394,floor-209,9,null);c.clip()
    for(let i=0;i<6;i++){
      const xx=40+(i*83+wave*27)%370,yy=223+(i*73+wave*11)%175
      glint(xx,yy,4+i%3,s.accent)
    }
    c.restore()
  }
  function meteors(c,t){
    const {shape,glint}=A.pen(c)
    c.save()
    for(let i=0;i<8;i++){
      const u=(t*(.35+i*.03)+.18*i)%1
      const x=114+(i*241)%515-305*u,y=182+254*u
      c.globalAlpha=.72*Math.sin(PI*u)
      shape([x-1,y-2,x+66,y-56,x+2,y+1],'#ffe88d')
      glint(x,y,i%3?5:7,white)
    }
    c.restore()
  }
  function target(c,g,hit){
    const r=g.run,x=r.starX,y=g.floor-253+Math.sin(g.t*4)*2.5
    const {box,dot,star,glint,label,line}=A.pen(c)
    const rad=E.radius(r),gold='#ffdf45'
    const a=Math.max(31,x-rad),b=Math.min(417,x+rad)
    c.save()
    box(a,y-13,b-a,26,11,hit?'#37ffb4':'rgba(255,233,125,.33)',hit?white:'#fff789',1.9)
    for(let i=1;i<=3;i++)glint(x-r.starDir*(20+i*7),y+6*Math.sin(i+g.t*5),6-i,white)
    if(hit)dot(x,y,24+Math.sin(g.t*8)*2,null,'#fffc89',3)
    c.translate(x,y);c.rotate(.08*Math.sin(g.t*3.5))
    star(0,0,20,gold,ink,3.2)
    star(0,-1,15,'#ffef71','#fffcba',1.5)
    for(const d of [-1,1])line([d*4,-3,d*4,2],ink,2.6)
    glint(14,-12,6)
    c.restore()
    const tx=x<224?b+27:a-27
    label('+'+E.starBonus(r),tx,y,17,hit?'#84ffb3':'#ffed75',900,ink,3.8)
  }
  function collect(c,g,age){
    const u=Math.min(1,age/.49)
    if(u>=1)return
    const {star,glint,line}=A.pen(c)
    const x0=g.run.starX,y0=g.floor-253
    const radial=Math.sin(PI*u)
    const x=x0+(168-x0)*u+radial*(x0<224?-45:45)
    const y=y0+(133-y0)*u-radial*35
    c.save()
    line([x0,y0,'Q',x+(x0<224?-16:16),y+45,x,y],'rgba(255,245,126,.5)',7)
    star(x,y,18-6*u,'#ffdc31',ink,2.7,5,u*PI*2-PI/2)
    for(let i=0;i<9;i++){
      const a=i*TAU/9
      glint(x0+Math.cos(a)*66*u,y0+Math.sin(a)*66*u,7*(1-u),white)
    }
    c.restore()
  }
  const api={has,draw,background,target,collect,meteors}
  if(local)module.exports=api
  else root.GalaxyArt=api
})(typeof globalThis!=='undefined'?globalThis:this)
