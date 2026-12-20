import {simulate,optimize,validate} from './engine.ts'
type Request={requestContext?:{http?:{method?:string;path?:string}}; rawPath?:string; body?:string;isBase64Encoded?:boolean}
export async function handler(event:Request){
 const method=event.requestContext?.http?.method,path=event.rawPath??event.requestContext?.http?.path
 const json=(statusCode:number,data:unknown)=>({statusCode,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(data)})
 if(method==='GET'&&path==='/health')return json(200,{status:'ok',engine:'BlackoutTwin',version:1})
 if(method!=='POST'||!['/simulate','/optimize'].includes(path??''))return json(404,{error:'Not found'})
 if(event.isBase64Encoded||!event.body||event.body.length>4096)return json(400,{error:'Invalid request body'})
 try{const input=validate(JSON.parse(event.body));return json(200,path==='/simulate'?simulate(input):optimize(input))}
 catch(e){return json(400,{error:e instanceof Error?e.message:'Invalid input'})}
}
