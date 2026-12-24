// Saves jobs in this browser. One localStorage key per record, so two open tabs do not overwrite each other.
const PRE='ghc:', listeners=new Set(); let storeOK=true;
const mem={};
function readAll(){try{for(const k in mem)delete mem[k];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PRE))try{mem[k.slice(PRE.length)]=JSON.parse(localStorage.getItem(k))}catch{}}}catch{storeOK=false}}
function allPaths(job){return Object.keys(mem).filter(k=>k.startsWith('jobs/'+job+'/items/'))}
function put(path,d){if(d===null){localStorage.removeItem(PRE+path);delete mem[path]}else{localStorage.setItem(PRE+path,JSON.stringify(d));mem[path]=d}listeners.forEach(l=>path.startsWith(l.p+'/')&&l.go())}
const localDB={
  doc:p=>({set:async d=>put(p,d),delete:async()=>put(p,null)}),
  collection:p=>({onSnapshot(next){const l={p,on:true,go(){if(l.wait)return;l.wait=true;queueMicrotask(()=>{l.wait=false;if(!l.on)return;const n=p.split('/').length+1;
    next({docs:Object.keys(mem).filter(k=>k.startsWith(p+'/')&&k.split('/').length===n).sort().map(k=>({id:k.split('/').pop(),data:()=>mem[k]}))})})}};
    listeners.add(l);l.go();return()=>{l.on=false;listeners.delete(l)}}})};
readAll();
addEventListener('storage',e=>{if(e.key===null||e.key.startsWith(PRE)){readAll();listeners.forEach(l=>l.go())}});
try{localStorage.setItem('ghc-test','1');localStorage.removeItem('ghc-test')}catch{storeOK=false}
