import test from 'node:test'
import assert from 'node:assert/strict'
import {bank} from '../bank.js'
import {draw,choices,match,summary,TIERS,ROUNDS,PREVIEW,DURATION} from '../engine.js'
import atlas from '../data/atlas.js'
import {elements,parks,states} from '../data/lists.js'

test('single player rules and maximum depth',()=>{
  assert.deepEqual([ROUNDS, PREVIEW, DURATION],[7,3000,25000])
  assert.deepEqual(TIERS.map(t=>t.points),[10,15,30,60,85,100])
  assert.equal(summary(Array(7).fill({tier:5})).metres,'7,000 m')
  assert.deepEqual(summary([{tier:-1},{tier:0},{tier:3}]),{points:70,found:2,metres:'700 m'})
})

test('source lists have the expected sizes',()=>{
  assert.equal(atlas.length,193)
  assert.equal(states.length,50)
  assert.equal(elements.length,118)
  assert.equal(parks.length,63)
  assert.ok(bank.length>=2000)
  assert.equal(new Set(bank.map(q=>q.text)).size,bank.length)
})

test('every displayed answer can be submitted for the displayed tier',()=>{
  let n=0
  for(const q of bank) {
    const rows=choices(q)
    assert.deepEqual([...new Set(rows.map(row=>row.tier))],[0,1,2,3,4,5],q.text)
    assert.equal(match(q,'').answer,undefined)
    assert.equal(match(q,'never an answer 984766').answer,undefined)
    for(const row of rows) {
      assert.ok(row.name.length<=120 && row.name.length>0,q.text)
      assert.deepEqual(match(q,row.name).answer,row,`${q.text} — ${row.name}`)
      n++
    }
  }
  console.log(`${n} answer checks for ${bank.length} prompts`)
})

test('accents, known aliases, symbols and clear typos',()=>{
  const q=prefix=>bank.find(item=>item.text.startsWith(prefix))
  const country=q('Name a country that’s a member')
  assert.equal(match(country,' the U.S.A. ').answer.name,'United States')
  assert.equal(match(country,'Cote d’Ivoire').answer.name,'Ivory Coast')
  assert.equal(match(country,'cnaada').suggestion.name,'Canada')
  assert.equal(match(country,'cnaada').answer,undefined)
  assert.equal(match(q('Name a US president who held'),'Bush').ambiguous,true)
  const blood=q('Name one of the eight major blood types')
  assert.equal(match(blood,'A+').answer.name,'A positive')
  assert.equal(match(blood,'positive').answer,undefined)
  assert.equal(match(blood,'AB-').answer.name,'AB negative')
  assert.equal(match(q('Name any element'),'Ag').answer.name,'Silver')
  assert.equal(match(q('Name a Pixar feature'),'Toy Story Two').answer.name,'Toy Story 2')
})

test('endless replay keeps the seven topics distinct and spaces out repeats',()=>{
  let history=[]
  for(let dive=0;dive<1000;dive++){
    const run=draw(history)
    assert.equal(run.length,7)
    assert.equal(new Set(run.map(q=>q.topic)).size,7)
    assert.ok(run.filter(q=>q.family==='spelling').length<=2)
    assert.ok(run.every(q=>!history.slice(-28).includes(q.id)))
    for(const q of run) history=history.filter(i=>i!==q.id).concat(q.id).slice(-1600)
  }
})
