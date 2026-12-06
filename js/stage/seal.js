import{a as Ae}from"./chunk-WOT6VMZA.js";var E={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var ue=e=>Math.min(1,Math.max(0,e)),z=(e,r,o)=>e+(r-e)*o,K=(e,r,o)=>[z(e[0],r[0],o),z(e[1],r[1],o),z(e[2],r[2],o)];function ee(e,r,o=u=>u.at,t=u=>u.ease){let u=ue(r);if(u<=o(e[0]))return[e[0],e[0],0];for(let l=1;l<e.length;l++){let m=e[l-1],a=e[l];if(u<=o(a)){let n=o(a)>o(m)?(u-o(m))/(o(a)-o(m)):1;return[m,a,(E[t(a)]??E.linear)(n),l,n]}}let c=e[e.length-1];return[c,c,0]}function Y(e,r,o,t){let u=e.length,c=m=>e[m].at,l=m=>c(m+1)-c(m);return t(e[r-1]).map((m,a)=>{let n=f=>t(e[f])[a],s=f=>l(f)>0?(n(f+1)-n(f))/l(f):0,g=f=>{if(f<=0||f>=u-1)return 0;let S=s(f-1),v=s(f);if(S*v<=0)return 0;let w=2*l(f)+l(f-1),h=l(f)+2*l(f-1);return(w+h)/(w/S+h/v)},b=l(r-1),p=o*o,y=p*o;return(2*y-3*p+1)*n(r-1)+(y-2*p+o)*b*g(r-1)+(3*p-2*y)*n(r)+(y-p)*b*g(r)})}function Le(e,r){let[o,t,u,c,l]=ee(e,r);return t.ease==="smooth"&&c?{pos:Y(e,c,l,m=>m.pos),target:Y(e,c,l,m=>m.target),fov:z(o.fov,t.fov,l)}:{pos:K(o.pos,t.pos,u),target:K(o.target,t.target,u),fov:z(o.fov,t.fov,u)}}function Ce(e,r){let[o,t,u,c,l]=ee(e,r),m=n=>n.rot??[0,0,0],a=e.some(n=>n.scale!=null)?n=>n.scale??1:null;return t.ease==="smooth"&&c?{pos:Y(e,c,l,n=>n.pos),rot:Y(e,c,l,m),scale:a&&z(a(o),a(t),l)}:{pos:K(o.pos,t.pos,u),rot:K(m(o),m(t),u),scale:a&&z(a(o),a(t),u)}}function _e(e,r){let o={};for(let[t,u]of Object.entries(e??{})){let[c,l,m]=ee(u,r,a=>a[0],a=>a[2]);o[t]=z(c[1],l[1],m)}return o}var H=(e,r)=>Array.isArray(e)||!e?e:r?e.narrow??e.wide:e.wide;function De(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function me(e,r={}){let o=new URL(e.dataset.manifest,location.href),t=r.manifest??await(await fetch(o)).json(),u=e.dataset.stage||"stage",c=((window.__fathom??={}).stage??={})[u]={progress:0,camera:null,loaded:0,slots:t.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:t.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!De())return e.classList.add("is-still"),c.state="still",{destroy(){}};let m=e.querySelector("canvas"),a,n,s,g,b,p,y,f=0,S=0,v=!1,w=!1,h=null,M,N=()=>typeof window.__fathom.hold=="number"?window.__fathom.hold:performance.now()/1e3,G=[],W=()=>innerWidth/Math.max(1,innerHeight)<(t.narrowBelow??.75),U=()=>{let i=e.getBoundingClientRect(),d=i.height-innerHeight;return ue(d>0?-i.top/d:0)},ie=()=>{if(!n)return;let i=m.getBoundingClientRect();n.setPixelRatio(Math.min(devicePixelRatio||1,2)),n.setSize(Math.max(1,Math.round(i.width)),Math.max(1,Math.round(i.height)),!1),g.aspect=i.width/Math.max(1,i.height),g.updateProjectionMatrix(),I()},I=()=>{if(w)return;let i=U(),d=W(),x=_e(t.mood,i);r.dom?.(i,x,d),e.dataset.progress=i.toFixed(4);for(let C of G)i>=C.after&&!C.started&&(C.started=!0,Se(C));if(!n){c.progress=i;return}let A=Le(H(t.camera,d),i);g.position.set(...A.pos),g.lookAt(...A.target),g.fov!==A.fov&&(g.fov=A.fov,g.updateProjectionMatrix());for(let[C,Z]of Object.entries(t.tracks??{})){let $=s.getObjectByName(C);if(!$)continue;let q=Ce(H(Z,d),i);$.position.set(...q.pos),$.rotation.set(...q.rot.map(be=>be*Math.PI/180)),q.scale&&$.scale.setScalar(q.scale)}x.key!=null&&(b.intensity=x.key),p&&x.rim!=null&&(p.intensity=x.rim),x.env!=null&&(s.environmentIntensity=x.env),y&&x.ambient!=null&&(y.intensity=x.ambient),r.frame?.({THREE:a,scene:s,camera:g,renderer:n,p:i,mood:x,narrow:d,root:e,key:b,rim:p,t:N()}),n.render(s,g);let L=n.info.memory;Object.assign(c,{progress:i,camera:A,drawn:c.drawn+1,geometries:L.geometries,textures:L.textures}),c.peakGeometries=Math.max(c.peakGeometries,L.geometries),c.peakTextures=Math.max(c.peakTextures,L.textures),e.classList.add("is-drawn")},se=(i,d)=>{d.name=i.id,i.position&&d.position.set(...i.position),i.rotation&&d.rotation.set(...i.rotation),i.scale!=null&&d.scale.setScalar(i.scale),s.add(d),c.loaded++,r.loaded?.({THREE:a,scene:s,renderer:n,manifest:t,root:e},i,d)},Se=i=>M.loadAsync(new URL(i.src,o).href).then(d=>{w||(se(i,d.scene),I())}).catch(d=>{c.error=String(d)}),ce=i=>{let d=new a.DirectionalLight(i.color??"#fff4e6",i.intensity??2);if(d.position.set(...i.pos),i.target&&d.target.position.set(...i.target),i.shadow&&t.shadows){d.castShadow=!0;let x=d.shadow.camera,A=i.shadow.box??4;Object.assign(x,{left:-A,right:A,top:A,bottom:-A,near:.1,far:i.shadow.far??40}),d.shadow.mapSize.set(i.shadow.size??2048,i.shadow.size??2048),d.shadow.radius=i.shadow.radius??6,d.shadow.bias=i.shadow.bias??-4e-4,d.shadow.normalBias=i.shadow.normalBias??.01}return s.add(d,d.target),d},Me=async()=>{a=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:i},{MeshoptDecoder:d},x]=await Promise.all([import("./chunk-AERRBXMA.js"),import("./chunk-LNJWIKR7.js"),t.env?import("./chunk-AIUZL3MW.js"):null]);if(w)return;n=new a.WebGLRenderer({canvas:m,antialias:!0,powerPreference:"high-performance"}),n.outputColorSpace=a.SRGBColorSpace,t.tone==="aces"&&(n.toneMapping=a.ACESFilmicToneMapping),t.tone==="neutral"&&(n.toneMapping=a.NeutralToneMapping),n.toneMappingExposure=t.exposure??1,t.shadows&&(n.shadowMap.enabled=!0,n.shadowMap.type=t.shadowType==="pcf"?a.PCFShadowMap:a.PCFSoftShadowMap),s=new a.Scene,t.background&&(s.background=new a.Color(t.background));let A={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...t.key};if(b=ce(A),t.rim&&(p=ce(t.rim)),t.ambient&&s.add(y=new a.HemisphereLight(t.ambient.sky,t.ambient.ground,t.ambient.intensity)),g=new a.PerspectiveCamera(H(t.camera,W())[0].fov,1,.05,500),t.up&&g.up.set(...t.up),x){let L=await new x.HDRLoader().loadAsync(new URL(t.env,o).href),C=new a.PMREMGenerator(n);s.environment=C.fromEquirectangular(L).texture,s.environmentRotation.set(...(t.envRotation??[0,0,0]).map(Z=>Z*Math.PI/180)),L.dispose(),C.dispose()}M=new i,M.setMeshoptDecoder(d);for(let L of t.slots){if(L.after>0){G.push(L);continue}let C=await M.loadAsync(new URL(L.src,o).href);if(w)return;se(L,C.scene)}await r.setup?.({THREE:a,scene:s,renderer:n,camera:g,manifest:t,base:o,root:e}),c.state="live",e.classList.add("is-live"),ie(),J()},J=()=>{S=0,!(!t.idle||!n||!v||w)&&(I(),S=requestAnimationFrame(J))},j=()=>{v&&!f&&!S&&(f=requestAnimationFrame(()=>{f=0,I()}))},le=new IntersectionObserver(i=>{v=i.some(d=>d.isIntersecting),v&&!h&&(h=Me().catch(d=>{c.state="error",c.error=String(d),e.classList.add("is-still")})),v&&(j(),S||J())},{rootMargin:"100% 0px"});le.observe(e);let de=new ResizeObserver(ie);return de.observe(m),addEventListener("scroll",j,{passive:!0}),addEventListener("resize",j),window.__fathom.redraw=I,{ready:()=>h,destroy(){if(w=!0,le.disconnect(),de.disconnect(),removeEventListener("scroll",j),removeEventListener("resize",j),f&&cancelAnimationFrame(f),S&&cancelAnimationFrame(S),s?.traverse(i=>{i.geometry?.dispose();for(let d of[i.material].flat().filter(Boolean)){for(let x of Object.values(d))x?.isTexture&&x.dispose();d.dispose()}}),s?.environment?.dispose(),n){let i=n.info.memory;Object.assign(c,{geometries:i.geometries,textures:i.textures,state:"disposed"}),n.dispose(),n.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var ne={};Ae(ne,{dom:()=>Ke,frame:()=>qe,loaded:()=>We,setup:()=>$e});var ze=[.064,.069,.115],Oe=[.76,1.09,.8],ge=.09,V={depth:.5,layers:[[.6,12],[.4,7.3]],room:.9,drift:14,driftPeriod:19},Be=e=>V.depth*V.layers.reduce((r,[o,t])=>r+o*(.5-.5*Math.cos(2*Math.PI*e/t)),0),P={},he=`uniform float cloud;
uniform float cloudRoom;
`,ve=null,D,T,R=null,we=[],xe=[],Q,X,k,_=null,F=null,B=null,ke={value:0},Pe=.015,fe=new WeakSet,oe=[],Te=[...document.querySelectorAll("[data-seal-label]")],te=document.querySelector('[data-stage="seal"]'),O={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},Fe={"face steel":.45,"turned steel":.7},pe=[.56,.606],Ge=.6,Ue=.606,Ie=0,je=.22,re={"cut steel":{color:.02,roughness:.6,specular:.06}},Re=["name","color","roughness","metalness","map","roughnessMap","metalnessMap","aoMap","aoMapIntensity","normalMap","normalScale","emissive","emissiveMap","emissiveIntensity","envMapIntensity","side","flatShading","userData"];function Ve(e,r){let o=new e.MeshPhysicalMaterial;for(let u of Re)r[u]!==void 0&&(o[u]=r[u]?.isColor||r[u]?.isVector2?r[u].clone():r[u]);o.anisotropy=Fe[r.name]??0;let t=re[r.name];return t&&(o.color.setScalar(t.color),o.roughness=t.roughness,o.metalness=0,o.specularIntensity=t.specular),o}function Ne(e,r){let o=!!re[r.name];r.onBeforeCompile=t=>{Object.assign(t.uniforms,_),t.uniforms.temper=r.userData.temper??ke,t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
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
uniform float temper;
uniform vec3 temperCore;
uniform vec3 temperEdge;
varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
// 0 in the sun, 1 in the window's shadow, for this point traced back to the mat along the sun's direction.
float plateShade() {
  vec2 g = vShadeWorld.xz - shadeSun.xz * ((vShadeWorld.y - shadeY) / max(shadeSun.y, 0.05));
  return shadeK * smoothstep(-shadeLine.w, shadeLine.w, dot(shadeLine.xy, g) + shadeLine.z);
}
void main() {`).replace("#include <lights_physical_fragment>",`{
    // Entry 3 tempered from where the rewrite struck: amber bronze at the centre, straw further out, and the rim still
    // steel, the way heat spreads through a disc and colours its oxide by how hot each ring ran (review 11, finding 2).
    vec3 fromAxis = -vViewPosition - vTurnCentre;
    fromAxis -= vTurnAxis * dot(fromAxis, vTurnAxis);
    float ring = clamp(length(fromAxis), 0.0, 1.0);
    // From round 25 the heat spreads through the hold: the face turns at temper 0.5, and from there the coloured front
    // runs out from the struck centre to the rim by temper 1 (p 1), so the chain keeps changing while it stands.
    // From round 29 the heat comes up with the break, between temper 0.42 and 0.56 (p 0.69 to about 0.71), and over most
    // of the face at once, where round 28's spot at the centre left the face cold grey under a caption reading BROKEN
    // (review 18, finding 4); the front still runs on to the rim through the hold.
    float front = mix(0.8, 1.06, clamp(temper * 2.0 - 1.0, 0.0, 1.0));
    vec3 oxide = mix(temperCore, temperEdge, smoothstep(0.2 * front, 0.8 * front, ring));
    diffuseColor.rgb = mix(diffuseColor.rgb, oxide, smoothstep(0.42, 0.56, temper) * (1.0 - 0.85 * smoothstep(front - 0.32, front, ring)));
  }
#include <lights_physical_fragment>
#ifdef USE_ANISOTROPY
  {
    // The face's own straight grain, along its texture's tangent, before the lathe's circles replace it on the rings.
    vec3 linT = material.anisotropyT, linB = material.anisotropyB;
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
    float turned = smoothstep(${pe[0].toFixed(3)}, ${pe[1].toFixed(3)}, length(outward));
    // Inside the inner groove the hub is brushed straight, at the rings' whole strength and with no ramp across it.
    if (length(outward) < ${Ue.toFixed(3)}) { material.anisotropyT = linT; material.anisotropyB = linB; }
    material.anisotropy *= mix(${Ge.toFixed(2)}, 1.0, turned);
    // The hub is one steel with the rings, a finer turn under a softer polish (reviews 15 and 16, finding 3).
    material.roughness = mix(max(material.roughness, ${Ie.toFixed(2)}), material.roughness, turned);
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
    outgoingLight += ${je.toFixed(3)} * diffuseColor.rgb * RECIPROCAL_PI * ((irradiance + iblIrradiance) * occ + keyE * mix(1.0, occ, 0.5));
  }`}
  // The letter check (build/review/letters.mjs) paints the cut red and the steel blue to find them on screen; blue, so
  // the green mat is never read as steel.
  if (cutMask > 0.5) outgoingLight = ${o?"vec3(1.0, 0.0, 0.0)":"vec3(0.0, 0.0, 1.0)"};
#include <opaque_fragment>`)},r.customProgramCacheKey=()=>o?"seal-steel-oxide-5":"seal-steel-scatter-3",r.needsUpdate=!0}function We({THREE:e,scene:r,renderer:o,manifest:t},u,c){let l=o.capabilities.getMaxAnisotropy();if(!_){_={shadeK:{value:1},shadeLine:{value:new e.Vector4(O.nx,O.nz,O.c,O.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},cutMask:{value:0},matTint:{value:new e.Vector3(...Oe)},temperCore:{value:new e.Vector3},temperEdge:{value:new e.Vector3}};let a=t.key,n=new e.Vector3(...a.pos).sub(new e.Vector3(...a.target)).normalize();_.shadeSun.value.copy(n)}let m=new Map;c.traverse(a=>{a.isMesh&&(m.has(a.material)||m.set(a.material,Ve(e,a.material)),a.material=m.get(a.material))});for(let a of[...c.children]){if(!/^seal-\d$/.test(a.name))continue;let n=new e.Object3D;n.name=`${a.name}-pivot`,a.position.set(0,-.3/2,0),n.add(a),r.add(n),a.traverse(s=>{s.isMesh&&(s.castShadow=!0,s.material.shadowSide=e.DoubleSide)}),oe[+a.name.slice(5)-1]=n,a.name==="seal-3"&&(a.traverse(s=>{s.isMesh&&(s.material=s.material.clone(),re[s.material.name]||(s.material.userData.temper={value:0},we.push([s.material,s.material.color.clone()])))}),R={face:a.getObjectByName("seal-3-face"),rewritten:a.getObjectByName("seal-3-face-rewritten")},R.rewritten.visible=!1),a.name==="seal-4"&&a.traverse(s=>{s.isMesh&&(s.material=s.material.clone(),xe.push([s.material,s.material.color.clone()]))}),a.traverse(s=>{if(!(!s.isMesh||fe.has(s.material))){for(let g of["roughnessMap","aoMap"])s.material[g]&&(s.material[g].anisotropy=l);Ne(e,s.material),fe.add(s.material)}})}}async function $e({THREE:e,scene:r,renderer:o,manifest:t,base:u}){let c=new e.TextureLoader,l=t.photo,[m,a,n]=await Promise.all([c.loadAsync(l.mat),c.loadAsync(l.room),c.loadAsync(new URL(l.noise,u).href)]);for(let h of[m,a])h.colorSpace=e.SRGBColorSpace,h.anisotropy=o.capabilities.getMaxAnisotropy();n.minFilter=n.magFilter=e.NearestFilter,n.generateMipmaps=!1,n.wrapS=n.wrapT=e.RepeatWrapping;let s=new e.PlaneGeometry(...l.size).rotateX(-Math.PI/2);Object.assign(P,{cloud:{value:0},cloudRoom:{value:V.room},toGround:{value:0},groundCol:{value:new e.Vector3}});let g=new e.MeshBasicMaterial({map:a,toneMapped:!1});g.onBeforeCompile=h=>{h.uniforms.blueNoise={value:n},Object.assign(h.uniforms,P),h.fragmentShader=`uniform sampler2D blueNoise;
uniform float toGround;
uniform vec3 groundCol;
`+he+h.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix(outgoingLight * (1.0 - cloudRoom * cloud), groundCol, toGround);
#include <opaque_fragment>`).replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},T=new e.Mesh(s,g),T.position.set(4.4,-.004,-1.2),T.scale.set(1.7,1,1.7);let b=[.084,.917,.109,.922],p=128,y=new Uint8Array(p*p*4);for(let h=0;h<p;h++)for(let M=0;M<p;M++){let N=M/(p-1),G=1-h/(p-1),W=Math.min((N-b[0])*l.size[0],(b[1]-N)*l.size[0],(G-b[2])*l.size[1],(b[3]-G)*l.size[1]),U=Math.min(1,Math.max(0,W/.15));y.fill(Math.round(U*U*(3-2*U)*255),(h*p+M)*4,(h*p+M)*4+4)}let f=new e.DataTexture(y,p,p);f.magFilter=f.minFilter=e.LinearFilter,f.needsUpdate=!0,F={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(t.key.shadow?.box??4),(t.key.shadow?.far??40)-.1,t.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...ze)},matShade:{value:new e.Vector4(O.nx,O.nz,O.c,O.pen)}};let S=new e.MeshLambertMaterial({map:m,alphaMap:f,toneMapped:!1,transparent:!0,depthWrite:!1});S.onBeforeCompile=h=>{Object.assign(h.uniforms,F,P),h.vertexShader=h.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vMatWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),h.fragmentShader=h.fragmentShader.replace("void main() {",`uniform float matBlur;
uniform float matLight;
uniform float matSearch;
${he}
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
  float sun = matSun() * (1.0 - cloud);
  // In the photograph's window shadow there is no sun to take away.
  float open = 1.0 - smoothstep(-matShade.w, matShade.w, dot(matShade.xy, vMatWorld.xz) + matShade.z);
  // Contact occlusion round the seal's rim while it rests on the mat.
  float rimD = max(0.0, length(vMatWorld.xz - matAO.xy) - ${1 .toFixed(1)});
  float ao = 1.0 - matAO.z * (0.55 * exp(-rimD / 0.04) + 0.25 * exp(-rimD / 0.18));
  vec3 lit = mix(vec3(ao), (1.0 - matShare) * sun * mix(1.0, ao, 0.5) + matShare * ao, open);
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},D=new e.Mesh(s,S),D.position.set(l.center[0],-.002,l.center[1]),D.receiveShadow=!1,D.renderOrder=1,r.add(T,D);let v=(h,M)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(h).trim()||M);X=v("--accent","#f9ad26"),Q=X.clone().lerp(v("--fail","#ff9c8a"),.3).multiplyScalar(.82);let w=X.clone().lerp(new e.Color("#c9c4b8"),.55);_.temperCore.value.set(Q.r,Q.g,Q.b),_.temperEdge.value.set(w.r,w.g,w.b),B=t.labelsAt??null,k=r.background?.clone(),k&&P.groundCol.value.set(k.r,k.g,k.b),ve=r.environmentRotation.clone()}var ae=[0,0,0];function qe({THREE:e,scene:r,camera:o,renderer:t,p:u=0,mood:c,narrow:l=!1,key:m,t:a=0}){if(!D)return;P.cloud.value=Be(a),m.intensity*=1-P.cloud.value,r.environmentRotation.y=ve.y+V.drift*Math.PI/180*Math.sin(2*Math.PI*a/V.driftPeriod);let n=c.mat??0,s=c.drop??0,g=-.002-2.6*s;D.visible=n>.001,D.position.y=g,T.position.y=-.004-2.6*s,F.matBlur.value=c.blur??0,F.matLight.value=n,_.matBounce.value=n*(1-s),t.shadowMap.autoUpdate=D.visible,T.material.color.setScalar(c.room);let b=c.ground??0;P.toGround.value=b,k&&r.background.copy(k).multiplyScalar(c.room+(1-c.room)*b),_.shadeK.value=c.gobo??0,_.cutMask.value=window.__fathom?.cutMask?1:0,_.shadeY.value=g;let p=oe[0];if(p){let v=Math.max(0,p.position.y-.15-g-.002);F.matAO.value.set(p.position.x,p.position.z,Math.exp(-v/.08),0),F.matSearch.value=(v+.3+2)*ge+.02}let y=c.tamper??0;if(R){R.face.visible=y<.5,R.rewritten.visible=y>=.5;for(let[v,w]of we)v.color.copy(w),v.userData.temper.value=y,v.emissive.copy(X).multiplyScalar(.015*y)}for(let[v,w]of xe)v.color.copy(w).multiplyScalar(1-.25*y);let f=new e.Vector3,S=new e.Vector3(0,1,0).applyQuaternion(o.quaternion);ae[0]=S.x,ae[1]=S.y,ae[2]=S.z,Te.forEach((v,w)=>{let h=oe[w];if(!h){v.style.opacity="0";return}f.copy(h.position).addScaledVector(S,-1.18).project(o),v.style.transform=`translate(${((f.x+1)/2*innerWidth).toFixed(1)}px, ${((1-f.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`;let M=B&&(Array.isArray(B)?B:l?B.narrow??B.wide:B.wide);v.style.opacity=M?Math.min(1,Math.max(0,(u-M[w])/Pe)).toFixed(3):""})}function Ke(e,r){if(te){for(let o of["hero","b1","b1out","b2","b3","labels","mat","tamper"])te.style.setProperty(`--${o}`,(r[o]??0).toFixed(3));te.classList.toggle("is-broken",(r.tamper??0)>=.5)}}var ye=document.querySelector('[data-stage="seal"]');ye&&(window.__sealStage=me(ye,ne));
