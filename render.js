// Photo-style views. Each one was rendered once in 3D and split into light, shine and texture layers,
// so any part can be given a new finish right in the browser.
const VIEWDATA = {"house": {"w": 1600, "h": 860, "parts": ["roof", "siding", "trim", "door", "wframe", "column", "gutter", "down", "fascia", "drip", "pceil", "cport", "pframe", "french", "sdoor"], "spec": [0.07, 0.035, 0.04, 0.05, 0.05, 0.035, 0.06, 0.06, 0.045, 0.06, 0.05, 0.035, 0.05, 0.05, 0.05], "max": {"B": 1.2, "L": 1.6667215824127197, "G": 1.510109543800354}}, "kitchen": {"w": 1600, "h": 860, "parts": ["cab", "island", "ctop", "itop", "splash", "grout", "wall", "ceil", "floor", "itrim", "iframe", "hood", "range", "fridge", "pendant", "pull", "faucet"], "spec": [0.045, 0.045, 0.05, 0.05, 0.055, 0.01, 0.02, 0.01, 0.05, 0.04, 0.04, 0.25, 0.5, 0.5, 0.5, 0.5, 0.5], "max": {"B": 1.2, "L": 2.3895983695983887, "G": 3.8830723762512207}}};
const FINISH = { // finishes that are more than a flat color; everything else is treated as paint
  wood:['Natural cedar','Dark walnut','Natural oak','Hickory','Walnut','Butcher block','White oak','Natural hickory','Medium brown','Gray wash'],
  metal:['Stainless','Brushed brass','Bronze','Polished chrome'],
  marble:['Marble look','Soapstone'], granite:['Beige granite','Brown granite','Black granite'],
  fleck:['White quartz','Concrete gray','Polished concrete'], tile:['Slate tile','Cream tile']
};
const kindOf = (part,name) => { for (const k in FINISH) if (FINISH[k].includes(name)) return k==='tile'&&part!=='floor' ? 'paint' : k; return 'paint'; };
const LINEAR = Float32Array.from({length:256},(_,i)=>{const c=i/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});
const TONE = Uint8ClampedArray.from({length:4097},(_,i)=>{let x=(i/4096)**2*3*1.3;x=Math.min(1,x*(1+x*.12)/(1+x*.42)*1.1);return Math.round(255*(x<.0031308?x*12.92:1.055*x**(1/2.4)-.055))});
class HouseView {
  constructor(name){ this.name=name; this.d=VIEWDATA[name]; this.now={}; }
  load(){ return this.ready ??= this.read().catch(e=>{this.ready=null;throw e}); }
  async read(){
    const {w,h,parts}=this.d, N=w*h, cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const cx=cv.getContext('2d',{willReadFrequently:true}), get=async f=>{const im=new Image();im.src=`render-${this.name}-${f}`;await im.decode();cx.clearRect(0,0,w,h);cx.drawImage(im,0,0);return cx.getImageData(0,0,w,h).data};
    const [b,l,s,g,p,q]=[await get('base.webp'),await get('light.webp'),await get('shine.webp'),await get('wood.webp'),await get('parts.png'),await get('parts2.png')];
    const ve=await get('vein.webp'), fl=await get('fleck.webp'); for(let i=0;i<N*4;i+=4){g[i+1]=ve[i];g[i+2]=fl[i]} // kept apart so compression cannot mix them
    const lut=M=>Float32Array.from({length:256},(_,i)=>(i/255)**2.2*M);
    Object.assign(this,{b,l,s,g,p,q,lb:lut(this.d.max.B),ll:lut(this.d.max.L),ls:lut(this.d.max.G)});
    this.i1=new Uint8Array(N); this.i2=new Uint8Array(N); const n=new Uint32Array(parts.length);
    for(let i=0;i<N;i++){const a=this.i1[i]=Math.round(p[i*4]/13),c=this.i2[i]=Math.round(p[i*4+1]/13);if(a<n.length)n[a]++;if(c<n.length)n[c]++}
    this.px=[...n].map(k=>new Uint32Array(k)); n.fill(0);
    for(let i=0;i<N;i++){const a=this.i1[i],c=this.i2[i];if(a<n.length)this.px[a][n[a]++]=i;if(c<n.length)this.px[c][n[c]++]=i}
    this.out=new ImageData(w,h); this.look=parts.map(()=>null); this.fresh=true; return this;
  }
  // choices: {part:[hex,kind]}. Parts without a choice show as plain, unpainted white.
  set(choices){
    const {parts,spec}=this.d, todo=[];
    parts.forEach((p,i)=>{const c=choices[p]||['#dedbd4','paint'],key=c.join();if(this.look[i]?.key!==key){const n=parseInt(c[0].slice(1),16),rgb=[n>>16,n>>8&255,n&255].map(v=>LINEAR[v]);this.look[i]={key,k:c[1],rgb,s:c[1]==='metal'?rgb.map(v=>v*.9):Array(3).fill(Math.min(.07,spec[i]))};todo.push(i)}});
    if(this.fresh){this.fresh=false;const all=new Uint32Array(this.d.w*this.d.h);for(let i=0;i<all.length;i++)all[i]=i;this.shade(all)}
    else for(const i of todo)this.shade(this.px[i]);
    return this;
  }
  shade(list){
    const {b,l,s,g,p,q,lb,ll,ls,i1,i2,look}=this, o=this.out.data, np=look.length, acc=[0,0,0];
    const add=(L,j,w)=>{const wd=g[j]/255,ve=g[j+1]/255,sp=g[j+2]/255;
      for(let c=0;c<3;c++){let d=L.rgb[c];
        if(L.k==='wood'){const y=.2126*L.rgb[0]+.7152*L.rgb[1]+.0722*L.rgb[2];d=(d*.86+y*.14)*(.42+.95*wd)*(1+(c===0?.2:c===2?-.24:0)*(wd-.5))}
        else if(L.k==='marble')d*=1.12*(1-.42*ve); else if(L.k==='granite')d*=.45+1.15*sp; else if(L.k==='fleck')d*=.93+.13*sp; else if(L.k==='tile')d*=(.9+.2*sp)*(1-.45*ve); else if(L.k==='metal')d*=.25;
        acc[c]+=w*(ll[l[j+c]]*d+ls[s[j+c]]*L.s[c])}};
    for(let n=0;n<list.length;n++){const i=list[n],j=i*4;acc[0]=lb[b[j]];acc[1]=lb[b[j+1]];acc[2]=lb[b[j+2]];
      if(i1[i]<np)add(look[i1[i]],j,p[j+2]/255); if(i2[i]<np)add(look[i2[i]],j,q[j]/255);
      for(let c=0;c<3;c++)o[j+c]=TONE[Math.min(4096,Math.sqrt(acc[c]/3)*4096|0)]; o[j+3]=255}
  }
  draw(cv){ if(cv.width!==this.d.w){cv.width=this.d.w;cv.height=this.d.h} cv.getContext('2d').putImageData(this.out,0,0); }
  // The part under a tap, or the closest one within a fingertip.
  at(x,y,reach){ const {w,h}=this.d,np=this.look.length;let best=null,bd=reach*reach+1;x|=0;y|=0;
    for(let v=Math.max(0,y-reach);v<=Math.min(h-1,y+reach);v++)for(let u=Math.max(0,x-reach);u<=Math.min(w-1,x+reach);u++){const d=(u-x)**2+(v-y)**2,a=this.i1[v*w+u];if(a<np&&d<bd){bd=d;best=a}}
    return best===null?null:this.d.parts[best]; }
  outline(cv,part){ const {w,h}=this.d,k=this.d.parts.indexOf(part);cv.width=w;cv.height=h;if(k<0)return;const im=new ImageData(w,h),d=im.data,on=i=>this.i1[i]===k;
    for(const i of this.px[k]){if(!on(i))continue;const x=i%w;if(x>0&&x<w-1&&i>w&&i<w*(h-1)&&on(i-1)&&on(i+1)&&on(i-w)&&on(i+w))continue;
      for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const t=(i+v*w+u)*4;if(t>=0&&t<d.length){d[t]=d[t+1]=d[t+2]=255;d[t+3]=235}}}
    cv.getContext('2d').putImageData(im,0,0); }
}
const HOUSE = {ext:new HouseView('house'),kit:new HouseView('kitchen')};
