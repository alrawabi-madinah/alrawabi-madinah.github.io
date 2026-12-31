// the new houses: real façade pieces from the Revit model, triangulated here from their outlines
import * as THREE from 'three';
import { M, ph, tex } from './scene.js';
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const std=o=>new THREE.MeshStandardMaterial({roughness:.8,...o});
const flute=cv(128,16,(g,w,h)=>{for(let i=0;i<8;i++){const q=g.createLinearGradient(i*16,0,i*16+16,0);q.addColorStop(0,'#7e7462');q.addColorStop(.25,'#cbbfa8');q.addColorStop(.6,'#ded3bd');q.addColorStop(1,'#8b816d');g.fillStyle=q;g.fillRect(i*16,0,16,h)}});
const MT=()=>[
 std({color:0xf4eee2,roughness:.93,map:ph('x_plas_d',2.6),normalMap:ph('x_plas_n',2.6,false),normalScale:new THREE.Vector2(.5,.5)}),
 std({color:0xffffff,roughness:.7,map:ph('n_basalt',1)}),std({map:tex(flute,1/.9,1),roughness:.8}),std({color:0xfaf8f3,roughness:.8}),
 std({color:0x9a6b45,roughness:.55,map:ph('walnut_veneer_02_d',1.2)}),std({color:0x3a302a,roughness:.45,metalness:.5}),null,std({color:0xe9e1d2,roughness:1}),
 std({color:0xd3c8b8,roughness:.75}),std({color:0xe4e0d8,roughness:.85}),std({color:0xb88b4e,roughness:.35,metalness:.75}),M.lamp,
 std({color:0xffffff,roughness:.88,map:ph('n_stone',2.4)}),std({color:0xa56b47,roughness:.75})];
export async function load(S){
 const s=atob((await(await fetch('./sol.json?v=26')).json())[0]),by=new Uint8Array(s.length);for(let i=0;i<s.length;i++)by[i]=s.charCodeAt(i);const buf=by.buffer,dv=new DataView(buf),hl=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)));let o=4+hl;
 const U=new Uint16Array(buf,o,H.nu);o+=Math.ceil(H.nu*2/4)*4;const I=new Int16Array(buf,o,H.ni),mats=MT();if(mats[1].map)mats[1].map.repeat.set(1/4,1/3.36);
 // material 6 is glass: some rooms lit at night, some not
 const G=[...mats.map(m=>({m})),{m:M.lit},{m:M.glass}].map(g=>({...g,p:[],n:[],u:[],L:[]}));let a=0,b=0;const v2=(x,y)=>new THREE.Vector2(x,y);
 for(const[bi,ox,oz,cnt]of H.h)for(let k=0;k<cnt;k++){const f=U[a++],nl=U[a++],mi=f&127,fence=!!(f&128),hor=!!(f&256),ex=I[b++]/1e3,ey=I[b++]/1e3,ez=I[b++]/1e3,R=[];let z0=1e9,z1=-1e9;
  for(let l=0;l<nl;l++){const n=U[a++],r=[];for(let i=0;i<n;i++){const y=I[b+1]/1e3;r.push([ox+I[b]/1e3,y,oz+I[b+2]/1e3]);b+=3;z0=Math.min(z0,y);z1=Math.max(z1,y)}R.push(r)}
  const t=Math.hypot(ex,ey,ez)||1e-6,N=[ex/t,ey/t,ez/t],up=Math.abs(N[1])>.7,s=up?null:(q=>{const l=Math.hypot(N[0],N[2]);return[N[2]/l,0,-N[0]/l]})(),to=p=>up?v2(p[0],p[2]):v2(p[0]*s[0]+p[2]*s[2],p[1]);
  let gi=mi;if(mi==6){const h=Math.sin(R[0][0][0]*12.9+R[0][0][1]*7.7+R[0][0][2]*78.2)*43758.5;gi=h-Math.floor(h)<.5?14:15}
  const g=G[gi],st=g.p.length/3,Q=R.map(r=>r.map(to)),gl=mi==6;let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;for(const q of Q[0]){mnx=Math.min(mnx,q.x);mxx=Math.max(mxx,q.x);mny=Math.min(mny,q.y);mxy=Math.max(mxy,q.y)}
  const uv=q=>gl?[(q.x-mnx)/(mxx-mnx||1),(q.y-mny)/(mxy-mny||1)]:[q.x,q.y];
  const all=R.flat(),q2=Q.flat();let F;try{const c=Q[0].slice(),hs=Q.slice(1);F=THREE.ShapeUtils.triangulateShape(c,hs)}catch(e){F=[]}
  const tri=(P,uvs,n)=>{const[A,B,C]=P,cx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),cy=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),cz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);const o=cx*n[0]+cy*n[1]+cz*n[2]<0?[0,2,1]:[0,1,2];for(const i of o){g.p.push(...P[i]);g.n.push(...n);g.u.push(...uvs[i])}};
  const off=p=>[p[0]+ex,p[1]+ey,p[2]+ez],back=fence||hor||t>.35;
  for(const f of F){const P=f.map(i=>all[i]),u=f.map(i=>uv(q2[i]));tri(P.map(off),u,N);if(back)tri(P,u,[-N[0],-N[1],-N[2]])}
  // sides; the normal leaves the outline, or enters a hole
  if(!gl)R.forEach((r,ri)=>{const c=Q[ri];let ar=0;for(let i=0,j=c.length-1;i<c.length;j=i++)ar+=c[j].x*c[i].y-c[i].x*c[j].y;const sg=(ar>0?1:-1)*(ri?-1:1);
   for(let i=0;i<r.length;i++){const j=(i+1)%r.length,dx=c[j].x-c[i].x,dy=c[j].y-c[i].y,l=Math.hypot(dx,dy);if(l<.004)continue;const nx=dy/l*sg,ny=-dx/l*sg,n=up?[nx,0,ny]:[s[0]*nx,ny,s[2]*nx],A=r[i],B=r[j],C=off(B),D=off(A);tri([A,B,C],[[0,A[1]],[l,B[1]],[l,B[1]+t]],n);tri([A,C,D],[[0,A[1]],[l,B[1]+t],[0,A[1]+t]],n)}});
  g.L.push([bi,Math.min(z0,z0+ey),fence?1:0,st,g.p.length/3])}
 const O=[];for(const g of G){if(!g.p.length)continue;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));const n=g.p.length/3,m=new THREE.Mesh(q,g.m);q.setIndex(new THREE.BufferAttribute(new Uint32Array(n),1));m.castShadow=![5,6,7,10,11].includes(G.indexOf(g))&&G.indexOf(g)<14;m.receiveShadow=true;m.frustumCulled=false;S.add(m);O.push({m,L:g.L});g.p=g.n=g.u=null}
 return{O,show(on,ok,fences){for(const{m,L}of O){m.visible=on;if(!on)continue;const ix=m.geometry.index,A=ix.array;let n=0;for(const[b,z,f,s,e]of L)if((!f||fences)&&ok(b,z,f))for(let i=s;i<e;i++)A[n++]=i;ix.needsUpdate=true;m.geometry.setDrawRange(0,n)}}}}
