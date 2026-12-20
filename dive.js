import {TIERS} from './engine.js'

// One clock drives the scenery, depth gauge, sound cues and score. A tier
// lights at its actual metre mark, including the closely spaced 100 and 150.
export function diveFrame(from,to,elapsed){
  const delta=to-from
  const duration=delta<0 ? 1450 : 1020+1.82*delta
  const t=Math.max(0,Math.min(1,elapsed/duration))
  const progress=t*t*(3-2*t)
  const distance=Math.floor(Math.abs(delta)*progress)
  const tier=delta>0 ? TIERS.findLastIndex(t=>t.points*10<=distance) : -1
  return {
    metres:from+Math.sign(delta)*distance,
    speed:4*t*(1-t),progress,distance,tier,done:t===1
  }
}

export function travel(from,to,render,arrive){
  let frame, started, elapsed=0
  function step(now){
    const sample=diveFrame(from,to,elapsed+Math.max(0,now-started))
    render(sample)
    if(sample.done) arrive()
    else frame=requestAnimationFrame(step)
  }
  function resume(){
    started=performance.now()
    frame=requestAnimationFrame(step)
  }
  function cancel(){cancelAnimationFrame(frame)}
  function pause(){
    cancel()
    elapsed+=performance.now()-started
  }
  function skip(){
    cancel()
    render(diveFrame(from,to,Infinity))
    arrive()
  }
  render(diveFrame(from,to,0))
  resume()
  return {pause,resume,skip,cancel}
}

// Plot cumulative depth, including a level segment for a missed question.
export function routeChart(results){
  const gains=results.map(row=>TIERS[row.tier]?.points??0)
  const total=gains.reduce((a,b)=>a+b,0)
  let points=0
  const path=['8,10']
  const stops=gains.map((gain,i)=>{
    points+=gain
    const x=8+Math.round((i+1)*404/gains.length)
    const y=10+Math.round(48*points/(total||1))
    path.push(x+','+y)
    const color=TIERS[results[i].tier]?.color??'#7487ac'
    return '<rect x="'+(x-5)+'" y="'+(y-5)+'" width="10" height="10" fill="'+color+'" stroke="#041632" stroke-width="2"/>'
  })
  const line=path.join(' ')
  return `<svg viewBox="0 0 420 68">
    <path d="M8 10H412M8 34H412M8 58H412" stroke="#264773" stroke-width="1" stroke-dasharray="4 5"/>
    <polygon points="${line} 412,67 8,67" fill="#41d3ff13"/>
    <polyline points="${line}" fill="none" stroke="#76eaff" stroke-width="3"/>
    <rect x="5" y="7" width="6" height="6" fill="white"/>${stops.join('')}
  </svg>`
}
