import{a as _e}from"./chunk-WOT6VMZA.js";var E={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var ue=e=>Math.min(1,Math.max(0,e)),F=(e,r,o)=>e+(r-e)*o,K=(e,r,o)=>[F(e[0],r[0],o),F(e[1],r[1],o),F(e[2],r[2],o)];function ee(e,r,o=u=>u.at,t=u=>u.ease){let u=ue(r);if(u<=o(e[0]))return[e[0],e[0],0];for(let l=1;l<e.length;l++){let m=e[l-1],a=e[l];if(u<=o(a)){let n=o(a)>o(m)?(u-o(m))/(o(a)-o(m)):1;return[m,a,(E[t(a)]??E.linear)(n),l,n]}}let c=e[e.length-1];return[c,c,0]}function Y(e,r,o,t){let u=e.length,c=m=>e[m].at,l=m=>c(m+1)-c(m);return t(e[r-1]).map((m,a)=>{let n=h=>t(e[h])[a],s=h=>l(h)>0?(n(h+1)-n(h))/l(h):0,v=h=>{if(h<=0||h>=u-1)return 0;let S=s(h-1),g=s(h);if(S*g<=0)return 0;let w=2*l(h)+l(h-1),f=l(h)+2*l(h-1);return(w+f)/(w/S+f/g)},M=l(r-1),p=o*o,y=p*o;return(2*y-3*p+1)*n(r-1)+(y-2*p+o)*M*v(r-1)+(3*p-2*y)*n(r)+(y-p)*M*v(r)})}function Ce(e,r){let[o,t,u,c,l]=ee(e,r);return t.ease==="smooth"&&c?{pos:Y(e,c,l,m=>m.pos),target:Y(e,c,l,m=>m.target),fov:F(o.fov,t.fov,l)}:{pos:K(o.pos,t.pos,u),target:K(o.target,t.target,u),fov:F(o.fov,t.fov,u)}}function De(e,r){let[o,t,u,c,l]=ee(e,r),m=n=>n.rot??[0,0,0],a=e.some(n=>n.scale!=null)?n=>n.scale??1:null;return t.ease==="smooth"&&c?{pos:Y(e,c,l,n=>n.pos),rot:Y(e,c,l,m),scale:a&&F(a(o),a(t),l)}:{pos:K(o.pos,t.pos,u),rot:K(m(o),m(t),u),scale:a&&F(a(o),a(t),u)}}function Fe(e,r){let o={};for(let[t,u]of Object.entries(e??{})){let[c,l,m]=ee(u,r,a=>a[0],a=>a[2]);o[t]=F(c[1],l[1],m)}return o}var H=(e,r)=>Array.isArray(e)||!e?e:r?e.narrow??e.wide:e.wide;function ke(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function me(e,r={}){let o=new URL(e.dataset.manifest,location.href),t=r.manifest??await(await fetch(o)).json(),u=e.dataset.stage||"stage",c=((window.__fathom??={}).stage??={})[u]={progress:0,camera:null,loaded:0,slots:t.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:t.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!ke())return e.classList.add("is-still"),c.state="still",{destroy(){}};let m=e.querySelector("canvas"),a,n,s,v,M,p,y,h=0,S=0,g=!1,w=!1,f=null,b,N=()=>typeof window.__fathom.hold=="number"?window.__fathom.hold:performance.now()/1e3,I=[],$=()=>innerWidth/Math.max(1,innerHeight)<(t.narrowBelow??.75),G=()=>{let i=e.getBoundingClientRect(),d=i.height-innerHeight;return ue(d>0?-i.top/d:0)},ie=()=>{if(!n)return;let i=m.getBoundingClientRect();n.setPixelRatio(Math.min(devicePixelRatio||1,t.pixelRatio??2)),n.setSize(Math.max(1,Math.round(i.width)),Math.max(1,Math.round(i.height)),!1),v.aspect=i.width/Math.max(1,i.height),v.updateProjectionMatrix(),j()},j=()=>{if(w)return;let i=G(),d=$(),x=Fe(t.mood,i);r.dom?.(i,x,d),e.dataset.progress=i.toFixed(4);for(let _ of I)i>=_.after&&!_.started&&(_.started=!0,Me(_));if(!n){c.progress=i;return}let A=Ce(H(t.camera,d),i);v.position.set(...A.pos),v.lookAt(...A.target),v.fov!==A.fov&&(v.fov=A.fov,v.updateProjectionMatrix());for(let[_,J]of Object.entries(t.tracks??{})){let W=s.getObjectByName(_);if(!W)continue;let q=De(H(J,d),i);W.position.set(...q.pos),W.rotation.set(...q.rot.map(Le=>Le*Math.PI/180)),q.scale&&W.scale.setScalar(q.scale)}x.key!=null&&(M.intensity=x.key),p&&x.rim!=null&&(p.intensity=x.rim),x.env!=null&&(s.environmentIntensity=x.env),y&&x.ambient!=null&&(y.intensity=x.ambient),r.frame?.({THREE:a,scene:s,camera:v,renderer:n,p:i,mood:x,narrow:d,root:e,key:M,rim:p,t:N()}),n.render(s,v);let L=n.info.memory;Object.assign(c,{progress:i,camera:A,drawn:c.drawn+1,geometries:L.geometries,textures:L.textures}),c.peakGeometries=Math.max(c.peakGeometries,L.geometries),c.peakTextures=Math.max(c.peakTextures,L.textures),e.classList.add("is-drawn")},se=(i,d)=>{d.name=i.id,i.position&&d.position.set(...i.position),i.rotation&&d.rotation.set(...i.rotation),i.scale!=null&&d.scale.setScalar(i.scale),s.add(d),c.loaded++,r.loaded?.({THREE:a,scene:s,renderer:n,manifest:t,root:e},i,d)},Me=i=>b.loadAsync(new URL(i.src,o).href).then(d=>{w||(se(i,d.scene),j())}).catch(d=>{c.error=String(d)}),ce=i=>{let d=new a.DirectionalLight(i.color??"#fff4e6",i.intensity??2);if(d.position.set(...i.pos),i.target&&d.target.position.set(...i.target),i.shadow&&t.shadows){d.castShadow=!0;let x=d.shadow.camera,A=i.shadow.box??4;Object.assign(x,{left:-A,right:A,top:A,bottom:-A,near:.1,far:i.shadow.far??40}),d.shadow.mapSize.set(i.shadow.size??2048,i.shadow.size??2048),d.shadow.radius=i.shadow.radius??6,d.shadow.bias=i.shadow.bias??-4e-4,d.shadow.normalBias=i.shadow.normalBias??.01}return s.add(d,d.target),d},Ae=async()=>{a=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:i},{MeshoptDecoder:d},x]=await Promise.all([import("./chunk-AERRBXMA.js"),import("./chunk-LNJWIKR7.js"),t.env?import("./chunk-AIUZL3MW.js"):null]);if(w)return;n=new a.WebGLRenderer({canvas:m,antialias:!0,powerPreference:"high-performance"}),n.outputColorSpace=a.SRGBColorSpace,t.tone==="aces"&&(n.toneMapping=a.ACESFilmicToneMapping),t.tone==="neutral"&&(n.toneMapping=a.NeutralToneMapping),n.toneMappingExposure=t.exposure??1,t.shadows&&(n.shadowMap.enabled=!0,n.shadowMap.type=t.shadowType==="pcf"?a.PCFShadowMap:a.PCFSoftShadowMap),s=new a.Scene,t.background&&(s.background=new a.Color(t.background));let A={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...t.key};if(M=ce(A),t.rim&&(p=ce(t.rim)),t.ambient&&s.add(y=new a.HemisphereLight(t.ambient.sky,t.ambient.ground,t.ambient.intensity)),v=new a.PerspectiveCamera(H(t.camera,$())[0].fov,1,.05,500),t.up&&v.up.set(...t.up),x){let L=await new x.HDRLoader().loadAsync(new URL(t.env,o).href),_=new a.PMREMGenerator(n);s.environment=_.fromEquirectangular(L).texture,s.environmentRotation.set(...(t.envRotation??[0,0,0]).map(J=>J*Math.PI/180)),L.dispose(),_.dispose()}b=new i,b.setMeshoptDecoder(d);for(let L of t.slots){if(L.after>0){I.push(L);continue}let _=await b.loadAsync(new URL(L.src,o).href);if(w)return;se(L,_.scene)}await r.setup?.({THREE:a,scene:s,renderer:n,camera:v,manifest:t,base:o,root:e}),c.state="live",e.classList.add("is-live"),ie(),Z()},Z=()=>{S=0,!(!t.idle||!n||!g||w)&&(j(),S=requestAnimationFrame(Z))},V=()=>{g&&!h&&!S&&(h=requestAnimationFrame(()=>{h=0,j()}))},le=new IntersectionObserver(i=>{g=i.some(d=>d.isIntersecting),g&&!f&&(f=Ae().catch(d=>{c.state="error",c.error=String(d),e.classList.add("is-still")})),g&&(V(),S||Z())},{rootMargin:"100% 0px"});le.observe(e);let de=new ResizeObserver(ie);return de.observe(m),addEventListener("scroll",V,{passive:!0}),addEventListener("resize",V),window.__fathom.redraw=j,{ready:()=>f,destroy(){if(w=!0,le.disconnect(),de.disconnect(),removeEventListener("scroll",V),removeEventListener("resize",V),h&&cancelAnimationFrame(h),S&&cancelAnimationFrame(S),s?.traverse(i=>{i.geometry?.dispose();for(let d of[i.material].flat().filter(Boolean)){for(let x of Object.values(d))x?.isTexture&&x.dispose();d.dispose()}}),s?.environment?.dispose(),n){let i=n.info.memory;Object.assign(c,{geometries:i.geometries,textures:i.textures,state:"disposed"}),n.dispose(),n.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var ne={};_e(ne,{dom:()=>Xe,frame:()=>Ye,loaded:()=>qe,setup:()=>Ke});var ze=[.064,.069,.115],Oe=[.76,1.09,.8],we=.09,U={depth:.5,layers:[[.6,12],[.4,7.3]],room:.9,drift:14,driftPeriod:19},Pe=e=>U.depth*U.layers.reduce((r,[o,t])=>r+o*(.5-.5*Math.cos(2*Math.PI*e/t)),0),P={},fe=`uniform float cloud;
uniform float cloudRoom;
`,xe=null,D,B,R=null,ye=[],Se=[],X,Q,O,C=null,T=null,z=null,Be={value:0},Te=.015,he=new WeakSet,oe=[],Ie=[...document.querySelectorAll("[data-seal-label]")],te=document.querySelector('[data-stage="seal"]'),k={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},Ge={"face steel":.45,"turned steel":.7},pe=.606,je=.1,Ve=.62,Re=.415,ve=[.009,.018],ge=.75,Ue=.22,re={"cut steel":{color:.02,roughness:.6,specular:.06}},Ne=["name","color","roughness","metalness","map","roughnessMap","metalnessMap","aoMap","aoMapIntensity","normalMap","normalScale","emissive","emissiveMap","emissiveIntensity","envMapIntensity","side","flatShading","userData"];function $e(e,r){let o=new e.MeshPhysicalMaterial;for(let u of Ne)r[u]!==void 0&&(o[u]=r[u]?.isColor||r[u]?.isVector2?r[u].clone():r[u]);o.anisotropy=Ge[r.name]??0;let t=re[r.name];return t&&(o.color.setScalar(t.color),o.roughness=t.roughness,o.metalness=0,o.specularIntensity=t.specular),o}function We(e,r){let o=!!re[r.name];r.onBeforeCompile=t=>{Object.assign(t.uniforms,C),t.uniforms.temper=r.userData.temper??Be,t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
varying vec3 vSealLocal;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vSealLocal = transformed;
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
float fineLod = 0.0;
uniform float temper;
uniform vec3 temperCore;
uniform vec3 temperEdge;
varying vec3 vShadeWorld;
varying vec3 vTurnAxis;
varying vec3 vTurnCentre;
varying vec3 vSealLocal;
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
    diffuseColor.rgb = mix(diffuseColor.rgb, oxide, smoothstep(0.4929, 0.5, temper) * (1.0 - 0.85 * smoothstep(front - 0.32, front, ring)));
  }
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
${o?`  {
    float rr = length(vSealLocal.xz);
    float fine = max(step(${Ve.toFixed(3)}, rr), step(${Re.toFixed(3)}, vSealLocal.z) * step(rr, ${pe.toFixed(3)}));
    float px = sqrt(length(cross(dFdx(vSealLocal), dFdy(vSealLocal)))) * sealDpr;
    float lod = fine * ${ge.toFixed(2)} * smoothstep(${ve[0].toFixed(4)}, ${ve[1].toFixed(4)}, px);
    fineLod = lod;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.565, 0.575), lod);
    metalnessFactor = mix(metalnessFactor, 1.0, lod);
    roughnessFactor = mix(roughnessFactor, 0.35, lod);
  }`:""}`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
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
    outgoingLight += ${Ue.toFixed(3)} * diffuseColor.rgb * RECIPROCAL_PI * ((irradiance + iblIrradiance) * occ + keyE * mix(1.0, occ, 0.5));
  }`}
  // The letter check (build/review/letters.mjs) paints the cut red and the steel blue to find them on screen; blue, so
  // the green mat is never read as steel. The hub check (build/review/hub.mjs, cutMask 2) also paints the face's hub
  // magenta and its rings cyan, so the hub's lightness can be read against the rings round it.
  if (cutMask > 0.5) {
    vec3 r = -vViewPosition - vTurnCentre;
    r -= vTurnAxis * dot(r, vTurnAxis);
    outgoingLight = ${o?`fineLod > ${(ge/2).toFixed(3)} ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0)`:r.name==="face steel"?`cutMask > 1.5 ? (length(r) < ${pe.toFixed(3)} ? vec3(1.0, 0.0, 1.0) : vec3(0.0, 1.0, 1.0)) : vec3(0.0, 0.0, 1.0)`:"vec3(0.0, 0.0, 1.0)"};
  }
#include <opaque_fragment>`)},r.customProgramCacheKey=()=>o?"seal-steel-oxide-6":r.name==="face steel"?"seal-face-scatter-1":"seal-steel-scatter-3",r.needsUpdate=!0}function qe({THREE:e,scene:r,renderer:o,manifest:t},u,c){let l=o.capabilities.getMaxAnisotropy();if(!C){C={shadeK:{value:1},shadeLine:{value:new e.Vector4(k.nx,k.nz,k.c,k.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},cutMask:{value:0},sealDpr:{value:1},matTint:{value:new e.Vector3(...Oe)},temperCore:{value:new e.Vector3},temperEdge:{value:new e.Vector3}};let a=t.key,n=new e.Vector3(...a.pos).sub(new e.Vector3(...a.target)).normalize();C.shadeSun.value.copy(n)}let m=new Map;c.traverse(a=>{a.isMesh&&(m.has(a.material)||m.set(a.material,$e(e,a.material)),a.material=m.get(a.material))});for(let a of[...c.children]){if(!/^seal-\d$/.test(a.name))continue;let n=new e.Object3D;n.name=`${a.name}-pivot`,a.position.set(0,-.3/2,0),n.add(a),r.add(n),a.traverse(s=>{s.isMesh&&(s.castShadow=!0,s.material.shadowSide=e.DoubleSide)}),oe[+a.name.slice(5)-1]=n,a.name==="seal-3"&&(a.traverse(s=>{s.isMesh&&(s.material=s.material.clone(),re[s.material.name]||(s.material.userData.temper={value:0},ye.push([s.material,s.material.color.clone()])))}),R={face:a.getObjectByName("seal-3-face"),rewritten:a.getObjectByName("seal-3-face-rewritten")},R.rewritten.visible=!1),a.name==="seal-4"&&a.traverse(s=>{s.isMesh&&(s.material=s.material.clone(),Se.push([s.material,s.material.color.clone()]))}),a.traverse(s=>{if(!(!s.isMesh||he.has(s.material))){for(let v of["roughnessMap","aoMap"])s.material[v]&&(s.material[v].anisotropy=l);We(e,s.material),he.add(s.material)}})}}async function Ke({THREE:e,scene:r,renderer:o,manifest:t,base:u}){let c=new e.TextureLoader,l=t.photo,[m,a,n]=await Promise.all([c.loadAsync(l.mat),c.loadAsync(l.room),c.loadAsync(new URL(l.noise,u).href)]);for(let f of[m,a])f.colorSpace=e.SRGBColorSpace,f.anisotropy=o.capabilities.getMaxAnisotropy();n.minFilter=n.magFilter=e.NearestFilter,n.generateMipmaps=!1,n.wrapS=n.wrapT=e.RepeatWrapping;let s=new e.PlaneGeometry(...l.size).rotateX(-Math.PI/2);Object.assign(P,{cloud:{value:0},cloudRoom:{value:U.room},toGround:{value:0},groundCol:{value:new e.Vector3}});let v=new e.MeshBasicMaterial({map:a,toneMapped:!1});v.onBeforeCompile=f=>{f.uniforms.blueNoise={value:n},Object.assign(f.uniforms,P),f.fragmentShader=`uniform sampler2D blueNoise;
uniform float toGround;
uniform vec3 groundCol;
`+fe+f.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix(outgoingLight * (1.0 - cloudRoom * cloud), groundCol, toGround);
#include <opaque_fragment>`).replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},B=new e.Mesh(s,v),B.position.set(4.4,-.004,-1.2),B.scale.set(1.7,1,1.7);let M=[.084,.917,.109,.922],p=128,y=new Uint8Array(p*p*4);for(let f=0;f<p;f++)for(let b=0;b<p;b++){let N=b/(p-1),I=1-f/(p-1),$=Math.min((N-M[0])*l.size[0],(M[1]-N)*l.size[0],(I-M[2])*l.size[1],(M[3]-I)*l.size[1]),G=Math.min(1,Math.max(0,$/.15));y.fill(Math.round(G*G*(3-2*G)*255),(f*p+b)*4,(f*p+b)*4+4)}let h=new e.DataTexture(y,p,p);h.magFilter=h.minFilter=e.LinearFilter,h.needsUpdate=!0,T={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(t.key.shadow?.box??4),(t.key.shadow?.far??40)-.1,t.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...ze)},matShade:{value:new e.Vector4(k.nx,k.nz,k.c,k.pen)}};let S=new e.MeshLambertMaterial({map:m,alphaMap:h,toneMapped:!1,transparent:!0,depthWrite:!1});S.onBeforeCompile=f=>{Object.assign(f.uniforms,T,P),f.vertexShader=f.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vMatWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),f.fragmentShader=f.fragmentShader.replace("void main() {",`uniform float matBlur;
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
  float r = max(1.5 / matShadowGeo.z, gap * ${we.toFixed(3)} / matShadowGeo.x), lit = 0.0;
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
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},D=new e.Mesh(s,S),D.position.set(l.center[0],-.002,l.center[1]),D.receiveShadow=!1,D.renderOrder=1,r.add(B,D);let g=(f,b)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(f).trim()||b);Q=g("--accent","#f9ad26"),X=Q.clone().lerp(g("--fail","#ff9c8a"),.3).multiplyScalar(.82);let w=Q.clone().lerp(new e.Color("#c9c4b8"),.55);C.temperCore.value.set(X.r,X.g,X.b),C.temperEdge.value.set(w.r,w.g,w.b),z=t.labelsAt??null,O=r.background?.clone(),O&&P.groundCol.value.set(O.r,O.g,O.b),xe=r.environmentRotation.clone()}var ae=[0,0,0];function Ye({THREE:e,scene:r,camera:o,renderer:t,p:u=0,mood:c,narrow:l=!1,key:m,t:a=0}){if(!D)return;P.cloud.value=Pe(a),m.intensity*=1-P.cloud.value,r.environmentRotation.y=xe.y+U.drift*Math.PI/180*Math.sin(2*Math.PI*a/U.driftPeriod);let n=c.mat??0,s=c.drop??0,v=-.002-2.6*s;D.visible=n>.001,D.position.y=v,B.position.y=-.004-2.6*s,T.matBlur.value=c.blur??0,T.matLight.value=n,C.matBounce.value=n*(1-s),t.shadowMap.autoUpdate=D.visible,B.material.color.setScalar(c.room);let M=c.ground??0;P.toGround.value=M,O&&r.background.copy(O).multiplyScalar(c.room+(1-c.room)*M),C.shadeK.value=c.gobo??0,C.sealDpr.value=t.getPixelRatio(),C.cutMask.value=window.__fathom?.cutMask==="hub"?2:window.__fathom?.cutMask?1:0,C.shadeY.value=v;let p=oe[0];if(p){let g=Math.max(0,p.position.y-.15-v-.002);T.matAO.value.set(p.position.x,p.position.z,Math.exp(-g/.08),0),T.matSearch.value=(g+.3+2)*we+.02}let y=c.tamper??0;if(R){R.face.visible=y<.5,R.rewritten.visible=y>=.5;for(let[g,w]of ye)g.color.copy(w),g.userData.temper.value=y,g.emissive.copy(Q).multiplyScalar(.015*y)}for(let[g,w]of Se)g.color.copy(w).multiplyScalar(1-.25*y);let h=new e.Vector3,S=new e.Vector3(0,1,0).applyQuaternion(o.quaternion);ae[0]=S.x,ae[1]=S.y,ae[2]=S.z,Ie.forEach((g,w)=>{let f=oe[w];if(!f){g.style.opacity="0";return}h.copy(f.position).addScaledVector(S,-1.18).project(o),g.style.transform=`translate(${((h.x+1)/2*innerWidth).toFixed(1)}px, ${((1-h.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`;let b=z&&(Array.isArray(z)?z:l?z.narrow??z.wide:z.wide);g.style.opacity=b?Math.min(1,Math.max(0,(u-b[w])/Te)).toFixed(3):""})}function Xe(e,r){if(te){for(let o of["hero","b1","b1out","b2","b3","labels","mat","tamper"])te.style.setProperty(`--${o}`,(r[o]??0).toFixed(3));te.classList.toggle("is-broken",(r.tamper??0)>=.5)}}var be=document.querySelector('[data-stage="seal"]');be&&(window.__sealStage=me(be,ne));
