import{a as fe}from"./chunk-WOT6VMZA.js";var R={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var re=e=>Math.min(1,Math.max(0,e)),O=(e,i,r)=>e+(i-e)*r,V=(e,i,r)=>[O(e[0],i[0],r),O(e[1],i[1],r),O(e[2],i[2],r)];function $(e,i,r=u=>u.at,t=u=>u.ease){let u=re(i);if(u<=r(e[0]))return[e[0],e[0],0];for(let c=1;c<e.length;c++){let m=e[c-1],a=e[c];if(u<=r(a)){let s=r(a)>r(m)?(u-r(m))/(r(a)-r(m)):1;return[m,a,(R[t(a)]??R.linear)(s),c,s]}}let d=e[e.length-1];return[d,d,0]}function U(e,i,r,t){let u=e.length,d=m=>e[m].at,c=m=>d(m+1)-d(m);return t(e[i-1]).map((m,a)=>{let s=f=>t(e[f])[a],n=f=>c(f)>0?(s(f+1)-s(f))/c(f):0,v=f=>{if(f<=0||f>=u-1)return 0;let z=n(f-1),b=n(f);if(z*b<=0)return 0;let h=2*c(f)+c(f-1),y=c(f)+2*c(f-1);return(h+y)/(h/z+y/b)},x=c(i-1),p=r*r,g=p*r;return(2*g-3*p+1)*s(i-1)+(g-2*p+r)*x*v(i-1)+(3*p-2*g)*s(i)+(g-p)*x*v(i)})}function he(e,i){let[r,t,u,d,c]=$(e,i);return t.ease==="smooth"&&d?{pos:U(e,d,c,m=>m.pos),target:U(e,d,c,m=>m.target),fov:O(r.fov,t.fov,c)}:{pos:V(r.pos,t.pos,u),target:V(r.target,t.target,u),fov:O(r.fov,t.fov,u)}}function ve(e,i){let[r,t,u,d,c]=$(e,i),m=a=>a.rot??[0,0,0];return t.ease==="smooth"&&d?{pos:U(e,d,c,a=>a.pos),rot:U(e,d,c,m)}:{pos:V(r.pos,t.pos,u),rot:V(m(r),m(t),u)}}function ge(e,i){let r={};for(let[t,u]of Object.entries(e??{})){let[d,c,m]=$(u,i,a=>a[0],a=>a[2]);r[t]=O(d[1],c[1],m)}return r}var q=(e,i)=>Array.isArray(e)||!e?e:i?e.narrow??e.wide:e.wide;function we(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function oe(e,i={}){let r=new URL(e.dataset.manifest,location.href),t=i.manifest??await(await fetch(r)).json(),u=e.dataset.stage||"stage",d=((window.__fathom??={}).stage??={})[u]={progress:0,camera:null,loaded:0,slots:t.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:t.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!we())return e.classList.add("is-still"),d.state="still",{destroy(){}};let m=e.querySelector("canvas"),a,s,n,v,x,p,g,f=0,z=!1,b=!1,h=null,y,k=[],F=()=>innerWidth/Math.max(1,innerHeight)<(t.narrowBelow??.75),W=()=>{let o=e.getBoundingClientRect(),l=o.height-innerHeight;return re(l>0?-o.top/l:0)},C=()=>{if(!s)return;let o=m.getBoundingClientRect();s.setPixelRatio(Math.min(devicePixelRatio||1,2)),s.setSize(Math.max(1,Math.round(o.width)),Math.max(1,Math.round(o.height)),!1),v.aspect=o.width/Math.max(1,o.height),v.updateProjectionMatrix(),T()},T=()=>{if(b)return;let o=W(),l=F(),w=ge(t.mood,o);i.dom?.(o,w,l),e.dataset.progress=o.toFixed(4);for(let A of k)o>=A.after&&!A.started&&(A.started=!0,me(A));if(!s){d.progress=o;return}let S=he(q(t.camera,l),o);v.position.set(...S.pos),v.lookAt(...S.target),v.fov!==S.fov&&(v.fov=S.fov,v.updateProjectionMatrix());for(let[A,I]of Object.entries(t.tracks??{})){let N=n.getObjectByName(A);if(!N)continue;let ae=ve(q(I,l),o);N.position.set(...ae.pos),N.rotation.set(...ae.rot.map(pe=>pe*Math.PI/180))}w.key!=null&&(x.intensity=w.key),p&&w.rim!=null&&(p.intensity=w.rim),w.env!=null&&(n.environmentIntensity=w.env),g&&w.ambient!=null&&(g.intensity=w.ambient),i.frame?.({THREE:a,scene:n,camera:v,renderer:s,p:o,mood:w,narrow:l,root:e,key:x,rim:p}),s.render(n,v);let M=s.info.memory;Object.assign(d,{progress:o,camera:S,drawn:d.drawn+1,geometries:M.geometries,textures:M.textures}),d.peakGeometries=Math.max(d.peakGeometries,M.geometries),d.peakTextures=Math.max(d.peakTextures,M.textures),e.classList.add("is-drawn")},H=(o,l)=>{l.name=o.id,o.position&&l.position.set(...o.position),o.rotation&&l.rotation.set(...o.rotation),o.scale!=null&&l.scale.setScalar(o.scale),n.add(l),d.loaded++,i.loaded?.({THREE:a,scene:n,renderer:s,manifest:t,root:e},o,l)},me=o=>y.loadAsync(new URL(o.src,r).href).then(l=>{b||(H(o,l.scene),T())}).catch(l=>{d.error=String(l)}),E=o=>{let l=new a.DirectionalLight(o.color??"#fff4e6",o.intensity??2);if(l.position.set(...o.pos),o.target&&l.target.position.set(...o.target),o.shadow&&t.shadows){l.castShadow=!0;let w=l.shadow.camera,S=o.shadow.box??4;Object.assign(w,{left:-S,right:S,top:S,bottom:-S,near:.1,far:o.shadow.far??40}),l.shadow.mapSize.set(o.shadow.size??2048,o.shadow.size??2048),l.shadow.radius=o.shadow.radius??6,l.shadow.bias=o.shadow.bias??-4e-4,l.shadow.normalBias=o.shadow.normalBias??.01}return n.add(l,l.target),l},ue=async()=>{a=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:o},{MeshoptDecoder:l},w]=await Promise.all([import("./chunk-AERRBXMA.js"),import("./chunk-LNJWIKR7.js"),t.env?import("./chunk-AIUZL3MW.js"):null]);if(b)return;s=new a.WebGLRenderer({canvas:m,antialias:!0,powerPreference:"high-performance"}),s.outputColorSpace=a.SRGBColorSpace,t.tone==="aces"&&(s.toneMapping=a.ACESFilmicToneMapping),t.tone==="neutral"&&(s.toneMapping=a.NeutralToneMapping),s.toneMappingExposure=t.exposure??1,t.shadows&&(s.shadowMap.enabled=!0,s.shadowMap.type=t.shadowType==="pcf"?a.PCFShadowMap:a.PCFSoftShadowMap),n=new a.Scene,t.background&&(n.background=new a.Color(t.background));let S={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...t.key};if(x=E(S),t.rim&&(p=E(t.rim)),t.ambient&&n.add(g=new a.HemisphereLight(t.ambient.sky,t.ambient.ground,t.ambient.intensity)),v=new a.PerspectiveCamera(q(t.camera,F())[0].fov,1,.05,500),t.up&&v.up.set(...t.up),w){let M=await new w.HDRLoader().loadAsync(new URL(t.env,r).href),A=new a.PMREMGenerator(s);n.environment=A.fromEquirectangular(M).texture,n.environmentRotation.set(...(t.envRotation??[0,0,0]).map(I=>I*Math.PI/180)),M.dispose(),A.dispose()}y=new o,y.setMeshoptDecoder(l);for(let M of t.slots){if(M.after>0){k.push(M);continue}let A=await y.loadAsync(new URL(M.src,r).href);if(b)return;H(M,A.scene)}await i.setup?.({THREE:a,scene:n,renderer:s,camera:v,manifest:t,base:r,root:e}),d.state="live",e.classList.add("is-live"),C()},j=()=>{z&&!f&&(f=requestAnimationFrame(()=>{f=0,T()}))},ee=new IntersectionObserver(o=>{z=o.some(l=>l.isIntersecting),z&&!h&&(h=ue().catch(l=>{d.state="error",d.error=String(l),e.classList.add("is-still")})),z&&j()},{rootMargin:"100% 0px"});ee.observe(e);let te=new ResizeObserver(C);return te.observe(m),addEventListener("scroll",j,{passive:!0}),addEventListener("resize",j),window.__fathom.redraw=T,{ready:()=>h,destroy(){if(b=!0,ee.disconnect(),te.disconnect(),removeEventListener("scroll",j),removeEventListener("resize",j),f&&cancelAnimationFrame(f),n?.traverse(o=>{o.geometry?.dispose();for(let l of[o.material].flat().filter(Boolean)){for(let w of Object.values(l))w?.isTexture&&w.dispose();l.dispose()}}),n?.environment?.dispose(),s){let o=s.info.memory;Object.assign(d,{geometries:o.geometries,textures:o.textures,state:"disposed"}),s.dispose(),s.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var Z={};fe(Z,{dom:()=>Ce,frame:()=>Be,loaded:()=>De,setup:()=>Le});var xe=[.064,.069,.115],ye=[.76,1.09,.8],ie=.09,D,_,G=null,se=[],ce=[],le,Q,X,B=null,P=null,ne=new WeakSet,J=[],Se=[...document.querySelectorAll("[data-seal-label]")],K=document.querySelector('[data-stage="seal"]'),L={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},Me={"face steel":.55,"turned steel":.7},be=["name","color","roughness","metalness","map","roughnessMap","metalnessMap","aoMap","aoMapIntensity","normalMap","normalScale","emissive","emissiveMap","emissiveIntensity","envMapIntensity","side","flatShading","userData"];function Ae(e,i){let r=new e.MeshPhysicalMaterial;for(let t of be)i[t]!==void 0&&(r[t]=i[t]?.isColor||i[t]?.isVector2?i[t].clone():i[t]);return r.anisotropy=Me[i.name],r}function ze(e,i){i.onBeforeCompile=r=>{Object.assign(r.uniforms,B),r.vertexShader=r.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vShadeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vTurnAxis = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));
vTurnCentre = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;`),r.fragmentShader=r.fragmentShader.replace("void main() {",`uniform float shadeK;
uniform vec4 shadeLine;
uniform vec3 shadeSun;
uniform float shadeY;
uniform float matBounce;
uniform vec3 matTint;
varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
// 0 in the sun, 1 in the window's shadow, for this point traced back to the mat along the sun's direction.
float plateShade() {
  vec2 g = vShadeWorld.xz - shadeSun.xz * ((vShadeWorld.y - shadeY) / max(shadeSun.y, 0.05));
  return shadeK * smoothstep(-shadeLine.w, shadeLine.w, dot(shadeLine.xy, g) + shadeLine.z);
}
void main() {`).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
#ifdef USE_ANISOTROPY
  {
    vec3 outward = -vViewPosition - vTurnCentre;
    outward -= vTurnAxis * dot(outward, vTurnAxis);
    vec3 around = cross(vTurnAxis, outward);
    around -= normal * dot(around, normal);
    float n = length(around);
    if (n > 1e-5) {
      material.anisotropyT = around / n;
      material.anisotropyB = cross(normal, material.anisotropyT);
    }
  }
#endif`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
  {
    float s = plateShade();
    reflectedLight.directDiffuse *= 1.0 - 0.94 * s;
    reflectedLight.directSpecular *= 1.0 - 0.94 * s;
    reflectedLight.indirectSpecular *= 1.0 - 0.62 * s;
    reflectedLight.indirectDiffuse *= 1.0 - 0.5 * s;
    vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    reflectedLight.indirectSpecular *= mix(vec3(1.0), matTint, matBounce * smoothstep(0.1, -0.5, rw.y));
  }`)},i.customProgramCacheKey=()=>"seal-steel-shade",i.needsUpdate=!0}function De({THREE:e,scene:i,renderer:r,manifest:t},u,d){let c=r.capabilities.getMaxAnisotropy();if(!B){B={shadeK:{value:1},shadeLine:{value:new e.Vector4(L.nx,L.nz,L.c,L.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},matTint:{value:new e.Vector3(...ye)}};let a=t.key,s=new e.Vector3(...a.pos).sub(new e.Vector3(...a.target)).normalize();B.shadeSun.value.copy(s)}let m=new Map;d.traverse(a=>{a.isMesh&&(m.has(a.material)||m.set(a.material,Ae(e,a.material)),a.material=m.get(a.material))});for(let a of[...d.children]){if(!/^seal-\d$/.test(a.name))continue;let s=new e.Object3D;s.name=`${a.name}-pivot`,a.position.set(0,-.3/2,0),s.add(a),i.add(s),a.traverse(n=>{n.isMesh&&(n.castShadow=!0,n.material.shadowSide=e.DoubleSide)}),J[+a.name.slice(5)-1]=s,a.name==="seal-3"&&(a.traverse(n=>{n.isMesh&&(n.material=n.material.clone(),se.push([n.material,n.material.color.clone()]))}),G={face:a.getObjectByName("seal-3-face"),rewritten:a.getObjectByName("seal-3-face-rewritten")},G.rewritten.visible=!1),a.name==="seal-4"&&a.traverse(n=>{n.isMesh&&(n.material=n.material.clone(),ce.push([n.material,n.material.color.clone()]))}),a.traverse(n=>{if(!(!n.isMesh||ne.has(n.material))){for(let v of["roughnessMap","aoMap"])n.material[v]&&(n.material[v].anisotropy=c);ze(e,n.material),ne.add(n.material)}})}}async function Le({THREE:e,scene:i,renderer:r,manifest:t,base:u}){let d=new e.TextureLoader,c=t.photo,[m,a,s]=await Promise.all([d.loadAsync(c.mat),d.loadAsync(c.room),d.loadAsync(new URL(c.noise,u).href)]);for(let h of[m,a])h.colorSpace=e.SRGBColorSpace,h.anisotropy=r.capabilities.getMaxAnisotropy();s.minFilter=s.magFilter=e.NearestFilter,s.generateMipmaps=!1,s.wrapS=s.wrapT=e.RepeatWrapping;let n=new e.PlaneGeometry(...c.size).rotateX(-Math.PI/2),v=new e.MeshBasicMaterial({map:a,toneMapped:!1});v.onBeforeCompile=h=>{h.uniforms.blueNoise={value:s},h.fragmentShader=`uniform sampler2D blueNoise;
`+h.fragmentShader.replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},_=new e.Mesh(n,v),_.position.set(4.4,-.004,-1.2),_.scale.set(1.7,1,1.7);let x=[.084,.917,.109,.922],p=128,g=new Uint8Array(p*p*4);for(let h=0;h<p;h++)for(let y=0;y<p;y++){let k=y/(p-1),F=1-h/(p-1),W=Math.min((k-x[0])*c.size[0],(x[1]-k)*c.size[0],(F-x[2])*c.size[1],(x[3]-F)*c.size[1]),C=Math.min(1,Math.max(0,W/.15));g.fill(Math.round(C*C*(3-2*C)*255),(h*p+y)*4,(h*p+y)*4+4)}let f=new e.DataTexture(g,p,p);f.magFilter=f.minFilter=e.LinearFilter,f.needsUpdate=!0,P={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(t.key.shadow?.box??4),(t.key.shadow?.far??40)-.1,t.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...xe)},matShade:{value:new e.Vector4(L.nx,L.nz,L.c,L.pen)}};let z=new e.MeshLambertMaterial({map:m,alphaMap:f,toneMapped:!1,transparent:!0,depthWrite:!1});z.onBeforeCompile=h=>{Object.assign(h.uniforms,P),h.vertexShader=h.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vMatWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),h.fragmentShader=h.fragmentShader.replace("void main() {",`uniform float matBlur;
uniform float matLight;
uniform float matSearch;
uniform vec3 matShadowGeo;
uniform vec4 matAO;
uniform vec3 matShare;
uniform vec4 matShade;
varying vec3 vMatWorld;
vec4 matSample(vec2 uv) {
  if (matBlur < 0.001) return texture2D(map, uv);
  float r = matBlur * 0.011, bias = matBlur * 3.2;
  vec4 s = texture2D(map, uv, bias);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398 + 0.3927;
    s += texture2D(map, uv + vec2(cos(a), sin(a) * 1.333) * r, bias);
  }
  return s / 9.0;
}
const vec2 matDisc[16] = vec2[](vec2(-0.94201624, -0.39906216), vec2(0.94558609, -0.76890725), vec2(-0.094184101, -0.92938870),
  vec2(0.34495938, 0.29387760), vec2(-0.91588581, 0.45771432), vec2(-0.81544232, -0.87912464), vec2(-0.38277543, 0.27676845),
  vec2(0.97484398, 0.75648379), vec2(0.44323325, -0.97511554), vec2(0.53742981, -0.47373420), vec2(-0.26496911, -0.41893023),
  vec2(0.79197514, 0.19090188), vec2(-0.24188840, 0.99706507), vec2(-0.81409955, 0.91437590), vec2(0.19984126, 0.78641367),
  vec2(0.14383161, -0.14100790));
// 1 where the key light reaches the mat, 0 under the seal; matShadowGeo is the shadow camera's width, depth and size.
float matSun() {
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  vec4 sc = vDirectionalShadowCoord[0];
  sc.xyz /= sc.w;
  sc.z += directionalLightShadows[0].shadowBias;
  if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0) return 1.0;
  float a = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  mat2 rot = mat2(cos(a), sin(a), -sin(a), cos(a));
  float search = matSearch / matShadowGeo.x, sum = 0.0, n = 0.0;
  for (int i = 0; i < 16; i++) {
    float d = unpackRGBAToDepth(texture2D(directionalShadowMap[0], sc.xy + rot * matDisc[i] * search));
    if (d < sc.z) { sum += d; n += 1.0; }
  }
  if (n < 0.5) return 1.0;
  float gap = (sc.z - sum / n) * matShadowGeo.y;
  float r = max(1.5 / matShadowGeo.z, gap * ${ie.toFixed(3)} / matShadowGeo.x), lit = 0.0;
  for (int i = 0; i < 16; i++) lit += step(sc.z, unpackRGBAToDepth(texture2D(directionalShadowMap[0], sc.xy + rot * matDisc[i] * r)));
  return lit / 16.0;
#else
  return 1.0;
#endif
}
void main() {
  vec4 matTex = vec4(1.0);`).replace("#include <map_fragment>",`#ifdef USE_MAP
  matTex = matSample(vMapUv);
#endif`).replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;",`
  float sun = matSun();
  // In the photograph's window shadow there is no sun to take away.
  float open = 1.0 - smoothstep(-matShade.w, matShade.w, dot(matShade.xy, vMatWorld.xz) + matShade.z);
  // Contact occlusion round the seal's rim while it rests on the mat.
  float rimD = max(0.0, length(vMatWorld.xz - matAO.xy) - ${1 .toFixed(1)});
  float ao = 1.0 - matAO.z * (0.55 * exp(-rimD / 0.04) + 0.25 * exp(-rimD / 0.18));
  vec3 lit = mix(vec3(ao), (1.0 - matShare) * sun * mix(1.0, ao, 0.5) + matShare * ao, open);
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},D=new e.Mesh(n,z),D.position.set(c.center[0],-.002,c.center[1]),D.receiveShadow=!1,D.renderOrder=1,i.add(_,D);let b=(h,y)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(h).trim()||y);Q=b("--accent","#f9ad26"),le=Q.clone().lerp(b("--fail","#ff9c8a"),.3).multiplyScalar(.82),X=i.background?.clone()}var Y=[0,0,0];function Be({THREE:e,scene:i,camera:r,renderer:t,mood:u,key:d}){if(!D)return;let c=u.mat??0,m=u.drop??0,a=-.002-2.6*m;D.visible=c>.001,D.position.y=a,_.position.y=-.004-2.6*m,P.matBlur.value=u.blur??0,P.matLight.value=c,B.matBounce.value=c*(1-m),t.shadowMap.autoUpdate=D.visible,_.material.color.setScalar(u.room),X&&i.background.copy(X).multiplyScalar(u.room),B.shadeK.value=u.gobo??0,B.shadeY.value=a;let s=J[0];if(s){let p=Math.max(0,s.position.y-.15-a-.002);P.matAO.value.set(s.position.x,s.position.z,Math.exp(-p/.08),0),P.matSearch.value=(p+.3+2)*ie+.02}let n=u.tamper??0;if(G){G.face.visible=n<.5,G.rewritten.visible=n>=.5;let p=u.lit??1;for(let[g,f]of se)g.color.copy(f).lerp(le,n),g.emissive.copy(Q).multiplyScalar(.015*n*p)}for(let[p,g]of ce)p.color.copy(g).multiplyScalar(1-.45*n);let v=new e.Vector3,x=new e.Vector3(0,1,0).applyQuaternion(r.quaternion);Y[0]=x.x,Y[1]=x.y,Y[2]=x.z,Se.forEach((p,g)=>{let f=J[g];if(!f){p.style.opacity="0";return}v.copy(f.position).addScaledVector(x,-1.18).project(r),p.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px, ${((1-v.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`,p.style.opacity=""})}function Ce(e,i){if(K){for(let r of["hero","b1","b2","b3","labels","mat"])K.style.setProperty(`--${r}`,(i[r]??0).toFixed(3));K.classList.toggle("is-broken",(i.tamper??0)>=.5)}}var de=document.querySelector('[data-stage="seal"]');de&&(window.__sealStage=oe(de,Z));
