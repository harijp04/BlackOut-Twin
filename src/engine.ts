export type Status='operational'|'degraded'|'failed'|'recovering'
export type Asset={id:string; name:string; type:string; dependencies:string[][]; backup:number; groups:string[]; recovery:string; position:[number,number]}
export const groups=[{id:'north',name:'North Ridge',population:4200,vulnerable:760},{id:'central',name:'Central district',population:6800,vulnerable:1250},{id:'south',name:'South Valley',population:3100,vulnerable:540}]
export const assets:Asset[]=[
{id:'grid',name:'North Grid',type:'Power station',dependencies:[],backup:0,groups:[],recovery:'Repair transmission feeder',position:[290,0]},
{id:'hospital',name:'Mercy Hospital',type:'Healthcare',dependencies:[['grid']],backup:6,groups:['north','central','south'],recovery:'Restore feeder or emergency generator',position:[0,140]},
{id:'water',name:'Water Works',type:'Water pumping',dependencies:[['grid']],backup:3,groups:['north','central','south'],recovery:'Restore pump power',position:[195,140]},
{id:'telecom',name:'Signal Tower',type:'Telecommunications',dependencies:[['grid']],backup:4,groups:['north','central','south'],recovery:'Restore tower electricity',position:[390,140]},
{id:'heat',name:'District Heating',type:'Residential heating',dependencies:[['grid'],['water']],backup:2,groups:['north','south'],recovery:'Restore power and circulation',position:[585,140]},
{id:'shelter',name:'Civic Shelter',type:'Emergency shelter',dependencies:[['grid']],backup:10,groups:[],recovery:'Restore lighting and heating',position:[0,290]},
{id:'community',name:'North Ridge',type:'Residential community',dependencies:[['heat','shelter'],['telecom']],backup:1,groups:['north'],recovery:'Restore heating or shelter and communications',position:[390,290]},
{id:'south',name:'South Valley',type:'Residential community',dependencies:[['heat','shelter'],['water']],backup:1,groups:['south'],recovery:'Restore heating or shelter and water',position:[585,290]}
]
export const scenarios={storm:{name:'Winter storm',duration:18,severity:1,description:'Ice damage isolates the grid; repair at hour 18.'},blackout:{name:'Prolonged blackout',duration:30,severity:1.25,description:'Long-duration feeder outage with higher winter load.'},limited:{name:'Resource shortage',duration:24,severity:1.5,description:'Reduced backup endurance and delayed restoration.'}} as const
export type Scenario=keyof typeof scenarios
export const actions=[
{id:'gen-hospital',name:'Hospital generator',target:'hospital',kind:'backup',amount:14,cost:3,detail:'Adds 14 hours of emergency electricity.'},
{id:'gen-water',name:'Water pump generator',target:'water',kind:'backup',amount:16,cost:3,detail:'Adds 16 hours of pump backup.'},
{id:'battery',name:'Telecom battery pack',target:'telecom',kind:'backup',amount:12,cost:2,detail:'Extends tower availability by 12 hours.'},
{id:'repair',name:'Priority feeder repair',target:'grid',kind:'repair',amount:8,cost:4,detail:'Brings modeled feeder recovery forward 8 hours.'},
{id:'warming',name:'Open warming shelter',target:'shelter',kind:'backup',amount:20,cost:2,detail:'Extends modeled shelter backup by 20 hours.'},
{id:'alternate',name:'Activate independent heat supply',target:'heat',kind:'alternate',amount:0,cost:4,detail:'Provides independent heating supply for the scenario.'}
] as const
export type ActionId=typeof actions[number]['id']
export type Input={scenario:Scenario; interventions:ActionId[]; budget:number; backupFactor?:number; interventionHour?:number}
export type NodeState={id:string;status:Status;remaining:number}
export type Snapshot={hour:number;nodes:NodeState[];affected:number;vulnerable:number;unavailable:number;availability:number;personHours:number;weightedHours:number;backupRemaining:number;affectedGroups:string[]}
export type Event={hour:number;id:string;name:string;status:Status;reason:string}
export type Result={frames:Snapshot[];events:Event[];peakAffected:number;peakVulnerable:number;personHours:number;weightedHours:number;recoveryTime:number;minAvailability:number;cost:number}
export const horizon=36
export function validate(value:unknown):Input{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Expected object')
 const v=value as Partial<Input>
 if(typeof v.scenario!=='string'||!Object.hasOwn(scenarios,v.scenario))throw Error('Unknown scenario')
 if(!Number.isInteger(v.budget)||v.budget!<0||v.budget!>12)throw Error('Budget must be 0–12')
 if(!Array.isArray(v.interventions)||v.interventions.length>actions.length||new Set(v.interventions).size!==v.interventions.length||v.interventions.some(x=>!actions.some(a=>a.id===x)))throw Error('Invalid interventions')
 if(v.backupFactor!==undefined&&(!Number.isFinite(v.backupFactor)||v.backupFactor<0.5||v.backupFactor>1.5))throw Error('Backup factor must be 0.5–1.5')
 if(v.interventionHour!==undefined&&(!Number.isInteger(v.interventionHour)||v.interventionHour<0||v.interventionHour>horizon))throw Error('Intervention hour must be 0–36')
 const cost=actions.filter(a=>v.interventions!.includes(a.id)).reduce((s,a)=>s+a.cost,0)
 if(cost>v.budget!)throw Error('Resource budget exceeded')
 return {scenario:v.scenario as Scenario,budget:v.budget!,interventions:v.interventions,backupFactor:v.backupFactor??1,interventionHour:v.interventionHour??0}
}
export function simulate(raw:Input,model:Asset[]=assets):Result{
 const input=validate(raw), scenario=scenarios[input.scenario], selected=actions.filter(a=>input.interventions.includes(a.id))
 const capacity=new Map(model.map(a=>[a.id,Math.floor(a.backup*(input.backupFactor??1)/scenario.severity)]))
 const remaining=new Map(capacity), frames:Snapshot[]=[],events:Event[]=[]
 let personHours=0,weightedHours=0; let previous=new Map<string,Status>()
 const start=input.interventionHour??0
 // A late intervention cannot change prior frames or restore before it is deployed.
 let restore:number=scenario.duration
 for(let hour=0;hour<=horizon;hour++){
  if(hour===start){
   for(const a of selected.filter(a=>a.kind==='backup'))remaining.set(a.target,(remaining.get(a.target)??0)+a.amount)
   const acceleration=selected.filter(a=>a.kind==='repair').reduce((s,a)=>s+a.amount,0)
   restore=Math.min(scenario.duration,Math.max(1,start,scenario.duration-acceleration))
  }
  const active=hour>=start?selected:[]
  // Monotone fixed-point: begin optimistically, remove unavailable nodes until stable.
  // A node with remaining backup can stay on despite dependencies. Each node is removed at most once.
  const available=new Set(model.map(a=>a.id))
  if(hour>0&&hour<restore)available.delete('grid')
  for(let pass=0;pass<model.length;pass++){
   let changed=false
   for(const a of model){
    const independent=active.some(x=>x.target===a.id&&x.kind==='alternate')
    const supplied=a.dependencies.every(group=>group.some(id=>available.has(id)))
    if(available.has(a.id)&&!independent&&!supplied&&(remaining.get(a.id)??0)<=0){available.delete(a.id);changed=true}
   }
   if(!changed)break
  }
  const nodes:NodeState[]=model.map(a=>{
   const supplied=a.dependencies.every(group=>group.some(id=>available.has(id)))||active.some(x=>x.target===a.id&&x.kind==='alternate')
   const status:Status=!available.has(a.id)?'failed':!supplied?'degraded':previous.get(a.id)==='failed'?'recovering':'operational'
   if(previous.has(a.id)&&previous.get(a.id)!==status)events.push({hour,id:a.id,name:a.name,status,reason:status==='failed'?(a.id==='grid'?'Grid outage':'Dependency unavailable; backup exhausted'):status==='degraded'?'Running on backup':status==='recovering'?'Supply restored; service recovering':'Normal supply available'})
   previous.set(a.id,status)
   return {id:a.id,status,remaining:remaining.get(a.id)??0}
  })
  const failed=nodes.filter(n=>n.status==='failed'), affectedGroups=[...new Set(model.filter(a=>failed.some(n=>n.id===a.id)).flatMap(a=>a.groups))]
  const affected=groups.filter(g=>affectedGroups.includes(g.id)).reduce((s,g)=>s+g.population,0),vulnerable=groups.filter(g=>affectedGroups.includes(g.id)).reduce((s,g)=>s+g.vulnerable,0)
  if(hour>0){personHours+=frames[hour-1].affected;weightedHours+=frames[hour-1].affected+2*frames[hour-1].vulnerable}
  frames.push({hour,nodes,affected,vulnerable,unavailable:failed.length,availability:Math.round(100*(nodes.length-failed.length)/Math.max(1,nodes.length)),personHours,weightedHours,backupRemaining:nodes.filter(n=>n.status==='degraded').reduce((s,n)=>s+n.remaining,0),affectedGroups})
  for(const a of model){if(nodes.find(n=>n.id===a.id)?.status==='degraded')remaining.set(a.id,Math.max(0,(remaining.get(a.id)??0)-1))}
 }
 const lastFailure=frames.findLastIndex(f=>f.unavailable>0)
 return {frames,events,peakAffected:Math.max(...frames.map(f=>f.affected)),peakVulnerable:Math.max(...frames.map(f=>f.vulnerable)),personHours,weightedHours,recoveryTime:lastFailure<0?0:Math.min(horizon,lastFailure+1),minAvailability:Math.min(...frames.map(f=>f.availability)),cost:selected.reduce((s,a)=>s+a.cost,0)}
}
export function optimize(raw:Input){
 const input=validate(raw);let best=simulate({...input,interventions:[]}),ids:ActionId[]=[];let evaluated=0
 for(let mask=0;mask<2**actions.length;mask++){const subset=actions.filter((_,i)=>mask&(1<<i));if(subset.reduce((s,a)=>s+a.cost,0)>input.budget)continue
 const candidate=subset.map(a=>a.id),result=simulate({...input,interventions:candidate});evaluated++
 if(result.weightedHours<best.weightedHours||(result.weightedHours===best.weightedHours&&(result.personHours<best.personHours||(result.personHours===best.personHours&&result.cost<best.cost)))){best=result;ids=candidate}
 }
 return {interventions:ids,result:best,evaluated,reason:'Exhaustive search of feasible intervention subsets; minimizes person-hours plus twice vulnerable person-hours, then disruption and cost.'}
}
