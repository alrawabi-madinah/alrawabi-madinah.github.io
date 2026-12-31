// cars and people. Cars: sample_vehicle_launch, Autoware Foundation (Apache 2.0) and Car Concept, Khronos glTF Sample Assets (CC BY 4.0), reworked. 3D people: Microsoft Rocketbox (MIT). Photo people: supplied by the project team.
import * as THREE from 'three';
import {GLTFLoader} from './lib/jsm/loaders/GLTFLoader.js';
import {ph,texHook} from './scene.js';
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,get=u=>fetch(u).then(r=>r.json()),mob=matchMedia('(pointer:coarse)').matches;
const COL=['#f1efea','#1a1c1f','#8f9499','#cfc7b8','#5b1f22','#27364a'],NC=4;
// one material for every car: u = part (paint, glass, trim, chrome, lamps, tyre, rim ...), v = baked ambient occlusion
const PART=[['#ffffff',.36,.25],['#0a0d10',.04,0],['#121314',.55,0],['#c9cdd0',.16,1],['#dfe6ea',.08,.55],['#7c0b0e',.12,.1],['#141414',.86,0],['#b4b8bc',.26,1],['#060606',.95,0],['#8f989e',.05,1],['#2a2c2f',.32,.9],['#6d7073',.4,1]];
let CT=null;const carTex=()=>{if(CT)return CT;const n=16,a=new Uint8Array(n*n*4),b=new Uint8Array(n*n*4),c=new THREE.Color();for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=PART[Math.min(x,PART.length-1)],i=(y*n+x)*4,o=(y+.0)/(n-1);c.set(p[0]).multiplyScalar(o);c.convertLinearToSRGB();a.set([c.r*255,c.g*255,c.b*255,255],i);b.set([x?0:255,p[1]*255,p[2]*255,o*255],i)}
 const T=(d,s)=>{const t=new THREE.DataTexture(d,n,n);t.magFilter=t.minFilter=THREE.LinearFilter;if(s)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};return CT=[T(a,1),T(b,0)]};
export function carMat(col,hi=1){const[map,mr]=carTex(),m=new(hi&&!mob?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)({map,roughnessMap:mr,metalnessMap:mr,roughness:1,metalness:1,envMapIntensity:1.25});if(col)m.color=col;if(m.isMeshPhysicalMaterial){m.clearcoat=1;m.clearcoatRoughness=.04}
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','vec4 pq=texture2D(roughnessMap,vRoughnessMapUv);\n#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)\ndiffuseColor.rgb*=mix(vec3(1.),vColor.rgb,pq.r);\n#endif').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=pq.r;\n#endif').replace('#include <aomap_fragment>','reflectedLight.indirectSpecular*=pq.a;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=pq.a;\n#endif')};return m}
export class Cars{
 // list: {x,y,z,r,s,t(ype),c(olour),mv}
 constructor(g){this.g=g;this.L=[];this.T=[];this.k=0;this.ready=false}
 async load(){const G=await Promise.all([0,1,3].map(i=>get(`./f/car${i}.json`)));const N=this.L.length;
  const mat=[carMat(null,1),carMat(null,0)];G.forEach((o,i)=>{
   this.T.push(['h','m','l'].map((q,j)=>{const a=o[q],b=new THREE.BufferGeometry(),p=new Int16Array(b64(a.p)),f=new Float32Array(p.length);for(let k=0;k<p.length;k++)f[k]=p[k]/5000;b.setAttribute('position',new THREE.BufferAttribute(f,3));b.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b64(a.n)),3,true));b.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b64(a.u)),2,true));b.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(a.i)),1));
    const im=new THREE.InstancedMesh(b,mat[j&&1],N);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3).fill(1),3);im.count=0;im.frustumCulled=false;im.castShadow=im.receiveShadow=true;this.g.add(im);return im}))});this.T=[this.T[0],this.T[1],this.T[1],this.T[2]];this.cl=COL.map(c=>new THREE.Color(c));this.ready=true;this.k=0}
 update(cam,force){if(!this.ready)return;const d=new THREE.Object3D();for(const t of this.T)for(const m of t)m.count=0;const a=mob?10:24,b=mob?45:85;
  for(const c of this.L){if(c.s<.02)continue;const q=Math.hypot(c.x-cam.x,c.y-cam.y,c.z-cam.z),m=this.T[c.t][q<a?0:q<b?1:2],i=m.count++;d.position.set(c.x,c.y,c.z);d.rotation.y=c.r;d.scale.setScalar(c.s);d.updateMatrix();m.setMatrixAt(i,d.matrix);this.cl[c.c].toArray(m.instanceColor.array,i*3)}
  for(const t of this.T)for(const m of t){m.visible=m.count>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}
}
// ---------- photo people: upright cards that always face the viewer
export class Cards{
 constructor(g){this.g=g;this.day={value:new THREE.Color(1,1,1)};this.sun={value:new THREE.Vector2(0,1)}}
 async load(L){const A=await get('./f/ppl.json'),n=L.length;if(!n)return;this.A=A;const q=new THREE.PlaneGeometry(1,1).translate(0,.5,0),g=new THREE.InstancedBufferGeometry();g.index=q.index;g.setAttribute('aC',q.attributes.position);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));g.attributes.normal=q.attributes.normal;g.attributes.uv=q.attributes.uv;g.instanceCount=n;
  const P=new Float32Array(n*3),U=new Float32Array(n*2),S=new Float32Array(n*3);L.forEach((l,i)=>{const a=A[l.i],k=l.k||1;P.set([l.x,l.y,l.z],i*3);U.set([a[1],a[2]],i*2);S.set([a[3]*k,a[4]*k,l.f?-1:1],i*3)});g.setAttribute('aP',new THREE.InstancedBufferAttribute(P,3));g.setAttribute('aU',new THREE.InstancedBufferAttribute(U,2));g.setAttribute('aS',new THREE.InstancedBufferAttribute(S,3));
  const t=ph('ppl',1,true,'webp');t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=4;const m=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{}]),fog:true,vertexShader:`attribute vec3 aP;attribute vec3 aC;attribute vec2 aU;attribute vec3 aS;varying vec2 vU;varying float vD;
#include <fog_pars_vertex>
void main(){vU=vec2(aU.x+aU.y*(aS.z<0.?1.-uv.x:uv.x),uv.y*.964+.018);vec4 mvPosition=viewMatrix*vec4(aP+vec3(0.,aC.y*aS.y,0.),1.);vec3 r=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));mvPosition=viewMatrix*vec4(aP+r*aC.x*aS.x+vec3(0.,aC.y*aS.y,0.),1.);vD=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform sampler2D map;uniform vec3 day;varying vec2 vU;varying float vD;
#include <common>
#include <fog_pars_fragment>
void main(){vec4 c=texture2D(map,vU);if(c.a<.5||vD<.9)discard;gl_FragColor=vec4(c.rgb*day,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`});m.uniforms.map={value:t};m.uniforms.day=this.day;const o=new THREE.Mesh(g,m);o.frustumCulled=false;this.g.add(o);
  // sun shadow: same card turned square to the sun, drawn only into the shadow map
  const c=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));c.frustumCulled=false;c.castShadow=true;const dv=`attribute vec3 aP;attribute vec3 aC;attribute vec2 aU;attribute vec3 aS;uniform vec2 sn;varying vec2 vU;varying vec2 vHighPrecisionZW;void main(){vU=vec2(aU.x+aU.y*uv.x,uv.y*.964+.018);vec4 p=projectionMatrix*viewMatrix*vec4(aP+vec3(-sn.y,0.,sn.x)*aC.x*aS.x+vec3(0.,aC.y*aS.y,0.),1.);vHighPrecisionZW=p.zw;gl_Position=p;}`;
  c.customDepthMaterial=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:t},sn:this.sun},vertexShader:dv,fragmentShader:`#include <packing>
uniform sampler2D map;varying vec2 vU;varying vec2 vHighPrecisionZW;void main(){if(texture2D(map,vU).a<.5)discard;gl_FragColor=packDepthToRGBA(.5*vHighPrecisionZW.x/vHighPrecisionZW.y+.5);}`});c.onBeforeRender=()=>{};c.material.visible=true;this.g.add(c)}
}
// ---------- 3D people
const AV=['p0','p1','p2','p3','p4','p5','p6','p7'],SEX='mmmmfffm';const san=s=>THREE.PropertyBinding.sanitizeNodeName(s);
export class Crowd{
 constructor(g){this.g=g;this.W=[];this.t=0}
 async load(stat,walk,bodies){const LD=new GLTFLoader(),need=[...new Set([...stat,...walk].map(s=>s.a))],[an,...gl]=await Promise.all([get('./f/anim.json'),...need.map(i=>get(`./f/${AV[i]}.json`).then(o=>LD.parseAsync(b64(o.d),'')))]);this.G={};
  need.forEach((i,k)=>{const s=gl[k].scene;s.traverse(m=>{if(m.isMesh){const q=m.material;q.metalness=0;q.metalnessMap=null;q.envMapIntensity=.8;if(q.roughness<.4)q.roughness=.7;if(q.transparent){q.transparent=false;q.alphaTest=.35;q.side=THREE.DoubleSide}if(q.map)q.map.anisotropy=4;m.frustumCulled=false;m.castShadow=true;m.userData.noao=1}});this.G[i]={s,clip:this.clips(s,an[SEX[i]=='m'?'male':'female'])}});
  // static: pose once on the CPU, then instance
  const by={};for(const p of stat)(by[p.a+'|'+p.c+'|'+p.f]=by[p.a+'|'+p.c+'|'+p.f]||[]).push(p);const d=new THREE.Object3D();
  for(const k in by){const[a,c,f]=k.split('|'),o=this.G[a],mx=new THREE.AnimationMixer(o.s),ac=mx.clipAction(o.clip[c]);ac.play();mx.setTime(+f);o.s.updateMatrixWorld(true);const L=by[k];o.s.traverse(m=>{if(!m.isSkinnedMesh)return;const im=new THREE.InstancedMesh(this.bake(m),m.material,L.length);L.forEach((p,i)=>{d.position.set(p.x,p.y,p.z);d.rotation.y=p.r;d.scale.setScalar(p.s||1);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.userData.noao=1;this.g.add(im)});ac.stop();mx.uncacheRoot(o.s)}
  for(const w of walk){const o=this.G[w.a],s=this.clone(o.s),mx=new THREE.AnimationMixer(s),c=o.clip[w.st?'stroll':'walk'];const ac=mx.clipAction(c);ac.play();mx.setTime(Math.random()*2);this.g.add(s);s.scale.setScalar(w.s||1);this.W.push({...w,o:s,mx,v:c.sp*(w.s||1),d:Math.random(),dir:Math.random()<.5?1:-1})}}
 clips(s,A){const o={};const pel=s.getObjectByName(san('Bip01 Pelvis')),r0=pel.position.clone();for(const n in A){const a=A[n],q=new Int16Array(b64(a.q)),T=new Int16Array(b64(a.t)),N=a.n,ti=Float32Array.from({length:N},(_,i)=>i/a.f),tr=[];a.b.forEach((b,k)=>{if(!s.getObjectByName(san(b)))return;const v=new Float32Array(N*4);for(let i=0;i<N*4;i++)v[i]=q[k*N*4+i]/32767;tr.push(new THREE.QuaternionKeyframeTrack(san(b)+'.quaternion',ti,v))});
   const g=(i,j)=>T[i*3+j]/1e4,l=Math.hypot(g(0,0),g(0,1),g(0,2))||1,k=r0.length()/l,p=new Float32Array(N*3),up=[0,1,2].reduce((m,j)=>Math.abs(g(0,j))>Math.abs(g(0,m))?j:m,0);for(let i=0;i<N;i++)for(let j=0;j<3;j++){const tr_=(g(N-1,j)-g(0,j))*i/(N-1);p[i*3+j]=(j==up?g(i,j):(g(i,j)-g(0,j)-tr_))*k}tr.push(new THREE.VectorKeyframeTrack(san('Bip01 Pelvis')+'.position',ti,p));const c=new THREE.AnimationClip(n,(N-1)/a.f,tr);c.sp=a.sp?(a.sp.male||1):0;o[n]=c}return o}
 clone(src){const map=new Map(),c=src.clone(true);const w=(a,b)=>{map.set(a,b);a.children.forEach((x,i)=>w(x,b.children[i]))};w(src,c);c.traverse(m=>{if(m.isSkinnedMesh){let o;map.forEach((v,k)=>{if(v===m)o=k});m.skeleton=new THREE.Skeleton(o.skeleton.bones.map(b=>map.get(b)),o.skeleton.boneInverses);m.bindMatrix.copy(o.bindMatrix);m.bindMatrixInverse.copy(o.bindMatrixInverse)}});return c}
 bake(m){m.skeleton.update();const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,N=p.count,P=new Float32Array(N*3),Q=new Float32Array(N*3),M=new THREE.Matrix4(),B=new THREE.Matrix4(),v=new THREE.Vector3(),u=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),bm=m.skeleton.boneMatrices;
  for(let i=0;i<N;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.bindMatrix);u.fromBufferAttribute(n,i).transformDirection(m.bindMatrix);a.set(0,0,0);b.set(0,0,0);for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(!w)continue;M.fromArray(bm,si.getComponent(i,k)*16);const x=v.clone().applyMatrix4(M);a.addScaledVector(x,w);const y=u.clone().transformDirection(M);b.addScaledVector(y,w)}a.applyMatrix4(m.bindMatrixInverse).applyMatrix4(m.matrixWorld);b.transformDirection(m.bindMatrixInverse).transformDirection(m.matrixWorld);a.toArray(P,i*3);b.normalize().toArray(Q,i*3)}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute('normal',new THREE.BufferAttribute(Q,3));o.setAttribute('uv',g.attributes.uv);o.setIndex(g.index);return o}
 tick(dt,cam){let on=false;for(const w of this.W){w.d+=w.dir*w.v*dt/w.len;if(w.d>1){w.d=1;w.dir=-1}else if(w.d<0){w.d=0;w.dir=1}const x=w.p[0]+(w.q[0]-w.p[0])*w.d,z=w.p[1]+(w.q[1]-w.p[1])*w.d,near=Math.hypot(x-cam.x,cam.y,z-cam.z)<(mob?45:130);w.o.visible=near;if(!near)continue;on=true;w.o.position.set(x,.13,z);const t=Math.atan2((w.q[0]-w.p[0])*w.dir,(w.q[1]-w.p[1])*w.dir);let e=t-(w.r??t);e=Math.atan2(Math.sin(e),Math.cos(e));w.r=(w.r??t)+e*Math.min(1,dt*5);w.o.rotation.y=w.r;w.mx.update(dt)}return on}
}

// ---------- street trees: branch skeleton by ez-tree (MIT), leaves from a photographed spray, three levels of detail
export class Trees{
 // L: [x,y,z,rot,scale]
 constructor(g,L,trunk,leaf){Object.assign(this,{g,L,trunk,leaf});this.c=new THREE.Vector3(1e9,0,0)}
 async load(){const D=await get('./f/tree.json'),N=this.L.length,geo=o=>{const g=new THREE.BufferGeometry(),p=new Int16Array(b64(o.p)),u=new Uint16Array(b64(o.u)),c=new Uint8Array(b64(o.c)),C=new Uint8Array(c.length*3);c.forEach((v,i)=>C.fill(v,i*3,i*3+3));g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(p,v=>v/4000),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b64(o.n)),3,true));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(u,v=>v/65535*o.us),2));g.setAttribute('color',new THREE.BufferAttribute(C,3,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(o.i)),1));return g};
  this.T=D.map(d=>[0,1,2].map(j=>[geo(d.t[j]),geo(d.l[j])].map((g,k)=>{const m=new THREE.InstancedMesh(g,k?this.leaf:this.trunk,N);if(k)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3).fill(1),3);m.count=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;if(k)m.userData.noao=1;this.g.add(m);return m})));
  const o=new THREE.Object3D(),q=new THREE.Color();this.M=this.L.map((t,i)=>{o.position.set(t[0],t[1],t[2]);o.rotation.y=t[3];o.scale.set(t[4],t[4]*(.94+.14*((i*.618)%1)),t[4]);o.updateMatrix();return{m:o.matrix.clone(),v:i%D.length,c:q.setHSL(.17+.05*Math.sin(i*3.1),.16,.80+.14*Math.sin(i*1.7)).clone()}});this.c.x=1e9;this.ready=true}
 update(p,all){if(!this.ready||!all&&this.c.distanceToSquared(p)<9)return false;this.c.copy(p);const a=mob?14:30,b=mob?45:85;for(const v of this.T)for(const l of v)for(const m of l)m.count=0;
  this.L.forEach((t,i)=>{const d=Math.hypot(t[0]-p.x,p.y-3,t[2]-p.z),s=this.M[i],l=this.T[s.v][d<a?0:d<b?1:2];for(let k=0;k<2;k++){const m=l[k],n=m.count++;m.setMatrixAt(n,s.m);if(k)s.c.toArray(m.instanceColor.array,n*3)}});
  for(const v of this.T)for(const l of v)for(const m of l){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}return true}
}
