(function(){
  'use strict'
  const canvas=document.getElementById('game')
  const sound=ClawSound(()=>new (window.AudioContext||window.webkitAudioContext)())
  function openEndless(){
    if(location.hash)return location.hash==='#endless'
    if(document.body.dataset.firstMode!=='endless')return false
    try{return !localStorage.getItem('grab.v1.lastMode')}catch(e){return true}
  }
  const game=ClawGame.create({
    canvas,play:sound.play,unlock:sound.unlock,openEndless:openEndless(),
    get(key){try{return localStorage.getItem('grab.v1.'+key)}catch(e){return ''}},
    set(key,val){try{localStorage.setItem('grab.v1.'+key,val)}catch(e){}},
    makeCanvas(w,h){
      const bitmap=document.createElement('canvas')
      bitmap.width=w;bitmap.height=h
      return bitmap
    }
  })
  function fit(){
    const rect=canvas.getBoundingClientRect()
    game.resize(rect.width,rect.height,Math.min(2.5,window.devicePixelRatio||1))
  }
  function pos(e){
    const rect=canvas.getBoundingClientRect()
    return [e.clientX-rect.left,e.clientY-rect.top]
  }
  let pointer=null
  canvas.addEventListener('pointerdown',e=>{
    if(pointer!==null||e.button!==0)return
    e.preventDefault()
    pointer=e.pointerId
    canvas.setPointerCapture(pointer)
    game.down(...pos(e))
  })
  canvas.addEventListener('pointermove',e=>{
    if(pointer===e.pointerId) game.move(...pos(e))
    else if(e.pointerType==='mouse'){
      const {ox,oy,dpr,scale,h}=game.state
      const [px,py]=pos(e)
      const x=(px*dpr-ox)/scale,y=(py*dpr-oy)/scale
      const active=game.state.menu?game.state.hits.some(z=>Math.abs(x-z.x)<z.w/2&&Math.abs(y-z.cy)<z.h/2):
        (x>24&&x<424&&y>180&&y<h-166)||(x>120&&x<416&&y>h-166&&y<h-62)||
        (x>=24&&x<=424&&y>=h-25&&y<=h+22)||Math.hypot(x-380,y-144)<32
      canvas.style.cursor=active?'pointer':'default'
    }
  })
  canvas.addEventListener('pointerup',e=>{
    if(pointer!==e.pointerId)return
    game.move(...pos(e));pointer=null;game.up()
  })
  function abort(){game.cancel();pointer=null}
  canvas.addEventListener('pointercancel',abort)
  canvas.addEventListener('lostpointercapture',e=>{if(pointer===e.pointerId)abort()})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('blur',abort)
  window.addEventListener('resize',fit)
  function key(e){
    if(e.key==='Enter' && e.target.closest?.('a'))return
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(['ArrowLeft','ArrowRight','a','d',' ','Enter','Escape','p','r','m','1','2','3'].includes(e.key)){
      e.preventDefault();game.keyboard(e.key,e.type==='keydown',e.repeat)
    }
  }
  window.addEventListener('keydown',key)
  window.addEventListener('keyup',key)
  function frame(ms){game.frame(ms);requestAnimationFrame(frame)}
  fit()
  requestAnimationFrame(frame)
})()
