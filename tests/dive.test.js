import test from 'node:test'
import assert from 'node:assert/strict'
import {diveFrame,travel} from '../dive.js'
import {TIERS} from '../engine.js'

test('all six dives light the tiers in order and stop at their exact gain',()=>{
  let previousDuration=0
  for(const [rank,{points}] of TIERS.entries()){
    const from=1750, to=from+10*points
    let last=from, seen=new Set()
    for(let ms=0;ms<=3000;ms+=8){
      const frame=diveFrame(from,to,ms)
      assert.ok(frame.metres>=last && frame.metres<=to)
      assert.equal(frame.distance,frame.metres-from)
      assert.equal(frame.tier,TIERS.filter(t=>t.points*10<=frame.distance).length-1)
      seen.add(frame.tier)
      if(frame.done){
        assert.ok(ms>previousDuration)
        previousDuration=ms
        assert.equal(frame.metres,to)
        assert.equal(frame.speed,0)
        break
      }
      last=frame.metres
    }
    assert.deepEqual([...seen],[-1,...TIERS.slice(0,rank+1).map((_,i)=>i)])
  }
})

test('surfacing moves upwards without awarding any tiers',()=>{
  const start=diveFrame(7000,0,0)
  const mid=diveFrame(7000,0,725)
  const end=diveFrame(7000,0,Infinity)
  assert.deepEqual([start.metres,mid.metres,end.metres],[7000,3500,0])
  assert.equal(mid.tier,-1)
  assert.equal(end.done,true)
})

test('pause freezes travel, skip finishes once, and leaving cancels pending frames',t=>{
  let now=0, id=0, last, arrivals=0
  const jobs=new Map()
  t.mock.method(performance,'now',()=>now)
  globalThis.requestAnimationFrame=job=>{jobs.set(++id,job);return id}
  globalThis.cancelAnimationFrame=key=>jobs.delete(key)
  t.after(()=>{
    delete globalThis.requestAnimationFrame
    delete globalThis.cancelAnimationFrame
  })
  const advance=ms=>{
    now+=ms
    for(const [key,job] of [...jobs]){
      jobs.delete(key)
      job(now)
    }
  }
  const start=()=>travel(100,1100,frame=>last=frame,()=>arrivals++)
  const trip=start()
  assert.equal(last.metres,100)
  advance(500)
  const paused=last.metres
  trip.pause()
  advance(20000)
  assert.equal(last.metres,paused)
  trip.resume()
  advance(250)
  assert.equal(last.metres,diveFrame(100,1100,750).metres)
  trip.skip()
  advance(5000)
  assert.equal(arrivals,1)
  assert.equal(last.metres,1100)
  start().cancel()
  advance(5000)
  assert.equal(jobs.size,0)
  assert.equal(arrivals,1)
})
