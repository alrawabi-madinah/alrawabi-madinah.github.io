// Louay Al Sharif mosque, after the A2 sheets of 27-12-2026 (sizes in metres, levels +3.66 +6.66 +7.26 +10.66 +19.38)
import * as THREE from 'three';
export const PLOT={mosque2:[[25.26,-24.65],[-.68,-27.44],[-4.79,-23.86],[-5.53,-1.8],[-.56,-1.25],[-.7,2.74],[24.24,5.42]],mosque1:[[-2.45,2.92],[1.14,5.64],[27.67,1.85],[24.54,-22.08],[-.25,-18.83],[.26,-14.86],[-4.69,-14.21]]};
const FIT={mosque2:[-.04807,295.827,77.3987],mosque1:[-.04319,-107.6052,-76.8405]};
export const at=(k,x,z)=>{const[a,u,v]=FIT[k],c=Math.cos(a),s=Math.sin(a);return[c*x-s*z+u,s*x+c*z+v]};
function lattice(){const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.lineCap='round';const L=(w,col)=>{g.strokeStyle=col;g.lineWidth=w;for(const[x,y]of[[0,0],[n,0],[0,n],[n,n],[n/2,n/2]]){for(let q=0;q<2;q++){g.save();g.translate(x,y);g.rotate(q*Math.PI/4);g.strokeRect(-62,-62,124,124);g.restore()}g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;g.moveTo(x+Math.cos(a)*66,y+Math.sin(a)*66);g.lineTo(x+Math.cos(a)*128,y+Math.sin(a)*128)}g.stroke()}};L(18,'#6d5138');L(10,'#a98057');return c}
export function materials(M){const t=new THREE.CanvasTexture(lattice());t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 M.mqS=new THREE.MeshStandardMaterial({color:0xe4d9c8,roughness:.88,map:M.plaster.map,normalMap:M.plaster.normalMap,normalScale:new THREE.Vector2(.35,.35)});
 M.mqL=new THREE.MeshStandardMaterial({map:t,alphaTest:.45,side:THREE.DoubleSide,roughness:.55,metalness:.25});
 M.mqB=new THREE.MeshStandardMaterial({color:0x9a8468,roughness:.75,emissive:0xffb765,emissiveIntensity:0});
 M.mqG=new THREE.MeshStandardMaterial({color:0x6a6258,roughness:.08,metalness:.35,envMapIntensity:.75,emissive:0xffc27c,emissiveIntensity:0});
 M.mqF=new THREE.MeshStandardMaterial({color:0xece0c8,roughness:.95,side:THREE.DoubleSide,emissive:0xffc98a,emissiveIntensity:0});
 M.mqW=new THREE.MeshStandardMaterial({color:0xfff0d4,emissive:0xffc071,emissiveIntensity:0,roughness:.6})}
export function mosque(k,{M,merge,mesh}){const G=new THREE.Group(),E=k=='mosque2',N=E?-12.67:-8.93,C=E?-17.19:-11.95,F=E?-23.86:-18.62,P={s:[],g:[],b:[],br:[],w:[],l:[]};
 const b=(q,x0,x1,y0,y1,z0,z1)=>{const g=new THREE.BoxGeometry(Math.abs(x1-x0),y1-y0,Math.abs(z1-z0)),u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;g.translate(cx,cy,cz);const s=q=='l'?1/.62:1;for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i))>.5,Y=Math.abs(n.getY(i))>.5;u.setXY(i,(X?p.getZ(i):p.getX(i))*s,(Y?p.getZ(i):p.getY(i))*s)}P[q].push(g)};
 // a: 'x' faces north/south (runs along x), 'z' faces east/west (runs along z); f = wall face, o = outward sign
 const f=(a,q,r0,r1,y0,y1,d0,d1)=>a=='x'?b(q,r0,r1,y0,y1,d0,d1):b(q,d0,d1,y0,y1,r0,r1);
 const wall=(a,r0,r1,y1,d0,d1,H)=>{let c=r0;for(const[h0,h1,t0,t1]of[...H].sort((p,q)=>p[0]-q[0])){if(h0>c)f(a,'s',c,h0,0,y1,d0,d1);if(t1<y1)f(a,'s',h0,h1,t1,y1,d0,d1);if(t0>0)f(a,'s',h0,h1,0,t0,d0,d1);c=h1}if(c<r1)f(a,'s',c,r1,0,y1,d0,d1)};
 const frame=(a,r0,r1,h0,h1,t,y,d,o,D=.25)=>{f(a,'s',r0,h0,0,y,d,d+o*D);f(a,'s',h1,r1,0,y,d,d+o*D);f(a,'s',h0,h1,t,y,d,d+o*D)};
 const lat=(a,r0,r1,y0,y1,d)=>{f(a,'l',r0,r1,y0,y1,d-.02,d+.02);for(const r of[r0,r1])f(a,'br',r-.03,r+.03,y0,y1,d-.04,d+.04);for(const y of[y0,y1])f(a,'br',r0,r1,y-.03,y+.03,d-.04,d+.04)};
 const glaz=(a,r0,r1,y0,y1,d,n)=>{f(a,'g',r0,r1,y0,y1,d-.02,d+.02);for(let i=0;i<=n;i++){const r=r0+(r1-r0)*i/n;f(a,'br',r-.035,r+.035,y0,y1,d-.06,d+.06)}for(const y of[y0+.03,2.44,y1-.03])f(a,'br',r0,r1,y-.035,y+.035,d-.06,d+.06)};
 // ---- prayer hall
 const cw=E?-6.65:-2.91,X0=-.09,X1=23.58,Z0=N-.155,Z1=.155;
 b('s',X0,X1,6.4,6.66,Z0,Z1);b('s',2.3,21.2,5.9,6.4,Z0+.2,Z1-.2);for(const[x,w]of[[X0,.22],[X1-.22,.22]])b('s',x,x+w,6.66,7.26,Z0,Z1);b('s',X0,X1,6.66,7.26,Z0,Z0+.22);b('s',X0,X1,6.66,7.26,Z1-.22,Z1);
 b('b',2.4,21.1,0,5.9,Z0+.4,Z1-.35);b('s',X0+.17,6.75,0,6.4,Z0,Z0+.33);b('s',X0+.17,6.9,0,6.4,cw-.16,cw+.16);b('s',2.2,2.4,0,6.4,Z0,cw);
 // qibla wall
 const sl=(x0,x1,a0,a1)=>[x0-9.66,x1-9.66,a0,a1],SS=[sl(13.15,13.65,.67,5.97),sl(14.35,14.85,.67,5.97),sl(15.57,16.07,.67,5.97),sl(26.66,27.18,.2,6.34),sl(27.98,28.5,.2,6.34),sl(29.17,29.68,.2,6.34)],se=[21.35,22.88,0,6.34],sw=[.57,2.08,0,6.37];
 wall('x',X0,X1,7.26,Z1-.33,Z1,E?[sw,...SS,se]:[...SS,se]);for(const q of SS){f('x','g',q[0],q[1],q[2],q[3],-.05,-.02);f('x','br',q[0],q[1],3.42,3.5,-.06,0);f('x','br',(q[0]+q[1])/2-.02,(q[0]+q[1])/2+.02,q[2],q[3],-.06,0)}
 for(const q of E?[sw,se]:[se]){lat('x',q[0],q[1],4.28,6.34,.02);f('x','br',q[0],q[1],4.16,4.28,-.1,.1)}
 // qibla block
 b('s',7.28,15.49,0,7.66,Z1-.1,3.37);for(const x of[9.26,11.17,13.06])b('s',x,x+.74,0,7.66,3.37,3.62);b('br',15.48,15.53,0,2.1,2.0,3.0);
 for(const[p,q]of[[2.24,7.2],[15.58,21.23]]){b('s',p,q,0,.3,.25,.95);b('br',p+.08,q-.08,.3,.32,.33,.87)}
 // west face
 const wz=E?[[-11.22,-7.74],[-3.87,-.4]]:[[-7.49,-4.0]],pz=E?[-7.44,-4.24]:[-3.7,-.5];
 {const H=wz.map(([p,q])=>[p+.5,q-.5,0,6.51]);H.push([pz[0]+.64,pz[1]-.5,0,4.96]);wall('z',Z0,Z1,7.26,X0,X0+.17,H);for(const[p,q]of wz){frame('z',p,q,p+.5,q-.5,6.51,7.26,X0,-1);lat('z',p+.5,q-.5,.04,6.51,X0-.04);if(q<cw)f('z','b',p+.5,q-.5,0,6.51,X0+.08,X0+.12)}
  frame('z',pz[0],pz[1],pz[0]+.64,pz[1]-.5,4.96,5.35,X0,-1,.42);glaz('z',pz[0]+1.01,pz[1]-.5,0,4.51,X0+.12,3);f('z','s',pz[0]+.64,pz[0]+1.01,0,4.96,X0,X0+.2);f('z','s',pz[0]+1.01,pz[1]-.5,4.51,4.96,X0,X0+.2)}
 glaz('z',cw+.16,-.2,0,5.9,2.3,E?6:3);
 // east arcade
 const ez=E?[[-12.06,-8.58],[-8.26,-4.78],[-4.56,-1.08]]:[[-8.33,-4.85],[-4.52,-1.05]];
 wall('z',Z0,Z1,7.26,X1-.17,X1,ez.map(([p,q])=>[p+.5,q-.5,0,6.51]));for(const[p,q]of ez){frame('z',p,q,p+.5,q-.5,6.51,7.26,X1,1);lat('z',p+.5,q-.5,4.45,6.51,X1+.02);f('z','w',p+.55,p+.6,.05,.09,X1+.3,X1+.34)}
 glaz('z',Z0+.35,-.2,0,5.9,21.23,E?8:6);b('s',20.95,21.4,0,6.4,Z0,Z0+.33);b('s',23.1,X1,0,6.4,Z0,Z0+.33);
 // courtyard front of the hall
 glaz('x',6.75,21.0,0,5.9,N,9);b('s',X0,X1,5.9,6.4,Z0,Z0+.2);b('br',5.05,6,0,2.2,Z0-.02,Z0+.02);
 // ---- service block
 const S0=F-.16,S1=C+.16,A0=.34,A1=23.38;b('s',A0,A1,0,6.66,S0,S1);for(const[p,q]of[[S0,S0+.2],[S1-.2,S1]])b('s',A0,A1,6.66,7.29,p,q);b('s',A1-.2,A1,6.66,7.29,S0,S1);
 b('s',A0,3.73,6.66,10.66,S0,S1);b('br',3.72,3.77,7.32,9.15,S1-1.58,S1-.62);
 for(const[p,q,l]of[[3.7,9.33,[[4.3,6.18],[6.89,8.78]]],[9.72,16.23,[[10.32,12.44],[13.69,15.68]]],[16.62,23.13,[[17.22,19.34],[20.59,22.58]]]]){frame('x',p,q,p+.6,q-.55,6.56,7.32,S0,-1,.27);for(const[u,v]of l){lat('x',u,v,.26,6.53,S0-.14);f('x','b',u,v,.26,6.53,S0-.03,S0-.005)}f('x','s',p+.6,q-.55,.0,.2,S0-.27,S0)}
 {const p=S0+.02,q=S1+.02,u=S0+.55,v=S1-.52;frame('z',p,q,u,v,6.68,7.3,A1,1,.27);const w=(v-u);for(const[a,c]of[[u,u+2.24],[v-2.23,v]]){lat('z',a,c,.5,6.66,A1+.14);f('z','b',a,c,.5,6.66,A1+.005,A1+.03)}f('z','s',u,v,0,.45,A1,A1+.27)}
 if(E){b('s',.3,24.3,0,.3,S0-.85,S0-.3);b('br',.4,24.2,.3,.32,S0-.78,S0-.36)}b('s',A1+.32,A1+.95,0,.3,S0-(E?.3:0),S1);b('br',A1+.4,A1+.87,.3,.32,S0,S1-.08);
 // small west door of the residence
 {const z0=E?-19.33:-14.09,p=z0,q=z0+1.62;frame('z',p-.43,q+.38,p,q,6.86,7.3,A0,-1,.25);lat('z',p+.25,q-.24,3.95,6.45,A0-.03);f('z','b',p+.25,q-.24,3.95,6.45,A0-.012,A0-.004);f('z','br',p+.32,q-.32,0,2.48,A0-.06,A0)}
 b('br',16.2,17.2,0,2.15,S1-.01,S1+.04);
 // ---- minaret: slotted base, square shaft with one fin on each side
 {const x0=E?-2.16:-.17,x1=E?.36:2.49,z0=E?-24.01:-.195,z1=E?-21.5:2.315;b('s',x0,x1,0,10.66,z0,z1);const X=E?-1.73:.26,Z=E?-23.56:.255,w=1.61,d=1.56,xm=X+w/2,zm=Z+d/2;b('s',X,X+w,10.66,19.38,Z,Z+d);
  const fin=(u0,u1,v0,v1)=>b('s',u0,u1,10.66,19.38,v0,v1);fin(X-.15,X,zm+.02,zm+.17);fin(X+w,X+w+.15,zm-.17,zm-.02);fin(xm-.17,xm-.02,Z-.15,Z);fin(xm+.02,xm+.17,Z+d,Z+d+.15);
  const y0=10.7,y1=19.3,t=.045;for(const q of[.0,.19]){b('w',X-.012,X,y0,y1,zm+q-t+.0,zm+q);b('w',X+w,X+w+.012,y0,y1,zm-.19+q,zm-.19+q+t);b('w',xm-.19+q,xm-.19+q+t,y0,y1,Z-.012,Z);b('w',xm+q-t,xm+q,y0,y1,Z+d,Z+d+.012)}
  for(const[u,v,h]of[[xm,z0-.006,0],[x0-.006,zm,1]])h?b('br',u,u+.01,.2,10.6,v-.075,v+.075):b('br',u-.075,u+.075,.2,10.6,v,v+.01);b('br',xm-.45,xm+.45,0,1.45,z1,z1+.02)}
 // courtyard canopy: hanging fabric strips
 {const n=E?3:2,z0=S1+.02,z1=Z0-.02,J=n*8,Q=[],I=[];let o=0;for(let i=0;i<15;i++){const x=1.35+i*1.45,x1=x+1.38;for(let j=0;j<=J;j++){const t=j/J,y=6.95-.72*Math.abs(Math.sin(t*n*Math.PI)),z=z0+(z1-z0)*t;Q.push(x,y,z,x1,y,z);if(j){const a=o+(j-1)*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}o+=(J+1)*2;b('br',x-.05,x-.02,6.93,6.97,z0,z1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));g.setIndex(I);g.computeVertexNormals();G.add(mesh(g,M.mqF,true,true))}
 const mt={s:M.mqS,g:M.mqG,b:M.mqB,br:M.bronze,w:M.mqW,l:M.mqL};for(const q in P)if(P[q].length){const e=mesh(merge(P[q]),mt[q],q!='w',q!='w');e.userData.k=q;G.add(e)}
 const[a,u,v]=FIT[k];G.position.set(u,.17,v);G.rotation.y=-a;return G}
// planting: date palms on the free edges, shrubs in the planters
export function planting(k){const E=k=='mosque2',o=[];for(const[x,z]of E?[[-3.4,-18.6],[-3.6,-13.8],[-3.6,-8.6],[-3.4,-3.6],[1.2,2.3],[4.8,2.6],[18.2,3.1],[21.8,3.9]]:[[-2.9,-11.6],[-2.5,-7.4],[-2,-3.2],[4.6,3.2],[17.8,1.9],[21.6,1.6],[25.7,-2.2]])o.push([...at(k,x,z),1,.92]);
 const s=(x,z)=>o.push([...at(k,x,z),0,.2]);for(const x of[2.9,4.5,6.3,16.6,18.4,20.1])if(E||x>3)s(x,.6);const S0=E?-24.02:-18.78;for(let i=0;i<4;i++)s(24.0,S0+.9+i*1.75);if(E)for(let i=0;i<9;i++)s(1.2+i*2.7,S0-.57);return o}
