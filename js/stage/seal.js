import{a as ge}from"./chunk-WOT6VMZA.js";var R={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var ne=e=>Math.min(1,Math.max(0,e)),_=(e,n,o)=>e+(n-e)*o,I=(e,n,o)=>[_(e[0],n[0],o),_(e[1],n[1],o),_(e[2],n[2],o)];function K(e,n,o=c=>c.at,t=c=>c.ease){let c=ne(n);if(c<=o(e[0]))return[e[0],e[0],0];for(let l=1;l<e.length;l++){let u=e[l-1],a=e[l];if(c<=o(a)){let s=o(a)>o(u)?(c-o(u))/(o(a)-o(u)):1;return[u,a,(R[t(a)]??R.linear)(s),l,s]}}let m=e[e.length-1];return[m,m,0]}function U(e,n,o,t){let c=e.length,m=u=>e[u].at,l=u=>m(u+1)-m(u);return t(e[n-1]).map((u,a)=>{let s=p=>t(e[p])[a],i=p=>l(p)>0?(s(p+1)-s(p))/l(p):0,v=p=>{if(p<=0||p>=c-1)return 0;let L=i(p-1),b=i(p);if(L*b<=0)return 0;let h=2*l(p)+l(p-1),y=l(p)+2*l(p-1);return(h+y)/(h/L+y/b)},x=l(n-1),f=o*o,g=f*o;return(2*g-3*f+1)*s(n-1)+(g-2*f+o)*x*v(n-1)+(3*f-2*g)*s(n)+(g-f)*x*v(n)})}function we(e,n){let[o,t,c,m,l]=K(e,n);return t.ease==="smooth"&&m?{pos:U(e,m,l,u=>u.pos),target:U(e,m,l,u=>u.target),fov:_(o.fov,t.fov,l)}:{pos:I(o.pos,t.pos,c),target:I(o.target,t.target,c),fov:_(o.fov,t.fov,c)}}function xe(e,n){let[o,t,c,m,l]=K(e,n),u=a=>a.rot??[0,0,0];return t.ease==="smooth"&&m?{pos:U(e,m,l,a=>a.pos),rot:U(e,m,l,u)}:{pos:I(o.pos,t.pos,c),rot:I(u(o),u(t),c)}}function ye(e,n){let o={};for(let[t,c]of Object.entries(e??{})){let[m,l,u]=K(c,n,a=>a[0],a=>a[2]);o[t]=_(m[1],l[1],u)}return o}var q=(e,n)=>Array.isArray(e)||!e?e:n?e.narrow??e.wide:e.wide;function Se(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function ie(e,n={}){let o=new URL(e.dataset.manifest,location.href),t=n.manifest??await(await fetch(o)).json(),c=e.dataset.stage||"stage",m=((window.__fathom??={}).stage??={})[c]={progress:0,camera:null,loaded:0,slots:t.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:t.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!Se())return e.classList.add("is-still"),m.state="still",{destroy(){}};let u=e.querySelector("canvas"),a,s,i,v,x,f,g,p=0,L=!1,b=!1,h=null,y,T=[],k=()=>innerWidth/Math.max(1,innerHeight)<(t.narrowBelow??.75),V=()=>{let r=e.getBoundingClientRect(),d=r.height-innerHeight;return ne(d>0?-r.top/d:0)},O=()=>{if(!s)return;let r=u.getBoundingClientRect();s.setPixelRatio(Math.min(devicePixelRatio||1,2)),s.setSize(Math.max(1,Math.round(r.width)),Math.max(1,Math.round(r.height)),!1),v.aspect=r.width/Math.max(1,r.height),v.updateProjectionMatrix(),j()},j=()=>{if(b)return;let r=V(),d=k(),w=ye(t.mood,r);n.dom?.(r,w,d),e.dataset.progress=r.toFixed(4);for(let A of T)r>=A.after&&!A.started&&(A.started=!0,pe(A));if(!s){m.progress=r;return}let S=we(q(t.camera,d),r);v.position.set(...S.pos),v.lookAt(...S.target),v.fov!==S.fov&&(v.fov=S.fov,v.updateProjectionMatrix());for(let[A,$]of Object.entries(t.tracks??{})){let N=i.getObjectByName(A);if(!N)continue;let re=xe(q($,d),r);N.position.set(...re.pos),N.rotation.set(...re.rot.map(ve=>ve*Math.PI/180))}w.key!=null&&(x.intensity=w.key),f&&w.rim!=null&&(f.intensity=w.rim),w.env!=null&&(i.environmentIntensity=w.env),g&&w.ambient!=null&&(g.intensity=w.ambient),n.frame?.({THREE:a,scene:i,camera:v,renderer:s,p:r,mood:w,narrow:d,root:e,key:x,rim:f}),s.render(i,v);let M=s.info.memory;Object.assign(m,{progress:r,camera:S,drawn:m.drawn+1,geometries:M.geometries,textures:M.textures}),m.peakGeometries=Math.max(m.peakGeometries,M.geometries),m.peakTextures=Math.max(m.peakTextures,M.textures),e.classList.add("is-drawn")},ee=(r,d)=>{d.name=r.id,r.position&&d.position.set(...r.position),r.rotation&&d.rotation.set(...r.rotation),r.scale!=null&&d.scale.setScalar(r.scale),i.add(d),m.loaded++,n.loaded?.({THREE:a,scene:i,renderer:s,manifest:t,root:e},r,d)},pe=r=>y.loadAsync(new URL(r.src,o).href).then(d=>{b||(ee(r,d.scene),j())}).catch(d=>{m.error=String(d)}),te=r=>{let d=new a.DirectionalLight(r.color??"#fff4e6",r.intensity??2);if(d.position.set(...r.pos),r.target&&d.target.position.set(...r.target),r.shadow&&t.shadows){d.castShadow=!0;let w=d.shadow.camera,S=r.shadow.box??4;Object.assign(w,{left:-S,right:S,top:S,bottom:-S,near:.1,far:r.shadow.far??40}),d.shadow.mapSize.set(r.shadow.size??2048,r.shadow.size??2048),d.shadow.radius=r.shadow.radius??6,d.shadow.bias=r.shadow.bias??-4e-4,d.shadow.normalBias=r.shadow.normalBias??.01}return i.add(d,d.target),d},he=async()=>{a=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:r},{MeshoptDecoder:d},w]=await Promise.all([import("./chunk-AERRBXMA.js"),import("./chunk-LNJWIKR7.js"),t.env?import("./chunk-AIUZL3MW.js"):null]);if(b)return;s=new a.WebGLRenderer({canvas:u,antialias:!0,powerPreference:"high-performance"}),s.outputColorSpace=a.SRGBColorSpace,t.tone==="aces"&&(s.toneMapping=a.ACESFilmicToneMapping),t.tone==="neutral"&&(s.toneMapping=a.NeutralToneMapping),s.toneMappingExposure=t.exposure??1,t.shadows&&(s.shadowMap.enabled=!0,s.shadowMap.type=t.shadowType==="pcf"?a.PCFShadowMap:a.PCFSoftShadowMap),i=new a.Scene,t.background&&(i.background=new a.Color(t.background));let S={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...t.key};if(x=te(S),t.rim&&(f=te(t.rim)),t.ambient&&i.add(g=new a.HemisphereLight(t.ambient.sky,t.ambient.ground,t.ambient.intensity)),v=new a.PerspectiveCamera(q(t.camera,k())[0].fov,1,.05,500),t.up&&v.up.set(...t.up),w){let M=await new w.HDRLoader().loadAsync(new URL(t.env,o).href),A=new a.PMREMGenerator(s);i.environment=A.fromEquirectangular(M).texture,i.environmentRotation.set(...(t.envRotation??[0,0,0]).map($=>$*Math.PI/180)),M.dispose(),A.dispose()}y=new r,y.setMeshoptDecoder(d);for(let M of t.slots){if(M.after>0){T.push(M);continue}let A=await y.loadAsync(new URL(M.src,o).href);if(b)return;ee(M,A.scene)}await n.setup?.({THREE:a,scene:i,renderer:s,camera:v,manifest:t,base:o,root:e}),m.state="live",e.classList.add("is-live"),O()},G=()=>{L&&!p&&(p=requestAnimationFrame(()=>{p=0,j()}))},ae=new IntersectionObserver(r=>{L=r.some(d=>d.isIntersecting),L&&!h&&(h=he().catch(d=>{m.state="error",m.error=String(d),e.classList.add("is-still")})),L&&G()},{rootMargin:"100% 0px"});ae.observe(e);let oe=new ResizeObserver(O);return oe.observe(u),addEventListener("scroll",G,{passive:!0}),addEventListener("resize",G),window.__fathom.redraw=j,{ready:()=>h,destroy(){if(b=!0,ae.disconnect(),oe.disconnect(),removeEventListener("scroll",G),removeEventListener("resize",G),p&&cancelAnimationFrame(p),i?.traverse(r=>{r.geometry?.dispose();for(let d of[r.material].flat().filter(Boolean)){for(let w of Object.values(d))w?.isTexture&&w.dispose();d.dispose()}}),i?.environment?.dispose(),s){let r=s.info.memory;Object.assign(m,{geometries:r.geometries,textures:r.textures,state:"disposed"}),s.dispose(),s.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var E={};ge(E,{dom:()=>Pe,frame:()=>_e,loaded:()=>Ce,setup:()=>Oe});var Me=[.064,.069,.115],be=[.76,1.09,.8],le=.09,z,P,W=null,de=[],me=[],ue,X,J,D=null,B=null,se=new WeakSet,Z=[],Ae=[...document.querySelectorAll("[data-seal-label]")],Y=document.querySelector('[data-stage="seal"]'),F={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},Le={"face steel":.55,"turned steel":.7,"cut steel":.55},C={color:.4,fill:.1,gap:1.6,under:3,numeral:.26},H={"cut steel":{color:.56,roughness:.27}},ce={color:.5,roughness:.36},ze=["name","color","roughness","metalness","map","roughnessMap","metalnessMap","aoMap","aoMapIntensity","normalMap","normalScale","emissive","emissiveMap","emissiveIntensity","envMapIntensity","side","flatShading","userData"];function De(e,n){let o=new e.MeshPhysicalMaterial;for(let c of ze)n[c]!==void 0&&(o[c]=n[c]?.isColor||n[c]?.isVector2?n[c].clone():n[c]);o.anisotropy=Le[n.name];let t=H[n.name];return t&&(o.color.setScalar(t.color),o.roughness=t.roughness),o}function Fe(e,n){let o=!!H[n.name];n.onBeforeCompile=t=>{Object.assign(t.uniforms,D),t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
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
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${ce.color.toFixed(3)}), wall);
    roughnessFactor = mix(roughnessFactor, ${ce.roughness.toFixed(3)}, wall);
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
#include <opaque_fragment>`)},n.customProgramCacheKey=()=>o?"seal-steel-shade-floor-3":"seal-steel-shade",n.needsUpdate=!0}function Ce({THREE:e,scene:n,renderer:o,manifest:t},c,m){let l=o.capabilities.getMaxAnisotropy();if(!D){D={shadeK:{value:1},shadeLine:{value:new e.Vector4(F.nx,F.nz,F.c,F.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},floorFill:{value:C.fill},matTint:{value:new e.Vector3(...be)}};let a=t.key,s=new e.Vector3(...a.pos).sub(new e.Vector3(...a.target)).normalize();D.shadeSun.value.copy(s)}let u=new Map;m.traverse(a=>{a.isMesh&&(u.has(a.material)||u.set(a.material,De(e,a.material)),a.material=u.get(a.material))});for(let a of[...m.children]){if(!/^seal-\d$/.test(a.name))continue;let s=new e.Object3D;s.name=`${a.name}-pivot`,a.position.set(0,-.3/2,0),s.add(a),n.add(s),a.traverse(i=>{i.isMesh&&(i.castShadow=!0,i.material.shadowSide=e.DoubleSide)}),Z[+a.name.slice(5)-1]=s,a.name==="seal-3"&&(a.traverse(i=>{i.isMesh&&(i.material=i.material.clone(),H[i.material.name]||de.push([i.material,i.material.color.clone()]))}),W={face:a.getObjectByName("seal-3-face"),rewritten:a.getObjectByName("seal-3-face-rewritten")},W.rewritten.visible=!1),a.name==="seal-4"&&a.traverse(i=>{i.isMesh&&(i.material=i.material.clone(),me.push([i.material,i.material.color.clone()]))}),a.traverse(i=>{if(!(!i.isMesh||se.has(i.material))){for(let v of["roughnessMap","aoMap"])i.material[v]&&(i.material[v].anisotropy=l);Fe(e,i.material),se.add(i.material)}})}}async function Oe({THREE:e,scene:n,renderer:o,manifest:t,base:c}){let m=new e.TextureLoader,l=t.photo,[u,a,s]=await Promise.all([m.loadAsync(l.mat),m.loadAsync(l.room),m.loadAsync(new URL(l.noise,c).href)]);for(let h of[u,a])h.colorSpace=e.SRGBColorSpace,h.anisotropy=o.capabilities.getMaxAnisotropy();s.minFilter=s.magFilter=e.NearestFilter,s.generateMipmaps=!1,s.wrapS=s.wrapT=e.RepeatWrapping;let i=new e.PlaneGeometry(...l.size).rotateX(-Math.PI/2),v=new e.MeshBasicMaterial({map:a,toneMapped:!1});v.onBeforeCompile=h=>{h.uniforms.blueNoise={value:s},h.fragmentShader=`uniform sampler2D blueNoise;
`+h.fragmentShader.replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},P=new e.Mesh(i,v),P.position.set(4.4,-.004,-1.2),P.scale.set(1.7,1,1.7);let x=[.084,.917,.109,.922],f=128,g=new Uint8Array(f*f*4);for(let h=0;h<f;h++)for(let y=0;y<f;y++){let T=y/(f-1),k=1-h/(f-1),V=Math.min((T-x[0])*l.size[0],(x[1]-T)*l.size[0],(k-x[2])*l.size[1],(x[3]-k)*l.size[1]),O=Math.min(1,Math.max(0,V/.15));g.fill(Math.round(O*O*(3-2*O)*255),(h*f+y)*4,(h*f+y)*4+4)}let p=new e.DataTexture(g,f,f);p.magFilter=p.minFilter=e.LinearFilter,p.needsUpdate=!0,B={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(t.key.shadow?.box??4),(t.key.shadow?.far??40)-.1,t.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...Me)},matShade:{value:new e.Vector4(F.nx,F.nz,F.c,F.pen)}};let L=new e.MeshLambertMaterial({map:u,alphaMap:p,toneMapped:!1,transparent:!0,depthWrite:!1});L.onBeforeCompile=h=>{Object.assign(h.uniforms,B),h.vertexShader=h.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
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
  float r = max(1.5 / matShadowGeo.z, gap * ${le.toFixed(3)} / matShadowGeo.x), lit = 0.0;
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
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},z=new e.Mesh(i,L),z.position.set(l.center[0],-.002,l.center[1]),z.receiveShadow=!1,z.renderOrder=1,n.add(P,z);let b=(h,y)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(h).trim()||y);X=b("--accent","#f9ad26"),ue=X.clone().lerp(b("--fail","#ff9c8a"),.3).multiplyScalar(.82),J=n.background?.clone()}var Q=[0,0,0];function _e({THREE:e,scene:n,camera:o,renderer:t,mood:c,key:m}){if(!z)return;let l=c.mat??0,u=c.drop??0,a=-.002-2.6*u;z.visible=l>.001,z.position.y=a,P.position.y=-.004-2.6*u,B.matBlur.value=c.blur??0,B.matLight.value=l,D.matBounce.value=l*(1-u),t.shadowMap.autoUpdate=z.visible,P.material.color.setScalar(c.room),J&&n.background.copy(J).multiplyScalar(c.room),D.shadeK.value=c.gobo??0,D.floorFill.value=C.fill*(c.lit??1),D.shadeY.value=a;let s=Z[0];if(s){let f=Math.max(0,s.position.y-.15-a-.002);B.matAO.value.set(s.position.x,s.position.z,Math.exp(-f/.08),0),B.matSearch.value=(f+.3+2)*le+.02}let i=c.tamper??0;if(W){W.face.visible=i<.5,W.rewritten.visible=i>=.5;let f=c.lit??1;for(let[g,p]of de)g.color.copy(p).lerp(ue,i),g.emissive.copy(X).multiplyScalar(.015*i*f)}for(let[f,g]of me)f.color.copy(g).multiplyScalar(1-.45*i);let v=new e.Vector3,x=new e.Vector3(0,1,0).applyQuaternion(o.quaternion);Q[0]=x.x,Q[1]=x.y,Q[2]=x.z,Ae.forEach((f,g)=>{let p=Z[g];if(!p){f.style.opacity="0";return}v.copy(p.position).addScaledVector(x,-1.18).project(o),f.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px, ${((1-v.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`,f.style.opacity=""})}function Pe(e,n){if(Y){for(let o of["hero","b1","b2","b3","labels","mat"])Y.style.setProperty(`--${o}`,(n[o]??0).toFixed(3));Y.classList.toggle("is-broken",(n.tamper??0)>=.5)}}var fe=document.querySelector('[data-stage="seal"]');fe&&(window.__sealStage=ie(fe,E));
