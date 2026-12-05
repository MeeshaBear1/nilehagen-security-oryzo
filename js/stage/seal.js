import{a as ve}from"./chunk-WOT6VMZA.js";var $={linear:e=>e,in:e=>e*e,out:e=>1-(1-e)*(1-e),inOut:e=>e*e*(3-2*e)};var re=e=>Math.min(1,Math.max(0,e)),O=(e,n,o)=>e+(n-e)*o,V=(e,n,o)=>[O(e[0],n[0],o),O(e[1],n[1],o),O(e[2],n[2],o)];function q(e,n,o=l=>l.at,t=l=>l.ease){let l=re(n);if(l<=o(e[0]))return[e[0],e[0],0];for(let c=1;c<e.length;c++){let u=e[c-1],a=e[c];if(l<=o(a)){let s=o(a)>o(u)?(l-o(u))/(o(a)-o(u)):1;return[u,a,($[t(a)]??$.linear)(s),c,s]}}let m=e[e.length-1];return[m,m,0]}function W(e,n,o,t){let l=e.length,m=u=>e[u].at,c=u=>m(u+1)-m(u);return t(e[n-1]).map((u,a)=>{let s=p=>t(e[p])[a],i=p=>c(p)>0?(s(p+1)-s(p))/c(p):0,v=p=>{if(p<=0||p>=l-1)return 0;let L=i(p-1),b=i(p);if(L*b<=0)return 0;let h=2*c(p)+c(p-1),y=c(p)+2*c(p-1);return(h+y)/(h/L+y/b)},x=c(n-1),f=o*o,g=f*o;return(2*g-3*f+1)*s(n-1)+(g-2*f+o)*x*v(n-1)+(3*f-2*g)*s(n)+(g-f)*x*v(n)})}function ge(e,n){let[o,t,l,m,c]=q(e,n);return t.ease==="smooth"&&m?{pos:W(e,m,c,u=>u.pos),target:W(e,m,c,u=>u.target),fov:O(o.fov,t.fov,c)}:{pos:V(o.pos,t.pos,l),target:V(o.target,t.target,l),fov:O(o.fov,t.fov,l)}}function we(e,n){let[o,t,l,m,c]=q(e,n),u=a=>a.rot??[0,0,0];return t.ease==="smooth"&&m?{pos:W(e,m,c,a=>a.pos),rot:W(e,m,c,u)}:{pos:V(o.pos,t.pos,l),rot:V(u(o),u(t),l)}}function xe(e,n){let o={};for(let[t,l]of Object.entries(e??{})){let[m,c,u]=q(l,n,a=>a[0],a=>a[2]);o[t]=O(m[1],c[1],u)}return o}var R=(e,n)=>Array.isArray(e)||!e?e:n?e.narrow??e.wide:e.wide;function ye(){try{return!!document.createElement("canvas").getContext("webgl2")}catch{return!1}}async function ne(e,n={}){let o=new URL(e.dataset.manifest,location.href),t=n.manifest??await(await fetch(o)).json(),l=e.dataset.stage||"stage",m=((window.__fathom??={}).stage??={})[l]={progress:0,camera:null,loaded:0,slots:t.slots.length,drawn:0,geometries:0,textures:0,peakGeometries:0,peakTextures:0,renderer:t.renderer??"webgl2",state:"poster"};if(matchMedia("(prefers-reduced-motion: reduce)").matches||!ye())return e.classList.add("is-still"),m.state="still",{destroy(){}};let u=e.querySelector("canvas"),a,s,i,v,x,f,g,p=0,L=!1,b=!1,h=null,y,F=[],k=()=>innerWidth/Math.max(1,innerHeight)<(t.narrowBelow??.75),U=()=>{let r=e.getBoundingClientRect(),d=r.height-innerHeight;return re(d>0?-r.top/d:0)},B=()=>{if(!s)return;let r=u.getBoundingClientRect();s.setPixelRatio(Math.min(devicePixelRatio||1,2)),s.setSize(Math.max(1,Math.round(r.width)),Math.max(1,Math.round(r.height)),!1),v.aspect=r.width/Math.max(1,r.height),v.updateProjectionMatrix(),G()},G=()=>{if(b)return;let r=U(),d=k(),w=xe(t.mood,r);n.dom?.(r,w,d),e.dataset.progress=r.toFixed(4);for(let A of F)r>=A.after&&!A.started&&(A.started=!0,fe(A));if(!s){m.progress=r;return}let S=ge(R(t.camera,d),r);v.position.set(...S.pos),v.lookAt(...S.target),v.fov!==S.fov&&(v.fov=S.fov,v.updateProjectionMatrix());for(let[A,I]of Object.entries(t.tracks??{})){let N=i.getObjectByName(A);if(!N)continue;let oe=we(R(I,d),r);N.position.set(...oe.pos),N.rotation.set(...oe.rot.map(he=>he*Math.PI/180))}w.key!=null&&(x.intensity=w.key),f&&w.rim!=null&&(f.intensity=w.rim),w.env!=null&&(i.environmentIntensity=w.env),g&&w.ambient!=null&&(g.intensity=w.ambient),n.frame?.({THREE:a,scene:i,camera:v,renderer:s,p:r,mood:w,narrow:d,root:e,key:x,rim:f}),s.render(i,v);let M=s.info.memory;Object.assign(m,{progress:r,camera:S,drawn:m.drawn+1,geometries:M.geometries,textures:M.textures}),m.peakGeometries=Math.max(m.peakGeometries,M.geometries),m.peakTextures=Math.max(m.peakTextures,M.textures),e.classList.add("is-drawn")},E=(r,d)=>{d.name=r.id,r.position&&d.position.set(...r.position),r.rotation&&d.rotation.set(...r.rotation),r.scale!=null&&d.scale.setScalar(r.scale),i.add(d),m.loaded++,n.loaded?.({THREE:a,scene:i,renderer:s,manifest:t,root:e},r,d)},fe=r=>y.loadAsync(new URL(r.src,o).href).then(d=>{b||(E(r,d.scene),G())}).catch(d=>{m.error=String(d)}),ee=r=>{let d=new a.DirectionalLight(r.color??"#fff4e6",r.intensity??2);if(d.position.set(...r.pos),r.target&&d.target.position.set(...r.target),r.shadow&&t.shadows){d.castShadow=!0;let w=d.shadow.camera,S=r.shadow.box??4;Object.assign(w,{left:-S,right:S,top:S,bottom:-S,near:.1,far:r.shadow.far??40}),d.shadow.mapSize.set(r.shadow.size??2048,r.shadow.size??2048),d.shadow.radius=r.shadow.radius??6,d.shadow.bias=r.shadow.bias??-4e-4,d.shadow.normalBias=r.shadow.normalBias??.01}return i.add(d,d.target),d},pe=async()=>{a=await import("./chunk-OE5G2VSO.js");let[{GLTFLoader:r},{MeshoptDecoder:d},w]=await Promise.all([import("./chunk-AERRBXMA.js"),import("./chunk-LNJWIKR7.js"),t.env?import("./chunk-AIUZL3MW.js"):null]);if(b)return;s=new a.WebGLRenderer({canvas:u,antialias:!0,powerPreference:"high-performance"}),s.outputColorSpace=a.SRGBColorSpace,t.tone==="aces"&&(s.toneMapping=a.ACESFilmicToneMapping),t.tone==="neutral"&&(s.toneMapping=a.NeutralToneMapping),s.toneMappingExposure=t.exposure??1,t.shadows&&(s.shadowMap.enabled=!0,s.shadowMap.type=t.shadowType==="pcf"?a.PCFShadowMap:a.PCFSoftShadowMap),i=new a.Scene,t.background&&(i.background=new a.Color(t.background));let S={pos:[3,5,4],color:"#fff4e6",intensity:2.2,...t.key};if(x=ee(S),t.rim&&(f=ee(t.rim)),t.ambient&&i.add(g=new a.HemisphereLight(t.ambient.sky,t.ambient.ground,t.ambient.intensity)),v=new a.PerspectiveCamera(R(t.camera,k())[0].fov,1,.05,500),t.up&&v.up.set(...t.up),w){let M=await new w.HDRLoader().loadAsync(new URL(t.env,o).href),A=new a.PMREMGenerator(s);i.environment=A.fromEquirectangular(M).texture,i.environmentRotation.set(...(t.envRotation??[0,0,0]).map(I=>I*Math.PI/180)),M.dispose(),A.dispose()}y=new r,y.setMeshoptDecoder(d);for(let M of t.slots){if(M.after>0){F.push(M);continue}let A=await y.loadAsync(new URL(M.src,o).href);if(b)return;E(M,A.scene)}await n.setup?.({THREE:a,scene:i,renderer:s,camera:v,manifest:t,base:o,root:e}),m.state="live",e.classList.add("is-live"),B()},T=()=>{L&&!p&&(p=requestAnimationFrame(()=>{p=0,G()}))},te=new IntersectionObserver(r=>{L=r.some(d=>d.isIntersecting),L&&!h&&(h=pe().catch(d=>{m.state="error",m.error=String(d),e.classList.add("is-still")})),L&&T()},{rootMargin:"100% 0px"});te.observe(e);let ae=new ResizeObserver(B);return ae.observe(u),addEventListener("scroll",T,{passive:!0}),addEventListener("resize",T),window.__fathom.redraw=G,{ready:()=>h,destroy(){if(b=!0,te.disconnect(),ae.disconnect(),removeEventListener("scroll",T),removeEventListener("resize",T),p&&cancelAnimationFrame(p),i?.traverse(r=>{r.geometry?.dispose();for(let d of[r.material].flat().filter(Boolean)){for(let w of Object.values(d))w?.isTexture&&w.dispose();d.dispose()}}),i?.environment?.dispose(),s){let r=s.info.memory;Object.assign(m,{geometries:r.geometries,textures:r.textures,state:"disposed"}),s.dispose(),s.forceContextLoss?.()}e.classList.remove("is-live","is-drawn")}}}var H={};ve(H,{dom:()=>_e,frame:()=>Oe,loaded:()=>Ce,setup:()=>Be});var Se=[.064,.069,.115],Me=[.76,1.09,.8],ce=.09,z,_,j=null,le=[],de=[],me,Q,X,C=null,P=null,ie=new WeakSet,J=[],be=[...document.querySelectorAll("[data-seal-label]")],K=document.querySelector('[data-stage="seal"]'),D={nx:1/Math.hypot(1,1.045),nz:1.045/Math.hypot(1,1.045),c:-6.292/Math.hypot(1,1.045),pen:.035},Ae={"face steel":.55,"turned steel":.7},Z={"cut steel":{color:.035,roughness:.42}},se={color:.5,roughness:.36},Le=["name","color","roughness","metalness","map","roughnessMap","metalnessMap","aoMap","aoMapIntensity","normalMap","normalScale","emissive","emissiveMap","emissiveIntensity","envMapIntensity","side","flatShading","userData"];function ze(e,n){let o=new e.MeshPhysicalMaterial;for(let l of Le)n[l]!==void 0&&(o[l]=n[l]?.isColor||n[l]?.isVector2?n[l].clone():n[l]);o.anisotropy=Ae[n.name];let t=Z[n.name];return t&&(o.color.setScalar(t.color),o.roughness=t.roughness),o}function De(e,n){let o=!!Z[n.name];n.onBeforeCompile=t=>{Object.assign(t.uniforms,C),t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vShadeWorld;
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
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${se.color.toFixed(3)}), wall);
    roughnessFactor = mix(roughnessFactor, ${se.roughness.toFixed(3)}, wall);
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
  }`)},n.customProgramCacheKey=()=>o?"seal-steel-shade-fill":"seal-steel-shade",n.needsUpdate=!0}function Ce({THREE:e,scene:n,renderer:o,manifest:t},l,m){let c=o.capabilities.getMaxAnisotropy();if(!C){C={shadeK:{value:1},shadeLine:{value:new e.Vector4(D.nx,D.nz,D.c,D.pen)},shadeSun:{value:new e.Vector3(0,1,0)},shadeY:{value:0},matBounce:{value:1},matTint:{value:new e.Vector3(...Me)}};let a=t.key,s=new e.Vector3(...a.pos).sub(new e.Vector3(...a.target)).normalize();C.shadeSun.value.copy(s)}let u=new Map;m.traverse(a=>{a.isMesh&&(u.has(a.material)||u.set(a.material,ze(e,a.material)),a.material=u.get(a.material))});for(let a of[...m.children]){if(!/^seal-\d$/.test(a.name))continue;let s=new e.Object3D;s.name=`${a.name}-pivot`,a.position.set(0,-.3/2,0),s.add(a),n.add(s),a.traverse(i=>{i.isMesh&&(i.castShadow=!0,i.material.shadowSide=e.DoubleSide)}),J[+a.name.slice(5)-1]=s,a.name==="seal-3"&&(a.traverse(i=>{i.isMesh&&(i.material=i.material.clone(),Z[i.material.name]||le.push([i.material,i.material.color.clone()]))}),j={face:a.getObjectByName("seal-3-face"),rewritten:a.getObjectByName("seal-3-face-rewritten")},j.rewritten.visible=!1),a.name==="seal-4"&&a.traverse(i=>{i.isMesh&&(i.material=i.material.clone(),de.push([i.material,i.material.color.clone()]))}),a.traverse(i=>{if(!(!i.isMesh||ie.has(i.material))){for(let v of["roughnessMap","aoMap"])i.material[v]&&(i.material[v].anisotropy=c);De(e,i.material),ie.add(i.material)}})}}async function Be({THREE:e,scene:n,renderer:o,manifest:t,base:l}){let m=new e.TextureLoader,c=t.photo,[u,a,s]=await Promise.all([m.loadAsync(c.mat),m.loadAsync(c.room),m.loadAsync(new URL(c.noise,l).href)]);for(let h of[u,a])h.colorSpace=e.SRGBColorSpace,h.anisotropy=o.capabilities.getMaxAnisotropy();s.minFilter=s.magFilter=e.NearestFilter,s.generateMipmaps=!1,s.wrapS=s.wrapT=e.RepeatWrapping;let i=new e.PlaneGeometry(...c.size).rotateX(-Math.PI/2),v=new e.MeshBasicMaterial({map:a,toneMapped:!1});v.onBeforeCompile=h=>{h.uniforms.blueNoise={value:s},h.fragmentShader=`uniform sampler2D blueNoise;
`+h.fragmentShader.replace("#include <dithering_fragment>","gl_FragColor.rgb += (texture2D(blueNoise, gl_FragCoord.xy / 64.0).r - 0.5) * (2.0 / 255.0);")},_=new e.Mesh(i,v),_.position.set(4.4,-.004,-1.2),_.scale.set(1.7,1,1.7);let x=[.084,.917,.109,.922],f=128,g=new Uint8Array(f*f*4);for(let h=0;h<f;h++)for(let y=0;y<f;y++){let F=y/(f-1),k=1-h/(f-1),U=Math.min((F-x[0])*c.size[0],(x[1]-F)*c.size[0],(k-x[2])*c.size[1],(x[3]-k)*c.size[1]),B=Math.min(1,Math.max(0,U/.15));g.fill(Math.round(B*B*(3-2*B)*255),(h*f+y)*4,(h*f+y)*4+4)}let p=new e.DataTexture(g,f,f);p.magFilter=p.minFilter=e.LinearFilter,p.needsUpdate=!0,P={matBlur:{value:0},matLight:{value:1},matSearch:{value:.05},matShadowGeo:{value:new e.Vector3(2*(t.key.shadow?.box??4),(t.key.shadow?.far??40)-.1,t.key.shadow?.size??2048)},matAO:{value:new e.Vector4(0,0,0,0)},matShare:{value:new e.Vector3(...Se)},matShade:{value:new e.Vector4(D.nx,D.nz,D.c,D.pen)}};let L=new e.MeshLambertMaterial({map:u,alphaMap:p,toneMapped:!1,transparent:!0,depthWrite:!1});L.onBeforeCompile=h=>{Object.assign(h.uniforms,P),h.vertexShader=h.vertexShader.replace("void main() {",`varying vec3 vMatWorld;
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
  float r = max(1.5 / matShadowGeo.z, gap * ${ce.toFixed(3)} / matShadowGeo.x), lit = 0.0;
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
  vec3 outgoingLight = matTex.rgb * lit * matLight;`)},z=new e.Mesh(i,L),z.position.set(c.center[0],-.002,c.center[1]),z.receiveShadow=!1,z.renderOrder=1,n.add(_,z);let b=(h,y)=>new e.Color(getComputedStyle(document.documentElement).getPropertyValue(h).trim()||y);Q=b("--accent","#f9ad26"),me=Q.clone().lerp(b("--fail","#ff9c8a"),.3).multiplyScalar(.82),X=n.background?.clone()}var Y=[0,0,0];function Oe({THREE:e,scene:n,camera:o,renderer:t,mood:l,key:m}){if(!z)return;let c=l.mat??0,u=l.drop??0,a=-.002-2.6*u;z.visible=c>.001,z.position.y=a,_.position.y=-.004-2.6*u,P.matBlur.value=l.blur??0,P.matLight.value=c,C.matBounce.value=c*(1-u),t.shadowMap.autoUpdate=z.visible,_.material.color.setScalar(l.room),X&&n.background.copy(X).multiplyScalar(l.room),C.shadeK.value=l.gobo??0,C.shadeY.value=a;let s=J[0];if(s){let f=Math.max(0,s.position.y-.15-a-.002);P.matAO.value.set(s.position.x,s.position.z,Math.exp(-f/.08),0),P.matSearch.value=(f+.3+2)*ce+.02}let i=l.tamper??0;if(j){j.face.visible=i<.5,j.rewritten.visible=i>=.5;let f=l.lit??1;for(let[g,p]of le)g.color.copy(p).lerp(me,i),g.emissive.copy(Q).multiplyScalar(.015*i*f)}for(let[f,g]of de)f.color.copy(g).multiplyScalar(1-.45*i);let v=new e.Vector3,x=new e.Vector3(0,1,0).applyQuaternion(o.quaternion);Y[0]=x.x,Y[1]=x.y,Y[2]=x.z,be.forEach((f,g)=>{let p=J[g];if(!p){f.style.opacity="0";return}v.copy(p.position).addScaledVector(x,-1.18).project(o),f.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px, ${((1-v.y)/2*innerHeight).toFixed(1)}px) translate(-50%, 0)`,f.style.opacity=""})}function _e(e,n){if(K){for(let o of["hero","b1","b2","b3","labels","mat"])K.style.setProperty(`--${o}`,(n[o]??0).toFixed(3));K.classList.toggle("is-broken",(n.tamper??0)>=.5)}}var ue=document.querySelector('[data-stage="seal"]');ue&&(window.__sealStage=ne(ue,H));
