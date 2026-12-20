import test from 'node:test'
import assert from 'node:assert/strict'
import {simulate,optimize,validate,assets,groups,type Input,type Asset} from '../src/engine.ts'
import {handler} from '../src/lambda.ts'
const input:Input={scenario:'storm',budget:6,interventions:[]}
const run=simulate(input)
test('initial state is operational',()=>assert.ok(run.frames[0].nodes.every(n=>n.status==='operational')))
test('grid failure cascades through dependencies',()=>{assert.equal(run.frames[1].nodes.find(n=>n.id==='grid')?.status,'failed');assert.equal(run.frames[8].nodes.find(n=>n.id==='water')?.status,'failed')})
test('backup expires after its modeled endurance',()=>{assert.equal(run.frames[3].nodes.find(n=>n.id==='water')?.status,'degraded');assert.equal(run.frames[4].nodes.find(n=>n.id==='water')?.status,'failed')})
test('alternative supply keeps heating operating',()=>assert.equal(simulate({...input,interventions:['alternate']}).frames[10].nodes.find(n=>n.id==='heat')?.status,'operational'))
test('circular dependency terminates',()=>{const a:Asset={...assets[0],id:'a',dependencies:[['b']]};const b:Asset={...a,id:'b',dependencies:[['a']]};assert.equal(simulate(input,[a,b]).frames.length,37)})
test('repair speeds recovery',()=>assert.ok(simulate({...input,interventions:['repair']}).recoveryTime<run.recoveryTime))
test('unique affected residents not duplicated',()=>{assert.ok(run.frames.every(f=>f.affected<=groups.reduce((s,g)=>s+g.population,0)));assert.equal(run.frames[8].affected,14100)})
test('budget enforced',()=>assert.throws(()=>validate({...input,budget:1,interventions:['repair']})))
test('optimizer improves baseline within budget',()=>{const best=optimize(input);assert.ok(best.result.weightedHours<run.weightedHours);assert.ok(best.result.cost<=input.budget)})
test('zero budget yields baseline',()=>assert.equal(optimize({...input,budget:0}).result.personHours,run.personHours))
test('person-hours are cumulative',()=>assert.equal(run.personHours,run.frames.slice(0,-1).reduce((s,f)=>s+f.affected,0)))
test('Lambda routes and validates',async()=>{const call=(body:string,path='/simulate')=>handler({rawPath:path,requestContext:{http:{method:'POST'}},body});assert.equal((await call('{}')).statusCode,400);assert.equal((await call('x'.repeat(4097))).statusCode,400);assert.equal((await call(JSON.stringify(input))).statusCode,200);assert.equal((await call(JSON.stringify(input),'/optimize')).statusCode,200);assert.equal((await handler({rawPath:'/health',requestContext:{http:{method:'GET'}}})).statusCode,200)})
