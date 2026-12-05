import{a as fe}from"./chunk-WOT6VMZA.js";var N={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var te=e=>Math.min(1,Math.max(0,e)),z=(e,s,o)=>e+(s-e)*o,O=(e,s,o)=>[z(e[0],s[0],o),z(e[1],s[1],o),z(e[2],s[2],o)];function V(e,s,o=m=>m.at,a=m=>m.ease){let m=te(s);if(m<=o(e[0]))return[e[0],e[0],0];for(let d=1;d<e.length;d++){let i=e[d-1],n=e[d];if(m<=o(n)){let t=o(n)>o(i)?(m-o(i))/(o(n)-o(i)):1;return[i,n,(N[a(n)]??N.linear)(t),d,t]}}let l=e[e.length-1];return[l,l,0]}function W(e,s,o,a){let m=e.length,l=i=>e[i].at,d=i=>l(i+1)-l(i);return a(e[s-1]).map((i,n)=>{let t=f=>a(e[f])[n],u=f=>d(f)>0?(t(f+1)-t(f))/d(f):0,h=f=>{if(f<=0||f>=m-1)return 0;let M=u(f-1),p=u(f);if(M*p<=0)return 0;let S=2*d(f)+d(f-1),A=d(f)+2*d(f-1);return(S+A)/(S/M+A/p)},g=d(s-1),v=o*o,x=v*o;return(2*x-3*v+1)*t(s-1)+(x-2*v+o)*g*h(s-1)+(3*v-2*x)*t(s)+(x-v)*g*h(s)})}function he(e,s){let[o,a,m,l,d]=V(e,s);return a.ease==="smooth"&&l?{pos:W(e,l,d,i=>i.pos),target:W(e,l,d,i=>i.target),fov:z(o.fov,a.fov,d)}:{pos:O(o.pos,a.pos,m),target:O(o.target,a.target,m),fov:z(o.fov,a.fov,m)}}function ve(e,s){let[o,a,m,l,d]=V(e,s),i=n=>n.rot??[0,0,0];return a.ease==="smooth"&&l?{pos:W(e,l,d,n=>n.pos),rot:W(e,l,d,i)}:{pos:O(o.pos,a.pos,m),rot:O(i(o),i(a),m)}}function ge(e,s){let o={};for(let[a,m]of Object.entries(e??{})){let[l,d,i]=V(m,s,n=>n[0],n=>n[2]);o[a]=z(l[1],d[1],i)}return o}var T=(e,s)=>Array.isArray(e)||!e?e:s?e.narrow??e.wide:e.wide;function xe(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function ae(e,s={}){let o=new URL(e.dataset.manifest,location.href),a=s.manifest??await(await fetch(o)).json(),m=e.dataset.stage||"stage",l=((window.__fathom??={}).stage??={})[m]={progress:0,camera:null,loaded:0,slots:a.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:a.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!xe())return e.classList.add("is-still"),l.state="still",{destroy(){}};let i=e.querySelector("canvas"),n,t,u,h,g,v,x,f=0,M=!1,p=!1,S=null,A,_=[],Q=()=>innerWidth/Math.max(1,innerHeight)<(a.narrowBelow??.75),le=()=>{let r=e.getBoundingClientRect(),c=r.height-innerHeight;return te(c>0?-r.top/c:0)},X=()=>{if(!t)return;let r=i.getBoundingClientRect();t.setPixelRatio(Math.min(devicePixelRatio||1,2)),t.setSize(Math.max(1,Math.round(r.width)),Math.max(1,Math.round(r.height)),!1),h.aspect=r.width/Math.max(1,r.height),h.updateProjectionMatrix(),C()},C=()=>{if(p)return;let r=le(),c=Q(),y=ge(a.mood,r);s.dom?.(r,y,c),e.dataset.progress=r.toFixed(4);for(let L of _)r>=L.after&&!L.started&&(L.started=!0,de(L));if(!t){l.progress=r;return}let w=he(T(a.camera,c),r);h.position.set(...w.pos),h.lookAt(...w.target),h.fov!==w.fov&&(h.fov=w.fov,h.updateProjectionMatrix());for(let[L,ue]of Object.entries(a.tracks??{})){let j=u.getObjectByName(L);if(!j)continue;let ee=ve(T(ue,c),r);j.position.set(...ee.pos),j.rotation.set(...ee.rot.map(pe=>pe*Math.PI/180))}y.key!=null&&(g.intensity=y.key),v&&y.rim!=null&&(v.intensity=y.rim),y.env!=null&&(u.environmentIntensity=y.env),x&&y.ambient!=null&&(x.intensity=y.ambient),s.frame?.({THREE:n,scene:u,camera:h,renderer:t,p:r,mood:y,narrow:c,root:e,key:g,rim:v}),t.render(u,h);let b=t.info.memory;Object.assign(l,{progress:r,camera:w,drawn:l.drawn+1,geometries:b.geometries,textures:b.textures}),l.peakGeometries=Math.max(l.peakGeometries,b.geometries),l.peakTextures=Math.max(l.peakTextures,b.textures),e.classList.add("is-drawn")},J=(r,c)=>{c.name=r.id,r.position&&c.position.set(...r.position),r.rotation&&c.rotation.set(...r.rotation),r.scale!=null&&c.scale.setScalar(r.scale),u.add(c),l.loaded++,s.loaded?.({THREE:n,scene:u,renderer:t,manifest:a,root:e},r,c)},de=r=>A.loadAsync(new URL(r.src,o).href).then(c=>{p||(J(r,c.scene),C())}).catch(c=>{l.error=String(c)}),Z=r=>{let c=new n.DirectionalLight(r.color??"#fff4e6",r.intensity??2);if(c.position.set(...r.pos),r.target&&c.target.position.set(...r.target),r.shadow&&a.shadows){c.castShadow=!0;let y=c.shadow.camera,w=r.shadow.box??4;Object.assign(y,{left:-w,right:w,top:w,bottom:-w,near:.1,far:r.shadow.far??40}),c.shadow.mapSize.set(r.shadow.size??2048,r.shadow.size??2048),c.shadow.radius=r.shadow.radius??6,c.shadow.bias=r.shadow.bias??-4e-4,c.shadow.normalBias=r.shadow.normalBias??.01}return u.add(c,c.target),c},me=async()=>{n=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:r},c]=await Promise.all([import("./chunk-AERRBXMA.js"),a.env?import("./chunk-AIUZL3MW.js"):null]);if(p)return;t=new n.WebGLRenderer({canvas:i,antialias:!0,powerPreference:"high-performance"}),t.outputColorSpace=n.SRGBColorSpace,a.tone==="aces"&&(t.toneMapping=n.ACESFilmicToneMapping),a.tone==="neutral"&&(t.toneMapping=n.NeutralToneMapping),t.toneMappingExposure=a.exposure??1,a.shadows&&(t.shadowMap.enabled=!0,t.shadowMap.type=a.shadowType==="pcf"?n.PCFShadowMap:n.PCFSoftShadowMap),u=new n.Scene,a.background&&(u.background=new n.Color(a.background));let y={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...a.key};if(g=Z(y),a.rim&&(v=Z(a.rim)),a.ambient&&u.add(x=new n.HemisphereLight(a.ambient.sky,a.ambient.ground,a.ambient.intensity)),h=new n.PerspectiveCamera(T(a.camera,Q())[0].fov,1,.05,500),a.up&&h.up.set(...a.up),c){let w=await new c.HDRLoader().loadAsync(new URL(a.env,o).href),b=new n.PMREMGenerator(t);u.environment=b.fromEquirectangular(w).texture,u.environmentRotation.set(...(a.envRotation??[0,0,0]).map(L=>L*Math.PI/180)),w.dispose(),b.dispose()}A=new r;for(let w of a.slots){if(w.after>0){_.push(w);continue}let b=await A.loadAsync(new URL(w.src,o).href);if(p)return;J(w,b.scene)}await s.setup?.({THREE:n,scene:u,renderer:t,camera:h,manifest:a,base:o,root:e}),l.state="live",e.classList.add("is-live"),X()},B=()=>{M&&!f&&(f=requestAnimationFrame(()=>{f=0,C()}))},H=new IntersectionObserver(r=>{M=r.some(c=>c.isIntersecting),M&&!S&&(S=me().catch(c=>{l.state="error",l.error=String(c),e.classList.add("is-still")})),M&&B()},{rootMargin:"100% 0px"});H.observe(e);let E=new ResizeObserver(X);return E.observe(i),addEventListener("scroll",B,{passive:!0}),addEventListener("resize",B),window.__fathom.redraw=C,{ready:()=>S,destroy(){if(p=!0,H.disconnect(),E.disconnect(),removeEventListener("scroll",B),removeEventListener("resize",B),f&&cancelAnimationFrame(f),u?.traverse(r=>{r.geometry?.dispose();for(let c of[r.material].flat().filter(Boolean)){for(let y of Object.values(c))y?.isTexture&&y.dispose();c.dispose()}}),u?.environment?.dispose(),t){let r=t.info.memory;Object.assign(l,{geometries:r.geometries,textures:r.textures,state:"disposed"}),t.dispose(),t.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var Y={};fe(Y,{dom:()=>Ue,frame:()=>Le,loaded:()=>Ge,setup:()=>Ae});var we=[.03,.033,.06],ye=[.76,1.09,.8],re=.09,G,F,k=null,ne=[],ie=[],se,I,K,D=null,P=null,oe=new WeakSet,q=[],Se=[...document.querySelectorAll("[data-seal-label]")],$=document.querySelector('[data-stage="seal"]'),U={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},Me=e=>e.replace(/texture2D\( (\w+), (v\w+Uv) \)/g,"textureGrad( $1, $2, cutGx, cutGy )");function be(e,s,o){s.onBeforeCompile=a=>{Object.assign(a.uniforms,D);let m=a.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
${o?`varying vec3 vPomView;
`:""}void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vShadeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`);o&&(m=m.replace("#include <begin_vertex>",`#include <begin_vertex>
vPomView = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - position;`)),a.vertexShader=m;let l=`uniform float shadeK;
uniform vec4 shadeLine;
uniform vec3 shadeSun;
uniform float shadeY;
uniform float matBounce;
uniform vec3 matTint;
varying vec3 vShadeWorld;
// 0 in the sun, 1 in the window's shadow, for this point traced back to the mat along the sun's direction.
float plateShade() {
  vec2 g = vShadeWorld.xz - shadeSun.xz * ((vShadeWorld.y - shadeY) / max(shadeSun.y, 0.05));
  return shadeK * smoothstep(-shadeLine.w, shadeLine.w, dot(shadeLine.xy, g) + shadeLine.z);
}
`,d=o?`uniform float pomScale;
varying vec3 vPomView;
// The colour map's alpha back to a signed distance in tile pixels, positive inside the cut.
float cutSd(float a) { return ((a * 255.0 - 1.0) / 254.0 - 0.5) * ${8 .toFixed(1)}; }
float cutDepthAt(vec2 uv, vec2 gx, vec2 gy) { return smoothstep(-${2 .toFixed(1)}, ${2 .toFixed(1)}, cutSd(textureGrad(map, uv, gx, gy).a)); }
vec2 pomParallax(vec2 uv, vec2 gx, vec2 gy) {
  vec3 v = normalize(vPomView);
  float layers = mix(28.0, 10.0, clamp(v.y, 0.0, 1.0));
  float step = 1.0 / layers, d = 0.0;
  // The march fades out as the face turns past grazing, where its long steps sparkled along the rim hashes.
  float depth = pomScale * smoothstep(0.1, 0.4, v.y);
  vec2 duv = v.xz / max(v.y, 0.2) * depth * step, cur = uv;
  float h = cutDepthAt(cur, gx, gy);
  for (int i = 0; i < 32; i++) {
    if (d >= h || float(i) >= layers) break;
    cur -= duv; d += step; h = cutDepthAt(cur, gx, gy);
  }
  vec2 prev = cur + duv;
  float after = h - d, before = cutDepthAt(prev, gx, gy) - d + step;
  return mix(cur, prev, clamp(after / (after - before + 1e-5), 0.0, 1.0));
}
`:"",i=o?`void main() {
  vec2 cutGx = dFdx(vMapUv), cutGy = dFdy(vMapUv);
  vec2 pomUv = pomParallax(vMapUv, cutGx, cutGy);
  vec2 cutTs = vec2(textureSize(map, 0));
  // How many tile pixels one screen pixel covers: the wall is never narrower than that, so it never aliases.
  float cutFoot = max(length(cutGx * cutTs), length(cutGy * cutTs));
  float cutW = max(${4 .toFixed(1)}, cutFoot);
  float cutD = cutSd(textureGrad(map, pomUv, cutGx, cutGy).a);
  float cutT = clamp(cutD / cutW + 0.5, 0.0, 1.0);
  float cutK = cutT * cutT * (3.0 - 2.0 * cutT);
  float cutEdge = 4.0 * cutK * (1.0 - cutK);
  vec2 cutStep = max(1.0, cutFoot) / cutTs;
  vec2 cutG = vec2(
    cutSd(textureGrad(map, pomUv + vec2(cutStep.x, 0.0), cutGx, cutGy).a) - cutSd(textureGrad(map, pomUv - vec2(cutStep.x, 0.0), cutGx, cutGy).a),
    cutSd(textureGrad(map, pomUv + vec2(0.0, cutStep.y), cutGx, cutGy).a) - cutSd(textureGrad(map, pomUv - vec2(0.0, cutStep.y), cutGx, cutGy).a)
  ) / (2.0 * max(1.0, cutFoot));
  // The wall's slope: the cut's depth over the wall's width, as a tangent-space tilt toward the floor (the normal map's
  // own convention, +Y up the image). pomScale is the depth in UV, so times the tile's size it is the depth in pixels.
  vec2 cutN = pomScale * cutTs.x * (6.0 * cutT * (1.0 - cutT) / cutW) * vec2(cutG.x, -cutG.y);
#define vMapUv pomUv
#define vNormalMapUv pomUv
#define vRoughnessMapUv pomUv
#define vMetalnessMapUv pomUv
#define vAnisotropyMapUv pomUv
#define vEmissiveMapUv pomUv
`:"void main() {",n=a.fragmentShader.replace("void main() {",l+d+i).replace("#include <aomap_fragment>",`#include <aomap_fragment>
  {
    float s = plateShade();
    reflectedLight.directDiffuse *= 1.0 - 0.94 * s;
    reflectedLight.directSpecular *= 1.0 - 0.94 * s;
    reflectedLight.indirectSpecular *= 1.0 - 0.62 * s;
    reflectedLight.indirectDiffuse *= 1.0 - 0.5 * s;
    vec3 rw = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    reflectedLight.indirectSpecular *= mix(vec3(1.0), matTint, matBounce * smoothstep(0.1, -0.5, rw.y));
  }`);if(o){let t=u=>Me(e.ShaderChunk[u]);n=n.replace("#include <map_fragment>",`${t("map_fragment")}
  diffuseColor.rgb *= 1.0 - 0.54 * cutK;`).replace("#include <roughnessmap_fragment>",`${t("roughnessmap_fragment")}
  roughnessFactor = clamp(roughnessFactor + 0.22 * cutK + 0.3 * cutEdge, 0.04, 1.0);`).replace("#include <metalnessmap_fragment>",t("metalnessmap_fragment")).replace("#include <normal_fragment_maps>",t("normal_fragment_maps").replace("mapN.xy *= normalScale;",`mapN = normalize(vec3(mapN.xy / max(mapN.z, 0.25) + cutN, 1.0));
	mapN.xy *= normalScale;`)).replace("#include <lights_physical_fragment>",t("lights_physical_fragment")).replace("#include <normal_fragment_begin>",e.ShaderChunk.normal_fragment_begin.replace(/vNormalMapUv/g,"cutBaseUv")).replace("vec2 cutGx = dFdx(vMapUv)",`vec2 cutBaseUv = vMapUv;
  vec2 cutGx = dFdx(vMapUv)`)}a.fragmentShader=n,o&&(a.uniforms.pomScale={value:.008/o})},s.customProgramCacheKey=()=>o?`seal-face-sdf-${o}`:"seal-body-shade",s.needsUpdate=!0}function Ge({THREE:e,scene:s,renderer:o,manifest:a},m,l){let d=o.capabilities.getMaxAnisotropy();if(!D){D={shadeK:{value:1},shadeLine:{value:new e.Vector4(U.nx,U.nz,U.c,U.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},matTint:{value:new e.Vector3(...ye)}};let i=a.key,n=new e.Vector3(...i.pos).sub(new e.Vector3(...i.target)).normalize();D.shadeSun.value.copy(n)}for(let i of[...l.children]){if(!/^seal-\d$/.test(i.name))continue;let n=new e.Object3D;n.name=`${i.name}-pivot`,i.position.set(0,-.3/2,0),n.add(i),s.add(n),i.traverse(t=>{t.isMesh&&(t.castShadow=!0,t.material.shadowSide=e.DoubleSide)}),q[+i.name.slice(5)-1]=n,i.name==="seal-3"&&(i.traverse(t=>{t.isMesh&&(t.material=t.material.clone(),ne.push([t.material,t.material.color.clone()]))}),k={face:i.getObjectByName("seal-3-face"),rewritten:i.getObjectByName("seal-3-face-rewritten")},k.rewritten.visible=!1),i.name==="seal-4"&&i.traverse(t=>{t.isMesh&&(t.material=t.material.clone(),ie.push([t.material,t.material.color.clone()]))}),i.traverse(t=>{if(!t.isMesh||oe.has(t.material))return;let u=/-face/.test(t.name);if(u)for(let h of["map","normalMap","roughnessMap","anisotropyMap"])t.material[h]&&(t.material[h].anisotropy=d);be(e,t.material,u?m.id==="seal"?2*.96:4*.96:0),oe.add(t.material)})}}async function Ae({THREE:e,scene:s,renderer:o,manifest:a,base:m}){let l=new e.TextureLoader,d=a.photo,[i,n,t]=await Promise.all([l.loadAsync(d.mat),l.loadAsync(d.room),l.loadAsync(new URL(d.noise,m).href)]);for(let p of[i,n])p.colorSpace=e.SRGBColorSpace,p.anisotropy=o.capabilities.getMaxAnisotropy();t.minFilter=t.magFilter=e.NearestFilter,t.generateMipmaps=!1,t.wrapS=t.wrapT=e.RepeatWrapping;let u=new e.PlaneGeometry(...d.size).rotateX(-Math.PI/2),h=new e.MeshBasicMaterial({map:n,toneMapped:!1});h.onBeforeCompile=p=>{p.uniforms.blueNoise={value:t},p.fragmentShader=`uniform sampler2D blueNoise;
`+p.fragmentShader.replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},F=new e.Mesh(u,h),F.position.set(4.4,-.004,-1.2),F.scale.set(1.7,1,1.7);let g=64,v=new Uint8Array(g*g*4);for(let p=0;p<g;p++)for(let S=0;S<g;S++){let A=Math.min(S,g-1-S,p,g-1-p)/(g-1),_=Math.min(1,A/.05);v.fill(Math.round(_*_*(3-2*_)*255),(p*g+S)*4,(p*g+S)*4+4)}let x=new e.DataTexture(v,g,g);x.magFilter=x.minFilter=e.LinearFilter,x.needsUpdate=!0,P={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(a.key.shadow?.box??4),(a.key.shadow?.far??40)-.1,a.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...we)},matShade:{value:new e.Vector4(U.nx,U.nz,U.c,U.pen)}};let f=new e.MeshLambertMaterial({map:i,alphaMap:x,toneMapped:!1,transparent:!0,depthWrite:!1});f.onBeforeCompile=p=>{Object.assign(p.uniforms,P),p.vertexShader=p.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vMatWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),p.fragmentShader=p.fragmentShader.replace("void main() {",`uniform float matBlur;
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
  float r = max(1.5 / matShadowGeo.z, gap * ${re.toFixed(3)} / matShadowGeo.x), lit = 0.0;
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
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},G=new e.Mesh(u,f),G.position.set(d.center[0],-.002,d.center[1]),G.receiveShadow=!1,G.renderOrder=1,s.add(F,G);let M=(p,S)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(p).trim()||S);I=M("--accent","#f9ad26"),se=I.clone().lerp(M("--fail","#ff9c8a"),.3).multiplyScalar(.82),K=s.background?.clone()}var R=[0,0,0];function Le({THREE:e,scene:s,camera:o,renderer:a,mood:m,key:l}){if(!G)return;let d=m.mat??0,i=m.drop??0,n=-.002-2.6*i;G.visible=d>.001,G.position.y=n,F.position.y=-.004-2.6*i,P.matBlur.value=m.blur??0,P.matLight.value=d,D.matBounce.value=d,a.shadowMap.autoUpdate=G.visible,F.material.color.setScalar(m.room),K&&s.background.copy(K).multiplyScalar(m.room),D.shadeK.value=m.gobo??0,D.shadeY.value=n;let t=q[0];if(t){let v=Math.max(0,t.position.y-.15-n-.002);P.matAO.value.set(t.position.x,t.position.z,Math.exp(-v/.08),0),P.matSearch.value=(v+.3+2)*re+.02}let u=m.tamper??0;if(k){k.face.visible=u<.5,k.rewritten.visible=u>=.5;let v=m.lit??1;for(let[x,f]of ne)x.color.copy(f).lerp(se,u),x.emissive.copy(I).multiplyScalar(.015*u*v)}for(let[v,x]of ie)v.color.copy(x).multiplyScalar(1-.45*u);let h=new e.Vector3,g=new e.Vector3(0,1,0).applyQuaternion(o.quaternion);R[0]=g.x,R[1]=g.y,R[2]=g.z,Se.forEach((v,x)=>{let f=q[x];if(!f){v.style.opacity="0";return}h.copy(f.position).addScaledVector(g,-1.18).project(o),v.style.transform=`translate(${((h.x+1)/2*innerWidth).toFixed(1)}px, ${((1-h.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`,v.style.opacity=""})}function Ue(e,s){if($){for(let o of["hero","b1","b2","b3","labels","mat"])$.style.setProperty(`--${o}`,(s[o]??0).toFixed(3));$.classList.toggle("is-broken",(s.tamper??0)>=.5)}}var ce=document.querySelector('[data-stage="seal"]');ce&&(window.__sealStage=ae(ce,Y));
