import { bank } from './bank.js'

export const TIERS = [
  { name: 'Plankton', points: 10, color: '#c3dcf1', tile: '⬜' },
  { name: 'Too Clever', points: 15, color: '#ff947c', tile: '🟥' },
  { name: 'Schooler', points: 30, color: '#70f6ab', tile: '🟩' },
  { name: 'Rare', points: 60, color: '#58dfff', tile: '🟦' },
  { name: 'Deep Cut', points: 85, color: '#db9aff', tile: '🟪' },
  { name: 'One in a Krillion', points: 100, color: '#ffda55', tile: '🟨' }
]
export const ROUNDS = 7
export const PREVIEW = 3000
export const DURATION = 25000
export const depth = points => (points*10).toLocaleString('en-US')+' m'

export function tierFor(index, count) {
  // Separate thresholds guarantee each of the six ranks even in a six-item set.
  const limits = [.21,.31,.59,.82,.965]
  let boundary = 0
  for (const [t,portion] of limits.entries()) {
    boundary = Math.min(count-5+t, Math.max(boundary+1, Math.round(count*portion)))
    if (index < boundary) return t
  }
  return 5
}

function shuffle(arr) {
  for (let i=arr.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[arr[i],arr[j]] = [arr[j],arr[i]]
  }
  return arr
}

// Mix open, familiar prompts with themed and generated questions. Small
// categories should keep showing up even when they have fewer variants.
const starters = /50 US states|planet in our solar system|country in South America|type of chess piece|any element on the periodic table|a US president who held|country in Africa|a colour in the traditional|country in Europe|a country that won the men’s FIFA|in the G7|a fruit in the Unicode/i
const indexed = bank.map((q,id)=>({...q,id}))
export function draw(history = []) {
  const seen = new Map(history.map((id,pos)=>[id,pos]))
  const chosen = []
  const categories = new Set()
  const spellingCount = () => chosen.filter(q=>q.family==='spelling').length
  function pick(candidates) {
    const available = candidates.filter(q=>!categories.has(q.topic) &&
      (q.family!=='spelling' || spellingCount()<2))
    if (!available.length) return false
    const oldest = Math.min(...available.map(q=>seen.get(q.id)??-1))
    // After exhaustion draw from an older group so replay order can vary.
    const pool = available.filter(q=>(seen.get(q.id)??-1) <= (oldest<0 ? -1 : oldest+24))
    const topic = shuffle([...new Set(pool.map(q=>q.topic))])[0]
    const card = shuffle(pool.filter(q=>q.topic===topic))[0]
    chosen.push(card)
    categories.add(card.topic)
    return true
  }
  const unseen = indexed.filter(q=>!seen.has(q.id))
  const fresh = history.length===0
  if (fresh) pick(indexed.filter(q=>q.family==='classic' && starters.test(q.text)))
  const classic = indexed.filter(q=>q.family==='classic')
  const manual = fresh ? 5 : 3
  for(let i=chosen.length;i<manual;i++) pick(classic)
  const seenRecently = history.slice(-28)
  const rest = unseen.filter(q => q.family!=='classic' &&
    (q.topic!=='Names' || !seenRecently.some(id=>bank[id]?.topic==='Names')) &&
    (!fresh || !['borders','numbers','oscars'].includes(q.family)))
  while (chosen.length < ROUNDS) {
    if (!pick(rest) && !pick(unseen)) pick(indexed)
  }
  return fresh ? chosen : shuffle(chosen)
}

const numbers = {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,ii:2,iii:3,iv:4,vi:6,vii:7,viii:8,ix:9}
export function normalize(input) {
  return input.trim().toLowerCase()
    .normalize('NFD').replace(/\p{M}/gu,'')
    .replace(/ø/g,'o').replace(/ł/g,'l').replace(/ß/g,'ss').replace(/ı/g,'i')
    .replace(/^([abo]|ab)\s*([+\-−])$/, (_,g,s)=>g+(s==='+'?'positive':'negative'))
    .replace(/^(?:the|an|a)\s+(?!(?:pos|neg)(?:itive|ative)?$)(?=\w)/,'').replace(/&/g,' and ')
    .replace(/\b[a-z]+\b/g, word=>Object.hasOwn(numbers,word)?numbers[word]:word)
    .replace(/[^a-z0-9]/g,'')
}

function distanceOne(a,b) {
  if (Math.abs(a.length-b.length)>1) return false
  let i=0
  while(i<a.length && a[i]===b[i]) i++
  if (a.length===b.length) {
    return a.slice(i+1)===b.slice(i+1) || (a[i]===b[i+1] &&
      a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2))
  }
  return a.length>b.length ? a.slice(i+1)===b.slice(i) : b.slice(i+1)===a.slice(i)
}

const lookup = new WeakMap()
function indexAnswers(question) {
  if (lookup.has(question)) return lookup.get(question)
  const words = new Map()
  const answers = question.answers.map((entry,i)=>{
    const [name,...aliases] = entry.split('~')
    const answer = {name,tier:tierFor(i, question.answers.length)}
    for(const option of [name,...aliases]){
      const key=normalize(option)
      if(!key) continue
      const old=words.get(key)
      words.set(key, words.has(key) && old!==answer ? null : answer)
    }
    return answer
  })
  // A complete answer wins over someone else's ambiguous surname.
  for (const row of answers) words.set(normalize(row.name), row)
  const result = {answers, words}
  lookup.set(question,result)
  return result
}
export const choices = question => indexAnswers(question).answers

export function match(question, raw) {
  if(question.text.includes('national park')) raw=raw.replace(/ national park( and preserve)?$/i,'')
  const key=normalize(raw)
  if(!key) return {}
  const {words}=indexAnswers(question)
  if(words.has(key)) return words.get(key) ? {answer:words.get(key)} : {ambiguous:true}
  if(key.length<4 || /\d/.test(key)) return {}
  const near=new Set()
  for(const [word,row] of words) {
    if(row && word.length>=4 && distanceOne(key,word)) near.add(row)
  }
  return near.size===1 ? {suggestion:[...near][0]} : {}
}

export function summary(results) {
  const points = results.reduce((sum,item)=>sum+(TIERS[item.tier]?.points??0),0)
  return {points, found:results.filter(item=>item.tier>=0).length, metres:depth(points)}
}
