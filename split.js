/* Splits a song into the singer and the music. Spleeter by Deezer (MIT), run with ONNX Runtime Web (MIT). Runs off the main page so nothing freezes. */
importScripts('ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=self.location.href.replace(/[^/]*$/,'');
const N=4096,H=1024,F=1024,T=512,L2=12,rv=new Uint16Array(N),co=new Float32Array(N/2),si=new Float32Array(N/2),wn=new Float32Array(N);for(let i=0;i<N;i++){rv[i]=rv[i>>1]>>1|(i&1)<<(L2-1);wn[i]=.5-.5*Math.cos(2*Math.PI*i/N)}for(let i=0;i<N/2;i++){co[i]=Math.cos(2*Math.PI*i/N);si[i]=Math.sin(2*Math.PI*i/N)}
function fft(re,im){for(let i=0;i<N;i++){const j=rv[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}for(let s=2;s<=N;s*=2){const h=s/2,st=N/s;for(let a=0;a<N;a+=s)for(let k=0,t=0;k<h;k++,t+=st){const b=a+k+h,r=re[b]*co[t]+im[b]*si[t],q=im[b]*co[t]-re[b]*si[t];re[b]=re[a+k]-r;im[b]=im[a+k]-q;re[a+k]+=r;im[a+k]+=q}}}
async function file(u,w,a,z){const k='studio-split-1',c=await caches.open(k).catch(()=>null);let r=await c?.match(u);if(!r){r=await fetch(u);if(!r.ok)throw Error('model '+r.status);const n=+r.headers.get('content-length')||w,rd=r.body?.getReader();if(rd){const P=[];let g=0;for(;;){const{done,value}=await rd.read();if(done)break;P.push(value);g+=value.length;postMessage({p:a+(z-a)*Math.min(1,g/Math.max(n,w)),t:'load'})}r=new Response(new Blob(P))}await c?.put(u,r.clone()).catch(()=>{})}return new Uint8Array(await r.arrayBuffer())}
/* left and right travel through one transform, as its real and imaginary halves */
onmessage=async e=>{const{l,r}=e.data,n=l.length;try{
 const S=[];S.push(await ort.InferenceSession.create(await file('voice.onnx',19681017,0,.13),{executionProviders:['wasm'],graphOptimizationLevel:'all'}));S.push(await ort.InferenceSession.create(await file('music.onnx',19681024,.13,.26),{executionProviders:['wasm'],graphOptimizationLevel:'all'}));
 const fr=Math.ceil(n/H)+3,V=[new Float32Array(n),new Float32Array(n)],re=new Float32Array(N),im=new Float32Array(N),X=new Float32Array(2*T*F),sp=Array.from({length:T},()=>[new Float32Array(N),new Float32Array(N)]),OV=16;
 // neighbouring pieces overlap a little and are faded into each other
 const step=T-OV,K=Math.max(1,Math.ceil((fr-OV)/step));let keep=null;
 for(let c=0;c<K;c++){const t0=c*step;X.fill(0);for(let t=0;t<T;t++){const o=(t0+t-3)*H;const[R,I]=sp[t];let any=false;for(let i=0;i<N;i++){const j=o+i,w=wn[i];if(j>=0&&j<n){R[i]=l[j]*w;I[i]=r[j]*w;any=true}else R[i]=I[i]=0}if(any)fft(R,I);for(let k=0;k<F;k++){const q=(N-k)%N,a=(R[k]+R[q])/2,b=(I[k]-I[q])/2,d=(I[k]+I[q])/2,g=(R[q]-R[k])/2;X[t*F+k]=Math.hypot(a,b);X[(T+t)*F+k]=Math.hypot(d,g)}}
  const x=new ort.Tensor('float32',X,[2,1,T,F]),v=(await S[0].run({x})).y.data,m=(await S[1].run({x})).y.data,M=new Float32Array(2*T*F);for(let i=0;i<M.length;i++){const a=v[i]*v[i];M[i]=(a+5e-11)/(a+m[i]*m[i]+1e-10)}
  for(let t=0;t<T;t++){const g=t0+t;if(c<K-1&&t>=step)continue;const[R,I]=sp[t],o=(g-3)*H;for(const ch of[0,1]){const b=(ch*T+t)*F,kb=ch*OV*F+t*F,mix=c>0&&t<OV?(t+.5)/OV:1;let hi=0;for(let k=F-64;k<F;k++)hi+=M[b+k];hi/=64;
    for(let k=0;k<=N/2;k++){const q=(N-k)%N;let u=k<F?M[b+k]:hi;if(mix<1&&k<F)u=u*mix+keep[kb+k]*(1-mix);const a=ch?(I[k]+I[q])/2:(R[k]+R[q])/2,d=ch?(R[q]-R[k])/2:(I[k]-I[q])/2;
     // inverse by conjugate: both channels could share it, but their masks differ
     re[k]=a*u;im[k]=-d*u;if(k&&k<N/2){re[q]=a*u;im[q]=d*u}}
    fft(re,im);const out=V[ch];for(let i=0;i<N;i++){const j=o+i;if(j>=0&&j<n)out[j]+=re[i]*wn[i]/(N*1.5)}}}
  keep=new Float32Array(2*OV*F);for(const ch of[0,1])for(let t=0;t<OV;t++)keep.set(M.subarray((ch*T+step+t)*F,(ch*T+step+t+1)*F),(ch*OV+t)*F);
  postMessage({p:.26+.74*(c+1)/K,t:'split'})}
 for(const s of S)await s.release?.();postMessage({l:V[0],r:V[1]},[V[0].buffer,V[1].buffer])}catch(x){postMessage({err:String(x&&x.message||x)})}};
