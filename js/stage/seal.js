import{a as Fe}from"./chunk-WOT6VMZA.js";var H={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var me=e=>Math.min(1,Math.max(0,e)),D=(e,r,a)=>e+(r-e)*a,K=(e,r,a)=>[D(e[0],r[0],a),D(e[1],r[1],a),D(e[2],r[2],a)];function te(e,r,a=u=>u.at,t=u=>u.ease){let u=me(r);if(u<=a(e[0]))return[e[0],e[0],0];for(let l=1;l<e.length;l++){let m=e[l-1],o=e[l];if(u<=a(o)){let n=a(o)>a(m)?(u-a(m))/(a(o)-a(m)):1;return[m,o,(H[t(o)]??H.linear)(n),l,n]}}let c=e[e.length-1];return[c,c,0]}function Y(e,r,a,t){let u=e.length,c=m=>e[m].at,l=m=>c(m+1)-c(m);return t(e[r-1]).map((m,o)=>{let n=h=>t(e[h])[o],p=h=>l(h)>0?(n(h+1)-n(h))/l(h):0,i=h=>{if(h<=0||h>=u-1)return 0;let M=p(h-1),g=p(h);if(M*g<=0)return 0;let w=2*l(h)+l(h-1),f=l(h)+2*l(h-1);return(w+f)/(w/M+f/g)},S=l(r-1),v=a*a,x=v*a;return(2*x-3*v+1)*n(r-1)+(x-2*v+a)*S*i(r-1)+(3*v-2*x)*n(r)+(x-v)*S*i(r)})}function De(e,r){let[a,t,u,c,l]=te(e,r);return t.ease==="smooth"&&c?{pos:Y(e,c,l,m=>m.pos),target:Y(e,c,l,m=>m.target),fov:D(a.fov,t.fov,l)}:{pos:K(a.pos,t.pos,u),target:K(a.target,t.target,u),fov:D(a.fov,t.fov,u)}}function ke(e,r){let[a,t,u,c,l]=te(e,r),m=n=>n.rot??[0,0,0],o=e.some(n=>n.scale!=null)?n=>n.scale??1:null;return t.ease==="smooth"&&c?{pos:Y(e,c,l,n=>n.pos),rot:Y(e,c,l,m),scale:o&&D(o(a),o(t),l)}:{pos:K(a.pos,t.pos,u),rot:K(m(a),m(t),u),scale:o&&D(o(a),o(t),u)}}function ze(e,r){let a={};for(let[t,u]of Object.entries(e??{})){let[c,l,m]=te(u,r,o=>o[0],o=>o[2]);a[t]=D(c[1],l[1],m)}return a}var ee=(e,r)=>Array.isArray(e)||!e?e:r?e.narrow??e.wide:e.wide;function Oe(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function fe(e,r={}){let a=new URL(e.dataset.manifest,location.href),t=r.manifest??await(await fetch(a)).json(),u=e.dataset.stage||"stage",c=((window.__fathom??={}).stage??={})[u]={progress:0,camera:null,loaded:0,slots:t.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:t.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!Oe())return e.classList.add("is-still"),c.state="still",{destroy(){}};let m=e.querySelector("canvas"),o,n,p,i,S,v,x,h=0,M=0,g=!1,w=!1,f=null,b,V=()=>typeof window.__fathom.hold=="number"?window.__fathom.hold:performance.now()/1e3,I=[],N=()=>innerWidth/Math.max(1,innerHeight)<(t.narrowBelow??.75),G=()=>{let s=e.getBoundingClientRect(),d=s.height-innerHeight;return me(d>0?-s.top/d:0)},se=()=>{if(!n)return;let s=m.getBoundingClientRect();n.setPixelRatio(Math.min(devicePixelRatio||1,t.pixelRatio??2)),n.setSize(Math.max(1,Math.round(s.width)),Math.max(1,Math.round(s.height)),!1),i.aspect=s.width/Math.max(1,s.height),i.updateProjectionMatrix(),$()},$=()=>{if(w)return;let s=G(),d=N(),y=ze(t.mood,s);r.dom?.(s,y,d),e.dataset.progress=s.toFixed(4);for(let C of I)s>=C.after&&!C.started&&(C.started=!0,Ae(C));if(!n){c.progress=s;return}let L=De(ee(t.camera,d),s);i.position.set(...L.pos),i.lookAt(...L.target),i.fov!==L.fov&&(i.fov=L.fov,i.updateProjectionMatrix());for(let[C,E]of Object.entries(t.tracks??{})){let q=p.getObjectByName(C);if(!q)continue;let W=ke(ee(E,d),s);q.position.set(...W.pos),q.rotation.set(...W.rot.map(Ce=>Ce*Math.PI/180)),W.scale&&q.scale.setScalar(W.scale)}y.key!=null&&(S.intensity=y.key),v&&y.rim!=null&&(v.intensity=y.rim),y.env!=null&&(p.environmentIntensity=y.env),x&&y.ambient!=null&&(x.intensity=y.ambient),r.frame?.({THREE:o,scene:p,camera:i,renderer:n,p:s,mood:y,narrow:d,root:e,key:S,rim:v,t:V()}),n.render(p,i);let A=n.info.memory;Object.assign(c,{progress:s,camera:L,drawn:c.drawn+1,geometries:A.geometries,textures:A.textures}),c.peakGeometries=Math.max(c.peakGeometries,A.geometries),c.peakTextures=Math.max(c.peakTextures,A.textures),e.classList.add("is-drawn")},ce=(s,d)=>{d.name=s.id,s.position&&d.position.set(...s.position),s.rotation&&d.rotation.set(...s.rotation),s.scale!=null&&d.scale.setScalar(s.scale),p.add(d),c.loaded++,r.loaded?.({THREE:o,scene:p,renderer:n,manifest:t,root:e},s,d)},Ae=s=>b.loadAsync(new URL(s.src,a).href).then(d=>{w||(ce(s,d.scene),$())}).catch(d=>{c.error=String(d)}),le=s=>{let d=new o.DirectionalLight(s.color??"#fff4e6",s.intensity??2);if(d.position.set(...s.pos),s.target&&d.target.position.set(...s.target),s.shadow&&t.shadows){d.castShadow=!0;let y=d.shadow.camera,L=s.shadow.box??4;Object.assign(y,{left:-L,right:L,top:L,bottom:-L,near:.1,far:s.shadow.far??40}),d.shadow.mapSize.set(s.shadow.size??2048,s.shadow.size??2048),d.shadow.radius=s.shadow.radius??6,d.shadow.bias=s.shadow.bias??-4e-4,d.shadow.normalBias=s.shadow.normalBias??.01}return p.add(d,d.target),d},_e=async()=>{o=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:s},{MeshoptDecoder:d},y]=await Promise.all([import("./chunk-AERRBXMA.js"),import("./chunk-LNJWIKR7.js"),t.env?import("./chunk-AIUZL3MW.js"):null]);if(w)return;n=new o.WebGLRenderer({canvas:m,antialias:!0,powerPreference:"high-performance"}),n.outputColorSpace=o.SRGBColorSpace,t.tone==="aces"&&(n.toneMapping=o.ACESFilmicToneMapping),t.tone==="neutral"&&(n.toneMapping=o.NeutralToneMapping),n.toneMappingExposure=t.exposure??1,t.shadows&&(n.shadowMap.enabled=!0,n.shadowMap.type=t.shadowType==="pcf"?o.PCFShadowMap:o.PCFSoftShadowMap),p=new o.Scene,t.background&&(p.background=new o.Color(t.background));let L={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...t.key};if(S=le(L),t.rim&&(v=le(t.rim)),t.ambient&&p.add(x=new o.HemisphereLight(t.ambient.sky,t.ambient.ground,t.ambient.intensity)),i=new o.PerspectiveCamera(ee(t.camera,N())[0].fov,1,.05,500),t.up&&i.up.set(...t.up),y){let A=await new y.HDRLoader().loadAsync(new URL(t.env,a).href),C=new o.PMREMGenerator(n);p.environment=C.fromEquirectangular(A).texture,p.environmentRotation.set(...(t.envRotation??[0,0,0]).map(E=>E*Math.PI/180)),A.dispose(),C.dispose()}b=new s,b.setMeshoptDecoder(d);for(let A of t.slots){if(A.after>0){I.push(A);continue}let C=await b.loadAsync(new URL(A.src,a).href);if(w)return;ce(A,C.scene)}await r.setup?.({THREE:o,scene:p,renderer:n,camera:i,manifest:t,base:a,root:e}),c.state="live",e.classList.add("is-live"),se(),J()},J=()=>{M=0,!(!t.idle||!n||!g||w)&&($(),M=requestAnimationFrame(J))},R=()=>{g&&!h&&!M&&(h=requestAnimationFrame(()=>{h=0,$()}))},de=new IntersectionObserver(s=>{g=s.some(d=>d.isIntersecting),g&&!f&&(f=_e().catch(d=>{c.state="error",c.error=String(d),e.classList.add("is-still")})),g&&(R(),M||J())},{rootMargin:"100% 0px"});de.observe(e);let ue=new ResizeObserver(se);return ue.observe(m),addEventListener("scroll",R,{passive:!0}),addEventListener("resize",R),window.__fathom.redraw=$,{ready:()=>f,destroy(){if(w=!0,de.disconnect(),ue.disconnect(),removeEventListener("scroll",R),removeEventListener("resize",R),h&&cancelAnimationFrame(h),M&&cancelAnimationFrame(M),p?.traverse(s=>{s.geometry?.dispose();for(let d of[s.material].flat().filter(Boolean)){for(let y of Object.values(d))y?.isTexture&&y.dispose();d.dispose()}}),p?.environment?.dispose(),n){let s=n.info.memory;Object.assign(c,{geometries:s.geometries,textures:s.textures,state:"disposed"}),n.dispose(),n.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var ie={};Fe(ie,{dom:()=>Je,frame:()=>Ze,loaded:()=>Xe,setup:()=>Qe});var Te=[.064,.069,.115],Pe=[.76,1.09,.8],xe=.09,U={depth:.5,layers:[[.6,12],[.4,7.3]],room:.9,drift:14,driftPeriod:19},Be=e=>U.depth*U.layers.reduce((r,[a,t])=>r+a*(.5-.5*Math.cos(2*Math.PI*e/t)),0),T={},he=`uniform float cloud;
uniform float cloudRoom;
`,ye=null,F,P,j=null,Se=[],Me=[],be=[],X,Q,O,_=null,B=null,z=null,Ie={value:0},Ge=.015,pe=new WeakSet,re=[],$e=[...document.querySelectorAll("[data-seal-label]")],ae=document.querySelector('[data-stage="seal"]'),k={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},ne={"face steel":.45,"turned steel":.7};ne["cut steel"]=ne["face steel"];var Re=.606,je=.1,Ue=.62,Ve=.415,Ne=.598,ve=[.76,.81],ge=[.0135,.02],we=1,qe=.22,Z={"cut steel":{color:.02,roughness:.6,specular:.06}},We=["name","color","roughness","metalness","map","roughnessMap","metalnessMap","aoMap","aoMapIntensity","normalMap","normalScale","emissive","emissiveMap","emissiveIntensity","envMapIntensity","side","flatShading","userData"];function Ke(e,r){let a=new e.MeshPhysicalMaterial;for(let u of We)r[u]!==void 0&&(a[u]=r[u]?.isColor||r[u]?.isVector2?r[u].clone():r[u]);a.anisotropy=ne[r.name]??0;let t=Z[r.name];return t&&(a.color.setScalar(t.color),a.roughness=t.roughness,a.metalness=0,a.specularIntensity=t.specular),a}function Ye(e,r){let a=!!Z[r.name];r.onBeforeCompile=t=>{Object.assign(t.uniforms,_),t.uniforms.temper=r.userData.temper??Ie,t.uniforms.fadeTone=r.userData.fadeTone??{value:new e.Color(.56,.565,.575)},t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
varying vec3 vSealLocal;
varying vec3 vCamLocal;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vSealLocal = transformed;
vCamLocal = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
vShadeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
vTurnAxis = normalize(mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0));
vTurnCentre = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace("void main() {",`uniform float shadeK;
uniform vec4 shadeLine;
uniform vec3 shadeSun;
uniform float shadeY;
uniform float matBounce;
uniform vec3 matTint;
uniform float cutMask;
uniform float sealDpr;
uniform float fineMood;
uniform vec3 fadeTone;
float fineLod = 0.0;
float fineRegion = 0.0;
vec2 sealSpan = vec2(0.0);
uniform float temper;
uniform vec3 temperCore;
uniform vec3 temperEdge;
varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
varying vec3 vSealLocal;
varying vec3 vCamLocal;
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
    // From round 34 the heat comes up over the same last pixels of scroll as the tamper's words, tamper 0.4929 to 0.5, and
    // its front starts at 0.95, so the whole hub is copper as the face turns (review 23, finding 6: the copper rose over
    // p 0.70 to 0.711, after the caption read BROKEN). scripts/check-fit.mjs reads these numbers.
    float front = mix(0.95, 1.06, clamp(temper * 2.0 - 1.0, 0.0, 1.0));
    vec3 oxide = mix(temperCore, temperEdge, smoothstep(0.2 * front, 0.8 * front, ring));
    diffuseColor.rgb = mix(diffuseColor.rgb, oxide, smoothstep(0.4929, 0.5, temper) * (1.0 - 0.85 * smoothstep(front - 0.32, front, ring))${a?" * fineLod":""});
  }
#include <lights_physical_fragment>
#ifdef USE_ANISOTROPY
  {
${a?`    material.anisotropy *= fineLod;
    material.alphaT = mix(pow2(material.roughness), 1.0, pow2(material.anisotropy));
`:""}    vec3 outward = -vViewPosition - vTurnCentre;
    outward -= vTurnAxis * dot(outward, vTurnAxis);
    vec3 around = cross(vTurnAxis, outward);
    around -= normal * dot(around, normal);
    float n = length(around);
    if (n > 1e-5) {
      material.anisotropyT = around / n;
      material.anisotropyB = cross(normal, material.anisotropyT);
    }
    // The pole of the grain: within r0 = AXIS_CORE of the axis the stretch fades as r^2 / (r^2 + r0^2) and the round
    // lobe widens by the same share to the stretched one's width, so the light the stretch carried stays and the two
    // wedges of the turned highlight meet in a rounded tip.
    float r2 = dot(outward, outward);
    float keep = r2 / (r2 + ${(je**2).toFixed(4)});
    material.roughness = mix(sqrt(material.alphaT), material.roughness, keep);
    material.anisotropy *= keep;
    material.alphaT = mix(pow2(material.roughness), 1.0, pow2(material.anisotropy));
  }
#endif`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
  {
    vec3 ray = vSealLocal - vCamLocal;
    float plane = vSealLocal.y > 0.15 ? ${.3.toFixed(3)} : 0.0;
    vec3 onFace = vCamLocal + ray * ((plane - vCamLocal.y) / (abs(ray.y) > 1e-6 ? ray.y : 1e-6));
    vec3 sdx = dFdx(onFace), sdy = dFdy(onFace);
    float sxx = dot(sdx, sdx), syy = dot(sdy, sdy), sxy = dot(sdx, sdy);
    float det = max(sxx * syy - sxy * sxy, 0.0), tr = sxx + syy;
    sealSpan = vec2(sqrt(sqrt(det)), sqrt(0.5 * (tr + sqrt(max(tr * tr - 4.0 * det, 0.0))))) * sealDpr;
    float rr = length(vSealLocal.xz);
    fineRegion = max(step(${Ue.toFixed(3)}, rr) * (1.0 - step(${ve[0].toFixed(3)}, rr) * step(rr, ${ve[1].toFixed(3)})),
      step(${Ve.toFixed(3)}, vSealLocal.z) * step(rr, ${Ne.toFixed(3)}));
    fineLod = fineRegion * ${we.toFixed(2)} * max(fineMood, smoothstep(${ge[0].toFixed(4)}, ${ge[1].toFixed(4)}, sealSpan.y));
  }
${a?`  {
    // The face steel reads its roughness from G and its metal from B of the file's one texture, which the cut also
    // carries, as its occlusion in R.
    vec3 faceMap = texture2D(aoMap, vAoMapUv).rgb;
    diffuseColor.rgb = mix(diffuseColor.rgb, fadeTone, fineLod);
    metalnessFactor = mix(metalnessFactor, faceMap.b, fineLod);
    roughnessFactor = mix(roughnessFactor, faceMap.g, fineLod);
  }`:""}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
${a?"  normal = normalize(mix(normal, vTurnAxis, fineLod));":""}`).replace("#include <aomap_fragment>",`${a?e.ShaderChunk.aomap_fragment.split("aoMapIntensity").join("(aoMapIntensity * (1.0 - fineLod))"):"#include <aomap_fragment>"}
  {
    float s = plateShade();
    reflectedLight.directDiffuse *= 1.0 - 0.94 * s;
    reflectedLight.directSpecular *= 1.0 - 0.94 * s;
    reflectedLight.indirectSpecular *= 1.0 - 0.85 * s;
    reflectedLight.indirectDiffuse *= 1.0 - 0.5 * s;
    vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    reflectedLight.indirectSpecular *= mix(vec3(1.0), matTint, matBounce * smoothstep(0.1, -0.5, rw.y));
  }`).replace("#include <opaque_fragment>",`{
    // The light a matte surface here would take: the key by its angle and the window's shadow, the room and the
    // hemisphere, under the baked occlusion. The turned steel scatters SCATTER of it, and the cut as much as it has
    // faded into the face.
    float occ = 1.0;
#ifdef USE_AOMAP
    occ = ambientOcclusion;
#endif
    vec3 keyE = vec3(0.0);
#if NUM_DIR_LIGHTS > 0
    keyE = directionalLights[0].color * max(dot(geometryNormal, directionalLights[0].direction), 0.0) * (1.0 - 0.94 * plateShade());
#endif
    outgoingLight += ${a?"fineLod * ":""}${qe.toFixed(3)} * diffuseColor.rgb * RECIPROCAL_PI * ((irradiance + iblIrradiance) * occ + keyE * mix(1.0, occ, 0.5));
  }
  // The letter check (build/review/letters.mjs) paints the cut red and the steel blue to find them on screen; blue, so
  // the green mat is never read as steel. The hub check (build/review/hub.mjs, cutMask 2) also paints the face's hub
  // magenta and its rings cyan, so the hub's lightness can be read against the rings round it.
  if (cutMask > 0.5) {
    vec3 r = -vViewPosition - vTurnCentre;
    r -= vTurnAxis * dot(r, vTurnAxis);
    outgoingLight = ${a?`fineLod > ${(we/2).toFixed(3)} ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)`:r.name==="face steel"?`cutMask > 1.5 ? (length(r) < ${Re.toFixed(3)} ? vec3(1.0, 0.0, 1.0) : vec3(0.0, 1.0, 1.0)) : vec3(0.0, 0.0, 1.0)`:"vec3(0.0, 0.0, 1.0)"};
  }
#include <opaque_fragment>`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
  if (cutMask > 2.5) gl_FragColor = ${a||r.name==="face steel"?"fineRegion > 0.5 ? vec4(min(sealSpan / 0.04, vec2(0.98)), 1.0, 1.0) : ":""}vec4(0.0, 0.0, 0.0, 1.0);`)},r.customProgramCacheKey=()=>a?"seal-steel-oxide-7":r.name==="face steel"?"seal-face-scatter-2":"seal-steel-scatter-4",r.needsUpdate=!0}function Xe({THREE:e,scene:r,renderer:a,manifest:t},u,c){let l=a.capabilities.getMaxAnisotropy();if(!_){_={shadeK:{value:1},shadeLine:{value:new e.Vector4(k.nx,k.nz,k.c,k.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},cutMask:{value:0},sealDpr:{value:1},fineMood:{value:0},matTint:{value:new e.Vector3(...Pe)},temperCore:{value:new e.Vector3},temperEdge:{value:new e.Vector3}};let o=t.key,n=new e.Vector3(...o.pos).sub(new e.Vector3(...o.target)).normalize();_.shadeSun.value.copy(n)}let m=new Map;c.traverse(o=>{o.isMesh&&(m.has(o.material)||m.set(o.material,Ke(e,o.material)),o.material=m.get(o.material))});for(let o of[...c.children]){if(!/^seal-\d$/.test(o.name))continue;let n=new e.Object3D;n.name=`${o.name}-pivot`,o.position.set(0,-.3/2,0),n.add(o),r.add(n),o.traverse(i=>{i.isMesh&&(i.castShadow=!0,i.material.shadowSide=e.DoubleSide)}),re[+o.name.slice(5)-1]=n,o.name==="seal-3"&&(o.traverse(i=>{i.isMesh&&(i.material=i.material.clone(),i.material.userData.temper={value:0},Z[i.material.name]?Me.push(i.material.userData.temper):Se.push([i.material,i.material.color.clone()]))}),j={face:o.getObjectByName("seal-3-face"),rewritten:o.getObjectByName("seal-3-face-rewritten")},j.rewritten.visible=!1),o.name==="seal-4"&&o.traverse(i=>{i.isMesh&&(i.material=i.material.clone(),be.push([i.material,i.material.color.clone()]))});let p=null;o.traverse(i=>{i.isMesh&&i.material.name==="face steel"&&(p??=i.material)}),o.traverse(i=>{i.isMesh&&Z[i.material.name]&&p&&(i.material.userData.fadeTone={value:p.color})}),o.traverse(i=>{if(!(!i.isMesh||pe.has(i.material))){for(let S of["roughnessMap","aoMap"])i.material[S]&&(i.material[S].anisotropy=l);Ye(e,i.material),pe.add(i.material)}})}}async function Qe({THREE:e,scene:r,renderer:a,manifest:t,base:u}){let c=new e.TextureLoader,l=t.photo,[m,o,n]=await Promise.all([c.loadAsync(l.mat),c.loadAsync(l.room),c.loadAsync(new URL(l.noise,u).href)]);for(let f of[m,o])f.colorSpace=e.SRGBColorSpace,f.anisotropy=a.capabilities.getMaxAnisotropy();n.minFilter=n.magFilter=e.NearestFilter,n.generateMipmaps=!1,n.wrapS=n.wrapT=e.RepeatWrapping;let p=new e.PlaneGeometry(...l.size).rotateX(-Math.PI/2);Object.assign(T,{cloud:{value:0},cloudRoom:{value:U.room},toGround:{value:0},groundCol:{value:new e.Vector3}});let i=new e.MeshBasicMaterial({map:o,toneMapped:!1});i.onBeforeCompile=f=>{f.uniforms.blueNoise={value:n},Object.assign(f.uniforms,T),f.fragmentShader=`uniform sampler2D blueNoise;
uniform float toGround;
uniform vec3 groundCol;
`+he+f.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix(outgoingLight * (1.0 - cloudRoom * cloud), groundCol, toGround);
#include <opaque_fragment>`).replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},P=new e.Mesh(p,i),P.position.set(4.4,-.004,-1.2),P.scale.set(1.7,1,1.7);let S=[.084,.917,.109,.922],v=128,x=new Uint8Array(v*v*4);for(let f=0;f<v;f++)for(let b=0;b<v;b++){let V=b/(v-1),I=1-f/(v-1),N=Math.min((V-S[0])*l.size[0],(S[1]-V)*l.size[0],(I-S[2])*l.size[1],(S[3]-I)*l.size[1]),G=Math.min(1,Math.max(0,N/.15));x.fill(Math.round(G*G*(3-2*G)*255),(f*v+b)*4,(f*v+b)*4+4)}let h=new e.DataTexture(x,v,v);h.magFilter=h.minFilter=e.LinearFilter,h.needsUpdate=!0,B={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(t.key.shadow?.box??4),(t.key.shadow?.far??40)-.1,t.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...Te)},matShade:{value:new e.Vector4(k.nx,k.nz,k.c,k.pen)}};let M=new e.MeshLambertMaterial({map:m,alphaMap:h,toneMapped:!1,transparent:!0,depthWrite:!1});M.onBeforeCompile=f=>{Object.assign(f.uniforms,B,T),f.vertexShader=f.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vMatWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),f.fragmentShader=f.fragmentShader.replace("void main() {",`uniform float matBlur;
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
  float r = max(1.5 / matShadowGeo.z, gap * ${xe.toFixed(3)} / matShadowGeo.x), lit = 0.0;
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
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},F=new e.Mesh(p,M),F.position.set(l.center[0],-.002,l.center[1]),F.receiveShadow=!1,F.renderOrder=1,r.add(P,F);let g=(f,b)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(f).trim()||b);Q=g("--accent","#f9ad26"),X=Q.clone().lerp(g("--fail","#ff9c8a"),.3).multiplyScalar(.82);let w=Q.clone().lerp(new e.Color("#c9c4b8"),.55);_.temperCore.value.set(X.r,X.g,X.b),_.temperEdge.value.set(w.r,w.g,w.b),z=t.labelsAt??null,O=r.background?.clone(),O&&T.groundCol.value.set(O.r,O.g,O.b),ye=r.environmentRotation.clone()}var oe=[0,0,0];function Ze({THREE:e,scene:r,camera:a,renderer:t,p:u=0,mood:c,narrow:l=!1,key:m,t:o=0}){if(!F)return;T.cloud.value=Be(o),m.intensity*=1-T.cloud.value,r.environmentRotation.y=ye.y+U.drift*Math.PI/180*Math.sin(2*Math.PI*o/U.driftPeriod);let n=c.mat??0,p=c.drop??0,i=-.002-2.6*p;F.visible=n>.001,F.position.y=i,P.position.y=-.004-2.6*p,B.matBlur.value=c.blur??0,B.matLight.value=n,_.matBounce.value=n*(1-p),t.shadowMap.autoUpdate=F.visible,P.material.color.setScalar(c.room);let S=c.ground??0;T.toGround.value=S,O&&r.background.copy(O).multiplyScalar(c.room+(1-c.room)*S),_.shadeK.value=c.gobo??0,_.sealDpr.value=t.getPixelRatio(),_.cutMask.value=window.__fathom?.cutMask==="span"?3:window.__fathom?.cutMask==="hub"?2:window.__fathom?.cutMask?1:0,_.fineMood.value=c.fine??0,_.shadeY.value=i;let v=re[0];if(v){let g=Math.max(0,v.position.y-.15-i-.002);B.matAO.value.set(v.position.x,v.position.z,Math.exp(-g/.08),0),B.matSearch.value=(g+.3+2)*xe+.02}let x=c.tamper??0;if(j){j.face.visible=x<.5,j.rewritten.visible=x>=.5;for(let g of Me)g.value=x;for(let[g,w]of Se)g.color.copy(w),g.userData.temper.value=x,g.emissive.copy(Q).multiplyScalar(.015*x)}for(let[g,w]of be)g.color.copy(w).multiplyScalar(1-.25*x);let h=new e.Vector3,M=new e.Vector3(0,1,0).applyQuaternion(a.quaternion);oe[0]=M.x,oe[1]=M.y,oe[2]=M.z,$e.forEach((g,w)=>{let f=re[w];if(!f){g.style.opacity="0";return}h.copy(f.position).addScaledVector(M,-1.18).project(a),g.style.transform=`translate(${((h.x+1)/2*innerWidth).toFixed(1)}px, ${((1-h.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`;let b=z&&(Array.isArray(z)?z:l?z.narrow??z.wide:z.wide);g.style.opacity=b?Math.min(1,Math.max(0,(u-b[w])/Ge)).toFixed(3):""})}function Je(e,r){if(ae){for(let a of["hero","b1","b1out","b2","b3","labels","mat","tamper"])ae.style.setProperty(`--${a}`,(r[a]??0).toFixed(3));ae.classList.toggle("is-broken",(r.tamper??0)>=.5)}}var Le=document.querySelector('[data-stage="seal"]');Le&&(window.__sealStage=fe(Le,ie));
