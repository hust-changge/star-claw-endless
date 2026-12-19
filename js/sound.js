/* Small synthesized arcade cues. One voice = Hz, delay, length, end Hz, type, gain. */
(function(root){
  'use strict'
  const bank={
    ui:    [[520,0,.06,720]],
    drop:  [[690,0,.20,165,'triangle'],[205,.17,.065,132]],
    launch:[[232,0,.06,810,'triangle'],[950,.046,.23,112,'triangle'],[225,.095,.2,66]],
    hit:   [[190,0,.11,54,'triangle',.24],[450,.03,.065,240]],
    smash: [[220,0,.21,42,'triangle',.29],[118,.02,.2,47,'sine',.19],[932,.019,.087,217,'triangle']],
    miss:  [[311,0,.12],[233,.13,.25,175]],
    grab:  [[470,0,.07],[623,.07,.1]],
    magnet:[[311,0,.14,1230,'triangle'],[998,.044,.073,846]],
    twin:  [[352,0,.068,708],[532,.062,.097,1060]],
    glue:  [[287,0,.09,780],[420,.065,.106,895,'triangle']],
    power: [[433,0,.18,1190,'triangle'],[679,.05,.16,1533]],
    nova:  [[195,0,.185,43,'triangle',.23],[500,.025,.071,110,'sawtooth',.036]],
    size:  [[163,0,.22,42,'triangle',.24],[227,.054,.18,64,'sine',.13]],
    void:  [[602,0,.29,56,'triangle',.2],[302,.03,.35,38,'sine',.16]],
    spark: [[1180,0,.057,420,'sawtooth',.045],[660,.046,.07,1580,'triangle']],
    storm: [[262,0,.13,1630,'triangle'],[1080,.06,.084,442,'sawtooth',.04]],
    laser: [[1820,0,.17,186,'triangle'],[761,.03,.125,155]],
    cross: [[1428,0,.16,272,'triangle'],[117,.02,.11,54,'triangle',.2]],
    ready: [[698,0,.12],[1046,.075,.14],[1396,.14,.25]],
    target:[[988,.015,.12,1210],[1568,.11,.15,1760]],
    reroll:[[407,0,.062,555],[510,.052,.067,788],[620,.1,.094,930]],
    equip: [[392,0,.12],[523,.09,.13],[659,.18,.18],[784,.27,.22]],
    clear: [[784,0,.1],[988,.085,.11],[1175,.17,.1],[1568,.26,.25]],
    level: [[392,0,.14],[523,.1,.13],[659,.2,.18],[784,.3,.16],[1046,.44,.27]],
    link:  [[330,0,.15,440],[493,.085,.15],[659,.17,.18],[988,.27,.17],[1318,.37,.27],[659,.37,.32]],
    evolve:[[220,0,.2,554,'triangle'],[554,.085,.12],[831,.17,.13],[1109,.26,.16],[1662,.36,.23],[831,.36,.39],[554,.36,.34]],
    won:   [[523,0,.13],[659,.12,.16],[784,.24,.12],[1046,.36,.24],[784,.62,.12],[1318,.74,.5]],
    lost:  [[441,0,.16],[370,.16,.16],[311,.32,.16],[220,.48,.42,196]]
  }
  const tones=[392,494,587,784,988,1175,1568,1976]
  function notes(key,n){
    if(key==='chain'||key==='jackpot'){
      const sweep=tones.slice(0,key==='jackpot'?8:Math.min(7,3+Math.floor(n/3)))
      const list=sweep.map((hz,i)=>[hz,i*.047,.142,0,'triangle',.13])
      if(key==='jackpot')list.push([784,.342,.34],[988,.342,.34],[1175,.342,.34])
      return list
    }
    if(key==='coin'){
      const count=Math.min(9,n+1)
      return Array.from({length:count},(_,i)=>[tones[Math.min(7,3+Math.floor(i*.6))],
        .035+i*.039,i+1===count?.23:.068,0,'sine',.085])
    }
    return bank[key]||[]
  }
  function audio(create){
    let ctx,broken=false
    function unlock(){
      if(broken)return
      try{
        if(!ctx)ctx=create()
        if(ctx&&ctx.state==='suspended'&&ctx.resume)ctx.resume()
      }catch(e){broken=true}
    }
    function play(key,n=1){
      unlock()
      if(!ctx||broken)return
      try{
        const now=ctx.currentTime
        for(const [pitch,delay,span,end,type='sine',amp=.108] of notes(key,n)){
          const osc=ctx.createOscillator(),gain=ctx.createGain(),t=now+delay
          osc.type=type
          osc.frequency.setValueAtTime(pitch,t)
          if(end)osc.frequency.exponentialRampToValueAtTime(end,t+span)
          gain.gain.setValueAtTime(.0001,t)
          gain.gain.linearRampToValueAtTime(amp,t+.007)
          gain.gain.exponentialRampToValueAtTime(.0001,t+span+.04)
          osc.connect(gain);gain.connect(ctx.destination)
          osc.start(t);osc.stop(t+span+.05)
        }
      }catch(e){broken=true}
    }
    return {play,unlock}
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=audio
  else root.ClawSound=audio
})(typeof globalThis!=='undefined'?globalThis:this)
