/* Endless sectors, star targets, loadouts and repeatable supplies.
   Only the sector index loops. A wave does not index the six campaign stages. */
(function(root){
  'use strict'
  const kits={
    tesla:{name:'电磁风暴',desc:'吸走高价物，再用闪电串起整片奖品',
      keys:['magnet','magnet','spark','spark','gold','laser'],icon:'spark',color:'#65f1fd'},
    octo:{name:'黏爪军团',desc:'四只副爪同时出动，每只再黏两件',
      keys:['twin','twin','glue','glue','size','lucky'],icon:'twin',color:'#ff99ca'},
    meteor:{name:'十字爆破',desc:'双轨激光横扫，接上两轮爆炸',
      keys:['laser','laser','nova','nova','size','gold'],icon:'nova',color:'#ffb440'}
  }
  const supplies={
    battery:{name:'暴走电池',info:'开局满能，每次暴走多得 12 星能',icon:'spark',color:'#7ce6fb'},
    tickets:{name:'加时券',info:'额外获得一次下爪机会',icon:'lucky',color:'#f7bd54'},
    focus:{name:'引星磁场',info:'金星的命中范围向两侧扩张',icon:'magnet',color:'#ff7496'},
    shower:{name:'鎏金星雨',info:'每次命中金星多得 10 星能',icon:'gold',color:'#ffdc69'},
    sweep:{name:'清场引擎',info:'每次清空机台多得 5 星能',icon:'void',color:'#ad9cff'},
    reserve:{name:'星能储罐',info:'开局直接获得 24 星能',icon:'size',color:'#7ee9ab'}
  }
  const sectors=[
    {name:'星鲸湾',object:'whale',pool:'whale earth planet star ufo moon rocket',sky:['#1d246a','#096ba1','#54d9e3','#164790'],accent:'#7afaf1'},
    {name:'甜心星环',object:'candy',pool:'candy bunny cat gift bear duck capsule',sky:['#70296d','#d45695','#ffbc94','#952478'],accent:'#ffe48c'},
    {name:'机械星港',object:'satellite',pool:'satellite bot train plane rocket machine gamepad',sky:['#262256','#4a49a3','#68badc','#38439a'],accent:'#83fffa'},
    {name:'熔岩轨道',object:'comet',pool:'comet sun volcano mountain truck car star',sky:['#551859','#c33e55','#ffad54','#822555'],accent:'#ffdf7a'},
    {name:'深海极光',object:'jelly',pool:'jelly whale ship island duck gem moon',sky:['#111e53','#116491','#22c7ac','#153a7b'],accent:'#6fffc7'},
    {name:'云上王国',object:'crown',pool:'crown castle wheel house tower island plane',sky:['#54266f','#9061c6','#ffc9bb','#664393'],accent:'#ffefad'},
    {name:'宝藏星云',object:'chest',pool:'chest coin gem gift crown candy soda',sky:['#39265d','#9a526f','#ffba4e','#81385f'],accent:'#ffe463'},
    {name:'时空漩涡',object:'vortex',pool:'vortex comet satellite jelly earth machine dino whale',sky:['#170e45','#4327a1','#9172e8','#2a2573'],accent:'#efa9ff'}
  ]
  sectors.forEach(s=>{s.pool=s.pool.split(' ');s.rare=s.object;s.unit=100})
  const sector=wave=>sectors[(wave-1)%sectors.length]
  const shower=wave=>wave%5===0
  // Early waves allow a carried campaign build to grow. Past full equipment
  // the quota levels off inside the attainable range of one wave.
  function quota(wave){
    const n=wave-1
    const late=Math.max(0,n-26)
    return 44+7*Math.min(n,12)+4*Math.min(Math.max(0,n-12),14)+
      Math.round(38*late/(late+18))+(shower(wave)?8:0)
  }
  function radius(r){
    return 32-Math.min(12,Math.floor(r.wave/5))+(r.supply==='focus'?27:0)
  }
  function starBonus(r){
    return (shower(r.wave)?24:15)+(r.supply==='shower'?10:0)
  }
  function tickStar(r,dt){
    const speed=70+Math.min(126,r.wave*3)+(shower(r.wave)?25:0)
    r.starX+=r.starDir*speed*dt
    if(r.starX>382){r.starX=764-r.starX;r.starDir=-1}
    if(r.starX<66){r.starX=132-r.starX;r.starDir=1}
  }
  function addEnergy(r,move,x){
    const direct=move.primary>0&&Math.abs(x-r.starX)<=radius(r)
    move.star=direct?starBonus(r):0
    move.streak=direct?(r.streak||0)+1:0
    move.energy=move.picks.length+move.star+
      (move.hot&&move.primary&&r.supply==='battery'?12:0)+
      (move.clear&&r.supply==='sweep'?5:0)
    const precision=1+.1*Math.min(10,Math.max(0,move.streak-1))
    move.gain=Math.round(move.gain*(1+.1*r.starRank)*precision)
    return move
  }
  function format(n){
    const fmt=(q,u)=>Number(q.toFixed(q>=100?0:q>=10?1:2))+u
    if(n>=1e12)return fmt(n/1e12,'万亿')
    if(n>=1e8)return fmt(n/1e8,'亿')
    if(n>=1e6)return fmt(n/1e4,'万')
    return String(n)
  }
  const api={kits,supplies,sectors,sector,shower,quota,radius,starBonus,tickStar,addEnergy,format}
  if(typeof module!=='undefined'&&module.exports)module.exports=api
  else root.EndlessRules=api
})(typeof globalThis!=='undefined'?globalThis:this)
