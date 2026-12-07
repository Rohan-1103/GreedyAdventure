export function usageCost(input:number|undefined,output:number|undefined,cached:number|undefined){
 if(input===undefined||output===undefined)return null;
 const cache=Math.max(0,Math.min(input,cached??0));return (((input-cache)*.33+cache*.17+output*.71)/1e6).toFixed(10);
}
/** One row per response across finish/error/abort lifecycle hooks. */
export function onceLog<T>(write:(values:T)=>Promise<void>){let pending:Promise<void>|undefined;return(values:T)=>pending??=(async()=>{await write(values);})();}
