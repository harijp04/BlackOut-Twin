import test from 'node:test'
import assert from 'node:assert/strict'
import {simulate,validate,type Input} from '../src/engine.ts'
import {countdown,compareFutures,explainPlan} from '../src/foresight.ts'
import {handler} from '../src/lambda.ts'
const input:Input={scenario:'storm',budget:6,interventions:[]}
test('countdown shows conditional water failure at T+4',()=>{const r=countdown(simulate(input),1).find(x=>x.id==='water')!;assert.equal(r.lead,3);assert.equal(r.failHour,4)})
test('no intervention retroactively changes earlier frames',()=>{const b=simulate(input),d=simulate({...input,interventions:['repair'],interventionHour:12});assert.deepEqual(d.frames.slice(0,12),b.frames.slice(0,12));assert.equal(d.recoveryTime,12)})
test('delayed backup is unavailable until deployment',()=>{const d=simulate({...input,interventions:['gen-water'],interventionHour:8});assert.equal(d.frames[7].nodes.find(n=>n.id==='water')?.status,'failed');assert.equal(d.frames[8].nodes.find(n=>n.id==='water')?.status,'degraded')})
test('time machine holds intervention budget constant',()=>{const f=compareFutures(input,0,12);assert.equal(f.early.cost,f.late.cost);assert.ok(f.early.personHours<f.late.personHours);assert.equal(f.chart.length,37)})
test('late response never postpones natural restoration',()=>assert.equal(simulate({...input,interventions:['repair'],interventionHour:30}).recoveryTime,18))
test('leave-one-out explanation computes exact difference',()=>{const e=explainPlan(input,['repair'])[0];assert.equal(e.personHours,simulate(input).personHours-simulate({...input,interventions:['repair']}).personHours)})
test('invalid deployment timing rejected by engine and Lambda',async()=>{for(const interventionHour of [-1,37,1.5])assert.throws(()=>validate({...input,interventionHour}));assert.equal((await handler({rawPath:'/simulate',requestContext:{http:{method:'POST'}},body:JSON.stringify({...input,interventionHour:37})})).statusCode,400)})
