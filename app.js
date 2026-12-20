import {TIERS, ROUNDS, PREVIEW, DURATION, match, draw, summary, choices, depth} from './engine.js'
import {createOcean} from './ocean.js'
import {travel, routeChart} from './dive.js'

const ocean=createOcean()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const $ = id => document.getElementById(id)
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
const safe = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const storage = 'fathom:1'
function load() {
  try { return JSON.parse(localStorage.getItem(storage)) || {} } catch { return {} }
}
const stats = {best:0,dives:0,points:0,found:0,counts:TIERS.map(()=>0),history:[],muted:false,...load()}
function save(){
  try { localStorage.setItem(storage,JSON.stringify(stats)) } catch { /* playable without local storage */ }
}

let audio
function sound(notes, speed=.075, type='sine'){
  if(stats.muted || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if(audio.state==='suspended') audio.resume().catch(()=>{})
    notes.forEach((freq,i)=>{
      const start=audio.currentTime+i*speed
      const oscillator=audio.createOscillator()
      const gain=audio.createGain()
      oscillator.type=type
      oscillator.frequency.setValueAtTime(freq,start)
      gain.gain.setValueAtTime(0,start)
      gain.gain.linearRampToValueAtTime(.055,start+.009)
      gain.gain.exponentialRampToValueAtTime(.0001,start+.22)
      oscillator.connect(gain).connect(audio.destination)
      oscillator.start(start)
      oscillator.stop(start+.23)
    })
  } catch { /* Some embedded browsers disable audio. */ }
}
const tap=()=>sound([520,720],.055,'triangle')
function showVolume(){
  const title=stats.muted?'Enable sound':'Mute sound'
  $('volume').title=title
  $('volume').setAttribute('aria-label',title)
  $('volume').innerHTML=icon(stats.muted?'mute':'speaker')
}
$('volume').onclick=()=>{
  stats.muted=!stats.muted
  showVolume()
  save()
  tap()
}

for(let n=0;n<55;n++){
  const mote=document.createElement('i')
  mote.style.cssText=`--left:${Math.random()*100}%;--drift:${Math.random()*90-45}px;--delay:-${Math.random()*22}s;--speed:${10+Math.random()*18}s;--size:${1+Math.floor(Math.random()*3)}px`
  $('particles').append(mote)
}

let phase='menu', deck=[], results=[], question, deadline=0, timer
let lastSecond, beforePause, shareTimer, journey
$('pips').innerHTML=TIERS.map(t=>`<i class="gem" style="--tint:${t.color}"></i>`).join('')

function changeScreen(screen) {
  for(const id of ['menu','round','finish']) $(id).hidden=id!==screen
  $('record').hidden=$('stats').hidden=screen==='round'
  $('score').hidden=$('pauseKey').hidden=screen!=='round'
  $('homeKey').hidden=screen!=='finish'
  $('best').textContent=depth(stats.best)
  if(screen!=='round') ocean.reset()
  $('veil').style.opacity=screen==='menu' ? 0 : .42
  window.scrollTo(0,0)
}

function home(){
  clearInterval(timer)
  journey?.cancel()
  journey=null
  $('ocean').classList.remove('moving')
  $('vessel').style.transform=$('hull').style.transform=''
  phase='menu'
  changeScreen('menu')
}
function start(){
  sound([523,659,784,1047])
  deck=draw(stats.history)
  results=[]
  changeScreen('round')
  beginQuestion()
}
function showScore(metres){
  $('depth').textContent=metres.toLocaleString('en-US')+' m'
  $('points').textContent=Math.floor(metres/10)+' pts'
}

function updateMarkers(){
  $('markers').innerHTML=deck.map((_,i)=>{
    const last=results[i]
    const color=last ? TIERS[last.tier]?.color??'#7385a8' : 'transparent'
    const current=i===results.length && phase==='preview'
    return `<i style="--shade:${color}" class="${current?'current':''}"></i>`
  }).join('')
  $('mini').style.left=Math.min(results.length,ROUNDS-1)*100/(ROUNDS-1)+'%'
}

function beginQuestion() {
  clearInterval(timer)
  phase='preview'
  question=deck[results.length]
  stats.history=[...stats.history.filter(id=>id!==question.id),question.id].slice(-1600)
  save()
  $('round').classList.remove('showing')
  $('game').hidden=false
  $('game').classList.remove('urgent')
  $('game').classList.add('preview')
  $('questionNo').textContent=`Question ${results.length+1} / ${ROUNDS}`
  $('topic').textContent=question.topic
  $('question').textContent=question.text
  $('accepted').textContent=question.answers.length+' possible answers'
  $('ready').hidden=false
  $('form').hidden=true
  $('reveal').hidden=true
  $('guess').value=''
  $('guess').disabled=$('submit').disabled=$('skip').disabled=true
  $('feedback').textContent=''
  const metres=summary(results).points*10
  updateMarkers()
  showScore(metres)
  ocean.paint(metres)
  deadline=Date.now()+PREVIEW
  lastSecond=0
  tick()
  timer=setInterval(tick,50)
  window.scrollTo(0,0)
}

function tick() {
  if(!['preview','answer'].includes(phase)) return
  let ms=deadline-Date.now()
  if(phase==='preview' && ms<=0){
    // A delayed interval (e.g. background tab) cannot lengthen the round.
    deadline+=DURATION
    ms=deadline-Date.now()
    phase='answer'
    $('game').classList.remove('preview')
    $('ready').hidden=true
    $('form').hidden=false
    $('guess').disabled=$('submit').disabled=$('skip').disabled=false
    $('guess').placeholder='Type your answer…'
    if(ms>0){
      sound([880])
      $('guess').focus({preventScroll:true})
    }
  }
  if(ms<=0) return resolve(null,'Time’s up')
  const preview=phase==='preview'
  const seconds=Math.ceil(ms/1000)
  if(lastSecond!==seconds){
    $('time').textContent=seconds+'s'
    if(preview){
      $('countdown').textContent=seconds
      if(!reduced.matches) $('countdown').animate([
        {transform:'scale(1.5)',opacity:.5},{transform:'scale(1)',opacity:1}
      ],{duration:300,easing:'ease-out'})
      if(lastSecond) sound([seconds===2?494:659],.05,'triangle')
    }
    else if(seconds<=5){
      $('game').classList.add('urgent')
      sound([410])
    }
    lastSecond=seconds
  }
  $('remaining').style.transform=`scaleX(${ms/(preview?PREVIEW:DURATION)})`
}

function resolve(answer, reason='') {
  if(phase!=='answer') return
  clearInterval(timer)
  $('guess').blur()
  const from=summary(results).points*10
  const result=answer??{name:reason,tier:-1}
  results.push(result)
  if(results.length===ROUNDS) recordDive()
  $('round').classList.add('showing')
  $('game').hidden=true
  $('reveal').hidden=false
  $('reveal').className=''
  $('landed').hidden=true
  $('travelling').hidden=true
  $('result').replaceChildren()
  lightTier(-1)
  window.scrollTo(0,0)
  const tier=TIERS[result.tier]
  if(tier && !reduced.matches) moveSub(from,from+tier.points*10)
  else land()
}

function lightTier(rank){
  $('reveal').style.setProperty('--glow',TIERS[rank]?.color??'#77ebff')
  for(const [i,gem] of [...$('pips').children].entries()){
    gem.classList.toggle('lit',i<=rank)
    gem.classList.toggle('latest',i===rank)
  }
}

function moveSub(from,to){
  const rising=to<from
  phase=rising?'surfacing':'diving'
  $('reveal').className=phase
  $('ocean').classList.add('moving')
  $('landed').hidden=true
  $('travelling').hidden=false
  $('locked').textContent=rising?'Returning to the surface':results.at(-1).name
  $('travelMetres').textContent=rising?depth(from/10):'+0 m'
  $('fastForward').focus({preventScroll:true})
  sound(rising?[392,523,784]:[440,330],.08,'triangle')
  const notes=[523,659,784,988,1175,1568]
  let lit=-1
  const hull=$('hull')
  const vessel=$('vessel')
  // Start below the progress strip even when it wraps under the phone HUD.
  const bounds=vessel.getBoundingClientRect()
  const clearance=Math.max($('score').getBoundingClientRect().bottom,
    $('markers').getBoundingClientRect().bottom)+18
  const drop=Math.max(0,Math.min(innerHeight*.16,bounds.top-clearance))
  function render({progress,speed,metres,distance,tier}){
    const offset=rising ? -(bounds.bottom+30)*progress : -drop*(1-progress)
    vessel.style.transform='translateY('+offset+'px)'
    hull.style.transform='rotate('+(rising?-36:32)*speed+'deg)'
    ocean.paint(metres,speed,.36+offset/innerHeight)
    if(!rising){
      showScore(metres)
      if(tier!==lit){
        lightTier(tier)
        lit=tier
        sound([notes[tier]],.06,'triangle')
      }
    }
    $('travelMetres').textContent=rising ? depth(metres/10) : '+'+depth(distance/10)
  }
  journey=travel(from,to,render,()=>{
    journey=null
    $('ocean').classList.remove('moving')
    vessel.style.transform=hull.style.transform=''
    if(rising) finish()
    else land()
  })
}

function land(){
  phase='result'
  const result=results.at(-1), tier=TIERS[result.tier]
  const rows=choices(question)
  const last=results.length===ROUNDS
  const metres=summary(results).points*10
  showScore(metres)
  ocean.paint(metres)
  lightTier(result.tier)
  updateMarkers()
  $('reveal').className=tier?'arrived':'missed'
  $('travelling').hidden=true
  $('landed').hidden=false
  const lower=rows.filter(r=>r.tier<result.tier).length
  const comparison=result.tier===TIERS.length-1 ? 'Top tier on this question'
    : lower ? `Outscored ${lower} of ${rows.length} possible answers` : 'A common answer on this list'
  $('result').innerHTML=tier
    ? `<h3>${tier.name}</h3><p class="answer">${safe(result.name)}</p>
       <p class="gain"><b>+${tier.points} pts</b>${icon('down')}${depth(tier.points)}</p>
       <p class="compare">${comparison}</p>`
    : `<h3>${safe(result.name)}</h3><p class="gain">0 pts · No change in depth</p>
       <p class="compare">A top answer was <strong>${safe(rows.at(-1).name)}</strong></p>`
  $('next').innerHTML=last ? 'See results'+icon('up') : 'Next question'+icon('down')
  $('next').focus({preventScroll:true})
  if(tier){
    sound([523,784,988,1319,1568].slice(0,2+Math.floor(result.tier/2)),.08,'triangle')
    if(result.tier>=4) celebrate()
  }else sound([294,220],.12)
}

$('fastForward').onclick=()=>journey?.skip()
reduced.addEventListener('change',()=>{
  if(reduced.matches && phase!=='paused') journey?.skip()
})

function celebrate() {
  if(reduced.matches) return
  for(let i=0;i<23;i++){
    const spark=document.createElement('i')
    spark.className='star spark'
    spark.style.left=Math.random()*100+'%'
    spark.style.animationDelay=(Math.random()*.45)+'s'
    spark.onanimationend=()=>spark.remove()
    document.body.append(spark)
  }
}

$('form').onsubmit=event=>{
  event.preventDefault()
  if(phase!=='answer') return
  tick()
  if(phase!=='answer') return
  const value=$('guess').value.trim()
  const {answer,suggestion,ambiguous}=match(question,value)
  if(answer) return resolve(answer)
  const feedback=$('feedback')
  if(suggestion){
    $('guess').value=suggestion.name
    $('guess').select()
    feedback.textContent=`“${value}” → “${suggestion.name}”. Submit again to confirm or edit.`
    sound([554,659])
  }else{
    feedback.textContent=!value?'Type an answer first.':ambiguous?'Several matches. Try a full name.':'Not on this list. Try again!'
    $('guess').select()
    if(!reduced.matches) $('guess').animate(
      [0,-5,5,-3,3,0].map(x=>({transform:'translateX('+x+'px)'})),{duration:230})
    sound([234,196])
  }
  $('guess').focus({preventScroll:true})
}
$('guess').oninput=()=>{
  $('feedback').textContent=''
}
$('skip').onclick=()=>{
  tick()
  resolve(null,'Skipped')
}
$('next').onclick=()=>{
  if(phase!=='result') return
  tap()
  if(results.length<ROUNDS) return beginQuestion()
  const from=summary(results).points*10
  if(!from || reduced.matches) finish()
  else moveSub(from,0)
}

let personalBest=false
function recordDive(){
  const {points,found}=summary(results)
  personalBest=points>stats.best
  stats.best=Math.max(stats.best,points)
  stats.dives++
  stats.found+=found
  stats.points+=points
  for (const {tier} of results) if(tier>=0) stats.counts[tier]++
  save()
}
const copyLabel=icon('copy')+'Copy result'
function finish(){
  phase='finish'
  changeScreen('finish')
  const {points,found,metres}=summary(results)
  $('total').innerHTML=`<h2 class="kicker">${personalBest?icon('cup')+' New personal best':'Dive complete'}</h2>
    <p class="distance">${metres}</p><p>${points} / 700 pts <span>·</span> ${found} / 7 answered</p>`
  $('route').innerHTML=routeChart(results)
  $('details').replaceChildren()
  results.forEach((row,i)=>{
    const b=document.createElement('button')
    const tier=TIERS[row.tier]
    b.style.setProperty('--gain',(tier?.points??0)+'%')
    b.style.setProperty('--tint',tier?.color??'#94a9cb')
    b.innerHTML=`<small>${i+1}</small><span>${safe(row.name)}</span><em>${tier?.name??'—'}</em><b>+${tier?.points??0}</b>${icon('arrow')}`
    b.onclick=()=>review(i)
    b.setAttribute('aria-label',`Question ${i+1}, ${row.name}, ${tier?.points??0} points. Review answers`)
    $('details').append(b)
  })
  $('again').focus({preventScroll:true})
  clearTimeout(shareTimer)
  $('share').innerHTML=copyLabel
  if(personalBest) {
    celebrate()
    sound([392,523,659,784,1047,1319],.11)
  }
}
$('share').onclick=async()=>{
  const {points,metres}=summary(results)
  const link=location.protocol==='https:' ? location.origin+location.pathname : 'https://y4faj.github.io/krillion-inspo/'
  const message=`Fathom · ${metres} · ${points}/700 pts\n${results.map(r=>TIERS[r.tier]?.tile??'⬛').join('')}\n${link}`
  try {
    await navigator.clipboard.writeText(message)
    $('share').textContent='Copied!'
    tap()
    clearTimeout(shareTimer)
    shareTimer=setTimeout(()=>$('share').innerHTML=copyLabel,2200)
  }catch{
    popup('Copy result',`<textarea readonly rows="5" aria-label="Your result">${safe(message)}</textarea>`)
    $('content').querySelector('textarea').select()
  }
}

// Native modal dialogs trap focus. Pausing obscures the question and stops both clocks.
function popup(title,html){
  $('modalTitle').textContent=title
  $('content').innerHTML=html
  $('modal').showModal()
  $('content').scrollTop=0
  tap()
}
function close(){
  $('modal').close()
  if (phase==='paused') {
    phase=beforePause.phase
    deadline=Date.now()+beforePause.ms
    if(phase==='answer') $('guess').focus({preventScroll:true})
    if(journey){
      if(reduced.matches) journey.skip()
      else journey.resume()
    }else if(phase==='preview'||phase==='answer'){
      tick()
      if(phase==='preview'||phase==='answer') timer=setInterval(tick,50)
    }
  }
}
function pause(){
  if (!['preview','answer','diving','result','surfacing'].includes(phase)) return
  tick()
  clearInterval(timer)
  journey?.pause()
  const waiting=phase==='preview'||phase==='answer'
  const number=results.length+Number(waiting)
  const label=phase==='diving'?'Descending':phase==='surfacing'?'Surfacing':summary(results).metres
  beforePause={phase,ms:Math.max(0,deadline-Date.now())}
  phase='paused'
  popup('Dive paused',`<p>${label} · Question ${number} of ${ROUNDS}</p>
  <button class="block gold" id="resume">${icon('play')} Resume</button>
  <button class="link" id="endDive">${icon('home')} End dive and exit</button>`)
  $('resume').onclick=close
  $('endDive').onclick=()=>{
    home()
    close()
  }
  $('resume').focus()
}
function review(index) {
  const q=deck[index]
  const rows=choices(q)
  popup(`Question ${index+1}`,`<p class="reviewPrompt">${safe(q.text)}</p>
   ${TIERS.map((tier,n)=>`<div class="group" style="--tint:${tier.color}">
   <h3><i class="gem"></i>${tier.name}<b>${tier.points} pts</b></h3>
   <p>${rows.filter(r=>r.tier===n).map(r=>r.name===results[index].name?`<mark>${safe(r.name)}</mark>`:safe(r.name)).join(' · ')}</p></div>`).reverse().join('')}`)
}
function tiers(log=false){
  return `<div class="tiers">${TIERS.map((tier,i)=>`<div style="--tint:${tier.color}">
    <i class="gem"></i>${tier.name}<span>${log?'× '+stats.counts[i]:tier.points+' pts'}</span></div>`).join('')}</div>`
}
$('stats').onclick=()=>{
  popup('Dive log',`<div class="records">
  <div>Deepest dive<b>${depth(stats.best)}</b></div><div>Dives finished<b>${stats.dives}</b></div>
  <div>Average depth<b>${depth(stats.dives?Math.round(stats.points*10/stats.dives)/10:0)}</b></div>
  <div>Answers found<b>${stats.found}</b></div></div>
  ${tiers(true)}<p class="note">Completed dives on this device</p>`)
}
$('how').onclick=()=>{
  popup('How to play',`<p>Each dive has <strong>7 questions</strong>. Read the prompt for 3 seconds, then type one answer in <strong>25 seconds</strong>.</p>
  <p>Missed? Keep trying until time runs out. The first accepted answer locks in. A rarer answer goes deeper.</p>
  ${tiers()}<p>Each point adds <strong>10 metres</strong>. A perfect dive reaches <strong>7,000 m</strong>.</p>
  <p class="note">Each question has its own fixed rarity list. Play as many dives as you like.</p>
  <p class="note">Country data from <a href="https://github.com/mledoze/countries" target="_blank" rel="noopener">mledoze/countries</a> under <a href="./data/atlas-LICENSE.txt" target="_blank" rel="noopener">ODbL</a>. <a href="https://github.com/Y4FAJ/krillion-inspo/blob/main/SOURCES.md" target="_blank" rel="noopener">All credits</a></p>`)
}
$('modal').oncancel=e=>{e.preventDefault(); close()}
$('modal').onclick=e=>{if(e.target===$('modal'))close()}
$('closeModal').onclick=close
$('pauseKey').onclick=pause
$('view').onclick=()=>review(results.length-1)
$('homeKey').onclick=()=>{tap();home()}
$('start').onclick=$('again').onclick=start
document.addEventListener('keydown',e=>{
  if($('modal').open) return
  if(e.repeat && e.key==='Enter') {e.preventDefault();return}
  if(e.key==='Escape') pause()
  if(e.key==='Enter' && e.target===document.body && phase==='menu') { e.preventDefault();start() }
})
showVolume()
home()
