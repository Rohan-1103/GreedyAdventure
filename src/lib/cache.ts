/** Bounded, expiring instance-local cache. Values are cloned to prevent caller mutation. */
export class TtlCache<T> {
 private items=new Map<string,{value:T;expires:number}>();
 constructor(private ttlMs:number,private capacity:number,private now=()=>Date.now()){}
 get(key:string):T|undefined{const entry=this.items.get(key);if(!entry)return undefined;if(entry.expires<=this.now()){this.items.delete(key);return undefined;}this.items.delete(key);this.items.set(key,entry);return structuredClone(entry.value);}
 set(key:string,value:T){this.items.delete(key);this.items.set(key,{value:structuredClone(value),expires:this.now()+this.ttlMs});while(this.items.size>this.capacity)this.items.delete(this.items.keys().next().value!);}
 clear(){this.items.clear();}
}
