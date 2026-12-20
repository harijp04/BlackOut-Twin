import {actions,assets,simulate,optimize,horizon,type Input,type Result,type ActionId} from './engine.ts'

// Future failures are conditional on the selected model and intervention assumptions.
export function countdown(result:Result,hour:number){
 return assets.map(asset=>{
  const state=result.frames[hour].nodes.find(n=>n.id===asset.id)!
  const next=result.frames.slice(hour+1).find(f=>f.nodes.find(n=>n.id===asset.id)?.status==='failed')
  return {id:asset.id,name:asset.name,status:state.status,remaining:state.remaining,failHour:state.status==='failed'?hour:next?.hour??null,lead:state.status==='failed'?0:next?next.hour-hour:null}
 }).sort((a,b)=>(a.lead??Infinity)-(b.lead??Infinity))
}

// Same scenario and same resource allocation in every intervention branch.
// Optimizing separately per branch would confound the timing comparison.
export function compareFutures(input:Input,earlyHour:number,delay:number){
 const lateHour=Math.min(horizon,earlyHour+delay)
 const baseline=simulate({...input,interventions:[]})
 const plan=optimize({...input,interventionHour:earlyHour})
 const early=plan.result
 const late=simulate({...input,interventions:plan.interventions,interventionHour:lateHour})
 return {baseline,early,late,earlyHour,lateHour,plan,chart:baseline.frames.map((f,i)=>({hour:f.hour,Baseline:f.affected,Early:early.frames[i].affected,Delayed:late.frames[i].affected}))}
}

// Leave-one-out sensitivity; not additive and not a causal claim beyond the model.
export function explainPlan(input:Input,ids:ActionId[]){
 const full=simulate({...input,interventions:ids})
 return ids.map(id=>{
  const action=actions.find(a=>a.id===id)!
  const without=simulate({...input,interventions:ids.filter(x=>x!==id)})
  return {id,name:action.name,target:assets.find(a=>a.id===action.target)!.name,cost:action.cost,personHours:without.personHours-full.personHours,weightedHours:without.weightedHours-full.weightedHours,recoveryDelta:without.recoveryTime-full.recoveryTime}
 })
}
