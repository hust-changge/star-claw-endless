/* Drawing primitives, illuminated cabinet, claw and accessory icons. */
(function(root){
  'use strict'
  const ink='#212342', cream='#fff8dd', white='#fffdf0', blush='#fa5267'
  const PI=Math.PI, TAU=2*PI
  const themes=[
    ['#39bddd','#86e8f4','#e6fff3','#4dcede'],
    ['#9770eb','#c5a9fa','#ffe1ec','#9b75e0'],
    ['#4fafff','#82daf8','#fff5cf','#638cd6'],
    ['#ff8c80','#ffc591','#fff2be','#ef797b'],
    ['#3784db','#62dae5','#e4ffe0','#3e9ac7'],
    ['#211952','#45389f','#9980fb','#5742af']
  ]
  function pen(c){
    c.lineJoin='round'
    c.lineCap='round'
    function paint(fill,stroke,w){
      if(fill){c.fillStyle=fill;c.fill()}
      if(w && stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
    }
    function box(x,y,w,h,r,fill,stroke=ink,l=0){
      r=Math.min(r,w*.5,h*.5)
      c.beginPath()
      c.moveTo(x+r,y)
      c.lineTo(x+w-r,y);c.arcTo(x+w,y,x+w,y+r,r)
      c.lineTo(x+w,y+h-r);c.arcTo(x+w,y+h,x+w-r,y+h,r)
      c.lineTo(x+r,y+h);c.arcTo(x,y+h,x,y+h-r,r)
      c.lineTo(x,y+r);c.arcTo(x,y,x+r,y,r);c.closePath()
      paint(fill,stroke,l)
    }
    function oval(x,y,rx,ry,fill,stroke=ink,w=0){
      c.beginPath()
      c.save();c.translate(x,y);c.scale(rx,ry);c.arc(0,0,1,0,TAU);c.restore()
      paint(fill,stroke,w)
    }
    const dot=(x,y,r,f,s=ink,w=0)=>oval(x,y,r,r,f,s,w)
    function shape(p,fill,stroke=ink,w=0,closed=true){
      c.beginPath();c.moveTo(p[0],p[1])
      for(let i=2;i<p.length;){
        if(p[i]==='Q'){c.quadraticCurveTo(p[i+1],p[i+2],p[i+3],p[i+4]);i+=5}
        else if(p[i]==='C'){c.bezierCurveTo(...p.slice(i+1,i+7));i+=7}
        else {c.lineTo(p[i],p[i+1]);i+=2}
      }
      if(closed)c.closePath()
      paint(fill,stroke,w)
    }
    const line=(p,color,w)=>shape(p,null,color,w,false)
    function star(x,y,r,f,s=ink,w=0,n=5,a=-PI/2,k=.56){
      const p=[]
      for(let i=0;i<2*n;i++){
        const u=a+PI*i/n, b=i%2?r*k:r
        p.push(x+b*Math.cos(u),y+b*Math.sin(u))
      }
      shape(p,f,s,w)
    }
    const glint=(x,y,r,color=white)=>star(x,y,r,color,null,0,4,0,.32)
    function label(str,x,y,size,fill=ink,weight=900,stroke='',w=0,align='center'){
      c.textAlign=align
      c.textBaseline='middle'
      c.font=weight+' '+size+'px "Arial Rounded MT Bold","Arial","Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
      if(w){c.lineWidth=w;c.strokeStyle=stroke;c.strokeText(str,x,y)}
      if(fill){c.fillStyle=fill;c.fillText(str,x,y)}
    }
    function grad(y1,y2,...colors){
      const g=c.createLinearGradient(0,y1,0,y2)
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
      return g
    }
    function coin(x,y,r){
      dot(x,y,r,'#ed8e28',ink,r*.16)
      dot(x,y-r*.13,r*.88,'#ffcf30','#fff08a',r*.13)
      star(x,y-r*.09,r*.71,'#fff695','#e88a20',r*.1)
      dot(x-r*.57,y-r*.6,r*.14,white)
    }
    // The UFO pilot on the marquee.
    function alien(x,y,scale,tilt){
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(scale,scale)
      shape([-27,22,-18,39,18,39,27,22],'#7981ad',ink,4)
      oval(0,19,42,13,'#665585',ink,4)
      dot(0,1,33,'#4fd7fa',ink,4)
      dot(-3,-3,27,'#9ef7ff')
      line([0,-5,0,-19],ink,3)
      dot(0,-19,4.5,'#ffcd30',ink,2.6)
      oval(0,6,23,18,'#5bdda2',ink,3)
      oval(0,3,20,14,'#9df5a3')
      for(let d of [-1,1]){
        oval(d*11,1,3,5,ink)
        oval(d*15,7,4,2.6,'#ff8590')
        dot(d*11-1,0,1,white)
      }
      line([-3,5,'Q',0,9,3,5],ink,2.4)
      line([-24,-11,'Q',-21,-19,-13,-22],white,4.5)
      dot(-25,-5,2.3,white)
      oval(0,18,43,8,'#ff9b37',ink,4)
      box(-39,12,78,8,4,'#ffe159')
      for(let i=-2;i<=2;i++)dot(i*15,18,3,i%2?'#ff7268':'#fff79e',ink,1.5)
      c.restore()
    }
    function title(){
      const glyphs=[
        ['这',108,61,56,-.13],['也',165,54,56,-.07],['能',223,52,56,-.03],
        ['抓',286,53,64,.045],['?',343,54,72,.11],['!',383,61,70,.2]
      ]
      // Outline the whole word as one sticker, with a warm extruded face.
      for(const [dy,sw,col] of [[6,17,ink],[1,17,ink],[-1,11,white],[4,9,ink],[-1,8,ink],[2,2,'#ff813c'],[-2,1.75,null]]){
        glyphs.forEach(([ch,x,y,sz,ang],i)=>{
          c.save()
          c.translate(x,y+dy);c.rotate(ang)
          const f=col||(i<3?'#fff8db':'#ffe53f')
          label(ch,0,0,sz,f,900,f,sw)
          c.restore()
        })
      }
    }
    function cabinet(h){
      const floor=h-160
      // Feet and outer case
      for(const x of [34,343])box(x,h+21,71,27,11,'#51537b',ink,4)
      box(9,46,430,h-10,34,'#b43359',ink,5)
      box(10,h-62,428,90,24,'#f95669',ink,4)
      box(12,43,424,h-74,33,'#f74e65',ink,4)
      box(17,48,414,h-90,29,'#ff827d')
      box(20,77,408,h-109,22,'#db3659')
      box(24,88,400,h-122,22,'#ff6170')
      // Coral arch, a row of warm theatre bulbs and a cheerful logo.
      box(4,34,440,89,29,'#d03858',ink,5)
      box(6,29,436,82,28,'#ff6266',ink,4)
      box(11,33,426,66,23,'#ff9981')
      box(12,37,424,65,22,'#ff5962')
      c.save()
      box(11,35,426,65,22,null);c.clip()
      for(let i=-100;i<445;i+=36)shape([i,110,i+55,35,i+68,35,i+13,110],'rgba(255,174,99,.27)')
      c.restore()
      for(let i=0;i<17;i++){
        const x=24+i*25
        dot(x,95,6.4,'#cf3652')
        dot(x,93,5.5,'#ffc445','#ad3748',1)
        dot(x,92,4.1,'#fff6a1')
        dot(x-1.2,90,1.7,white)
      }
      title()
      alien(49,50,.86,-.21)
      star(413,59,14.5,'#ffde37',ink,3,5,-1.2)
      star(86,10,8,'#ffeb5a',ink,2.4)
      glint(405,27,8)
      glint(32,11,7)
      for(let d of [-1,1]){
        const x=224+d*209
        line([x,145,x,floor-22],'#ff9b8d',3)
        for(let y=217;y<floor-8;y+=62){
          dot(x,y,4.6,'#cb344d')
          dot(x,y-1,3.35,'#ffe060')
          dot(x-1,y-2.3,1.5,white)
        }
      }
      // Glass lip and cream enamel scoreboard.
      box(22,105,404,floor-94,21,'#ac284c',ink,4)
      box(25,108,398,89,17,'#ffcb8c',ink,3.5)
      box(27,108,394,78,15,cream)
      line([42,111,405,111],white,3)
      // Top rail
      box(26,183,396,19,5,'#697494',ink,3.8)
      box(30,186,388,5,2,'#c5e3fa')
      for(let i=0;i<17;i++){
        const x=37+i*23.4
        box(x,194,10,4,2,'#424464')
      }
      line([29,202,419,202],ink,3)
      // Wide, beveled control deck
      box(5,floor-4,438,143,30,'#b52b56',ink,5)
      box(5,floor-8,438,133,28,'#ff5365',ink,4)
      box(10,floor-4,428,120,24,'#ff8578')
      box(13,floor+2,422,112,22,'#ff6d6c')
      line([34,floor+1,414,floor+1],'#ffb18a',3)
      for(const d of [-1,1]){
        const x=224+192*d
        for(let y of [floor+17,floor+98]){
          dot(x,y,5,'#bb3652')
          dot(x,y-1,4.2,'#ff9c85',ink,1.4)
          line([x-1.7,y+.7,x+1.5,y-2.5],'#9e3960',1.5)
        }
        for(let i=0;i<5;i++){
          const xx=224+d*(109+i*13)
          line([xx,floor+109,xx+d*3,floor+102],'#be3956',4.5)
        }
      }
    }
    function field(h,level,colors){
      const floor=h-192, pal=colors||themes[level]
      c.save()
      box(27,201,394,floor-204,12,null);c.clip()
      c.fillStyle=grad(200,floor,...pal.slice(0,3));c.fillRect(25,198,400,floor-197)
      c.fillStyle='rgba(37,50,108,.13)';c.fillRect(25,202,400,9)
      const night=level===5
      if(!night){
        for(let i=0;i<10;i++){
          const a=i*TAU/10, b=a+.27
          shape([224,490,224+600*Math.cos(a),490+600*Math.sin(a),
            224+600*Math.cos(b),490+600*Math.sin(b)],'rgba(255,255,255,.105)')
        }
        for(const d of [1,-1]){
          c.save();c.translate(d===1?27:421,d===1?385:425);c.scale(d,1)
          c.globalAlpha=.40
          shape([0,-60,'Q',40,-64,46,-24,'Q',92,-32,94,12,'Q',131,-2,146,40,0,40],white)
          box(0,29,160,14,7,white)
          c.restore()
        }
      }
      for(let i=1;i<100;i++){
        const x=30+(i*127)%388, y=210+(i*i*91+i*5)%(floor-239)
        if(i%7===0)glint(x,y,3+(i%6),'#fffee2')
        else dot(x,y,(i%3)*.62+.55,'rgba(255,255,255,.63)')
      }
      // Scalloped ball pit backing, shaded sides and glass reflections.
      for(let i=-1;i<11;i++){
        dot(35+i*42,floor-76+(i%3)*3,27,pal[3])
        dot(38+i*42,floor-53,27,night?'#afa4ff':'#f3ffff')
      }
      box(22,floor-51,410,63,2,night?'#afa4ff':'#f3ffff')
      box(20,202,17,floor-202,1,'rgba(28,46,91,.12)')
      box(410,202,17,floor-202,1,'rgba(28,46,91,.1)')
      box(40,222,6,53,3,'rgba(255,255,255,.5)')
      box(40,281,6,10,3,'rgba(255,255,255,.5)')
      shape([421,290,421,325,320,426,284,426],'rgba(255,255,255,.13)')
      shape([421,337,421,347,342,426,332,426],'rgba(255,255,255,.13)')
      c.restore()
    }
    function arm(x,y,scale,closed,angle=0,tone='#ffc433',small=false,power=false,globe=false,kit={},time=0){
      c.save()
      const wide=scale*(globe?1.14-.045*closed:1-.24*closed)
      // Braided cable & rolling carriage.
      const cap=small?4:7
      box(x-cap,198,cap*2,Math.max(5,y-204),cap*.7,power?'#ffc92d':'#505776',ink,3.1)
      for(let i=205;i<y-12;i+=9)line([x-cap+1,i+4,x+cap-1,i],power?'#f95e29':'#242943',2.4)
      if(!small){
        box(x-28,180,56,25,8,'#535c84',ink,3.5)
        box(x-23,182,46,12,4,'#939ec2')
        box(x-15,199,30,12,4,'#a8bfda',ink,3)
        for(let i=-1;i<=1;i++)line([x+i*10-2,186,x+i*10+2,191],ink,3)
        if(kit.gold||kit.lucky){
          coin(x,192,11)
          if(kit.lucky)label('+',x+9,185,13,white,900,ink,2)
        }
      }
      c.translate(x,y);c.rotate(angle)
      // Two articulated chrome pincers.
      for(const sign of [-1,1]){
        const room=sign<0?x-29:419-x
        c.save();c.scale(sign*Math.min(wide,room/58),scale)
        const tip=closed*(globe?-4:12)
        const outline=[18,4,35,8,56,33,'Q',59,38,56,44,43-tip,69,33-tip,72,
          40-tip*.65,43,26,27,14,26]
        shape(outline,power?'#eb6525':'#899abb',ink,4)
        shape([25,8,34,10,54,35,43,34,30,20,24,19],power?'#fff88f':'#f6ffff')
        shape([54,40,42-tip,65,38-tip,67,45-tip*.64,42],power?'#ffe44e':'#d6f2ff')
        dot(46,38,7,power?'#f8bf18':'#54618b',ink,2.7)
        dot(45,37,3.2,'#cce2ed')
        line([34-tip,71,43-tip,68],ink,3.7)
        if(kit.size){
          for(let i=0;i<kit.size+1;i++){
            const xx=39-tip*.68-i*2,yy=44+i*7
            shape([xx+1,yy,xx-7,yy+2,xx-1,yy+7],'#e2ffff',ink,1.8)
          }
        }
        if(kit.magnet){
          c.save();c.translate(46,38);c.rotate(.3)
          line([-6,6,-6,-2,'C',-6,-10,6,-10,6,-2,6,6],ink,9)
          line([-6,5,-6,-2,'C',-6,-10,6,-10,6,-2,6,5],'#fb4e59',5)
          for(const d of [-1,1])box(d*6-3,3,6,5,1,kit.magnet===2?'#61fff3':'#fefbff',ink,1.4)
          c.restore()
        }
        if(kit.glue){
          const u=36-tip,d=3+kit.glue*3+Math.sin(time*6+sign)*2
          shape([u-4,67,'Q',u+3,61,u+9,65,u+7,71,'Q',u+4,73,u+4,71+d,
            'Q',u,77+d,u-2,71+d,u-2,74,'Q',u-7,73,u-4,67],'#ff83d0',ink,2)
          dot(u,69,1.6,white)
        }
        if(kit.nova&&!power){
          shape([20,-8,34,-20,36,-9,47,-12,40,4,30,9],'#f8523e',ink,2.6)
          shape([28,0,33,-11,34,-2,41,-5,35,4],'#ffd44a')
        }
        if(kit.spark){
          bolt(35,17,9,kit.spark===2?'#94ffff':'#fff324',ink,1.6)
          glint(50+Math.sin(time*7)*2,21+sign*3,4+Math.sin(time*4+sign),'#ffffff')
        }
        c.restore()
      }
      c.scale(scale,scale)
      box(-15,-31,30,16,5,'#8096af',ink,3.5)
      box(-10,-29,20,6,2,'#d5f3ff')
      box(-34,-19,68,42,15,'#e58133',ink,4)
      box(-32,-17,64,31,12,tone)
      line([-24,-10,'Q',-23,-13,-15,-13,17,-13],'#fff2a3',4)
      box(-27,15,54,11,5,'#c3dcee',ink,3)
      box(-18,20,36,5,2,'#8595b8')
      if(kit.laser){
        const count=kit.laser
        for(let n=0;n<count;n++){
          const xx=(n-(count-1)/2)*16
          box(xx-7,22,14,9,3,'#e74064',ink,2.5)
          line([xx-3,28,xx+3,28],'#fff28c',2)
        }
      }
      for(const s of [-1,1]){
        dot(s*25,3,3.5,'#fffa9d',ink,1.8)
        line([s*24,10,s*22,10],'#ae4a37',2.4)
      }
      dot(0,1,17,'#f3fbff',ink,3.4)
      dot(0,1,13,power?'#dc3c38':'#42537a',ink,1.5)
      if(kit.void){
        dot(0,1,13,'#351b6b',kit.void===2?'#ffe85a':'#ba95ff',1.5)
        c.save();c.rotate(time*2)
        oval(0,1,13,5,null,'#e9a8ff',2.8);dot(0,-1,6,'#251744')
        glint(8,2,3)
        c.restore()
      }else if(power)bolt(0,1,11,'#fff84e',white,1)
      else star(0,1,11,'#ffdd46','#fff19e',1.5)
      c.restore()
    }
    function bolt(x,y,r,color='#ffe437',stroke=ink,width=2){
      c.save();c.translate(x,y);c.scale(r/12,r/12)
      shape([0,-12,9,-12,2,-2,9,-2,-4,13,-1,3,-9,3],color,stroke,width*12/r)
      c.restore()
    }
    function modIcon(key,x,y,size){
      c.save();c.translate(x,y);c.scale(size/48,size/48)
      if(key==='magnet'){
        c.rotate(.5)
        line([-12,-16,-12,2,'C',-12,21,12,21,12,2,12,-16],ink,15)
        line([-12,-14,-12,2,'C',-12,21,12,21,12,2,12,-14],'#ff5155',9)
        for(const d of [-1,1])box(12*d-6,-19,12,11,1,'#e6faff',ink,3)
      }else if(key==='spark'){
        c.rotate(.1)
        bolt(0,0,19,'#ffe743',ink,3)
        line([-18,-2,-14,-7],white,3);line([12,9,16,4],white,3)
      }else if(key==='laser'){
        c.rotate(.5)
        box(-10,-18,20,13,4,'#fffbd2',ink,3)
        box(-7,-7,14,5,2,'#889ed7',ink,2)
        line([0,-1,0,17],'#ef1752',10)
        line([0,0,0,17],'#fff8a4',4)
        star(0,14,10,white,ink,1.5,5)
      }else if(key==='twin'){
        for(const i of [-1,1]){
          const dx=10*i,dy=6*i
          line([dx-3,dy+11,dx-8,dy+5,dx-4,dy-3,dx+4,dy-3,dx+8,dy+5,dx+3,dy+11],ink,4)
          box(dx-8,dy-12,16,12,4,'#ffcf4d',ink,3)
        }
      }else if(key==='glue'){
        shape([0,-20,'C',11,-6,18,1,15,9,'C',12,24,-14,23,-16,6,'Q',-16,-3,0,-20],'#fb76ae',ink,3.5)
        line([-9,4,-6,-1],white,3.4)
        dot(6,9,3,'#ef3982')
      }else if(key==='nova'){
        star(0,0,22,'#ff6b35',ink,3,8,0,.53);star(0,0,13,'#ffec55',null,0,6)
      }else if(key==='gold'||key==='lucky'){
        coin(0,0,17)
        if(key==='lucky')label('+',14,-12,20,white,900,ink,4)
      }else if(key==='size'){
        line([-9,16,-18,5,-9,-7,9,-7,18,5,9,16],ink,6)
        line([-9,16,-18,5,-9,-7,9,-7,18,5,9,16],white,2)
        box(-13,-16,26,15,5,'#ffc63f',ink,3)
        star(0,-8,6,white)
      }else if(key==='void'){
        c.rotate(-.5)
        dot(0,0,17,ink,'#653cc5',3)
        oval(0,0,23,6,null,'#9e74fc',4)
        dot(0,-4,10,ink);glint(15,-11,6)
      }else{
        // A spanner for the build inventory.
        c.rotate(.68)
        shape([-5,0,-5,17,'Q',0,25,5,17,5,0,'Q',17,-10,6,-20,5,-10,-5,-10,-6,-20,'Q',-17,-10,-5,0],'#b8d6f3',ink,3.5)
        dot(0,15,2,ink)
      }
      c.restore()
    }
    return {box,oval,dot,shape,line,star,glint,label,grad,coin,alien,cabinet,field,arm,modIcon,bolt}
  }
  const api={pen,ink,cream,white,blush,PI,TAU}
  if(typeof module!=='undefined' && module.exports)module.exports=api
  else root.ClawArt=api
})(typeof globalThis!=='undefined'?globalThis:this)
