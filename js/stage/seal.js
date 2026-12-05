import{a as _e}from"./chunk-WOT6VMZA.js";var Q={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var me=e=>Math.min(1,Math.max(0,e)),B=(e,r,o)=>e+(r-e)*o,$=(e,r,o)=>[B(e[0],r[0],o),B(e[1],r[1],o),B(e[2],r[2],o)];function H(e,r,o=c=>c.at,t=c=>c.ease){let c=me(r);if(c<=o(e[0]))return[e[0],e[0],0];for(let l=1;l<e.length;l++){let f=e[l-1],a=e[l];if(c<=o(a)){let s=o(a)>o(f)?(c-o(f))/(o(a)-o(f)):1;return[f,a,(Q[t(a)]??Q.linear)(s),l,s]}}let d=e[e.length-1];return[d,d,0]}function N(e,r,o,t){let c=e.length,d=f=>e[f].at,l=f=>d(f+1)-d(f);return t(e[r-1]).map((f,a)=>{let s=u=>t(e[u])[a],i=u=>l(u)>0?(s(u+1)-s(u))/l(u):0,h=u=>{if(u<=0||u>=c-1)return 0;let g=i(u-1),S=i(u);if(g*S<=0)return 0;let p=2*l(u)+l(u-1),M=l(u)+2*l(u-1);return(p+M)/(p/g+M/S)},x=l(r-1),v=o*o,y=v*o;return(2*y-3*v+1)*s(r-1)+(y-2*v+o)*x*h(r-1)+(3*v-2*y)*s(r)+(y-v)*x*h(r)})}function De(e,r){let[o,t,c,d,l]=H(e,r);return t.ease==="smooth"&&d?{pos:N(e,d,l,f=>f.pos),target:N(e,d,l,f=>f.target),fov:B(o.fov,t.fov,l)}:{pos:$(o.pos,t.pos,c),target:$(o.target,t.target,c),fov:B(o.fov,t.fov,c)}}function Fe(e,r){let[o,t,c,d,l]=H(e,r),f=a=>a.rot??[0,0,0];return t.ease==="smooth"&&d?{pos:N(e,d,l,a=>a.pos),rot:N(e,d,l,f)}:{pos:$(o.pos,t.pos,c),rot:$(f(o),f(t),c)}}function Oe(e,r){let o={};for(let[t,c]of Object.entries(e??{})){let[d,l,f]=H(c,r,a=>a[0],a=>a[2]);o[t]=B(d[1],l[1],f)}return o}var J=(e,r)=>Array.isArray(e)||!e?e:r?e.narrow??e.wide:e.wide;function Ce(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function ue(e,r={}){let o=new URL(e.dataset.manifest,location.href),t=r.manifest??await(await fetch(o)).json(),c=e.dataset.stage||"stage",d=((window.__fathom??={}).stage??={})[c]={progress:0,camera:null,loaded:0,slots:t.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:t.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!Ce())return e.classList.add("is-still"),d.state="still",{destroy(){}};let f=e.querySelector("canvas"),a,s,i,h,x,v,y,u=0,g=0,S=!1,p=!1,M=null,O,G=()=>typeof window.__fathom.hold=="number"?window.__fathom.hold:performance.now()/1e3,V=[],P=()=>innerWidth/Math.max(1,innerHeight)<(t.narrowBelow??.75),be=()=>{let n=e.getBoundingClientRect(),m=n.height-innerHeight;return me(m>0?-n.top/m:0)},ne=()=>{if(!s)return;let n=f.getBoundingClientRect();s.setPixelRatio(Math.min(devicePixelRatio||1,2)),s.setSize(Math.max(1,Math.round(n.width)),Math.max(1,Math.round(n.height)),!1),h.aspect=n.width/Math.max(1,n.height),h.updateProjectionMatrix(),I()},I=()=>{if(p)return;let n=be(),m=P(),w=Oe(t.mood,n);r.dom?.(n,w,m),e.dataset.progress=n.toFixed(4);for(let L of V)n>=L.after&&!L.started&&(L.started=!0,Ae(L));if(!s){d.progress=n;return}let b=De(J(t.camera,m),n);h.position.set(...b.pos),h.lookAt(...b.target),h.fov!==b.fov&&(h.fov=b.fov,h.updateProjectionMatrix());for(let[L,Y]of Object.entries(t.tracks??{})){let Z=i.getObjectByName(L);if(!Z)continue;let de=Fe(J(Y,m),n);Z.position.set(...de.pos),Z.rotation.set(...de.rot.map(ze=>ze*Math.PI/180))}w.key!=null&&(x.intensity=w.key),v&&w.rim!=null&&(v.intensity=w.rim),w.env!=null&&(i.environmentIntensity=w.env),y&&w.ambient!=null&&(y.intensity=w.ambient),r.frame?.({THREE:a,scene:i,camera:h,renderer:s,p:n,mood:w,narrow:m,root:e,key:x,rim:v,t:G()}),s.render(i,h);let A=s.info.memory;Object.assign(d,{progress:n,camera:b,drawn:d.drawn+1,geometries:A.geometries,textures:A.textures}),d.peakGeometries=Math.max(d.peakGeometries,A.geometries),d.peakTextures=Math.max(d.peakTextures,A.textures),e.classList.add("is-drawn")},ie=(n,m)=>{m.name=n.id,n.position&&m.position.set(...n.position),n.rotation&&m.rotation.set(...n.rotation),n.scale!=null&&m.scale.setScalar(n.scale),i.add(m),d.loaded++,r.loaded?.({THREE:a,scene:i,renderer:s,manifest:t,root:e},n,m)},Ae=n=>O.loadAsync(new URL(n.src,o).href).then(m=>{p||(ie(n,m.scene),I())}).catch(m=>{d.error=String(m)}),se=n=>{let m=new a.DirectionalLight(n.color??"#fff4e6",n.intensity??2);if(m.position.set(...n.pos),n.target&&m.target.position.set(...n.target),n.shadow&&t.shadows){m.castShadow=!0;let w=m.shadow.camera,b=n.shadow.box??4;Object.assign(w,{left:-b,right:b,top:b,bottom:-b,near:.1,far:n.shadow.far??40}),m.shadow.mapSize.set(n.shadow.size??2048,n.shadow.size??2048),m.shadow.radius=n.shadow.radius??6,m.shadow.bias=n.shadow.bias??-4e-4,m.shadow.normalBias=n.shadow.normalBias??.01}return i.add(m,m.target),m},Le=async()=>{a=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:n},{MeshoptDecoder:m},w]=await Promise.all([import("./chunk-AERRBXMA.js"),import("./chunk-LNJWIKR7.js"),t.env?import("./chunk-AIUZL3MW.js"):null]);if(p)return;s=new a.WebGLRenderer({canvas:f,antialias:!0,powerPreference:"high-performance"}),s.outputColorSpace=a.SRGBColorSpace,t.tone==="aces"&&(s.toneMapping=a.ACESFilmicToneMapping),t.tone==="neutral"&&(s.toneMapping=a.NeutralToneMapping),s.toneMappingExposure=t.exposure??1,t.shadows&&(s.shadowMap.enabled=!0,s.shadowMap.type=t.shadowType==="pcf"?a.PCFShadowMap:a.PCFSoftShadowMap),i=new a.Scene,t.background&&(i.background=new a.Color(t.background));let b={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...t.key};if(x=se(b),t.rim&&(v=se(t.rim)),t.ambient&&i.add(y=new a.HemisphereLight(t.ambient.sky,t.ambient.ground,t.ambient.intensity)),h=new a.PerspectiveCamera(J(t.camera,P())[0].fov,1,.05,500),t.up&&h.up.set(...t.up),w){let A=await new w.HDRLoader().loadAsync(new URL(t.env,o).href),L=new a.PMREMGenerator(s);i.environment=L.fromEquirectangular(A).texture,i.environmentRotation.set(...(t.envRotation??[0,0,0]).map(Y=>Y*Math.PI/180)),A.dispose(),L.dispose()}O=new n,O.setMeshoptDecoder(m);for(let A of t.slots){if(A.after>0){V.push(A);continue}let L=await O.loadAsync(new URL(A.src,o).href);if(p)return;ie(A,L.scene)}await r.setup?.({THREE:a,scene:i,renderer:s,camera:h,manifest:t,base:o,root:e}),d.state="live",e.classList.add("is-live"),ne(),X()},X=()=>{g=0,!(!t.idle||!s||!S||p)&&(I(),g=requestAnimationFrame(X))},j=()=>{S&&!u&&!g&&(u=requestAnimationFrame(()=>{u=0,I()}))},ce=new IntersectionObserver(n=>{S=n.some(m=>m.isIntersecting),S&&!M&&(M=Le().catch(m=>{d.state="error",d.error=String(m),e.classList.add("is-still")})),S&&(j(),g||X())},{rootMargin:"100% 0px"});ce.observe(e);let le=new ResizeObserver(ne);return le.observe(f),addEventListener("scroll",j,{passive:!0}),addEventListener("resize",j),window.__fathom.redraw=I,{ready:()=>M,destroy(){if(p=!0,ce.disconnect(),le.disconnect(),removeEventListener("scroll",j),removeEventListener("resize",j),u&&cancelAnimationFrame(u),g&&cancelAnimationFrame(g),i?.traverse(n=>{n.geometry?.dispose();for(let m of[n.material].flat().filter(Boolean)){for(let w of Object.values(m))w?.isTexture&&w.dispose();m.dispose()}}),i?.environment?.dispose(),s){let n=s.info.memory;Object.assign(d,{geometries:n.geometries,textures:n.textures,state:"disposed"}),s.dispose(),s.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var re={};_e(re,{dom:()=>$e,frame:()=>Ve,loaded:()=>Ue,setup:()=>Ge});var Pe=[.064,.069,.115],Be=[.76,1.09,.8],ge=.09,_={depth:.5,span:6,period:12,dir:[.93,.37],room:.9,drift:14,driftPeriod:19},T=[4.4,.3],R=_.dir.map(e=>e*2*Math.PI/_.span),Te=(e,r,o)=>_.depth*(.5-.5*Math.cos(R[0]*(e-T[0])+R[1]*(r-T[1])-2*Math.PI*o/_.period)),q={},fe=`uniform vec4 cloudW;
uniform float cloudRoom;
float cloudAt(vec2 p) { return cloudW.w * (0.5 - 0.5 * cos(dot(p, cloudW.xy) - cloudW.z)); }
`,we=null,z,W,U=null,xe=[],ye=[],Se,te,ae,D=null,k=null,pe=new WeakSet,K=[],We=[...document.querySelectorAll("[data-seal-label]")],E=document.querySelector('[data-stage="seal"]'),F={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},ke={"face steel":.55,"turned steel":.7,"cut steel":.55},he=[.06,.3],C={color:.4,fill:.1,gap:1.6,under:3,numeral:.26},oe={"cut steel":{color:.56,roughness:.27}},ve={color:.5,roughness:.36},Re=["name","color","roughness","metalness","map","roughnessMap","metalnessMap","aoMap","aoMapIntensity","normalMap","normalScale","emissive","emissiveMap","emissiveIntensity","envMapIntensity","side","flatShading","userData"];function Ie(e,r){let o=new e.MeshPhysicalMaterial;for(let c of Re)r[c]!==void 0&&(o[c]=r[c]?.isColor||r[c]?.isVector2?r[c].clone():r[c]);o.anisotropy=ke[r.name];let t=oe[r.name];return t&&(o.color.setScalar(t.color),o.roughness=t.roughness),o}function je(e,r){let o=!!oe[r.name];r.onBeforeCompile=t=>{Object.assign(t.uniforms,D),t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vShadeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vTurnAxis = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));
vTurnCentre = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace("void main() {",`uniform float shadeK;
uniform vec4 shadeLine;
uniform vec3 shadeSun;
uniform float shadeY;
uniform float matBounce;
uniform vec3 matTint;
uniform float floorFill;
varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
// 0 in the sun, 1 in the window's shadow, for this point traced back to the mat along the sun's direction.
float plateShade() {
  vec2 g = vShadeWorld.xz - shadeSun.xz * ((vShadeWorld.y - shadeY) / max(shadeSun.y, 0.05));
  return shadeK * smoothstep(-shadeLine.w, shadeLine.w, dot(shadeLine.xy, g) + shadeLine.z);
}
void main() {`).replace("#include <lights_physical_fragment>",`${o?`{
    float wall = smoothstep(0.4, 0.8, 1.0 - abs(dot(normal, vTurnAxis)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${ve.color.toFixed(3)}), wall);
    roughnessFactor = mix(roughnessFactor, ${ve.roughness.toFixed(3)}, wall);
  }`:""}
#include <lights_physical_fragment>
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
    // Near the centre the lathe's circles grow smaller than the highlight itself, so the grain stops stretching it: the
    // turn fades out inside TURN_CORE of the axis, and its pole no longer pinches a bowtie into the numeral (review 7).
    material.anisotropy *= smoothstep(${he[0].toFixed(3)}, ${he[1].toFixed(3)}, length(outward));
    material.alphaT = mix(pow2(material.roughness), 1.0, pow2(material.anisotropy));
  }
#endif`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
  {
    float s = plateShade();
    reflectedLight.directDiffuse *= 1.0 - 0.94 * s;
    reflectedLight.directSpecular *= 1.0 - 0.94 * s;
    reflectedLight.indirectSpecular *= 1.0 - 0.85 * s;
    reflectedLight.indirectDiffuse *= 1.0 - 0.5 * s;
    vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    reflectedLight.indirectSpecular *= mix(vec3(1.0), matTint, matBounce * smoothstep(0.1, -0.5, rw.y));
  }`).replace("#include <opaque_fragment>",`${o?`{
    float floorW = 1.0 - smoothstep(0.4, 0.8, 1.0 - abs(dot(normal, vTurnAxis)));
    float occ = 1.0;
#ifdef USE_AOMAP
    occ = ambientOcclusion;
#endif
    vec3 keyE = vec3(0.0);
#if NUM_DIR_LIGHTS > 0
    keyE = directionalLights[0].color * max(dot(geometryNormal, directionalLights[0].direction), 0.0) * (1.0 - 0.94 * plateShade());
#endif
    vec3 cut = vec3(${C.color.toFixed(3)}) * (RECIPROCAL_PI * ((irradiance + iblIrradiance) * occ + keyE * mix(1.0, occ, 0.5)) + floorFill * occ);
    float over = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)) * ${C.gap.toFixed(3)} / max(dot(cut, vec3(0.2126, 0.7152, 0.0722)), 1e-5);
    vec3 rad = -vViewPosition - vTurnCentre;
    rad -= vTurnAxis * dot(rad, vTurnAxis);
    cut = mix(cut, outgoingLight / ${C.under.toFixed(3)}, smoothstep(0.95, 1.05, over) * smoothstep(${C.numeral.toFixed(3)}, ${(C.numeral+.03).toFixed(3)}, length(rad)));
    outgoingLight = mix(outgoingLight, cut, floorW);
  }`:""}
#include <opaque_fragment>`)},r.customProgramCacheKey=()=>o?"seal-steel-shade-floor-3":"seal-steel-shade",r.needsUpdate=!0}function Ue({THREE:e,scene:r,renderer:o,manifest:t},c,d){let l=o.capabilities.getMaxAnisotropy();if(!D){D={shadeK:{value:1},shadeLine:{value:new e.Vector4(F.nx,F.nz,F.c,F.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},floorFill:{value:C.fill},matTint:{value:new e.Vector3(...Be)}};let a=t.key,s=new e.Vector3(...a.pos).sub(new e.Vector3(...a.target)).normalize();D.shadeSun.value.copy(s)}let f=new Map;d.traverse(a=>{a.isMesh&&(f.has(a.material)||f.set(a.material,Ie(e,a.material)),a.material=f.get(a.material))});for(let a of[...d.children]){if(!/^seal-\d$/.test(a.name))continue;let s=new e.Object3D;s.name=`${a.name}-pivot`,a.position.set(0,-.3/2,0),s.add(a),r.add(s),a.traverse(i=>{i.isMesh&&(i.castShadow=!0,i.material.shadowSide=e.DoubleSide)}),K[+a.name.slice(5)-1]=s,a.name==="seal-3"&&(a.traverse(i=>{i.isMesh&&(i.material=i.material.clone(),oe[i.material.name]||xe.push([i.material,i.material.color.clone()]))}),U={face:a.getObjectByName("seal-3-face"),rewritten:a.getObjectByName("seal-3-face-rewritten")},U.rewritten.visible=!1),a.name==="seal-4"&&a.traverse(i=>{i.isMesh&&(i.material=i.material.clone(),ye.push([i.material,i.material.color.clone()]))}),a.traverse(i=>{if(!(!i.isMesh||pe.has(i.material))){for(let h of["roughnessMap","aoMap"])i.material[h]&&(i.material[h].anisotropy=l);je(e,i.material),pe.add(i.material)}})}}async function Ge({THREE:e,scene:r,renderer:o,manifest:t,base:c}){let d=new e.TextureLoader,l=t.photo,[f,a,s]=await Promise.all([d.loadAsync(l.mat),d.loadAsync(l.room),d.loadAsync(new URL(l.noise,c).href)]);for(let p of[f,a])p.colorSpace=e.SRGBColorSpace,p.anisotropy=o.capabilities.getMaxAnisotropy();s.minFilter=s.magFilter=e.NearestFilter,s.generateMipmaps=!1,s.wrapS=s.wrapT=e.RepeatWrapping;let i=new e.PlaneGeometry(...l.size).rotateX(-Math.PI/2);Object.assign(q,{cloudW:{value:new e.Vector4(R[0],R[1],0,_.depth)},cloudRoom:{value:_.room}});let h=new e.MeshBasicMaterial({map:a,toneMapped:!1});h.onBeforeCompile=p=>{p.uniforms.blueNoise={value:s},Object.assign(p.uniforms,q),p.vertexShader=p.vertexShader.replace("void main() {",`varying vec2 vRoomXZ;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vRoomXZ = (modelMatrix * vec4(transformed, 1.0)).xz;`),p.fragmentShader=`uniform sampler2D blueNoise;
varying vec2 vRoomXZ;
`+fe+p.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight *= 1.0 - cloudRoom * cloudAt(vRoomXZ);
#include <opaque_fragment>`).replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},W=new e.Mesh(i,h),W.position.set(4.4,-.004,-1.2),W.scale.set(1.7,1,1.7);let x=[.084,.917,.109,.922],v=128,y=new Uint8Array(v*v*4);for(let p=0;p<v;p++)for(let M=0;M<v;M++){let O=M/(v-1),G=1-p/(v-1),V=Math.min((O-x[0])*l.size[0],(x[1]-O)*l.size[0],(G-x[2])*l.size[1],(x[3]-G)*l.size[1]),P=Math.min(1,Math.max(0,V/.15));y.fill(Math.round(P*P*(3-2*P)*255),(p*v+M)*4,(p*v+M)*4+4)}let u=new e.DataTexture(y,v,v);u.magFilter=u.minFilter=e.LinearFilter,u.needsUpdate=!0,k={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(t.key.shadow?.box??4),(t.key.shadow?.far??40)-.1,t.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...Pe)},matShade:{value:new e.Vector4(F.nx,F.nz,F.c,F.pen)}};let g=new e.MeshLambertMaterial({map:f,alphaMap:u,toneMapped:!1,transparent:!0,depthWrite:!1});g.onBeforeCompile=p=>{Object.assign(p.uniforms,k,q),p.vertexShader=p.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vMatWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),p.fragmentShader=p.fragmentShader.replace("void main() {",`uniform float matBlur;
uniform float matLight;
uniform float matSearch;
${fe}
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
  float r = max(1.5 / matShadowGeo.z, gap * ${ge.toFixed(3)} / matShadowGeo.x), lit = 0.0;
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
  float sun = matSun() * (1.0 - cloudAt(vMatWorld.xz));
  // In the photograph's window shadow there is no sun to take away.
  float open = 1.0 - smoothstep(-matShade.w, matShade.w, dot(matShade.xy, vMatWorld.xz) + matShade.z);
  // Contact occlusion round the seal's rim while it rests on the mat.
  float rimD = max(0.0, length(vMatWorld.xz - matAO.xy) - ${1 .toFixed(1)});
  float ao = 1.0 - matAO.z * (0.55 * exp(-rimD / 0.04) + 0.25 * exp(-rimD / 0.18));
  vec3 lit = mix(vec3(ao), (1.0 - matShare) * sun * mix(1.0, ao, 0.5) + matShare * ao, open);
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},z=new e.Mesh(i,g),z.position.set(l.center[0],-.002,l.center[1]),z.receiveShadow=!1,z.renderOrder=1,r.add(W,z);let S=(p,M)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(p).trim()||M);te=S("--accent","#f9ad26"),Se=te.clone().lerp(S("--fail","#ff9c8a"),.3).multiplyScalar(.82),ae=r.background?.clone(),we=r.environmentRotation.clone()}var ee=[0,0,0];function Ve({THREE:e,scene:r,camera:o,renderer:t,mood:c,key:d,t:l=0}){if(!z)return;q.cloudW.value.z=2*Math.PI*l/_.period+R[0]*T[0]+R[1]*T[1];let f=K[0]?.position;d.intensity*=1-Te(f?.x??T[0],f?.z??T[1],l),r.environmentRotation.y=we.y+_.drift*Math.PI/180*Math.sin(2*Math.PI*l/_.driftPeriod);let a=c.mat??0,s=c.drop??0,i=-.002-2.6*s;z.visible=a>.001,z.position.y=i,W.position.y=-.004-2.6*s,k.matBlur.value=c.blur??0,k.matLight.value=a,D.matBounce.value=a*(1-s),t.shadowMap.autoUpdate=z.visible,W.material.color.setScalar(c.room),ae&&r.background.copy(ae).multiplyScalar(c.room),D.shadeK.value=c.gobo??0,D.floorFill.value=C.fill*(c.lit??1),D.shadeY.value=i;let h=K[0];if(h){let u=Math.max(0,h.position.y-.15-i-.002);k.matAO.value.set(h.position.x,h.position.z,Math.exp(-u/.08),0),k.matSearch.value=(u+.3+2)*ge+.02}let x=c.tamper??0;if(U){U.face.visible=x<.5,U.rewritten.visible=x>=.5;let u=c.lit??1;for(let[g,S]of xe)g.color.copy(S).lerp(Se,x),g.emissive.copy(te).multiplyScalar(.015*x*u)}for(let[u,g]of ye)u.color.copy(g).multiplyScalar(1-.45*x);let v=new e.Vector3,y=new e.Vector3(0,1,0).applyQuaternion(o.quaternion);ee[0]=y.x,ee[1]=y.y,ee[2]=y.z,We.forEach((u,g)=>{let S=K[g];if(!S){u.style.opacity="0";return}v.copy(S.position).addScaledVector(y,-1.18).project(o),u.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px, ${((1-v.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`,u.style.opacity=""})}function $e(e,r){if(E){for(let o of["hero","b1","b2","b3","labels","mat"])E.style.setProperty(`--${o}`,(r[o]??0).toFixed(3));E.classList.toggle("is-broken",(r.tamper??0)>=.5)}}var Me=document.querySelector('[data-stage="seal"]');Me&&(window.__sealStage=ue(Me,re));
