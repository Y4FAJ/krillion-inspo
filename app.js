import {TIERS, ROUNDS, PREVIEW, DURATION, match, draw, summary, choices, depth} from './engine.js'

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
let lastSecond, beforePause, pending, shareTimer, countFrame
function changeScreen(screen) {
  for(const id of ['menu','round','finish']) $(id).hidden=id!==screen
  $('record').hidden=$('stats').hidden=screen==='round'
  $('score').hidden=$('pauseKey').hidden=screen!=='round'
  $('homeKey').hidden=screen!=='finish'
  $('best').textContent=depth(stats.best)
  $('veil').style.opacity=screen==='menu' ? 0 : .5
  window.scrollTo(0,0)
}

function home(){
  clearInterval(timer)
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
function updateMeters(gain=0) {
  cancelAnimationFrame(countFrame)
  const {points,metres}=summary(results)
  $('depth').textContent=metres
  $('points').textContent=points+' pts'
  $('veil').style.opacity=.42+.58*(points/700)
  $('markers').innerHTML=deck.map((_,i)=>{
    const last=results[i]
    const color=last ? TIERS[last.tier]?.color??'#7385a8' : 'transparent'
    return `<i style="--shade:${color}" class="${i===results.length?'current':''}"></i>`
  }).join('')
  $('mini').style.left=Math.min(results.length,ROUNDS-1)*100/(ROUNDS-1)+'%'
  if(!gain || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const start=performance.now()
  const duration=380+gain*5
  function count(now){
    const pending=Math.max(0,1-(now-start)/duration)
    $('depth').textContent=depth(points-Math.round(gain*pending*pending))
    if(pending>0) countFrame=requestAnimationFrame(count)
  }
  count(start)
  $('mini').animate([
    {transform:'translateX(-50%)'},
    {transform:'translate(-50%,-18px) rotate(-8deg)',offset:.35},
    {transform:'translate(-50%,-7px) rotate(8deg)',offset:.7},
    {transform:'translateX(-50%)'}
  ],{duration:650,easing:'ease-out'})
  for(let i=0;i<14+gain/4;i++){
    const bubble=document.createElement('i')
    bubble.className='rush'
    bubble.style.cssText=`left:${Math.random()*100}%;width:${4+Math.random()*16}px;animation-delay:${Math.random()*.32}s`
    bubble.onanimationend=()=>bubble.remove()
    $('particles').append(bubble)
  }
}
function beginQuestion() {
  clearInterval(timer)
  phase='preview'
  question=deck[results.length]
  stats.history=[...stats.history.filter(id=>id!==question.id),question.id].slice(-1600)
  save()
  pending=null
  $('game').classList.remove('revealed','urgent')
  $('game').classList.add('preview')
  $('questionNo').textContent=`Question ${results.length+1} / ${ROUNDS}`
  $('topic').textContent=question.topic
  $('question').textContent=question.text
  $('accepted').textContent=question.answers.length+' possible answers'
  $('form').hidden=false
  $('reveal').hidden=true
  $('guess').value=''
  $('guess').disabled=$('submit').disabled=$('skip').disabled=true
  $('feedback').textContent=''
  updateMeters()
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
    if(preview) $('guess').placeholder=`Get ready in ${seconds}…`
    else if(seconds<=5){
      $('game').classList.add('urgent')
      sound([410])
    }
    lastSecond=seconds
  }
  $('remaining').style.transform=`scaleX(${ms/(preview?PREVIEW:DURATION)})`
}

function resolve(answer, reason='') {
  if (phase!=='answer') return
  clearInterval(timer)
  phase='result'
  $('guess').blur()
  const result = answer ?? {name:reason,tier:-1}
  results.push(result)
  const tier=TIERS[result.tier]
  const best=choices(question).at(-1).name
  const last=results.length===ROUNDS
  $('game').classList.remove('urgent')
  $('game').classList.add('revealed')
  $('form').hidden=true
  $('reveal').hidden=false
  $('time').textContent=tier?'+'+tier.points+' pts':'0 pts'
  $('result').style.setProperty('--tint',tier?.color??'#ff9889')
  $('result').innerHTML=`<h3>${safe(result.name)}</h3>${tier
    ? `<div class="rarity"><i class="gem"></i>${tier.name}</div><p class="gain">+${depth(tier.points)}</p>`
    : `<p>A top answer was <strong>${safe(best)}</strong></p>`}`
  $('next').innerHTML=(last?'See results':'Next question')+icon('arrow')
  $('next').focus({preventScroll:true})
  updateMeters(tier?.points)
  if(tier){
    sound([523,659,784,1047,1175,1319,1568].slice(0,2+result.tier),.069,'triangle')
    if(result.tier>=4) celebrate()
  } else sound([294,220],.12)
  if(last) recordDive()
  window.scrollTo(0,0)
}
function celebrate() {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return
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
  if(pending && pending.raw===value) return resolve(pending.answer)
  const feedback=$('feedback')
  if(suggestion){
    pending={raw:value,answer:suggestion}
    feedback.textContent=`Did you mean “${suggestion.name}”? Submit again to confirm.`
    sound([554,659])
  }else{
    pending=null
    feedback.textContent=!value?'Type an answer first.':ambiguous?'Several matches. Try a full name.':'Not on this list. Try again!'
    $('guess').select()
    sound([234,196])
  }
  $('guess').focus({preventScroll:true})
}
$('guess').oninput=()=>{
  pending=null
  $('feedback').textContent=''
}
$('skip').onclick=()=>{
  tick()
  resolve(null,'Skipped')
}
$('next').onclick=()=>{
  if(phase!=='result') return
  tap()
  if(results.length===ROUNDS) finish()
  else beginQuestion()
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
  $('details').replaceChildren()
  results.forEach((row,i)=>{
    const b=document.createElement('button')
    const tier=TIERS[row.tier]
    b.style.setProperty('--tint',tier?.color??'#94a9cb')
    b.innerHTML=`<small>${i+1}</small><span>${safe(row.name)}</span><em>${tier?.name??'—'}</em><b>+${tier?.points??0}</b>${icon('arrow')}`
    b.onclick=()=>review(i)
    b.setAttribute('aria-label',`Question ${i+1}, ${row.name}. Review answers`)
    $('details').append(b)
  })
  clearTimeout(shareTimer)
  $('share').innerHTML=copyLabel
  if(personalBest) {
    celebrate()
    sound([392,523,659,784,1047,1319],.11)
  }
}
$('share').onclick=async()=>{
  const {points,metres}=summary(results)
  const message=`Fathom · ${metres} · ${points}/700 pts\n${results.map(r=>TIERS[r.tier]?.tile??'⬛').join('')}\n${location.origin}${location.pathname}`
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
    if(phase!=='result') {
      tick()
      timer=setInterval(tick,50)
    }
  }
}
function pause(){
  if (!['preview','answer','result'].includes(phase)) return
  tick()
  clearInterval(timer)
  beforePause={phase,ms:Math.max(0,deadline-Date.now())}
  phase='paused'
  popup('Dive paused',`<p>${summary(results).metres} · Question ${Math.min(ROUNDS,results.length+Number(beforePause.phase!=='result'))} of 7</p>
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
  if($('modal').open || e.repeat) return
  if(e.key==='Escape') pause()
  if(e.key==='Enter' && e.target===document.body && phase==='menu') { e.preventDefault();start() }
})
showVolume()
home()
