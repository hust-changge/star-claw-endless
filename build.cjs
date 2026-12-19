// Node.js only. Build the offline page without installing packages.
const fs=require('node:fs')
const path=require('node:path')
const base=path.join(__dirname,'web')
const inPlace=process.argv.includes('--play')
const mobile=inPlace||process.argv.includes('--mobile')
let html=fs.readFileSync(path.join(base,'index.html'),'utf8')
if(mobile){
  // Keep the offline page independent of hosting and sharing assets.
  html=html.replace('<title>',fs.readFileSync(path.join(base,'mobile-head.html'),'utf8')+'\n<title>')
    .replace('<body>','<body class="mobile-share" data-first-mode="endless">')
    .replace('</body>',fs.readFileSync(path.join(base,'share-link.html'),'utf8')+'\n</body>')
}
const result=html.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
  const src=fs.readFileSync(path.join(base,file),'utf8')
  return '<script>\n'+src.replace(/<\/script>/gi,'<\\/script>')+'\n</script>'
})
const root=path.resolve(__dirname,'..')
const play=path.join(__dirname,'play')
const output=mobile?path.join(play,'index.html'):path.join(root,'这也能抓-试玩.html')
fs.writeFileSync(output,result.trimEnd()+'\n')
console.log(output)
// Keep the desktop export command while allowing a clean clone to build in place.
if(mobile&&!inPlace){
  const dest=path.join(root,'sites','claw-mobile')
  fs.mkdirSync(dest,{recursive:true})
  for(const file of ['index.html','qr.png','share.png']){
    fs.copyFileSync(path.join(play,file),path.join(dest,file))
  }
  console.log(dest)
}
