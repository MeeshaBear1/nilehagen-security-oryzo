import{a as be}from"./chunk-WOT6VMZA.js";var Y={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var ce=e=>Math.min(1,Math.max(0,e)),z=(e,n,o)=>e+(n-e)*o,W=(e,n,o)=>[z(e[0],n[0],o),z(e[1],n[1],o),z(e[2],n[2],o)];function X(e,n,o=c=>c.at,t=c=>c.ease){let c=ce(n);if(c<=o(e[0]))return[e[0],e[0],0];for(let l=1;l<e.length;l++){let m=e[l-1],a=e[l];if(c<=o(a)){let r=o(a)>o(m)?(c-o(m))/(o(a)-o(m)):1;return[m,a,(Y[t(a)]??Y.linear)(r),l,r]}}let d=e[e.length-1];return[d,d,0]}function q(e,n,o,t){let c=e.length,d=m=>e[m].at,l=m=>d(m+1)-d(m);return t(e[n-1]).map((m,a)=>{let r=f=>t(e[f])[a],s=f=>l(f)>0?(r(f+1)-r(f))/l(f):0,h=f=>{if(f<=0||f>=c-1)return 0;let x=s(f-1),A=s(f);if(x*A<=0)return 0;let p=2*l(f)+l(f-1),S=l(f)+2*l(f-1);return(p+S)/(p/x+S/A)},y=l(n-1),v=o*o,g=v*o;return(2*g-3*v+1)*r(n-1)+(g-2*v+o)*y*h(n-1)+(3*v-2*g)*r(n)+(g-v)*y*h(n)})}function Ae(e,n){let[o,t,c,d,l]=X(e,n);return t.ease==="smooth"&&d?{pos:q(e,d,l,m=>m.pos),target:q(e,d,l,m=>m.target),fov:z(o.fov,t.fov,l)}:{pos:W(o.pos,t.pos,c),target:W(o.target,t.target,c),fov:z(o.fov,t.fov,c)}}function Le(e,n){let[o,t,c,d,l]=X(e,n),m=r=>r.rot??[0,0,0],a=e.some(r=>r.scale!=null)?r=>r.scale??1:null;return t.ease==="smooth"&&d?{pos:q(e,d,l,r=>r.pos),rot:q(e,d,l,m),scale:a&&z(a(o),a(t),l)}:{pos:W(o.pos,t.pos,c),rot:W(m(o),m(t),c),scale:a&&z(a(o),a(t),c)}}function _e(e,n){let o={};for(let[t,c]of Object.entries(e??{})){let[d,l,m]=X(c,n,a=>a[0],a=>a[2]);o[t]=z(d[1],l[1],m)}return o}var Q=(e,n)=>Array.isArray(e)||!e?e:n?e.narrow??e.wide:e.wide;function ze(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function le(e,n={}){let o=new URL(e.dataset.manifest,location.href),t=n.manifest??await(await fetch(o)).json(),c=e.dataset.stage||"stage",d=((window.__fathom??={}).stage??={})[c]={progress:0,camera:null,loaded:0,slots:t.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:t.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!ze())return e.classList.add("is-still"),d.state="still",{destroy(){}};let m=e.querySelector("canvas"),a,r,s,h,y,v,g,f=0,x=0,A=!1,p=!1,S=null,O,R=()=>typeof window.__fathom.hold=="number"?window.__fathom.hold:performance.now()/1e3,G=[],P=()=>innerWidth/Math.max(1,innerHeight)<(t.narrowBelow??.75),xe=()=>{let i=e.getBoundingClientRect(),u=i.height-innerHeight;return ce(u>0?-i.top/u:0)},oe=()=>{if(!r)return;let i=m.getBoundingClientRect();r.setPixelRatio(Math.min(devicePixelRatio||1,2)),r.setSize(Math.max(1,Math.round(i.width)),Math.max(1,Math.round(i.height)),!1),h.aspect=i.width/Math.max(1,i.height),h.updateProjectionMatrix(),T()},T=()=>{if(p)return;let i=xe(),u=P(),w=_e(t.mood,i);n.dom?.(i,w,u),e.dataset.progress=i.toFixed(4);for(let L of G)i>=L.after&&!L.started&&(L.started=!0,ye(L));if(!r){d.progress=i;return}let M=Ae(Q(t.camera,u),i);h.position.set(...M.pos),h.lookAt(...M.target),h.fov!==M.fov&&(h.fov=M.fov,h.updateProjectionMatrix());for(let[L,K]of Object.entries(t.tracks??{})){let V=s.getObjectByName(L);if(!V)continue;let N=Le(Q(K,u),i);V.position.set(...N.pos),V.rotation.set(...N.rot.map(Me=>Me*Math.PI/180)),N.scale&&V.scale.setScalar(N.scale)}w.key!=null&&(y.intensity=w.key),v&&w.rim!=null&&(v.intensity=w.rim),w.env!=null&&(s.environmentIntensity=w.env),g&&w.ambient!=null&&(g.intensity=w.ambient),n.frame?.({THREE:a,scene:s,camera:h,renderer:r,p:i,mood:w,narrow:u,root:e,key:y,rim:v,t:R()}),r.render(s,h);let b=r.info.memory;Object.assign(d,{progress:i,camera:M,drawn:d.drawn+1,geometries:b.geometries,textures:b.textures}),d.peakGeometries=Math.max(d.peakGeometries,b.geometries),d.peakTextures=Math.max(d.peakTextures,b.textures),e.classList.add("is-drawn")},re=(i,u)=>{u.name=i.id,i.position&&u.position.set(...i.position),i.rotation&&u.rotation.set(...i.rotation),i.scale!=null&&u.scale.setScalar(i.scale),s.add(u),d.loaded++,n.loaded?.({THREE:a,scene:s,renderer:r,manifest:t,root:e},i,u)},ye=i=>O.loadAsync(new URL(i.src,o).href).then(u=>{p||(re(i,u.scene),T())}).catch(u=>{d.error=String(u)}),ne=i=>{let u=new a.DirectionalLight(i.color??"#fff4e6",i.intensity??2);if(u.position.set(...i.pos),i.target&&u.target.position.set(...i.target),i.shadow&&t.shadows){u.castShadow=!0;let w=u.shadow.camera,M=i.shadow.box??4;Object.assign(w,{left:-M,right:M,top:M,bottom:-M,near:.1,far:i.shadow.far??40}),u.shadow.mapSize.set(i.shadow.size??2048,i.shadow.size??2048),u.shadow.radius=i.shadow.radius??6,u.shadow.bias=i.shadow.bias??-4e-4,u.shadow.normalBias=i.shadow.normalBias??.01}return s.add(u,u.target),u},Se=async()=>{a=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:i},{MeshoptDecoder:u},w]=await Promise.all([import("./chunk-AERRBXMA.js"),import("./chunk-LNJWIKR7.js"),t.env?import("./chunk-AIUZL3MW.js"):null]);if(p)return;r=new a.WebGLRenderer({canvas:m,antialias:!0,powerPreference:"high-performance"}),r.outputColorSpace=a.SRGBColorSpace,t.tone==="aces"&&(r.toneMapping=a.ACESFilmicToneMapping),t.tone==="neutral"&&(r.toneMapping=a.NeutralToneMapping),r.toneMappingExposure=t.exposure??1,t.shadows&&(r.shadowMap.enabled=!0,r.shadowMap.type=t.shadowType==="pcf"?a.PCFShadowMap:a.PCFSoftShadowMap),s=new a.Scene,t.background&&(s.background=new a.Color(t.background));let M={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...t.key};if(y=ne(M),t.rim&&(v=ne(t.rim)),t.ambient&&s.add(g=new a.HemisphereLight(t.ambient.sky,t.ambient.ground,t.ambient.intensity)),h=new a.PerspectiveCamera(Q(t.camera,P())[0].fov,1,.05,500),t.up&&h.up.set(...t.up),w){let b=await new w.HDRLoader().loadAsync(new URL(t.env,o).href),L=new a.PMREMGenerator(r);s.environment=L.fromEquirectangular(b).texture,s.environmentRotation.set(...(t.envRotation??[0,0,0]).map(K=>K*Math.PI/180)),b.dispose(),L.dispose()}O=new i,O.setMeshoptDecoder(u);for(let b of t.slots){if(b.after>0){G.push(b);continue}let L=await O.loadAsync(new URL(b.src,o).href);if(p)return;re(b,L.scene)}await n.setup?.({THREE:a,scene:s,renderer:r,camera:h,manifest:t,base:o,root:e}),d.state="live",e.classList.add("is-live"),oe(),$()},$=()=>{x=0,!(!t.idle||!r||!A||p)&&(T(),x=requestAnimationFrame($))},F=()=>{A&&!f&&!x&&(f=requestAnimationFrame(()=>{f=0,T()}))},ie=new IntersectionObserver(i=>{A=i.some(u=>u.isIntersecting),A&&!S&&(S=Se().catch(u=>{d.state="error",d.error=String(u),e.classList.add("is-still")})),A&&(F(),x||$())},{rootMargin:"100% 0px"});ie.observe(e);let se=new ResizeObserver(oe);return se.observe(m),addEventListener("scroll",F,{passive:!0}),addEventListener("resize",F),window.__fathom.redraw=T,{ready:()=>S,destroy(){if(p=!0,ie.disconnect(),se.disconnect(),removeEventListener("scroll",F),removeEventListener("resize",F),f&&cancelAnimationFrame(f),x&&cancelAnimationFrame(x),s?.traverse(i=>{i.geometry?.dispose();for(let u of[i.material].flat().filter(Boolean)){for(let w of Object.values(u))w?.isTexture&&w.dispose();u.dispose()}}),s?.environment?.dispose(),r){let i=r.info.memory;Object.assign(d,{geometries:i.geometries,textures:i.textures,state:"disposed"}),r.dispose(),r.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var ae={};be(ae,{dom:()=>Ge,frame:()=>Re,loaded:()=>Ue,setup:()=>je});var De=[.064,.069,.115],Ce=[.76,1.09,.8],fe=.09,j={depth:.5,layers:[[.6,12],[.4,7.3]],room:.9,drift:14,driftPeriod:19},Oe=e=>j.depth*j.layers.reduce((n,[o,t])=>n+o*(.5-.5*Math.cos(2*Math.PI*e/t)),0),I={},de=`uniform float cloud;
uniform float cloudRoom;
`,pe=null,_,k,U=null,he=[],ve=[],ge,H,E,D=null,B=null,ue=new WeakSet,ee=[],Pe=[...document.querySelectorAll("[data-seal-label]")],J=document.querySelector('[data-stage="seal"]'),C={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},ke={"face steel":.55,"turned steel":.7},me=[.22,.45],Be=.22,te={"cut steel":{color:.02,roughness:.6,specular:.06}},Te=["name","color","roughness","metalness","map","roughnessMap","metalnessMap","aoMap","aoMapIntensity","normalMap","normalScale","emissive","emissiveMap","emissiveIntensity","envMapIntensity","side","flatShading","userData"];function Fe(e,n){let o=new e.MeshPhysicalMaterial;for(let c of Te)n[c]!==void 0&&(o[c]=n[c]?.isColor||n[c]?.isVector2?n[c].clone():n[c]);o.anisotropy=ke[n.name]??0;let t=te[n.name];return t&&(o.color.setScalar(t.color),o.roughness=t.roughness,o.metalness=0,o.specularIntensity=t.specular),o}function Ie(e,n){let o=!!te[n.name];n.onBeforeCompile=t=>{Object.assign(t.uniforms,D),t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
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
uniform float cutMask;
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
    // Near the centre the lathe's circles grow smaller than the highlight itself, so the grain stops stretching it: the
    // turn fades out inside TURN_CORE of the axis, and its pole no longer pinches a bowtie into the numeral (reviews 7, 9).
    material.anisotropy *= smoothstep(${me[0].toFixed(3)}, ${me[1].toFixed(3)}, length(outward));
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
  }`).replace("#include <opaque_fragment>",`${o?"":`{
    // The light a matte surface here would take: the key by its angle and the window's shadow, the room and the
    // hemisphere, under the baked occlusion. The turned steel scatters SCATTER of it.
    float occ = 1.0;
#ifdef USE_AOMAP
    occ = ambientOcclusion;
#endif
    vec3 keyE = vec3(0.0);
#if NUM_DIR_LIGHTS > 0
    keyE = directionalLights[0].color * max(dot(geometryNormal, directionalLights[0].direction), 0.0) * (1.0 - 0.94 * plateShade());
#endif
    outgoingLight += ${Be.toFixed(3)} * diffuseColor.rgb * RECIPROCAL_PI * ((irradiance + iblIrradiance) * occ + keyE * mix(1.0, occ, 0.5));
  }`}
  // The letter check (build/review/letters.mjs) paints the cut red and the steel blue to find them on screen; blue, so
  // the green mat is never read as steel.
  if (cutMask > 0.5) outgoingLight = ${o?"vec3(1.0, 0.0, 0.0)":"vec3(0.0, 0.0, 1.0)"};
#include <opaque_fragment>`)},n.customProgramCacheKey=()=>o?"seal-steel-oxide-5":"seal-steel-scatter-3",n.needsUpdate=!0}function Ue({THREE:e,scene:n,renderer:o,manifest:t},c,d){let l=o.capabilities.getMaxAnisotropy();if(!D){D={shadeK:{value:1},shadeLine:{value:new e.Vector4(C.nx,C.nz,C.c,C.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},cutMask:{value:0},matTint:{value:new e.Vector3(...Ce)}};let a=t.key,r=new e.Vector3(...a.pos).sub(new e.Vector3(...a.target)).normalize();D.shadeSun.value.copy(r)}let m=new Map;d.traverse(a=>{a.isMesh&&(m.has(a.material)||m.set(a.material,Fe(e,a.material)),a.material=m.get(a.material))});for(let a of[...d.children]){if(!/^seal-\d$/.test(a.name))continue;let r=new e.Object3D;r.name=`${a.name}-pivot`,a.position.set(0,-.3/2,0),r.add(a),n.add(r),a.traverse(s=>{s.isMesh&&(s.castShadow=!0,s.material.shadowSide=e.DoubleSide)}),ee[+a.name.slice(5)-1]=r,a.name==="seal-3"&&(a.traverse(s=>{s.isMesh&&(s.material=s.material.clone(),te[s.material.name]||he.push([s.material,s.material.color.clone()]))}),U={face:a.getObjectByName("seal-3-face"),rewritten:a.getObjectByName("seal-3-face-rewritten")},U.rewritten.visible=!1),a.name==="seal-4"&&a.traverse(s=>{s.isMesh&&(s.material=s.material.clone(),ve.push([s.material,s.material.color.clone()]))}),a.traverse(s=>{if(!(!s.isMesh||ue.has(s.material))){for(let h of["roughnessMap","aoMap"])s.material[h]&&(s.material[h].anisotropy=l);Ie(e,s.material),ue.add(s.material)}})}}async function je({THREE:e,scene:n,renderer:o,manifest:t,base:c}){let d=new e.TextureLoader,l=t.photo,[m,a,r]=await Promise.all([d.loadAsync(l.mat),d.loadAsync(l.room),d.loadAsync(new URL(l.noise,c).href)]);for(let p of[m,a])p.colorSpace=e.SRGBColorSpace,p.anisotropy=o.capabilities.getMaxAnisotropy();r.minFilter=r.magFilter=e.NearestFilter,r.generateMipmaps=!1,r.wrapS=r.wrapT=e.RepeatWrapping;let s=new e.PlaneGeometry(...l.size).rotateX(-Math.PI/2);Object.assign(I,{cloud:{value:0},cloudRoom:{value:j.room}});let h=new e.MeshBasicMaterial({map:a,toneMapped:!1});h.onBeforeCompile=p=>{p.uniforms.blueNoise={value:r},Object.assign(p.uniforms,I),p.fragmentShader=`uniform sampler2D blueNoise;
`+de+p.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight *= 1.0 - cloudRoom * cloud;
#include <opaque_fragment>`).replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},k=new e.Mesh(s,h),k.position.set(4.4,-.004,-1.2),k.scale.set(1.7,1,1.7);let y=[.084,.917,.109,.922],v=128,g=new Uint8Array(v*v*4);for(let p=0;p<v;p++)for(let S=0;S<v;S++){let O=S/(v-1),R=1-p/(v-1),G=Math.min((O-y[0])*l.size[0],(y[1]-O)*l.size[0],(R-y[2])*l.size[1],(y[3]-R)*l.size[1]),P=Math.min(1,Math.max(0,G/.15));g.fill(Math.round(P*P*(3-2*P)*255),(p*v+S)*4,(p*v+S)*4+4)}let f=new e.DataTexture(g,v,v);f.magFilter=f.minFilter=e.LinearFilter,f.needsUpdate=!0,B={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(t.key.shadow?.box??4),(t.key.shadow?.far??40)-.1,t.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...De)},matShade:{value:new e.Vector4(C.nx,C.nz,C.c,C.pen)}};let x=new e.MeshLambertMaterial({map:m,alphaMap:f,toneMapped:!1,transparent:!0,depthWrite:!1});x.onBeforeCompile=p=>{Object.assign(p.uniforms,B,I),p.vertexShader=p.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vMatWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),p.fragmentShader=p.fragmentShader.replace("void main() {",`uniform float matBlur;
uniform float matLight;
uniform float matSearch;
${de}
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
  float r = max(1.5 / matShadowGeo.z, gap * ${fe.toFixed(3)} / matShadowGeo.x), lit = 0.0;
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
  float sun = matSun() * (1.0 - cloud);
  // In the photograph's window shadow there is no sun to take away.
  float open = 1.0 - smoothstep(-matShade.w, matShade.w, dot(matShade.xy, vMatWorld.xz) + matShade.z);
  // Contact occlusion round the seal's rim while it rests on the mat.
  float rimD = max(0.0, length(vMatWorld.xz - matAO.xy) - ${1 .toFixed(1)});
  float ao = 1.0 - matAO.z * (0.55 * exp(-rimD / 0.04) + 0.25 * exp(-rimD / 0.18));
  vec3 lit = mix(vec3(ao), (1.0 - matShare) * sun * mix(1.0, ao, 0.5) + matShare * ao, open);
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},_=new e.Mesh(s,x),_.position.set(l.center[0],-.002,l.center[1]),_.receiveShadow=!1,_.renderOrder=1,n.add(k,_);let A=(p,S)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(p).trim()||S);H=A("--accent","#f9ad26"),ge=H.clone().lerp(A("--fail","#ff9c8a"),.3).multiplyScalar(.82),E=n.background?.clone(),pe=n.environmentRotation.clone()}var Z=[0,0,0];function Re({THREE:e,scene:n,camera:o,renderer:t,mood:c,key:d,t:l=0}){if(!_)return;I.cloud.value=Oe(l),d.intensity*=1-I.cloud.value,n.environmentRotation.y=pe.y+j.drift*Math.PI/180*Math.sin(2*Math.PI*l/j.driftPeriod);let m=c.mat??0,a=c.drop??0,r=-.002-2.6*a;_.visible=m>.001,_.position.y=r,k.position.y=-.004-2.6*a,B.matBlur.value=c.blur??0,B.matLight.value=m,D.matBounce.value=m*(1-a),t.shadowMap.autoUpdate=_.visible,k.material.color.setScalar(c.room),E&&n.background.copy(E).multiplyScalar(c.room),D.shadeK.value=c.gobo??0,D.cutMask.value=window.__fathom?.cutMask?1:0,D.shadeY.value=r;let s=ee[0];if(s){let g=Math.max(0,s.position.y-.15-r-.002);B.matAO.value.set(s.position.x,s.position.z,Math.exp(-g/.08),0),B.matSearch.value=(g+.3+2)*fe+.02}let h=c.tamper??0;if(U){U.face.visible=h<.5,U.rewritten.visible=h>=.5;let g=c.lit??1;for(let[f,x]of he)f.color.copy(x).lerp(ge,h),f.emissive.copy(H).multiplyScalar(.015*h*g)}for(let[g,f]of ve)g.color.copy(f).multiplyScalar(1-.45*h);let y=new e.Vector3,v=new e.Vector3(0,1,0).applyQuaternion(o.quaternion);Z[0]=v.x,Z[1]=v.y,Z[2]=v.z,Pe.forEach((g,f)=>{let x=ee[f];if(!x){g.style.opacity="0";return}y.copy(x.position).addScaledVector(v,-1.18).project(o),g.style.transform=`translate(${((y.x+1)/2*innerWidth).toFixed(1)}px, ${((1-y.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`,g.style.opacity=""})}function Ge(e,n){if(J){for(let o of["hero","b1","b2","b3","labels","mat"])J.style.setProperty(`--${o}`,(n[o]??0).toFixed(3));J.classList.toggle("is-broken",(n.tamper??0)>=.5)}}var we=document.querySelector('[data-stage="seal"]');we&&(window.__sealStage=le(we,ae));
