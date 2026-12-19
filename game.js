// WeChat Mini Game entry point. The first canvas is the visible screen.
const gameModule=require('./js/main')
const sound=require('./js/sound')(()=>wx.createWebAudioContext ? wx.createWebAudioContext() : null)
const screenCanvas=wx.createCanvas()
const game=gameModule.create({
  canvas:screenCanvas,
  get(key){try{return wx.getStorageSync('grab.v1.'+key)}catch(e){return ''}},
  set(key,val){try{wx.setStorageSync('grab.v1.'+key,val)}catch(e){}},
  makeCanvas(w,h){
    const off=wx.createCanvas()
    off.width=w;off.height=h
    return off
  },
  unlock:sound.unlock,play:sound.play,
  buzz(powered){if(wx.vibrateShort)wx.vibrateShort({type:powered?'medium':'light',fail(){}})}
})
function fit(){
  const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
  const w=info.windowWidth,h=info.windowHeight
  const safe=info.safeArea
  let padTop=safe?safe.top:info.statusBarHeight||0
  const padBottom=safe?Math.max(0,h-safe.bottom):0
  if(wx.getMenuButtonBoundingClientRect){
    try{
      const rect=wx.getMenuButtonBoundingClientRect()
      if(rect&&rect.bottom>0)padTop=Math.max(padTop,rect.bottom+3)
    }catch(e){}
  }
  game.resize(w,h,Math.min(2.5,info.pixelRatio||1),padTop,padBottom)
}
let id=null
function touchById(list){
  for(let i=0;i<list.length;i++)if(list[i].identifier===id)return list[i]
}
wx.onTouchStart(event=>{
  if(id!==null)return
  const t=event.changedTouches[0]
  if(!t)return
  id=t.identifier;game.down(t.clientX,t.clientY)
})
wx.onTouchMove(event=>{
  const t=touchById(event.changedTouches)
  if(t)game.move(t.clientX,t.clientY)
})
wx.onTouchEnd(event=>{
  const t=touchById(event.changedTouches)
  if(!t)return
  if(Number.isFinite(t.clientX))game.move(t.clientX,t.clientY)
  id=null;game.up()
})
function cancel(){id=null;game.cancel()}
wx.onTouchCancel(cancel)
let visible=true
wx.onHide(()=>{visible=false;cancel()})
wx.onShow(()=>{visible=true})
if(wx.onWindowResize)wx.onWindowResize(fit)
fit()
function frame(){
  if(visible)game.frame(Date.now())
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
