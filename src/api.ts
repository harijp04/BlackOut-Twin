import {simulate,optimize,type Input,type Result} from './engine.ts'
const base=(import.meta.env.VITE_AWS_API_URL??'').replace(/\/$/,'')
const isCloudGateway=()=>{try{const u=new URL(base);return u.protocol==='https:'&&/\.execute-api\.[a-z0-9-]+\.amazonaws\.com(?:\.cn)?$/.test(u.hostname)}catch{return false}}
async function request<T>(path:string,input:Input,fallback:()=>T):Promise<{data:T;source:'AWS Cloud Mode'|'Local Demo Mode'}>{
 if(base){try{const r=await fetch(base+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input),signal:AbortSignal.timeout(6000)});if(!r.ok)throw Error('API unavailable');return{data:await r.json(),source:isCloudGateway()?'AWS Cloud Mode':'Local Demo Mode'}}catch{}}
 return {data:fallback(),source:'Local Demo Mode'}
}
export const runSimulation=(input:Input)=>request<Result>('/simulate',input,()=>simulate(input))
export const runOptimizer=(input:Input)=>request('/optimize',input,()=>optimize(input))
