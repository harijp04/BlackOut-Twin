import {handler} from '../src/lambda.ts'
const input={scenario:'storm',budget:6,interventions:[]}
for(const path of ['/health','/simulate','/optimize']){
 const r=await handler({rawPath:path,requestContext:{http:{method:path==='/health'?'GET':'POST'}},body:JSON.stringify(input)})
 const data=JSON.parse(r.body)
 console.log(path,r.statusCode,path==='/simulate'?{peakAffected:data.peakAffected,personHours:data.personHours,recoveryTime:data.recoveryTime}:path==='/optimize'?{interventions:data.interventions,personHours:data.result.personHours,evaluated:data.evaluated}:data)
 if(r.statusCode!==200)process.exitCode=1
}
