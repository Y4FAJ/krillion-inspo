// Draw in whole pixels. World coordinates depend on metres, so a paused
// dive, a resized window and the following question see the same scenery.
const clamp = x => Math.max(0,Math.min(1,x))
const wave = Math.sin
function noise(seed) {
  const n = wave(seed * 127.1 + 311.7) * 43758.545
  return n - Math.floor(n)
}

function scenery(ctx, w, h, metres, speed) {
  const rect = (x,y,width,height,color) => {
    ctx.fillStyle=color
    ctx.fillRect(Math.floor(x),Math.floor(y),width,height)
  }
  ctx.clearRect(0,0,w,h)
  const dim = clamp(metres/1000)
  const deep = clamp((metres-1000)/4200)
  const distance = metres * h/500
  const gradient=ctx.createLinearGradient(0,0,0,h)
  gradient.addColorStop(0,'#0473bb')
  gradient.addColorStop(.5,'#063475')
  gradient.addColorStop(1,'#030e43')
  ctx.globalAlpha=.89*dim
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,w,h)
  ctx.globalAlpha=deep*.82
  rect(0,0,w,h,'#010925')

  // Distant silhouettes move more slowly than the near walls.
  const edge=Math.min(w*.26,100)
  for (const side of [0,1]) {
    ctx.save()
    if(side){ctx.translate(w,0);ctx.scale(-1,1)}
    for(let layer=0;layer<2;layer++){
      ctx.globalAlpha=dim*(layer ? .92 : .48)
      const scroll=Math.floor(distance*(layer ? .89 : .34))+side*297+layer*150
      const rock=layer ? '#030f36' : '#04174c'
      const rim=layer ? '#08205b' : '#0b3775'
      let last=0
      for(let y=-3-scroll%3;y<h+3;y+=3){
        const k=Math.floor((scroll+y)/3)
        const shape=.19*wave(k*.089)+.12*wave(k*.19)+.13*noise(k)
        const width=Math.max(0,Math.round(edge*((layer ? .26 : .63)+shape)))
        rect(0,y,width,3,rock)
        if(width>2) rect(width-3,y,3,3,rim)
        if(width>last+3){
          rect(last-2,y,width-last+3,2,layer?'#0b3973':'#115695')
          if(layer && noise(k+79)>.43){
            const glow=noise(k+1)>.45?'#24e1ec':'#bb89ff'
            for(let j=0;j<3;j++){
              const x=last+j*3, len=Math.ceil(noise(k+j)*7)
              rect(x,y-len,1,len,'#1d77a0')
              rect(x-1,y-len-1,2,2,glow)
            }
          }
        }
        last=width
      }
    }
    ctx.restore()
  }

  // The schools of fish and luminous jellyfish sit between the cliffs.
  function jelly(x,y,pink){
    const light=pink?'#ffabe8':'#8bffff', shade=pink?'#9054e7':'#247fe3'
    const glow=ctx.createRadialGradient(x,y,1,x,y,23)
    glow.addColorStop(0,light+'66')
    glow.addColorStop(1,shade+'00')
    ctx.fillStyle=glow
    ctx.fillRect(x-24,y-24,48,48)
    for(let j=-1;j<2;j++){
      for(let k=0;k<6;k++){
        const dx=wave(j+k*.96)*1.8
        rect(x+j*4+dx,y+k*2,1,2,k%3===0 ? light : shade)
      }
    }
    rect(x-8,y-3,16,4,shade)
    rect(x-6,y-6,12,4,shade)
    rect(x-4,y-8,8,3,light)
    rect(x-6,y-6,3,2,light)
    rect(x-7,y,14,1,light)
    for(let i=-6;i<7;i+=4) rect(x+i,y+1,2,1,light)
  }
  ctx.globalAlpha=.88*dim
  const scroll = distance*.62
  for(let band=Math.floor(scroll/74);band<=(scroll+h+24)/74;band++){
    const y=band*74+22-scroll, right=band%2
    const inset=w*(.13+.13*noise(band))
    const x=right?w-inset:inset
    if(band%3===1){
      jelly(x,y,band%4===0)
      if(w>240) jelly(x+(right?-24:24),y+22,band%4!==0)
    }else{
      for(let j=0;j<7;j++){
        const dx=x+noise(band*6+j)*44-22, dy=y+noise(band-j)*19-9
        rect(dx,dy,7,3,'#031339')
        rect(dx+2,dy-1,4,5,'#031339')
        rect(dx+(right?7:-2),dy-1,2,5,'#031339')
        rect(dx+(right?1:5),dy,1,1,'#56d9ec')
      }
    }
  }

  // Close bubbles and light flecks give even a shallow dive visible motion.
  const dots=Math.round(w*.53)
  for(let i=0;i<dots;i++){
    const z=.4+noise(i)*1.35
    const x=noise(i+320)*w
    const y=(noise(i+540)*(h+24)-distance*z)%(h+24)
    const top=(y+h+24)%(h+24)-12
    ctx.globalAlpha=(.12+noise(i+710)*.53)*(.78*dim+.22+.36*speed)
    if(i%11===0){
      rect(x,top,2,1,'#bcffff')
      rect(x-1,top+1,1,2,'#6cf3ff')
      rect(x+2,top+1,1,2,'#6cf3ff')
      rect(x,top+3,2,1,'#249edc')
    }else rect(x,top,1,1+Math.floor(speed*z*3),'#82edff')
  }
  ctx.globalAlpha=1
}

export function createOcean(){
  const byId=id=>document.getElementById(id)
  const water=byId('water'), reef=byId('reef'), ticks=byId('ticks'), gauge=byId('gauge')
  const ctx=water.getContext('2d')
  let previousBand, metres=0, speed=0, focus=.36
  let height=0
  function resize(){
    const {clientWidth:w,clientHeight:h}=byId('ocean')
    height=h
    water.height=240
    water.width=Math.max(1,Math.round(w*240/Math.max(h,1)))
    ticks.style.setProperty('--step',h/5+'px')
    if(!water.hidden) paint(metres,speed,focus)
  }
  function paint(m,velocity=0,centre=.36){
    metres=m
    speed=velocity
    focus=centre
    water.hidden=false
    const drift=clamp(m/800)
    reef.style.transform='translateY('+(-12*drift)+'%) scale('+(1+.24*drift)+')'
    scenery(ctx,water.width,water.height,m,velocity)
    const band=Math.floor(m/100)
    if(band!==previousBand){
      previousBand=band
      const labels=[]
      for(let i=band-5;i<=band+6;i++){
        const text=i>=0 && i<=70 ? (i*100).toLocaleString('en-US')+' m' : ''
        labels.push('<span>'+text+'</span>')
      }
      ticks.innerHTML=labels.join('')
    }
    gauge.style.setProperty('--focus',centre*100+'%')
    ticks.style.transform='translateY('+(-(5+m/100-band)*height/5)+'px)'
    gauge.hidden=false
  }
  function reset(){
    water.hidden=gauge.hidden=true
    reef.style.transform=''
  }
  resize()
  new ResizeObserver(resize).observe(byId('ocean'))
  return {paint,reset}
}
