var Zt=Object.defineProperty;var Qt=(b,t,e)=>t in b?Zt(b,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):b[t]=e;var a=(b,t,e)=>Qt(b,typeof t!="symbol"?t+"":t,e);import"./modulepreload-polyfill-B5Qt9EMX.js";import{G as pt,S as tt,D as Q,A as E,P as mt,M as V,C as it,N as Jt,a as jt,b as te,c as Tt,B as Wt,d as kt,e as ee,f as ie,g as Dt,h as vt,i as se,V as J,Q as ae,W as oe,j as ne,k as re,l as he,m as le,n as ce,O as fe,o as ue,H as ge,p as wt,q as xt,r as de,L as pe,s as me,t as ve,u as Me,v as Gt,w as gt,x as dt,y as ye,z as be,E as we,F as xe,I as Ce,J as Te,R as Ht}from"./env-BQ7G4wuw.js";const lt={gearDown:!0,engineOn:!1,throttle:0,afterburner:!1,canopyDeg:0,canardDeg:0,aileronDeg:0,flapDeg:0,rudderDeg:0,speedBrakeDeg:0},ke=`
  uniform float uTime;
  uniform float uStrength;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float t = uv.y; // 0.0 起點 -> 1.0 尾端
    vec3 pos = position;

    // 氣流尾端輕微渦旋擺動與擴散
    float swirl = sin(uTime * 22.0 - t * 14.0 + pos.x * 2.5) * 0.065 * t * t;
    pos.y += swirl;
    pos.x += cos(uTime * 19.0 - t * 12.0) * 0.045 * t * t;
    // 越往後越自然展寬成柔霧
    pos.x *= 1.0 + t * 1.45;
    pos.y *= 1.0 + t * 1.15;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,Se=`
  uniform float uTime;
  uniform float uStrength;
  uniform float uSpeedScale;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.05 + vec2(1.9, 5.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (uStrength <= 0.005) discard;
    float along = vUv.y;
    float across = abs(vUv.x - 0.5) * 2.0; // 0 中心 -> 1 邊緣

    // 高速向後掠過的絲狀凝結白霧紋理
    float flow = fbm(vec2(vUv.x * 3.8, along * 4.5 - uTime * (12.0 + 14.0 * uSpeedScale)));
    float streak = fbm(vec2(vUv.x * 9.0 + 1.3, along * 2.4 - uTime * (18.0 + 18.0 * uSpeedScale)));

    float edgeFade = pow(max(0.0, 1.0 - across), 1.75);
    float headFade = smoothstep(0.0, 0.08, along);
    float tailFade = 1.0 - smoothstep(0.32, 0.98, along + (0.5 - flow) * 0.28);

    float alpha = edgeFade * headFade * tailFade * (0.42 + 0.72 * (flow * 0.6 + streak * 0.4)) * uStrength;
    vec3 col = mix(vec3(0.84, 0.91, 1.0), vec3(1.0, 1.0, 1.0), edgeFade * 0.8);
    gl_FragColor = vec4(col, clamp(alpha * 0.62, 0.0, 0.78));
  }
`,Ot=`
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,De=`
  uniform float uTime;
  uniform float uStrength;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.1 + vec2(4.2, 1.8);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (uStrength <= 0.005) discard;
    float along = vUv.y; // 0 前緣尖端 -> 1 後緣張開處
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    // 音爆雲錐的圓環邊緣特別濃白、中心透出機身
    float rim = pow(1.0 - ndotv, 0.75) * 0.65 + 0.35;

    float cloud = fbm(vec2(vUv.x * 10.0, along * 5.0 - uTime * 22.0));
    float head = smoothstep(0.0, 0.14, along);
    float tail = 1.0 - smoothstep(0.55, 0.98, along + (0.5 - cloud) * 0.32);

    float alpha = head * tail * rim * (0.45 + 0.75 * cloud) * uStrength;
    vec3 col = mix(vec3(0.86, 0.93, 1.0), vec3(1.0, 1.0, 1.0), cloud);
    gl_FragColor = vec4(col, clamp(alpha * 0.72, 0.0, 0.85));
  }
`,Re=`
  uniform float uTime;
  uniform float uStrength;
  uniform float uMachNorm; // 0 (Mach 1.15) -> 1 (Mach 5.0)
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    if (uStrength <= 0.005) discard;
    float along = vUv.y; // 0 機鼻尖 -> 1 機尾後方
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));

    // 低超音速（Mach 1.2）錐面較柔霧，隨馬赫數升高至 Mach 5.0 邊緣越來越銳利緊實
    float rimPow = mix(1.85, 3.1, uMachNorm);
    float shockRim = pow(1.0 - ndotv, rimPow);

    float flowSpeed = mix(24.0, 56.0, uMachNorm);
    float streak = noise(vec2(vUv.x * 16.0, along * 9.0 - uTime * flowSpeed));
    float head = smoothstep(0.0, 0.045, along);
    float tail = 1.0 - smoothstep(0.48, 0.98, along);

    // Mach 3.2 -> 5.0 機鼻與前緣透出氣動摩擦壓縮暖白／微橘光暈（減速時反向冷卻退回純白藍）
    vec3 colSoftWhite = vec3(0.84, 0.93, 1.0);
    vec3 colSharpCyan = vec3(0.92, 0.97, 1.0);
    vec3 colHypersonicHeat = vec3(1.0, 0.72, 0.42);
    vec3 baseCol = mix(colSoftWhite, colSharpCyan, uMachNorm);
    float noseHeat = (1.0 - smoothstep(0.0, 0.28, along)) * smoothstep(0.50, 1.0, uMachNorm);
    vec3 col = mix(baseCol, colHypersonicHeat, noseHeat * 0.78);

    float intensityMul = mix(0.44, 0.78, uMachNorm);
    float alpha = shockRim * head * tail * (0.55 + 0.55 * streak) * uStrength * intensityMul;
    gl_FragColor = vec4(col * (1.25 + noseHeat * 0.65), clamp(alpha, 0.0, 0.82));
  }
`;class Ae{constructor(){a(this,"group");a(this,"ribbonMat");a(this,"ribbons",[]);a(this,"vaporConeMesh");a(this,"vaporConeMat");a(this,"machConeMesh");a(this,"machConeMat");this.group=new pt,this.group.name="Firefox_Aero_FX",this.ribbonMat=new tt({vertexShader:ke,fragmentShader:Se,uniforms:{uTime:{value:0},uStrength:{value:0},uSpeedScale:{value:0}},transparent:!0,depthWrite:!1,blending:E,side:Q});const t=new mt(1,1,2,16);t.translate(0,.5,0),t.rotateX(Math.PI*.5);const e=new mt(1,1,2,16);e.translate(0,.5,0),e.rotateX(Math.PI*.5),e.rotateZ(Math.PI*.5);const s=[{pos:[-6.66,1.06,6.42],width:.42,len:13.5},{pos:[6.66,1.06,6.42],width:.42,len:13.5},{pos:[-1.42,2.02,-.85],width:.55,len:11.5},{pos:[1.42,2.02,-.85],width:.55,len:11.5},{pos:[-1.86,2.04,-4.85],width:.24,len:7.2},{pos:[1.86,2.04,-4.85],width:.24,len:7.2}];for(const c of s){const r=new V(t,this.ribbonMat);r.position.set(c.pos[0],c.pos[1],c.pos[2]),r.frustumCulled=!1,this.group.add(r),this.ribbons.push({mesh:r,baseLen:c.len,baseWidth:c.width});const f=new V(e,this.ribbonMat);f.position.set(c.pos[0],c.pos[1],c.pos[2]),f.frustumCulled=!1,this.group.add(f),this.ribbons.push({mesh:f,baseLen:c.len,baseWidth:c.width})}const n=new it(1,.12,1,48,12,!0);n.translate(0,.5,0),n.rotateX(Math.PI*.5),this.vaporConeMat=new tt({vertexShader:Ot,fragmentShader:De,uniforms:{uTime:{value:0},uStrength:{value:0}},transparent:!0,depthWrite:!1,blending:E,side:Q}),this.vaporConeMesh=new V(n,this.vaporConeMat),this.vaporConeMesh.position.set(0,2.12,-.8),this.vaporConeMesh.visible=!1,this.vaporConeMesh.frustumCulled=!1,this.group.add(this.vaporConeMesh);const h=new it(1,.02,1,48,16,!0);h.translate(0,.5,0),h.rotateX(Math.PI*.5),this.machConeMat=new tt({vertexShader:Ot,fragmentShader:Re,uniforms:{uTime:{value:0},uStrength:{value:0},uMachNorm:{value:0}},transparent:!0,depthWrite:!1,blending:E,side:Q}),this.machConeMesh=new V(h,this.machConeMat),this.machConeMesh.position.set(0,2.02,-9.02),this.machConeMesh.visible=!1,this.machConeMesh.frustumCulled=!1,this.group.add(this.machConeMesh)}update(t,e,s){let n=0;if(e>.25){const g=Math.min(1,(e-.25)/.55),d=Math.exp(-Math.pow((e-1)/.38,2))*.45,w=s*.35,l=e>1.8?.52+.18*Math.min(1,(e-1.8)/3.2):.72;n=Math.min(1,g*l+d+w)}const h=n>.01,c=Math.min(1,e/5),r=.55+Math.min(1,e/2.2)*.85;this.ribbonMat.uniforms.uTime.value=t,this.ribbonMat.uniforms.uStrength.value=n,this.ribbonMat.uniforms.uSpeedScale.value=c;for(let g=0;g<this.ribbons.length;g++){const d=this.ribbons[g];d.mesh.visible=h,h&&d.mesh.scale.set(d.baseWidth,d.baseWidth,d.baseLen*r)}const f=Math.abs(e-1.01),o=f<.11?Math.pow(1-f/.11,1.5):0;if(this.vaporConeMesh.visible=o>.01,this.vaporConeMesh.visible){const g=Math.max(0,Math.min(1,(e-.9)/.22)),d=2.6+g*4.8,w=3.2+g*3;this.vaporConeMesh.position.z=-1.2+g*4.2,this.vaporConeMesh.scale.set(d,d,w),this.vaporConeMat.uniforms.uTime.value=t,this.vaporConeMat.uniforms.uStrength.value=o}const u=e>1.08?Math.min(1,(e-1.08)/.35):0;if(this.machConeMesh.visible=u>.01,this.machConeMesh.visible){const g=Math.max(1.1,Math.min(5,e)),d=Math.asin(1/g),w=22.5,l=Math.min(18,w*Math.tan(d));this.machConeMesh.scale.set(l,l,w),this.machConeMat.uniforms.uTime.value=t,this.machConeMat.uniforms.uStrength.value=u,this.machConeMat.uniforms.uMachNorm.value=Math.max(0,Math.min(1,(g-1.1)/3.9))}}dispose(){const t=new Set;for(const e of this.ribbons)t.has(e.mesh.geometry)||(e.mesh.geometry.dispose(),t.add(e.mesh.geometry));this.vaporConeMesh.geometry.dispose(),this.machConeMesh.geometry.dispose(),this.ribbonMat.dispose(),this.vaporConeMat.dispose(),this.machConeMat.dispose()}}const Et=`
  uniform float uTime;
  uniform float uIntensity;
  uniform float uFlash;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    float t = uv.y; // 0.0 噴口根部 -> 1.0 尾焰末端
    vec3 pos = position;

    // 高頻非對稱氣流翻騰，尾端劇烈搖曳擺動（呈現真實高壓噴火把的跳動感）
    float w1 = sin(uTime * 52.0 - t * 14.0 + pos.x * 7.5) * 0.055;
    float w2 = cos(uTime * 83.0 - t * 23.0 + pos.y * 8.0) * 0.040;
    float w3 = sin(uTime * 117.0 - t * 31.0) * 0.022;
    float tailWhip = (0.12 + t * t * 1.45) * (0.45 + 0.55 * uIntensity);

    pos.x += (w1 + w3) * tailWhip;
    pos.y += (w2 - w3 * 0.7) * tailWhip;

    // 噴流中段微鼓、點火瞬爆微張
    float bulge = 1.0 + sin(t * 3.14159) * 0.14 + uFlash * 0.22 * t;
    pos.x *= bulge;
    pos.y *= bulge;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,Le=`
  uniform float uTime;
  uniform float uIntensity;
  uniform float uFlash;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.08 + vec2(3.1, 7.4);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (uIntensity <= 0.005) discard;
    float along = vUv.y;

    // 菲涅爾邊緣柔化（消除圓筒硬邊）
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float fresnel = pow(ndotv, 1.15);

    // 域扭曲（Domain-Warped）高速捲動湍流，製造電影實拍的不規則撕裂火舌
    vec2 uvBase = vec2(vUv.x * 5.5, along * 3.4 - uTime * 19.0);
    float warp = fbm(uvBase + vec2(0.0, -uTime * 6.0));
    float turb = fbm(vec2(vUv.x * 7.5 + warp * 1.6, along * 5.2 - uTime * 27.0));
    float fine = fbm(vec2(vUv.x * 13.0 - warp * 1.2, along * 9.0 - uTime * 36.0));
    float flameNoise = turb * 0.68 + fine * 0.32;

    // 噴口根部飽滿亮起，尾端被強湍流不規則撕裂消散
    float rootFade = smoothstep(0.0, 0.06, along);
    float raggedCut = 1.0 - smoothstep(0.24, 0.96, along + (0.52 - flameNoise) * 0.58);
    float body = rootFade * raggedCut * fresnel;

    // 1982 Firefox 電影原版色譜：極亮刺眼白心 -> 電光藍 -> 靛紫藍 -> 淡紫白煙舌
    vec3 colWhiteCore = vec3(1.00, 0.99, 1.00);
    vec3 colElectricBlue = vec3(0.26, 0.56, 1.00);
    vec3 colVioletEdge = vec3(0.56, 0.44, 0.98);
    vec3 colTipMist = vec3(0.76, 0.72, 0.88);

    // 中心飽滿白熱（根部至 55% 處），邊緣與外圈為飽和電光藍／靛紫
    float whiteMask = smoothstep(0.32, 0.82, ndotv) * (1.0 - smoothstep(0.28, 0.72, along + (0.5 - flameNoise) * 0.25));
    vec3 col = mix(colVioletEdge, colElectricBlue, smoothstep(0.15, 0.65, ndotv));
    col = mix(col, colWhiteCore, clamp(whiteMask * 1.25 + uFlash * 0.45, 0.0, 1.0));
    col = mix(col, colTipMist, smoothstep(0.58, 0.94, along) * 0.55);

    float alpha = body * (0.58 + 0.75 * flameNoise) * uIntensity * (1.0 + uFlash * 0.55);
    gl_FragColor = vec4(col * (1.55 + uFlash * 0.95), clamp(alpha, 0.0, 0.98));
  }
`,Pe=`
  uniform float uTime;
  uniform float uIntensity;
  uniform float uFlash;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    if (uIntensity <= 0.01) discard;
    float along = vUv.y;
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float fresnel = pow(ndotv, 1.45);

    float n = noise(vec2(vUv.x * 6.0, along * 8.0 - uTime * 30.0));
    float flicker = 0.88 + 0.12 * sin(uTime * 64.0 - along * 11.0);
    float mask = smoothstep(0.0, 0.05, along) * (1.0 - smoothstep(0.22, 0.86, along + (0.5 - n) * 0.34));

    vec3 col = mix(vec3(0.58, 0.80, 1.0), vec3(1.0, 1.0, 1.0), clamp(ndotv * 1.15 - along * 0.45, 0.0, 1.0));
    float alpha = mask * fresnel * flicker * uIntensity * 1.15;
    gl_FragColor = vec4(col * (2.1 + uFlash * 1.0), clamp(alpha, 0.0, 0.98));
  }
`,ze=`
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float t = uv.y;
    vec3 pos = position;
    // 讓交叉火舌片尾端劇烈搖擺撕裂
    float whip = sin(uTime * 62.0 - t * 17.0 + pos.x * 5.0) * 0.075 * t * t * (0.4 + 0.6 * uIntensity);
    pos.x += whip;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,Fe=`
  uniform float uTime;
  uniform float uIntensity;
  uniform float uFlash;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.1 + vec2(2.3, 6.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (uIntensity <= 0.01) discard;
    float along = vUv.y;
    float radial = abs(vUv.x - 0.5) * 2.0; // 0 中心線 -> 1 外邊緣

    float n1 = fbm(vec2(vUv.x * 4.2, along * 4.5 - uTime * 24.0));
    float n2 = fbm(vec2(vUv.x * 8.5 + 1.9, along * 7.8 - uTime * 35.0));
    float turb = n1 * 0.65 + n2 * 0.35;

    // 越往後端越收窄並被高頻雜訊撕成尖細跳動的火舌
    float halfWidth = mix(0.88, 0.16, smoothstep(0.0, 0.95, along)) + (turb - 0.5) * 0.55;
    float edge = 1.0 - smoothstep(halfWidth * 0.35, max(halfWidth, 0.08), radial);
    float tail = smoothstep(0.0, 0.07, along) * (1.0 - smoothstep(0.30, 0.98, along + (0.5 - turb) * 0.52));
    float shape = edge * tail;
    if (shape <= 0.01) discard;

    vec3 colWhite = vec3(1.0, 0.99, 1.0);
    vec3 colBlue = vec3(0.32, 0.62, 1.0);
    vec3 colViolet = vec3(0.68, 0.56, 0.96);

    float coreFactor = (1.0 - smoothstep(0.0, 0.52, radial)) * (1.0 - smoothstep(0.25, 0.72, along));
    vec3 col = mix(colViolet, colBlue, smoothstep(0.2, 0.8, 1.0 - radial));
    col = mix(col, colWhite, clamp(coreFactor * 1.4, 0.0, 1.0));

    float alpha = shape * (0.45 + 0.65 * turb) * uIntensity * 0.75;
    gl_FragColor = vec4(col * (1.45 + uFlash * 0.8), clamp(alpha, 0.0, 0.9));
  }
`,Be=`
  uniform float uTime;
  uniform float uHeat;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    float t = uv.y; // 0 噴口 -> 1 尾端
    vec3 pos = position;

    // 高溫排氣高速向後翻騰，同時因熱空氣浮力在尾端微微向上飄升
    float waveX = sin(uTime * 28.0 - t * 18.0 + pos.y * 5.0) * 0.08 * t;
    float waveY = cos(uTime * 24.0 - t * 15.0 + pos.x * 5.0) * 0.07 * t;
    float buoyancy = t * t * 0.42 * (0.6 + 0.4 * uHeat);
    pos.x += waveX;
    pos.y += waveY + buoyancy;

    // 越往後熱氣流自然擴散展寬
    float spread = 1.0 + t * 0.85;
    pos.x *= spread;
    pos.y *= spread;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,_e=`
  uniform float uTime;
  uniform float uHeat;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.08 + vec2(2.1, 5.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    if (uHeat <= 0.01) discard;
    float along = vUv.y;
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float fresnel = pow(ndotv, 1.35);

    // 雙層高頻熱浪折射波紋（模擬 500°C 排氣造成後方空氣扭曲模糊）
    vec2 uv1 = vec2(vUv.x * 7.0, along * 5.5 - uTime * 11.5);
    vec2 uv2 = vec2(vUv.x * 14.0 + 3.1, along * 10.5 - uTime * 19.0);
    float w1 = fbm(uv1);
    float w2 = fbm(uv2 + vec2(w1 * 1.4, -uTime * 3.0));
    float shimmer = smoothstep(0.28, 0.82, w1 * 0.55 + w2 * 0.45);
    // 細密折射亮紋，強化「視野扭曲晃動」的錯覺
    float caustic = pow(max(0.0, sin((along * 18.0 - uTime * 22.0 + w1 * 5.0) * 3.14159)), 4.0);

    float env = smoothstep(0.0, 0.08, along) * (1.0 - smoothstep(0.25, 0.98, along));
    float alpha = env * fresnel * (0.14 + 0.24 * shimmer + 0.14 * caustic) * uHeat;

    // 柔和半透明高溫氣流色（微帶灰藍／熱霧反光，讓背後跑道線產生模糊與折射晃動感）
    vec3 col = mix(vec3(0.42, 0.49, 0.58), vec3(0.76, 0.83, 0.92), shimmer * 0.65 + caustic * 0.35);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.34));
  }
`;function Ge(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),s=e.createRadialGradient(128/2,128/2,4,128/2,128/2,128/2);s.addColorStop(0,"rgba(255, 255, 255, 0.92)"),s.addColorStop(.35,"rgba(205, 215, 255, 0.52)"),s.addColorStop(.7,"rgba(155, 145, 210, 0.16)"),s.addColorStop(1,"rgba(120, 110, 180, 0.0)"),e.fillStyle=s,e.fillRect(0,0,128,128);const n=new Dt(t);return n.colorSpace=vt,n}class Vt{constructor(t=0){a(this,"group");a(this,"outerMesh");a(this,"coreMesh");a(this,"heatHazeMesh");a(this,"finGroup");a(this,"glowDisc");a(this,"glowMat");a(this,"outerMat");a(this,"coreMat");a(this,"heatHazeMat");a(this,"finMat");a(this,"light");a(this,"wispCount",68);a(this,"wisps",[]);a(this,"wispPositions");a(this,"wispColors");a(this,"wispGeom");a(this,"wispPoints");a(this,"wispMat");a(this,"wispTex");this.group=new pt,this.group.name="Realistic_Afterburner_FX";const e=new it(.11,.44,1,32,24,!0);e.translate(0,.5,0),e.rotateX(Math.PI*.5);const s=new it(.06,.3,1,24,18,!0);s.translate(0,.5,0),s.rotateX(Math.PI*.5),this.outerMat=new tt({vertexShader:Et,fragmentShader:Le,uniforms:{uTime:{value:t},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:E,side:Q}),this.coreMat=new tt({vertexShader:Et,fragmentShader:Pe,uniforms:{uTime:{value:t+1.3},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:E,side:Q}),this.outerMesh=new V(e,this.outerMat),this.outerMesh.position.z=.22,this.outerMesh.frustumCulled=!1,this.group.add(this.outerMesh),this.coreMesh=new V(s,this.coreMat),this.coreMesh.position.z=.16,this.coreMesh.frustumCulled=!1,this.group.add(this.coreMesh);const n=new it(.46,.44,1,28,22,!0);n.translate(0,.5,0),n.rotateX(Math.PI*.5),this.heatHazeMat=new tt({vertexShader:Be,fragmentShader:_e,uniforms:{uTime:{value:t+.7},uHeat:{value:0}},transparent:!0,depthWrite:!1,blending:Jt,side:Q}),this.heatHazeMesh=new V(n,this.heatHazeMat),this.heatHazeMesh.position.z=.24,this.heatHazeMesh.visible=!1,this.heatHazeMesh.frustumCulled=!1,this.group.add(this.heatHazeMesh),this.finMat=new tt({vertexShader:ze,fragmentShader:Fe,uniforms:{uTime:{value:t+2.7},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:E,side:Q}),this.finGroup=new pt,this.finGroup.position.z=.24;const h=new mt(.92,1,4,18);h.translate(0,.5,0),h.rotateX(Math.PI*.5);for(let r=0;r<3;r++){const f=new V(h,this.finMat);f.rotation.z=r*Math.PI/3,f.frustumCulled=!1,this.finGroup.add(f)}this.group.add(this.finGroup);const c=new jt(.43,28);this.glowMat=new te({color:7123199,transparent:!0,opacity:0,blending:E,depthWrite:!1,side:Q}),this.glowDisc=new V(c,this.glowMat),this.glowDisc.position.z=.22,this.group.add(this.glowDisc),this.light=new Tt(8961279,0,16,1.6),this.light.position.set(0,0,1.35),this.group.add(this.light),this.wispTex=Ge(),this.wispPositions=new Float32Array(this.wispCount*3),this.wispColors=new Float32Array(this.wispCount*3);for(let r=0;r<this.wispCount;r++)this.wisps.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,age:Math.random()*.35,life:.18+Math.random()*.22});this.wispGeom=new Wt,this.wispGeom.setAttribute("position",new kt(this.wispPositions,3)),this.wispGeom.setAttribute("color",new kt(this.wispColors,3)),this.wispMat=new ee({size:.62,map:this.wispTex,vertexColors:!0,transparent:!0,opacity:.85,blending:E,depthWrite:!1,sizeAttenuation:!0}),this.wispPoints=new ie(this.wispGeom,this.wispMat),this.wispPoints.frustumCulled=!1,this.group.add(this.wispPoints)}respawnWisp(t,e){const s=Math.random()*Math.PI*2,n=Math.random()*.26;t.x=Math.cos(s)*n,t.y=Math.sin(s)*n,t.z=.85+Math.random()*.95;const h=.45+Math.random()*.95;t.vx=Math.cos(s)*h,t.vy=Math.sin(s)*h,t.vz=(9+Math.random()*9.5)*(.65+.55*e),t.age=0,t.life=.16+Math.random()*.24}update(t,e,s,n,h,c=.72){const r=Math.max(0,Math.min(1,n)),f=Math.max(0,Math.min(1,h)),o=.68+Math.max(0,Math.min(1,c))*.32,u=.6+r*2.35+f*.75,g=(.92+r*.16+f*.14)*o,d=r>.01;this.outerMesh.visible=d,this.coreMesh.visible=d,this.finGroup.visible=d,d&&(this.outerMesh.scale.set(g,g,u),this.outerMat.uniforms.uTime.value=e,this.outerMat.uniforms.uIntensity.value=r,this.outerMat.uniforms.uFlash.value=f,this.coreMesh.scale.set(g*.94,g*.94,u*.8),this.coreMat.uniforms.uTime.value=e,this.coreMat.uniforms.uIntensity.value=r,this.coreMat.uniforms.uFlash.value=f,this.finGroup.scale.set(g*1.05,g*1.05,u*1.08),this.finMat.uniforms.uTime.value=e,this.finMat.uniforms.uIntensity.value=r,this.finMat.uniforms.uFlash.value=f);const w=s>.06?Math.min(1,(s-.06)/.32):0;if(this.heatHazeMesh.visible=w>.01,this.heatHazeMesh.visible){const M=2.4+s*3.4+r*1.4,m=.96+s*.18;this.heatHazeMesh.scale.set(m,m,M),this.heatHazeMat.uniforms.uTime.value=e,this.heatHazeMat.uniforms.uHeat.value=w*(1-r*.35)}const l=Math.max(0,(s-.52)/.48)*.35+r*.9+f*.35;this.glowDisc.visible=l>.02,this.glowDisc.scale.set(o,o,1),this.glowMat.opacity=Math.min(.98,l),this.glowMat.color.setRGB(.62+.38*Math.min(1,r+f*.5),.8+.2*Math.min(1,r+f*.5),1);const D=.88+.12*Math.sin(e*62);this.light.intensity=(r*16+f*22+Math.max(0,s-.6)*2.2)*D,this.light.color.setRGB(.68+.24*f,.82+.14*f,1);const L=r>.06;if(this.wispPoints.visible=L,L){for(let M=0;M<this.wispCount;M++){const m=this.wisps[M];m.age+=t,m.age>=m.life?this.respawnWisp(m,r):(m.x+=m.vx*t,m.y+=m.vy*t,m.z+=m.vz*t);const T=m.age/m.life,x=Math.sin(T*Math.PI)*r*.52,k=M*3;this.wispPositions[k]=m.x,this.wispPositions[k+1]=m.y,this.wispPositions[k+2]=m.z,this.wispColors[k]=x*(.78-.15*T),this.wispColors[k+1]=x*(.76-.22*T),this.wispColors[k+2]=x*(1-.18*T)}this.wispGeom.attributes.position.needsUpdate=!0,this.wispGeom.attributes.color.needsUpdate=!0}}dispose(){this.outerMesh.geometry.dispose(),this.coreMesh.geometry.dispose(),this.heatHazeMesh.geometry.dispose();for(const t of this.finGroup.children)if(t instanceof V){t.geometry.dispose();break}this.glowDisc.geometry.dispose(),this.outerMat.dispose(),this.coreMat.dispose(),this.heatHazeMat.dispose(),this.finMat.dispose(),this.glowMat.dispose(),this.wispGeom.dispose(),this.wispMat.dispose(),this.wispTex.dispose()}}const It=[{id:"whine1",file:"xban11.wav",band:[.02,.18,.34,.52],maxGain:.26,pitchRange:[.62,1.32]},{id:"whine2",file:"xban12.wav",band:[.22,.38,.52,.72],maxGain:.28,pitchRange:[.74,1.26]},{id:"whine3",file:"xban13.wav",band:[.42,.58,.78,.96],maxGain:.3,pitchRange:[.92,1.5]},{id:"whine4",file:"xban14.wav",band:[.66,.84,1,1.2],maxGain:.32,pitchRange:[.88,1.4]},{id:"comb1",file:"xban21.wav",band:[.01,.12,.28,.44],maxGain:.38,pitchRange:[.64,1.16]},{id:"comb2",file:"xban22.wav",band:[.18,.34,.52,.68],maxGain:.48,pitchRange:[.68,1.28]},{id:"comb3",file:"xban23.wav",band:[.42,.58,.76,.92],maxGain:.56,pitchRange:[.66,1.28]},{id:"comb4",file:"xban24.wav",band:[.62,.8,1,1.2],maxGain:.64,pitchRange:[.74,1.26],afterburnerBoost:.28},{id:"ab_roar",file:"xban2t.wav",band:[0,.01,1,1.2],maxGain:.92,pitchRange:[.86,1.12],afterburnerOnly:!0}],He=["xban1strt.wav","xbbn1strt.wav","xban2strt.wav","xbbn2strt.wav","xban2shut.wav","xbbn2shut.wav","bmgearup.wav","bmgeardn.wav","bmflaps.wav"];function Oe(b,t){const[e,s,n,h]=t;return b<=e||b>=h?0:b<s?(b-e)/Math.max(s-e,1e-4):b<=n?1:(h-b)/Math.max(h-n,1e-4)}class Ee{constructor(){a(this,"ctx",null);a(this,"masterGain",null);a(this,"engineBusGain",null);a(this,"abBassBoost",null);a(this,"buffers",new Map);a(this,"activeLoops",[]);a(this,"transientNodes",new Set);a(this,"loadingPromise",null);a(this,"loopsStarted",!1);a(this,"enabled",!0);a(this,"paused",!1);a(this,"masterVolume",.72);a(this,"lastFlapSoundAt",0)}async unlock(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.abBassBoost=this.ctx.createBiquadFilter(),this.abBassBoost.type="lowshelf",this.abBassBoost.frequency.value=105,this.abBassBoost.gain.value=0,this.engineBusGain=this.ctx.createGain(),this.engineBusGain.gain.value=1,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.computeEffectiveVolume(),this.abBassBoost.connect(this.engineBusGain),this.engineBusGain.connect(this.masterGain),this.masterGain.connect(this.ctx.destination)}this.ctx.state==="suspended"&&await this.ctx.resume().catch(()=>{}),this.loadingPromise||(this.loadingPromise=this.preloadAll()),await this.loadingPromise,this.ensureLoopsRunning()}async preloadAll(){if(!this.ctx)return;const t=new Set([...It.map(s=>s.file),...He]),e=Array.from(t).map(async s=>{if(!(this.buffers.has(s)||!this.ctx))try{const n=await fetch(`./sounds/${s}`);if(!n.ok)throw new Error(`HTTP ${n.status}`);const h=await n.arrayBuffer(),c=await this.ctx.decodeAudioData(h);this.buffers.set(s,c)}catch(n){console.warn(`[FirefoxAudio] 無法載入音效檔 ./sounds/${s}（請確認為 16-bit PCM WAV）：`,n)}});await Promise.all(e)}ensureLoopsRunning(){if(!(this.loopsStarted||!this.ctx||!this.abBassBoost)&&this.buffers.size!==0){for(const t of It){const e=this.buffers.get(t.file);if(!e)continue;const s=this.ctx.createBufferSource();s.buffer=e,s.loop=!0;const n=this.ctx.createGain();n.gain.value=0,s.connect(n),n.connect(this.abBassBoost),s.start(),this.activeLoops.push({def:t,source:s,gain:n})}this.loopsStarted=!0}}computeEffectiveVolume(){return this.enabled&&!this.paused?this.masterVolume:0}syncMasterGain(){!this.ctx||!this.masterGain||this.masterGain.gain.setTargetAtTime(this.computeEffectiveVolume(),this.ctx.currentTime,.05)}setEnabled(t){this.enabled=t,t&&this.unlock(),this.syncMasterGain()}setMasterVolume(t){this.masterVolume=Math.max(0,Math.min(1,t)),this.syncMasterGain()}setPaused(t){this.paused=t,this.syncMasterGain()}updateEngine(t,e){if(!this.ctx||!this.loopsStarted||!this.abBassBoost)return;const s=this.ctx.currentTime,n=Math.max(0,Math.min(1,t)),h=Math.max(0,Math.min(1,e));this.abBassBoost.gain.setTargetAtTime(h*8,s,.07);for(let c=0;c<this.activeLoops.length;c++){const{def:r,source:f,gain:o}=this.activeLoops[c];let u=0;if(r.afterburnerOnly)u=h*r.maxGain;else if(n>=.015){const d=Oe(n,r.band),w=r.afterburnerBoost?h*r.afterburnerBoost:0;u=Math.min(1,d*r.maxGain+w)}const g=r.pitchRange[0]+(r.pitchRange[1]-r.pitchRange[0])*n+h*(r.afterburnerOnly?.14:.06);o.gain.setTargetAtTime(u,s,.06),f.playbackRate.setTargetAtTime(Math.max(.4,Math.min(2.2,g)),s,.06)}}stopTransients(){for(const t of this.transientNodes)try{t.stop(),t.disconnect()}catch{}this.transientNodes.clear()}playOneShot(t,e=.7,s=1,n=0,h=!1){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const c=this.buffers.get(t);if(!c)return;const r=this.ctx.createBufferSource();r.buffer=c,r.playbackRate.value=s;const f=this.ctx.createGain();f.gain.value=e,r.connect(f),f.connect(this.masterGain),h&&(this.transientNodes.add(r),r.onended=()=>{this.transientNodes.delete(r)}),r.start(this.ctx.currentTime+n)})}playIgnitionThump(){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createOscillator(),s=this.ctx.createGain();e.type="triangle",e.frequency.setValueAtTime(76,t),e.frequency.exponentialRampToValueAtTime(26,t+.36),s.gain.setValueAtTime(.001,t),s.gain.linearRampToValueAtTime(.55,t+.025),s.gain.exponentialRampToValueAtTime(.001,t+.42),e.connect(s),s.connect(this.masterGain),e.start(t),e.stop(t+.45)})}playEngineStart(){this.stopTransients(),this.playOneShot("xban1strt.wav",.55,1,0,!0),this.playOneShot("xbbn1strt.wav",.5,.98,.28,!0),this.playOneShot("xban2strt.wav",.68,.96,.95,!0),this.playOneShot("xbbn2strt.wav",.62,.94,1.2,!0)}playEngineShutdown(){this.stopTransients(),this.playOneShot("xban2shut.wav",.72,1,0,!0),this.playOneShot("xbbn2shut.wav",.66,.97,.22,!0)}playAfterburnerIgnite(){this.playIgnitionThump(),this.playOneShot("xban2strt.wav",.88,.88,0,!0),this.playOneShot("xbbn2strt.wav",.82,.84,.07,!0)}playSonicBoom(){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createDynamicsCompressor();e.threshold.setValueAtTime(-6,t),e.knee.setValueAtTime(8,t),e.ratio.setValueAtTime(10,t),e.attack.setValueAtTime(.002,t),e.release.setValueAtTime(.25,t);const s=this.ctx.createGain();s.gain.setValueAtTime(1.85,t),e.connect(s),s.connect(this.masterGain),this.engineBusGain&&(this.engineBusGain.gain.cancelScheduledValues(t),this.engineBusGain.gain.setValueAtTime(this.engineBusGain.gain.value,t),this.engineBusGain.gain.linearRampToValueAtTime(.55,t+.03),this.engineBusGain.gain.exponentialRampToValueAtTime(1,t+.55));for(const u of[0,.1]){const g=this.ctx.createOscillator(),d=this.ctx.createGain();g.type="triangle",g.frequency.setValueAtTime(118,t+u),g.frequency.exponentialRampToValueAtTime(24,t+u+.52),d.gain.setValueAtTime(.001,t+u),d.gain.linearRampToValueAtTime(u===0?1.55:1.15,t+u+.012),d.gain.exponentialRampToValueAtTime(.001,t+u+.65),g.connect(d),d.connect(e),g.start(t+u),g.stop(t+u+.7)}const n=Math.floor(this.ctx.sampleRate*.85),h=this.ctx.createBuffer(1,n,this.ctx.sampleRate),c=h.getChannelData(0);for(let u=0;u<n;u++){const g=u/n,d=Math.exp(-g*5.2)*.72+Math.exp(-g*2.2)*.35;c[u]=(Math.random()*2-1)*d}const r=this.ctx.createBufferSource();r.buffer=h;const f=this.ctx.createBiquadFilter();f.type="lowpass",f.frequency.setValueAtTime(1650,t),f.frequency.exponentialRampToValueAtTime(110,t+.78);const o=this.ctx.createGain();o.gain.setValueAtTime(1.65,t),o.gain.exponentialRampToValueAtTime(.001,t+.84),r.connect(f),f.connect(o),o.connect(e),r.start(t)})}playGear(t){this.playOneShot(t?"bmgeardn.wav":"bmgearup.wav",.68,1,0)}playFlaps(){const t=performance.now();t-this.lastFlapSoundAt<1100||(this.lastFlapSoundAt=t,this.playOneShot("bmflaps.wav",.52,1,0))}dispose(){this.stopTransients();for(const t of this.activeLoops)try{t.source.stop(),t.source.disconnect(),t.gain.disconnect()}catch{}this.activeLoops.length=0,this.ctx&&(this.ctx.close(),this.ctx=null)}}const y=Math.PI/180,j=340.3;function Ct(b,t,e,s){if(!e)return .3;const n=Math.max(0,Math.min(100,b));let h;if(n<=25)h=.35+n/25*.05;else if(n<=78)h=.4+(n-25)/53*1.2;else{const r=(n-78)/22;h=t?1.6+r*3.4:1.6+r*.35}const c=1-Math.max(0,Math.min(55,s))/55*.38;return Math.max(.3,h*c)}function Ve(b){const t=Math.max(.35,Math.min(5,b));return t<=.4?{throttle:Math.round((t-.35)/.05*25),afterburner:!1}:t<=1.6?{throttle:Math.round(25+(t-.4)/1.2*53),afterburner:!1}:{throttle:Math.round(78+(t-1.6)/3.4*22),afterburner:!0}}const Ie=`
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,Ne=`
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    // vUv.y: 0 燈口 -> 1 遠端跑道
    float along = vUv.y;
    float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float fresnel = pow(ndotv, 1.65);
    float fade = smoothstep(0.0, 0.08, along) * pow(1.0 - along, 1.55);
    // 國際航空標準滑行／著陸燈：高亮度微暖鹵素白（5000K）
    vec3 col = vec3(1.0, 0.96, 0.86);
    float alpha = fresnel * fade * 0.24;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.30));
  }
`;function We(){const e=document.createElement("canvas");e.width=256,e.height=256;const s=e.getContext("2d");s.clearRect(0,0,256,256);const n=s.createRadialGradient(128,128,0,128,128,128);n.addColorStop(0,"rgba(255, 255, 255, 1.0)"),n.addColorStop(.14,"rgba(255, 255, 255, 0.92)"),n.addColorStop(.34,"rgba(255, 255, 255, 0.42)"),n.addColorStop(.65,"rgba(255, 255, 255, 0.12)"),n.addColorStop(1,"rgba(255, 255, 255, 0.0)"),s.fillStyle=n,s.fillRect(0,0,256,256),s.save(),s.translate(128,128);for(const c of[0,Math.PI*.5]){s.save(),s.rotate(c);const r=s.createLinearGradient(-128,0,128,0);r.addColorStop(0,"rgba(255, 255, 255, 0.0)"),r.addColorStop(.35,"rgba(255, 255, 255, 0.28)"),r.addColorStop(.5,"rgba(255, 255, 255, 0.95)"),r.addColorStop(.65,"rgba(255, 255, 255, 0.28)"),r.addColorStop(1,"rgba(255, 255, 255, 0.0)"),s.fillStyle=r,s.fillRect(-128,-3.5,256,7),s.restore()}s.restore();const h=new Dt(e);return h.colorSpace=vt,h}function Ue(){const t=document.createElement("canvas");t.width=512,t.height=512;const e=t.getContext("2d");e.fillStyle="#171d27",e.fillRect(0,0,512,512);for(let h=0;h<4200;h++){const c=Math.random()*512,r=Math.random()*512,f=18+Math.floor(Math.random()*20);e.fillStyle=`rgba(${f+8}, ${f+12}, ${f+20}, 0.25)`,e.fillRect(c,r,2,2)}const s=e.createLinearGradient(512*.38,0,512*.62,0);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.5,"rgba(4,6,10,0.45)"),s.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=s,e.fillRect(512*.35,0,512*.3,512),e.fillStyle="rgba(218, 228, 240, 0.38)",e.fillRect(512*.5-5,42,10,172),e.fillRect(512*.5-5,298,10,172),e.fillStyle="rgba(180, 198, 220, 0.22)",e.fillRect(512*.14,0,5,512),e.fillRect(512*.86-5,0,5,512);const n=new Dt(t);return n.wrapS=Ht,n.wrapT=Ht,n.repeat.set(1,6),n.anisotropy=8,n.colorSpace=vt,n}function P(b,t,e){const s=Math.max(0,Math.min(1,(e-b)/Math.max(t-b,1e-5)));return s*s*(3-2*s)}const St=1050,Ut=2050,Ye=Math.pow(Ut/St,.25);function Xe(b,t,e,s){if(!b&&t<.05)return .72;const n=.78*(1-P(.24,.76,t)),c=1+Math.max(0,Math.min(1,e))*((Ut-St)/St),f=(Math.pow(c,.25)-1)/(Ye-1),o=P(1,2.83,s)*.12;return Math.max(0,Math.min(1,Math.max(n,f*.92)+o))}const $e={idle:"地面停機 · 原地試車",spool_up:"雙發啟動 · 渦輪加速",ab_hold:"後燃點火 · 全推煞車",ground_roll:"跑道全速滑跑",liftoff:"拉桿抬頭 · 離地爬升",gear_retract:"收起落架 · 跨音速加速",cruise:"空中巡航 · 自由飛控"};class Ke{constructor(t){a(this,"canvas");a(this,"renderer");a(this,"scene");a(this,"perspCam");a(this,"orthoCam");a(this,"activeCam");a(this,"controls");a(this,"keyLight");a(this,"fillLight");a(this,"rimLight");a(this,"hemiLight");a(this,"floorMesh");a(this,"floorMat");a(this,"runwayTex");a(this,"gridHelper");a(this,"envPalette",se());a(this,"floorBaseVisible",!0);a(this,"streakCount",44);a(this,"streaks",[]);a(this,"streakPositions");a(this,"streakGeom");a(this,"streakMat");a(this,"streakLines");a(this,"audio",new Ee);a(this,"afterburnerFx",[]);a(this,"aeroFx",null);a(this,"modelRoot",null);a(this,"pivots",new Map);a(this,"pivotAxes",[]);a(this,"allMeshes",[]);a(this,"gearMeshes",[]);a(this,"nozzleMorphMeshes",[]);a(this,"legacyAfterburnerMeshes",[]);a(this,"navRedWhiteMats",[]);a(this,"navGreenMats",[]);a(this,"navLightFx",[]);a(this,"navFlareTex");a(this,"landingLightFx",null);a(this,"origMaterials",new Map);a(this,"uvCheckerMat");a(this,"rulerGroup",null);a(this,"rigTarget",{...lt});a(this,"gearProgress",1);a(this,"canopyCurrentDeg",0);a(this,"canardCurrentDeg",0);a(this,"aileronCurrentDeg",0);a(this,"flapCurrentDeg",0);a(this,"rudderCurrentDeg",0);a(this,"speedBrakeCurrentDeg",0);a(this,"autoSpeedBrakeActive",!1);a(this,"keyInput",{pitch:0,roll:0,yaw:0});a(this,"keyControlActivePitch",!1);a(this,"keyControlActiveRoll",!1);a(this,"keyControlActiveYaw",!1);a(this,"wheelBrake",!0);a(this,"engineRpm",0);a(this,"abIntensity",0);a(this,"abFlash",0);a(this,"nozzleOpenCurrent",.72);a(this,"fanAngleL",0);a(this,"fanAngleR",0);a(this,"flightMode","ground");a(this,"takeoffActive",!1);a(this,"takeoffTimer",0);a(this,"takeoffPhase","idle");a(this,"takeoffGearRetracted",!1);a(this,"takeoffFlapRetracted",!1);a(this,"sonicBoomPlayed",!1);a(this,"manualRollLiftoff",!1);a(this,"manualLiftoffTimer",0);a(this,"groundSpeed",0);a(this,"currentPitchDeg",0);a(this,"currentRollDeg",0);a(this,"currentYawDeg",0);a(this,"flightOffsetX",0);a(this,"flightOffsetY",0);a(this,"altitudeM",0);a(this,"runwayScroll",0);a(this,"telemetryCallback",null);a(this,"lastTelemetryAt",0);a(this,"autoOrbit",!1);a(this,"navLightsEnabled",!0);a(this,"landingLightEnabled",!0);a(this,"currentView","persp");a(this,"orthoHalfHeight",9.8);a(this,"rafId",0);a(this,"paused",!1);a(this,"lastTime",performance.now());a(this,"elapsed",0);a(this,"tmpAxisX",new J(1,0,0));a(this,"tmpAxisY",new J(0,1,0));a(this,"tmpAxisZ",new J(0,0,1));a(this,"tmpQuat",new ae);a(this,"tmpTargetPos",new J(0,2.2,0));a(this,"tmpOffset",new J);a(this,"onResize",()=>{const t=window.innerWidth,e=Math.max(window.innerHeight,1),s=t/e;this.renderer.setSize(t,e),this.perspCam.aspect=s,this.perspCam.updateProjectionMatrix(),this.orthoCam.left=-this.orthoHalfHeight*s,this.orthoCam.right=this.orthoHalfHeight*s,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix()});a(this,"onWheelOrtho",t=>{if(this.currentView==="persp")return;const e=t.deltaY>0?1.08:.92;this.orthoHalfHeight=Math.max(1.8,Math.min(28,this.orthoHalfHeight*e));const s=window.innerWidth/Math.max(window.innerHeight,1);this.orthoCam.left=-this.orthoHalfHeight*s,this.orthoCam.right=this.orthoHalfHeight*s,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix()});a(this,"animate",()=>{if(this.rafId=requestAnimationFrame(this.animate),this.paused)return;const t=performance.now(),e=Math.min((t-this.lastTime)*.001,.05);this.lastTime=t,this.elapsed+=e,this.modelRoot&&this.updateRig(e),this.controls.update(),this.renderer.render(this.scene,this.activeCam)});this.canvas=t,this.renderer=new oe({canvas:t,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.toneMapping=ne,this.renderer.toneMappingExposure=1.15,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=re,this.renderer.outputColorSpace=vt,this.scene=new he,this.scene.environment=le(this.renderer);const e=window.innerWidth/Math.max(window.innerHeight,1);this.perspCam=new ce(42,e,.1,280),this.perspCam.position.set(14.5,6.8,-15.5),this.orthoCam=new fe(-this.orthoHalfHeight*e,this.orthoHalfHeight*e,this.orthoHalfHeight,-this.orthoHalfHeight,.1,280),this.activeCam=this.perspCam,this.controls=new ue(this.perspCam,t),this.controls.enableDamping=!0,this.controls.dampingFactor=.06,this.controls.target.set(0,2.1,0),this.controls.minDistance=3.5,this.controls.maxDistance=68,this.controls.update(),this.hemiLight=new ge(12571886,2370616,1),this.scene.add(this.hemiLight),this.keyLight=new wt(16774632,2.8),this.keyLight.position.set(16,22,-14),this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.set(2048,2048),this.keyLight.shadow.camera.near=2,this.keyLight.shadow.camera.far=65;const s=13;this.keyLight.shadow.camera.left=-s,this.keyLight.shadow.camera.right=s,this.keyLight.shadow.camera.top=s,this.keyLight.shadow.camera.bottom=-s,this.keyLight.shadow.bias=-5e-4,this.scene.add(this.keyLight),this.fillLight=new wt(9156336,1.4),this.fillLight.position.set(-18,9,8),this.scene.add(this.fillLight),this.rimLight=new wt(12179711,2.2),this.rimLight.position.set(-8,11,20),this.scene.add(this.rimLight),this.runwayTex=Ue(),this.floorMat=new xt({color:16777215,map:this.runwayTex,roughness:.86,metalness:.14,transparent:!0,opacity:1}),this.floorMesh=new V(new mt(54,150),this.floorMat),this.floorMesh.rotation.x=-Math.PI*.5,this.floorMesh.receiveShadow=!0,this.scene.add(this.floorMesh),this.gridHelper=new de(48,24,3886438,2107960),this.gridHelper.position.y=.006,this.scene.add(this.gridHelper),this.streakPositions=new Float32Array(this.streakCount*6);for(let n=0;n<this.streakCount;n++)this.streaks.push({x:(Math.random()-.5)*34,y:.6+Math.random()*11,z:(Math.random()-.5)*70,len:2.2+Math.random()*4.5,speedMul:.85+Math.random()*.45});this.streakGeom=new Wt,this.streakGeom.setAttribute("position",new kt(this.streakPositions,3)),this.streakMat=new pe({color:11195135,transparent:!0,opacity:0,depthWrite:!1,blending:E}),this.streakLines=new me(this.streakGeom,this.streakMat),this.streakLines.visible=!1,this.streakLines.frustumCulled=!1,this.scene.add(this.streakLines),this.uvCheckerMat=new xt({map:ve(),roughness:.65,metalness:.05}),this.navFlareTex=We(),this.applyEnvironment("studio"),window.addEventListener("resize",this.onResize),this.canvas.addEventListener("wheel",this.onWheelOrtho,{passive:!0}),this.animate()}onTelemetry(t){this.telemetryCallback=t}async loadModel(t,e){const s=new Me,h=(await new Promise((l,D)=>{s.load(t,L=>l(L),L=>{L.total>0&&e&&e(Math.round(L.loaded/L.total*100))},L=>{D(new Error(`載入模型失敗 (${t})：請確認 web/public/models/firefox_high.glb 存在且透過 HTTP 伺服器存取。原始錯誤：${String(L)}`))})})).scene;h.rotation.order="YXZ",this.modelRoot=h,this.scene.add(h),this.aeroFx=new Ae,h.add(this.aeroFx.group);let c=0,r=0;const f=new Set;h.traverse(l=>{if(l.name.startsWith("Pivot_")){this.pivots.set(l.name,{node:l,baseQuat:l.quaternion.clone()});const D=new Gt(.65);D.visible=!1,l.add(D),this.pivotAxes.push(D)}if(l instanceof V){l.castShadow=!l.name.startsWith("Afterburner_Core_"),l.receiveShadow=!0,this.allMeshes.push(l),this.origMaterials.set(l,l.material);const D=l.geometry;r+=D.attributes.position?D.attributes.position.count:0,D.index?c+=Math.floor(D.index.count/3):D.attributes.position&&(c+=Math.floor(D.attributes.position.count/3));const L=Array.isArray(l.material)?l.material:[l.material];for(const M of L)f.add(M),M instanceof xt&&(M.name==="Mat_Canopy_Glass"&&(M.transparent=!0,M.opacity=.46,M.depthWrite=!1,M.roughness=.08,M.metalness=.12),(M.name==="Mat_Nav_Red"||M.name==="Mat_Nav_White")&&this.navRedWhiteMats.push(M),M.name==="Mat_Nav_Green"&&this.navGreenMats.push(M));if(l.name.startsWith("Afterburner_Core_")&&(l.visible=!1,this.legacyAfterburnerMeshes.push(l)),(l.name.startsWith("Gear_")||l.name.startsWith("Wheel_"))&&this.gearMeshes.push(l),(l.name.startsWith("Nozzle_Core_")||l.name.startsWith("Nozzle_Petals_")||l.name.startsWith("Nozzle_Seals_"))&&l.morphTargetInfluences&&l.morphTargetInfluences.length>0&&(l.morphTargetInfluences[0]=this.nozzleOpenCurrent,this.nozzleMorphMeshes.push(l)),l.name==="Sensor_ChinLens"){l.updateWorldMatrix(!0,!1),l.geometry.computeBoundingBox();const M=l.geometry.boundingBox;if(M&&this.modelRoot){const m=new J;M.getCenter(m),l.localToWorld(m);const T=this.modelRoot.worldToLocal(m.clone());T.z-=.05;const x=new pt;x.name="LandingLight_FX",x.position.copy(T),this.modelRoot.add(x);const k=new gt({map:this.navFlareTex,color:16774100,transparent:!0,opacity:.92,blending:E,depthWrite:!1}),G=new dt(k);G.scale.set(1.35,1.35,1),x.add(G);const X=new gt({map:this.navFlareTex,color:16777215,transparent:!0,opacity:1,blending:E,depthWrite:!1}),_=new dt(X);_.scale.set(.5,.5,1),x.add(_);const z=new ye;z.position.set(0,-2.35,-16.5),x.add(z);const F=new be(16774882,55,55,.42,.65,1.25);F.position.set(0,0,0),F.target=z,x.add(F);const v=18,S=new it(2.8,.08,v,32,1,!0);S.translate(0,v*.5,0),S.rotateX(-Math.PI*.5);const C=new tt({vertexShader:Ie,fragmentShader:Ne,transparent:!0,depthWrite:!1,blending:E,side:Q}),R=new V(S,C);R.rotation.x=-8*y,R.frustumCulled=!1,x.add(R),x.visible=this.landingLightEnabled,this.landingLightFx={group:x,spotLight:F,spotTarget:z,beamMesh:R,beamMat:C,coreSprite:_,haloSprite:G,coreMat:X,haloMat:k}}}if(l.name.startsWith("NavLight_")){l.geometry.computeBoundingBox();const M=l.geometry.boundingBox;if(M){const m=new J;M.getCenter(m);const T=l.name.endsWith("_L"),x=l.name.includes("_Tail_"),k=l.name.includes("_Nose_");x?(m.z+=.05,m.y+=.02):(m.x+=T?-.045:.045,k&&(m.z-=.03));const G=x?14479615:T?16719396:65386,X=x?16777215:T?16758968:13172702,_=k?1.15:x?1.05:1.35,z=new gt({map:this.navFlareTex,color:G,transparent:!0,opacity:.92,blending:E,depthWrite:!1}),F=new dt(z);F.name="NavLight_Glow_FX",F.position.copy(m),F.scale.set(_,_,1),l.add(F);const v=new gt({map:this.navFlareTex,color:X,transparent:!0,opacity:1,blending:E,depthWrite:!1}),S=new dt(v);S.name="NavLight_Glow_FX",S.position.copy(m),S.scale.set(_*.42,_*.42,1),l.add(S);let C=null;(k||l.name.includes("_Wing_"))&&(C=new Tt(G,0,3.6,2),C.position.copy(m),l.add(C)),this.navLightFx.push({coreSprite:S,haloSprite:F,coreMat:v,haloMat:z,pointLight:C,baseSize:_})}}}});const o=this.pivots.get("Pivot_Nozzle_L"),u=this.pivots.get("Pivot_Nozzle_R");if(o){const l=new Vt(0);o.node.add(l.group),this.afterburnerFx.push(l)}if(u){const l=new Vt(3.17);u.node.add(l.group),this.afterburnerFx.push(l)}const g=new we;for(const l of this.allMeshes)l.name.startsWith("Afterburner_Core_")||(l.updateWorldMatrix(!0,!1),g.expandByObject(l));const d=new J;g.getSize(d),this.rulerGroup=xe(g),this.rulerGroup.visible=!1,this.scene.add(this.rulerGroup);const w=[];return this.buildTreeText(h,0,w),{triangles:c,vertices:r,meshes:this.allMeshes.length,materials:f.size,pivotsFound:this.pivots.size,sizeX:d.x,sizeY:d.y,sizeZ:d.z,treeText:w.join(`
`)}}buildTreeText(t,e,s){if(s.length>160)return;const n="  ".repeat(e),h=t.name.startsWith("Pivot_")?" [PIVOT]":t instanceof V?" [MESH]":"";s.push(`${n}• ${t.name||"(unnamed)"}${h}`);for(const c of t.children)c instanceof Gt||c instanceof Tt||c.name==="Realistic_Afterburner_FX"||c.name==="Firefox_Aero_FX"||c.name==="NavLight_Glow_FX"||c.name==="LandingLight_FX"||this.buildTreeText(c,e+1,s)}setWheelBrake(t){this.wheelBrake=t,this.emitTelemetry(!0)}toggleWheelBrake(){return this.setWheelBrake(!this.wheelBrake),this.wheelBrake}setFlightControlInput(t){t.pitch!==void 0&&(this.keyInput.pitch=Math.max(-1,Math.min(1,t.pitch)),this.keyInput.pitch!==0&&(this.keyControlActivePitch=!0)),t.roll!==void 0&&(this.keyInput.roll=Math.max(-1,Math.min(1,t.roll)),this.keyInput.roll!==0&&(this.keyControlActiveRoll=!0)),t.yaw!==void 0&&(this.keyInput.yaw=Math.max(-1,Math.min(1,t.yaw)),this.keyInput.yaw!==0&&(this.keyControlActiveYaw=!0))}centerFlightControls(){this.keyInput.pitch=0,this.keyInput.roll=0,this.keyInput.yaw=0,this.keyControlActivePitch=!1,this.keyControlActiveRoll=!1,this.keyControlActiveYaw=!1,this.rigTarget.canardDeg=0,this.rigTarget.aileronDeg=0,this.rigTarget.rudderDeg=0,this.emitTelemetry(!0)}stepThrottle(t){const e=Math.max(0,Math.min(100,Math.round(this.rigTarget.throttle+t)));this.setRigState({throttle:e})}cycleFlaps(){const t=this.rigTarget.flapDeg,e=t<10?16:t<28?35:0;this.setRigState({flapDeg:e})}toggleSpeedBrake(){const t=this.rigTarget.speedBrakeDeg>10?0:55;this.autoSpeedBrakeActive=!1,this.setRigState({speedBrakeDeg:t})}isCanopyLocked(t=this.rigTarget){return this.flightMode==="airborne"||this.takeoffActive||this.manualRollLiftoff||!t.gearDown||this.groundSpeed>.5}enterAirborneCruise(t=.8){this.audio.unlock();const e=this.flightMode==="ground";this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.altitudeM<1500&&(this.altitudeM=6500),e&&this.groundSpeed<120&&(this.groundSpeed=Math.max(180,t*j*.72)),this.rigTarget.gearDown&&(this.rigTarget.gearDown=!1,this.audio.playGear(!1)),this.rigTarget.canopyDeg=0,this.rigTarget.engineOn||(this.rigTarget.engineOn=!0,this.audio.playEngineStart()),this.emitTelemetry(!0)}setTargetMachPreset(t){this.audio.unlock();const{throttle:e,afterburner:s}=Ve(t),n=this.rigTarget.throttle;this.flightMode==="ground"&&!this.takeoffActive?this.enterAirborneCruise(t):this.takeoffActive&&this.takeoffTimer<14.4&&(this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.rigTarget.gearDown=!1);const h=s&&(!this.rigTarget.afterburner||n<78);this.rigTarget={...this.rigTarget,engineOn:!0,throttle:e,afterburner:s,gearDown:!1,canopyDeg:0},h&&(this.abFlash=.85,this.audio.playAfterburnerIgnite()),this.emitTelemetry(!0)}setRigState(t){const e=this.rigTarget,s={...e,...t};if(t.gearDown!==void 0&&t.gearDown!==e.gearDown&&(this.audio.playGear(t.gearDown),this.takeoffActive||(!t.gearDown&&this.flightMode==="ground"?(this.flightMode="airborne",this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.altitudeM=4200,s.engineOn||(s.engineOn=!0,s.throttle=Math.max(s.throttle,45),this.audio.playEngineStart()),this.groundSpeed<120&&(this.groundSpeed=240)):t.gearDown&&this.flightMode==="airborne"&&(this.flightMode="ground",this.takeoffPhase="idle",this.groundSpeed=0,this.altitudeM=0,this.currentPitchDeg=0,this.currentRollDeg=0,this.currentYawDeg=0,this.flightOffsetX=0,this.flightOffsetY=0,this.sonicBoomPlayed=!1,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.streakLines.visible=!1,this.modelRoot&&(this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0))))),t.flapDeg!==void 0&&Math.abs(t.flapDeg-e.flapDeg)>=3&&this.audio.playFlaps(),t.engineOn!==void 0&&t.engineOn!==e.engineOn&&(t.engineOn?(this.audio.unlock(),this.audio.playEngineStart(),s.throttle<22&&(s.throttle=26)):(this.audio.playEngineShutdown(),s.afterburner=!1,s.throttle=0)),t.afterburner!==void 0&&t.afterburner!==e.afterburner&&(t.afterburner?(this.audio.unlock(),s.engineOn||(s.engineOn=!0,this.audio.playEngineStart()),s.throttle=Math.max(s.throttle,92),this.abFlash=1,this.audio.playAfterburnerIgnite()):s.throttle>78&&(s.throttle=78)),t.throttle!==void 0){const n=Math.max(0,Math.min(100,t.throttle));s.throttle=n,n>0&&!s.engineOn&&(this.audio.unlock(),s.engineOn=!0,this.audio.playEngineStart()),n>=80&&e.throttle<80?(s.afterburner=!0,this.abFlash=.85,this.audio.playAfterburnerIgnite()):n<76&&e.afterburner&&t.afterburner===void 0&&(s.afterburner=!1)}t.canardDeg!==void 0&&(this.keyControlActivePitch=!1),t.aileronDeg!==void 0&&(this.keyControlActiveRoll=!1),t.rudderDeg!==void 0&&(this.keyControlActiveYaw=!1),t.speedBrakeDeg!==void 0&&(this.autoSpeedBrakeActive=!1),this.isCanopyLocked(s)&&(s.canopyDeg=0),this.rigTarget=s,this.emitTelemetry(!0)}startTakeoffSequence(){this.audio.unlock(),this.flightMode="ground",this.wheelBrake=!0,this.manualRollLiftoff=!1,this.manualLiftoffTimer=0,this.takeoffActive=!0,this.takeoffTimer=0,this.takeoffPhase="ab_hold",this.takeoffGearRetracted=!1,this.takeoffFlapRetracted=!1,this.sonicBoomPlayed=!1,this.groundSpeed=0,this.currentPitchDeg=0,this.currentRollDeg=0,this.currentYawDeg=0,this.flightOffsetX=0,this.flightOffsetY=0,this.altitudeM=0,this.autoSpeedBrakeActive=!1,this.keyInput.pitch=0,this.keyInput.roll=0,this.keyInput.yaw=0,this.keyControlActivePitch=!1,this.keyControlActiveRoll=!1,this.keyControlActiveYaw=!1,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.rigTarget={...this.rigTarget,gearDown:!0,engineOn:!0,throttle:100,afterburner:!0,canopyDeg:0,speedBrakeDeg:0,flapDeg:16,canardDeg:0,aileronDeg:0,rudderDeg:0},this.gearProgress=1,this.abFlash=1,this.currentView!=="persp"&&this.setCameraView("persp"),this.perspCam.position.set(16.5,4.6,14.5),this.controls.target.set(0,2.2,.5),this.controls.update(),this.audio.playEngineStart(),this.audio.playAfterburnerIgnite(),this.audio.playFlaps(),this.emitTelemetry(!0)}abortTakeoff(t=!0){const e=this.rigTarget.engineOn||this.engineRpm>.15;this.flightMode="ground",this.wheelBrake=!0,this.manualRollLiftoff=!1,this.manualLiftoffTimer=0,this.takeoffActive=!1,this.takeoffTimer=0,this.takeoffPhase="idle",this.sonicBoomPlayed=!1,this.groundSpeed=0,this.currentPitchDeg=0,this.currentRollDeg=0,this.currentYawDeg=0,this.flightOffsetX=0,this.flightOffsetY=0,this.altitudeM=0,this.autoSpeedBrakeActive=!1,this.keyInput.pitch=0,this.keyInput.roll=0,this.keyInput.yaw=0,this.keyControlActivePitch=!1,this.keyControlActiveRoll=!1,this.keyControlActiveYaw=!1,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.streakLines.visible=!1,this.modelRoot&&(this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0)),this.rigTarget={...this.rigTarget,gearDown:!0,afterburner:!1,engineOn:t?!1:this.rigTarget.engineOn,throttle:t?0:this.rigTarget.throttle,flapDeg:0,canardDeg:0,speedBrakeDeg:0},t&&e&&this.audio.playEngineShutdown(),this.emitTelemetry(!0)}setAudioEnabled(t){this.audio.setEnabled(t)}setAudioVolume(t){this.audio.setMasterVolume(t)}setCameraView(t){this.currentView=t;const e=window.innerWidth/Math.max(window.innerHeight,1);if(t==="persp"){this.activeCam=this.perspCam,this.controls.object=this.perspCam,this.controls.enableRotate=!0,this.perspCam.position.set(14.5,6.8,-15.5),this.controls.target.set(0,2.1,0),this.perspCam.up.set(0,1,0),this.controls.update();return}switch(this.activeCam=this.orthoCam,this.controls.object=this.orthoCam,this.controls.enableRotate=!1,this.controls.target.set(0,2.35,0),t){case"top":this.orthoHalfHeight=10.2,this.orthoCam.position.set(0,32,0),this.orthoCam.up.set(0,0,-1),this.controls.target.set(0,2,0);break;case"bottom":this.orthoHalfHeight=10.2,this.orthoCam.position.set(0,-32,0),this.orthoCam.up.set(0,0,-1),this.controls.target.set(0,2,0);break;case"left":this.orthoHalfHeight=4.2,this.orthoCam.position.set(-32,2.35,0),this.orthoCam.up.set(0,1,0);break;case"right":this.orthoHalfHeight=4.2,this.orthoCam.position.set(32,2.35,0),this.orthoCam.up.set(0,1,0);break;case"front":this.orthoHalfHeight=3.8,this.orthoCam.position.set(0,2.35,-32),this.orthoCam.up.set(0,1,0);break;case"rear":this.orthoHalfHeight=3.8,this.orthoCam.position.set(0,2.35,32),this.orthoCam.up.set(0,1,0);break}this.orthoCam.left=-this.orthoHalfHeight*e,this.orthoCam.right=this.orthoHalfHeight*e,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix(),this.controls.update()}setWireframe(t){const e=new Set;for(const s of this.allMeshes){const n=Array.isArray(s.material)?s.material:[s.material];for(const h of n)e.has(h)||(e.add(h),"wireframe"in h&&(h.wireframe=t))}}setUvCheck(t){for(const e of this.allMeshes)if(!e.name.startsWith("Afterburner_Core_"))if(t)e.material=this.uvCheckerMat;else{const s=this.origMaterials.get(e);s&&(e.material=s)}}setRulerVisible(t){this.rulerGroup&&(this.rulerGroup.visible=t)}setPivotsVisible(t){for(const e of this.pivotAxes)e.visible=t}applyEnvironment(t){const e=this.envPalette[t];this.scene.background=new Ce(e.bg),this.scene.fog=new Te(e.fogColor,e.fogNear,e.fogFar),this.keyLight.color.setHex(e.keyColor),this.keyLight.intensity=e.keyIntensity,this.fillLight.color.setHex(e.fillColor),this.fillLight.intensity=e.fillIntensity,this.rimLight.color.setHex(e.rimColor),this.rimLight.intensity=e.rimIntensity,this.hemiLight.color.setHex(e.hemiSky),this.hemiLight.groundColor.setHex(e.hemiGround),this.hemiLight.intensity=e.hemiIntensity,this.floorBaseVisible=e.floorVisible,(!this.takeoffActive||this.altitudeM<5)&&(this.floorMesh.visible=e.floorVisible,this.gridHelper.visible=e.floorVisible),this.floorMat.color.setHex(t==="hangar"?14411509:12635360);const s=this.gridHelper.material;Array.isArray(s)&&(s[0].color.setHex(e.gridColor1),s[1].color.setHex(e.gridColor2))}setAutoOrbit(t){this.autoOrbit=t}setNavLightsEnabled(t){this.navLightsEnabled=t}setLandingLightEnabled(t){this.landingLightEnabled=t,this.landingLightFx&&(this.landingLightFx.group.visible=t)}setExposure(t){this.renderer.toneMappingExposure=t}applyPivotRotation(t,e,s){const n=this.pivots.get(t);n&&(this.tmpQuat.setFromAxisAngle(e,s),n.node.quaternion.copy(n.baseQuat).multiply(this.tmpQuat))}updateTakeoffSequence(t){if(!this.takeoffActive||!this.modelRoot)return;this.takeoffTimer+=t;const e=this.takeoffTimer;let s=0,n=0,h=0,c=0;if(e<2.6){this.wheelBrake=!0,this.takeoffPhase="ab_hold",this.rigTarget.throttle=100,this.rigTarget.afterburner=!0;const o=P(.2,.85,e);s=-1.6*o,h=-.04*o,c=.016*o,this.groundSpeed=0,this.altitudeM=0}else if(e<7.6){this.wheelBrake=!1,this.takeoffPhase="ground_roll";const o=P(2.6,7.6,e),u=P(2.6,3.1,e);this.groundSpeed=92*(o*o*.45+o*.55),s=-1.6*(1-u)+.6*P(5.6,7.6,e),h=Math.sin(e*28)*.014*o+Math.sin(e*47)*.008*o,c=.012,this.altitudeM=0}else if(e<11){this.takeoffPhase="liftoff";const o=P(7.6,9.4,e),u=P(8.1,11,e);this.groundSpeed=92+u*58,this.rigTarget.canardDeg=12*o,s=.6+11.4*o,h=2.6*u,this.altitudeM=u*140,c=.007*(1-u*.5);const g=u*24;this.floorMesh.position.y=-g,this.gridHelper.position.y=-g+.006,this.floorMat.opacity=Math.max(0,1-P(8.6,10.8,e)),this.gridHelper.visible=this.floorBaseVisible&&this.floorMat.opacity>.15}else if(e<14.4){this.takeoffPhase="gear_retract",this.takeoffGearRetracted||(this.takeoffGearRetracted=!0,this.rigTarget.gearDown=!1,this.audio.playGear(!1)),!this.takeoffFlapRetracted&&e>12.4&&(this.takeoffFlapRetracted=!0,this.rigTarget.flapDeg=0,this.audio.playFlaps());const o=P(11,14.4,e);this.groundSpeed=150+o*260,this.altitudeM=140+o*2400,this.rigTarget.canardDeg=12*(1-o)+1.5*o,s=12*(1-o)+3.2*o,h=2.6-.5*o+Math.sin(e*1.8)*.12,n=Math.sin(e*1.1)*2.2*o,this.floorMesh.visible=!1,this.gridHelper.visible=!1}else{this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.updateAirborneFlight(t);return}!this.sonicBoomPlayed&&this.groundSpeed>=j&&(this.sonicBoomPlayed=!0,this.audio.playSonicBoom()),this.currentPitchDeg=s,this.currentRollDeg=n,this.currentYawDeg=0;const r=c>0?(Math.sin(this.elapsed*73)*.6+Math.cos(this.elapsed*119)*.4)*c:0,f=c>0?(Math.cos(this.elapsed*89)*.6+Math.sin(this.elapsed*137)*.4)*c:0;this.modelRoot.position.set(r,h+f,0),this.modelRoot.rotation.set(s*y,0,-n*y),this.groundSpeed>.1&&this.floorMesh.visible&&(this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll)}updateAirborneFlight(t){if(!this.modelRoot)return;const s=Ct(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,0)*j,n=this.groundSpeed-s;if(n>22){const C=Math.min(55,Math.round(28+Math.min(1,n/260)*27));this.rigTarget.speedBrakeDeg<C&&(this.rigTarget.speedBrakeDeg=C,this.autoSpeedBrakeActive=!0)}else n<10&&this.autoSpeedBrakeActive&&this.rigTarget.speedBrakeDeg>0&&(this.rigTarget.speedBrakeDeg=0,this.autoSpeedBrakeActive=!1);const h=Math.max(0,Math.min(1,this.flapCurrentDeg/35)),c=Ct(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,this.speedBrakeCurrentDeg)*(1-h*.14),r=Math.max(.3,c)*j,f=r-this.groundSpeed;if(Math.abs(f)>.25){const C=Math.max(0,Math.min(1,this.speedBrakeCurrentDeg/55));if(f>0){const R=(42+this.engineRpm*68+this.abIntensity*95)*(1-C*.55-h*.12);this.groundSpeed=Math.min(r,this.groundSpeed+Math.max(8,R)*t)}else{const st=(48+this.groundSpeed/j*34)*(1+C*1.85+h*.35);this.groundSpeed=Math.max(r,this.groundSpeed-st*t)}}else this.autoSpeedBrakeActive&&this.rigTarget.speedBrakeDeg>0&&(this.rigTarget.speedBrakeDeg=0,this.autoSpeedBrakeActive=!1);const o=this.groundSpeed/j;o<.9?this.sonicBoomPlayed=!1:!this.sonicBoomPlayed&&o>=1&&(this.sonicBoomPlayed=!0,this.audio.playSonicBoom());const u=this.canardCurrentDeg/25,g=this.aileronCurrentDeg/22,d=this.rudderCurrentDeg/25,w=this.speedBrakeCurrentDeg/55,l=Math.min(1,Math.abs(u)+Math.abs(g)+Math.abs(d)),D=1-l*.72,L=1.6*D+Math.sin(this.elapsed*.85)*.85*D+u*32+h*3.4+w*1.4,M=Math.sin(this.elapsed*.68)*3.2*D+g*52+d*8.5,m=d*22+g*6.5,T=1-Math.exp(-t*5.2);this.currentPitchDeg+=(L-this.currentPitchDeg)*T,this.currentRollDeg+=(M-this.currentRollDeg)*T,this.currentYawDeg+=(m-this.currentYawDeg)*T;const x=Math.sin(this.currentPitchDeg*y)*this.groundSpeed*.32,k=o>1&&Math.abs(u)<.05?40+o*24:0;this.altitudeM=Math.max(150,Math.min(24e3,this.altitudeM+(x+k)*t));const G=Math.max(-2.2,Math.min(2.2,this.currentRollDeg/52*1.55+this.currentYawDeg/22*.85)),X=Math.max(-1.25,Math.min(1.45,this.currentPitchDeg/32*1.15+h*.38)),_=1-Math.exp(-t*3.8);this.flightOffsetX+=(G-this.flightOffsetX)*_,this.flightOffsetY+=(X-this.flightOffsetY)*_;const z=2.1+Math.sin(this.elapsed*1.15)*.2*D,F=.002+Math.max(0,o-1.5)*.0028+w*.006+l*.004,v=(Math.sin(this.elapsed*73)*.6+Math.cos(this.elapsed*119)*.4)*F,S=(Math.cos(this.elapsed*89)*.6+Math.sin(this.elapsed*137)*.4)*F;this.modelRoot.position.set(this.flightOffsetX+v,z+this.flightOffsetY+S,0),this.modelRoot.rotation.set(this.currentPitchDeg*y,-this.currentYawDeg*y,-this.currentRollDeg*y)}updateGroundPhysics(t){if(this.modelRoot){if(this.manualRollLiftoff){this.manualLiftoffTimer+=t;const e=this.manualLiftoffTimer,s=P(0,2,e),n=P(.4,3.8,e);this.takeoffPhase=e<2.8?"liftoff":"gear_retract",this.groundSpeed=Math.min(260,this.groundSpeed+(24+this.engineRpm*26+this.abIntensity*35)*t),this.rigTarget.canardDeg=10.5*s*(1-P(2.8,4.4,e));const h=10.5*s*(1-P(3,4.5,e))+2.2*P(3,4.5,e),c=2.2*n;this.altitudeM=n*220,this.currentPitchDeg=h;const r=n*24;this.floorMesh.position.y=-r,this.gridHelper.position.y=-r+.006,this.floorMat.opacity=Math.max(0,1-P(1.4,3.4,e)),this.gridHelper.visible=this.floorBaseVisible&&this.floorMat.opacity>.15,e>=2.6&&this.rigTarget.gearDown&&(this.rigTarget.gearDown=!1,this.audio.playGear(!1)),e>=3.4&&this.rigTarget.flapDeg>0&&(this.rigTarget.flapDeg=0,this.audio.playFlaps()),this.modelRoot.position.set(0,c,0),this.modelRoot.rotation.set(h*y,0,0),this.floorMesh.visible&&this.groundSpeed>.1&&(this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll),e>=4.5&&(this.manualRollLiftoff=!1,this.flightMode="airborne",this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.emitTelemetry(!0));return}if(this.wheelBrake){this.groundSpeed>.1&&(this.groundSpeed=Math.max(0,this.groundSpeed-42*t),this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll),this.takeoffPhase="idle",this.altitudeM=0,this.currentPitchDeg=0;const e=this.engineRpm>.28?this.engineRpm*.004+this.abIntensity*.009:0;if(e>0){const s=Math.sin(this.elapsed*79)*e,n=Math.cos(this.elapsed*97)*e*.5;this.modelRoot.position.set(s,Math.max(0,n),0),this.modelRoot.rotation.set(-(this.engineRpm*.55+this.abIntensity*1.05)*y,0,0)}else this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0)}else{const e=Math.max(0,Math.min(1,this.rigTarget.throttle/100)),s=this.rigTarget.engineOn?e*Math.max(.25,this.engineRpm):0,n=this.rigTarget.engineOn?s*15.5+this.abIntensity*18:-6,h=.65+this.groundSpeed*.12;if(this.groundSpeed=Math.max(0,this.groundSpeed+(n-h)*t),this.groundSpeed>.35){this.takeoffPhase="ground_roll",this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll;const r=Math.min(1,this.groundSpeed/78),f=P(2,48,this.groundSpeed),o=P(.35,6.5,this.groundSpeed),u=Math.sin(this.elapsed*26)*.01*r,g=this.canardCurrentDeg/25,d=this.aileronCurrentDeg/22,w=this.rudderCurrentDeg/25,l=Math.max(0,Math.min(1,this.flapCurrentDeg/35)),D=Math.max(-1.5,P(55,78,this.groundSpeed)*2.2+g*8*f+l*1.4*f),L=w*14*o,M=d*2.6*f+w*1.4*o,m=Math.sin(this.currentYawDeg*y)*Math.min(this.groundSpeed,26)*.55;this.flightOffsetX=Math.max(-4.2,Math.min(4.2,this.flightOffsetX+m*t));const T=1-Math.exp(-t*6.5);this.currentPitchDeg+=(D-this.currentPitchDeg)*T,this.currentRollDeg+=(M-this.currentRollDeg)*T,this.currentYawDeg+=(L-this.currentYawDeg)*T,this.flightOffsetY+=(0-this.flightOffsetY)*T,this.modelRoot.position.set(this.flightOffsetX,u,0),this.modelRoot.rotation.set(this.currentPitchDeg*y,-this.currentYawDeg*y,-this.currentRollDeg*y)}else{this.takeoffPhase="idle";const r=1-Math.exp(-t*8);this.currentPitchDeg+=(0-this.currentPitchDeg)*r,this.currentRollDeg+=(0-this.currentRollDeg)*r,this.currentYawDeg+=(0-this.currentYawDeg)*r,this.flightOffsetX+=(0-this.flightOffsetX)*r,this.flightOffsetY=0,this.modelRoot.position.set(this.flightOffsetX,0,0),this.modelRoot.rotation.set(this.currentPitchDeg*y,-this.currentYawDeg*y,-this.currentRollDeg*y)}const c=this.groundSpeed>=58&&this.canardCurrentDeg>=10;(this.groundSpeed>=78||c)&&(this.manualRollLiftoff=!0,this.manualLiftoffTimer=0,this.takeoffPhase="liftoff",this.emitTelemetry(!0))}}}updateAirflowStreaks(t){const e=P(32,420,this.groundSpeed),s=(this.takeoffActive||this.flightMode==="airborne"||this.manualRollLiftoff)&&e>.02;if(this.streakLines.visible=s,!s)return;this.streakMat.opacity=.08+e*.36;const n=Math.min(240,Math.max(45,this.groundSpeed*.42))*t,h=.8+e*3,c=this.flightMode==="airborne"?Math.sin(this.currentPitchDeg*y)*.55:0,r=this.flightMode==="airborne"?Math.sin(this.currentYawDeg*y)*.55:0;for(let f=0;f<this.streakCount;f++){const o=this.streaks[f];if(o.z+=n*o.speedMul,o.y-=n*c*o.speedMul,o.x-=n*r*o.speedMul,o.z>36||o.y<-8||o.y>18||Math.abs(o.x)>24){o.z=-38-Math.random()*16;const d=Math.random()>.5?1:-1;o.x=d*(3.2+Math.random()*14),o.y=.5+Math.random()*10.5}const u=f*6,g=o.len*h;this.streakPositions[u]=o.x,this.streakPositions[u+1]=o.y,this.streakPositions[u+2]=o.z,this.streakPositions[u+3]=o.x+g*r,this.streakPositions[u+4]=o.y+g*c,this.streakPositions[u+5]=o.z-g}this.streakGeom.attributes.position.needsUpdate=!0}applyKeyboardFlightControls(t){if(this.takeoffActive)return;const e=(s,n,h,c,r,f)=>{if(n!==0){const o=n*h,u=r*t;return s<o?Math.min(o,s+u):s>o?Math.max(o,s-u):o}if(c&&Math.abs(s)>.01){const o=f*t;return s>0?Math.max(0,s-o):Math.min(0,s+o)}return s};this.rigTarget.canardDeg=e(this.rigTarget.canardDeg,this.keyInput.pitch,25,this.keyControlActivePitch,88,72),this.keyControlActivePitch&&this.keyInput.pitch===0&&Math.abs(this.rigTarget.canardDeg)<.05&&(this.rigTarget.canardDeg=0,this.keyControlActivePitch=!1),this.rigTarget.aileronDeg=e(this.rigTarget.aileronDeg,this.keyInput.roll,22,this.keyControlActiveRoll,92,78),this.keyControlActiveRoll&&this.keyInput.roll===0&&Math.abs(this.rigTarget.aileronDeg)<.05&&(this.rigTarget.aileronDeg=0,this.keyControlActiveRoll=!1),this.rigTarget.rudderDeg=e(this.rigTarget.rudderDeg,this.keyInput.yaw,25,this.keyControlActiveYaw,88,72),this.keyControlActiveYaw&&this.keyInput.yaw===0&&Math.abs(this.rigTarget.rudderDeg)<.05&&(this.rigTarget.rudderDeg=0,this.keyControlActiveYaw=!1)}updateRig(t){this.applyKeyboardFlightControls(t);const e=1-Math.exp(-t*14);this.canardCurrentDeg+=(this.rigTarget.canardDeg-this.canardCurrentDeg)*e,this.aileronCurrentDeg+=(this.rigTarget.aileronDeg-this.aileronCurrentDeg)*e,this.flapCurrentDeg+=(this.rigTarget.flapDeg-this.flapCurrentDeg)*(1-Math.exp(-t*6.5)),this.rudderCurrentDeg+=(this.rigTarget.rudderDeg-this.rudderCurrentDeg)*e,this.takeoffActive?this.updateTakeoffSequence(t):this.flightMode==="airborne"?this.updateAirborneFlight(t):this.updateGroundPhysics(t);const s=this.rigTarget.gearDown?1:0,n=t*1.15;this.gearProgress<s?this.gearProgress=Math.min(s,this.gearProgress+n):this.gearProgress>s&&(this.gearProgress=Math.max(s,this.gearProgress-n));const h=1-this.gearProgress;this.applyPivotRotation("Pivot_Gear_Nose",this.tmpAxisX,h*-102*y),this.applyPivotRotation("Pivot_GearDoor_Nose",this.tmpAxisZ,h*-90*y),this.applyPivotRotation("Pivot_Gear_Main_L",this.tmpAxisZ,h*102*y),this.applyPivotRotation("Pivot_Gear_Main_R",this.tmpAxisZ,h*-102*y),this.applyPivotRotation("Pivot_GearDoor_Main_L",this.tmpAxisZ,h*90*y),this.applyPivotRotation("Pivot_GearDoor_Main_R",this.tmpAxisZ,h*-90*y);const c=this.gearProgress>.04;for(let v=0;v<this.gearMeshes.length;v++)this.gearMeshes[v].visible=c;const r=this.isCanopyLocked()?0:this.rigTarget.canopyDeg,f=t*95;this.canopyCurrentDeg<r?this.canopyCurrentDeg=Math.min(r,this.canopyCurrentDeg+f):this.canopyCurrentDeg>r&&(this.canopyCurrentDeg=Math.max(r,this.canopyCurrentDeg-f)),this.applyPivotRotation("Pivot_Canopy",this.tmpAxisX,this.canopyCurrentDeg*y),this.applyPivotRotation("Pivot_Canard_L",this.tmpAxisX,this.canardCurrentDeg*y),this.applyPivotRotation("Pivot_Canard_R",this.tmpAxisX,this.canardCurrentDeg*y),this.applyPivotRotation("Pivot_Aileron_L",this.tmpAxisX,this.aileronCurrentDeg*y),this.applyPivotRotation("Pivot_Aileron_R",this.tmpAxisX,-this.aileronCurrentDeg*y),this.applyPivotRotation("Pivot_Flap_L",this.tmpAxisX,this.flapCurrentDeg*y),this.applyPivotRotation("Pivot_Flap_R",this.tmpAxisX,this.flapCurrentDeg*y),this.applyPivotRotation("Pivot_Rudder_L",this.tmpAxisX,this.rudderCurrentDeg*y),this.applyPivotRotation("Pivot_Rudder_R",this.tmpAxisX,this.rudderCurrentDeg*y);const o=this.rigTarget.speedBrakeDeg,u=t*88;this.speedBrakeCurrentDeg<o?this.speedBrakeCurrentDeg=Math.min(o,this.speedBrakeCurrentDeg+u):this.speedBrakeCurrentDeg>o&&(this.speedBrakeCurrentDeg=Math.max(o,this.speedBrakeCurrentDeg-u)),this.applyPivotRotation("Pivot_SpeedBrake",this.tmpAxisX,-this.speedBrakeCurrentDeg*y);const g=this.rigTarget.engineOn?Math.max(.24,Math.min(1,this.rigTarget.afterburner?1:this.rigTarget.throttle/100)):0,d=g>this.engineRpm?.36:.22;if(this.engineRpm<g?this.engineRpm=Math.min(g,this.engineRpm+t*d):this.engineRpm>g&&(this.engineRpm=Math.max(g,this.engineRpm-t*d)),this.engineRpm>.002){const v=(4.5+this.engineRpm*46)*this.engineRpm;this.fanAngleL=(this.fanAngleL+v*t)%(Math.PI*2),this.fanAngleR=(this.fanAngleR-v*t)%(Math.PI*2),this.applyPivotRotation("Pivot_Turbofan_L",this.tmpAxisZ,this.fanAngleL),this.applyPivotRotation("Pivot_Turbofan_R",this.tmpAxisZ,this.fanAngleR)}const w=this.rigTarget.engineOn?Math.max(0,Math.min(1,this.rigTarget.throttle/100)):0;let l=0;w>.5&&(w<.78?l=(w-.5)/.28*.28:l=.28+(w-.78)/.22*.72);const D=this.rigTarget.afterburner?Math.max(.35,l):l,L=P(.22,.72,this.engineRpm),M=this.rigTarget.engineOn?D*L:0,m=M>this.abIntensity?3.8:2.8;this.abIntensity<M?this.abIntensity=Math.min(M,this.abIntensity+t*m):this.abIntensity>M&&(this.abIntensity=Math.max(M,this.abIntensity-t*m)),this.abFlash>0&&(this.abFlash=Math.max(0,this.abFlash-t*2.8));const T=this.groundSpeed/j,x=Xe(this.rigTarget.engineOn,this.engineRpm,this.abIntensity,T),k=x>this.nozzleOpenCurrent?4.8:3.2;this.nozzleOpenCurrent<x?this.nozzleOpenCurrent=Math.min(x,this.nozzleOpenCurrent+t*k):this.nozzleOpenCurrent>x&&(this.nozzleOpenCurrent=Math.max(x,this.nozzleOpenCurrent-t*k));for(let v=0;v<this.nozzleMorphMeshes.length;v++){const S=this.nozzleMorphMeshes[v].morphTargetInfluences;S&&S.length>0&&(S[0]=this.nozzleOpenCurrent)}for(let v=0;v<this.afterburnerFx.length;v++)this.afterburnerFx[v].update(t,this.elapsed,this.engineRpm,this.abIntensity,this.abFlash,this.nozzleOpenCurrent);const G=Math.max(0,Math.min(1,this.currentPitchDeg/12));this.aeroFx&&this.aeroFx.update(this.elapsed,T,G),this.audio.updateEngine(this.engineRpm,this.abIntensity),this.updateAirflowStreaks(t);const X=this.flightMode==="ground"&&!this.takeoffActive&&!this.manualRollLiftoff&&this.groundSpeed<.5;let _=0,z=0;if(this.navLightsEnabled)if(X){const v=this.elapsed%1.25,S=v<.14?Math.sin(v/.14*Math.PI):0,C=v>=.22&&v<.36?Math.sin((v-.22)/.14*Math.PI):0,R=Math.max(S,C);_=.5+R*9.5,z=.16+R*1.15}else _=4.5,z=.78;for(let v=0;v<this.navRedWhiteMats.length;v++)this.navRedWhiteMats[v].emissiveIntensity=_;for(let v=0;v<this.navGreenMats.length;v++)this.navGreenMats[v].emissiveIntensity=_;const F=z>.01;for(let v=0;v<this.navLightFx.length;v++){const S=this.navLightFx[v];if(S.haloSprite.visible=F,S.coreSprite.visible=F,F){const C=S.baseSize*(.65+z*.75),R=S.baseSize*(.28+z*.34);S.haloSprite.scale.set(C,C,1),S.coreSprite.scale.set(R,R,1),S.haloMat.opacity=Math.min(1,z*.92),S.coreMat.opacity=Math.min(1,z*1.05)}S.pointLight&&(S.pointLight.intensity=F?z*5.2:0)}this.autoOrbit&&this.currentView==="persp"&&(this.tmpTargetPos.copy(this.controls.target),this.tmpOffset.copy(this.perspCam.position).sub(this.tmpTargetPos),this.tmpOffset.applyAxisAngle(this.tmpAxisY,t*.28),this.perspCam.position.copy(this.tmpTargetPos).add(this.tmpOffset)),this.emitTelemetry(!1)}emitTelemetry(t){if(!this.telemetryCallback)return;const e=performance.now();if(!t&&e-this.lastTelemetryAt<85)return;this.lastTelemetryAt=e;const s=this.flightMode==="airborne"?Ct(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,this.rigTarget.speedBrakeDeg):0;this.telemetryCallback({flightMode:this.flightMode,phase:this.takeoffPhase,phaseLabel:$e[this.takeoffPhase],rpmPct:Math.round(this.engineRpm*100),throttlePct:Math.round(this.rigTarget.throttle),speedKmh:Math.round(this.groundSpeed*3.6),mach:this.groundSpeed/j,targetMach:s,altitudeM:Math.round(this.altitudeM),takeoffActive:this.takeoffActive||this.manualRollLiftoff,afterburnerActive:this.rigTarget.afterburner,engineOn:this.rigTarget.engineOn,gearDown:this.rigTarget.gearDown,wheelBrake:this.wheelBrake,canopyLocked:this.isCanopyLocked(),canopyDeg:Math.round(this.canopyCurrentDeg),canardDeg:Math.round(this.rigTarget.canardDeg),aileronDeg:Math.round(this.rigTarget.aileronDeg),flapDeg:Math.round(this.rigTarget.flapDeg),rudderDeg:Math.round(this.rigTarget.rudderDeg),speedBrakeDeg:Math.round(this.speedBrakeCurrentDeg),pitchDeg:Math.round(this.currentPitchDeg),rollDeg:Math.round(this.currentRollDeg),yawDeg:Math.round(this.currentYawDeg)})}setPaused(t){this.paused=t,this.audio.setPaused(t),t||(this.lastTime=performance.now())}dispose(){cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.onResize),this.canvas.removeEventListener("wheel",this.onWheelOrtho),this.audio.dispose();for(const t of this.afterburnerFx)t.dispose();this.aeroFx&&this.aeroFx.dispose();for(const t of this.navLightFx)t.haloMat.dispose(),t.coreMat.dispose();this.landingLightFx&&(this.landingLightFx.beamMesh.geometry.dispose(),this.landingLightFx.beamMat.dispose(),this.landingLightFx.haloMat.dispose(),this.landingLightFx.coreMat.dispose()),this.navFlareTex.dispose(),this.runwayTex.dispose(),this.floorMat.dispose(),this.streakGeom.dispose(),this.streakMat.dispose(),this.controls.dispose(),this.renderer.dispose()}}const Nt={top:"./refs/top.png",left:"./refs/left.png",front:"./refs/front.png"};function p(b){const t=document.getElementById(b);if(!t)throw new Error(`找不到必要介面元素 #${b}，請檢查 web/hero.html 結構。`);return t}function qe(){const b=p("gl-canvas"),t=p("loading-overlay"),e=p("loading-text"),s=p("stats-badge"),n=p("tech-summary"),h=p("node-tree"),c=p("ref-overlay"),r=p("control-panel"),f=p("panel-toggle"),o=new Ke(b);window.addEventListener("message",i=>{i.data&&i.data.type==="ff-tab-active"&&o.setPaused(!i.data.active)});const u=f.querySelector(".handle-arrow");f.addEventListener("click",()=>{const i=r.classList.toggle("collapsed");f.setAttribute("aria-expanded",String(!i)),f.title=i?"展開右側控制面板":"收合右側控制面板",u&&(u.textContent=i?"‹":"›")});const g=Array.from(document.querySelectorAll(".tab-btn")),d=Array.from(document.querySelectorAll(".pane"));for(const i of g)i.addEventListener("click",()=>{const A=i.dataset.tab;for(const B of g)B.classList.toggle("active",B===i);for(const B of d)B.classList.toggle("active",B.dataset.pane===A)});let w=!1,l="persp",D=45,L=100,M=0,m=0;const T=()=>{const i=Nt[l];w&&i?(c.src.endsWith(i.slice(1))||(c.src=i),c.classList.add("visible"),c.style.opacity=String(D/100),c.style.transform=`translate(calc(-50% + ${M}px), calc(-50% + ${m}px)) scale(${L/100})`):(c.classList.remove("visible"),c.style.opacity="0")},x=Array.from(document.querySelectorAll(".hud-views button"));for(const i of x)i.addEventListener("click",()=>{const A=i.dataset.view;l=A;for(const B of x)B.classList.toggle("active",B===i);o.setCameraView(A),T()});const k=p("btn-takeoff"),G=p("btn-brake"),X=p("tel-phase"),_=p("tel-rpm"),z=p("tel-speed"),F=p("tel-pitch"),v=p("tel-roll"),S=p("tel-yaw"),C=p("btn-engine"),R=p("btn-afterburner"),st=p("btn-audio"),q=p("btn-gear");let Z=!1,ct=!1,ft=!0,O=lt.engineOn,I=lt.afterburner,at=!0,H=lt.gearDown;const Rt=Array.from(document.querySelectorAll(".mach-presets button"));for(const i of Rt)i.addEventListener("click",()=>{const A=Number(i.dataset.mach);Number.isFinite(A)&&o.setTargetMachPreset(A)});G.addEventListener("click",()=>{o.toggleWheelBrake()});const U=new Set,Mt=()=>{const i=(U.has("ArrowUp")?1:0)-(U.has("ArrowDown")?1:0),A=(U.has("ArrowRight")?1:0)-(U.has("ArrowLeft")?1:0),B=U.has("KeyX")?1:0,Y=U.has("KeyZ")?1:0;o.setFlightControlInput({pitch:i,roll:A,yaw:B-Y})},Yt=i=>{const A=i;if(!A)return!1;if(A.tagName==="TEXTAREA"||A.tagName==="SELECT")return!0;if(A.tagName==="INPUT"){const B=A.type;return B!=="range"&&B!=="button"&&B!=="checkbox"}return!1};window.addEventListener("keydown",i=>{if(!(i.ctrlKey||i.altKey||i.metaKey)&&!Yt(i.target)){if(i.code==="ArrowUp"||i.code==="ArrowDown"||i.code==="ArrowLeft"||i.code==="ArrowRight"||i.code==="KeyZ"||i.code==="KeyX"){i.preventDefault(),document.activeElement instanceof HTMLElement&&document.activeElement.tagName==="INPUT"&&document.activeElement.blur(),U.has(i.code)||(U.add(i.code),Mt());return}if(i.code==="Equal"||i.code==="NumpadAdd"){i.preventDefault(),o.stepThrottle(5);return}if(i.code==="Minus"||i.code==="NumpadSubtract"){i.preventDefault(),o.stepThrottle(-5);return}i.repeat||(i.code==="KeyW"?o.toggleWheelBrake():i.code==="KeyG"?(H=!H,q.classList.toggle("on",H),q.textContent=H?"放下":"收起",o.setRigState({gearDown:H})):i.code==="KeyF"?o.cycleFlaps():i.code==="KeyB"?o.toggleSpeedBrake():i.code==="Space"&&(i.preventDefault(),o.centerFlightControls()))}}),window.addEventListener("keyup",i=>{U.delete(i.code)&&Mt()}),window.addEventListener("blur",()=>{U.size>0&&(U.clear(),Mt())});const N=(i,A,B,Y)=>{const W=p(i),ot=p(A);return W.addEventListener("input",()=>{const nt=Number(W.value);ot.textContent=`${nt}${B}`,Y(nt)}),W},$=N("ctrl-throttle","val-throttle","%",i=>{i>0&&!O&&(O=!0,C.classList.add("on"),C.textContent="運轉中"),o.setRigState({throttle:i})});N("ctrl-volume","val-volume","%",i=>{o.setAudioVolume(i/100)}),k.addEventListener("click",()=>{if(!Z&&!ct){Z=!0,O=!0,I=!0,k.classList.add("running"),k.textContent="■ 復位回停機坪",C.classList.add("on"),C.textContent="運轉中",R.classList.add("on"),R.textContent="點火全開",$.value="100",p("val-throttle").textContent="100%",l="persp";for(const i of x)i.classList.toggle("active",i.dataset.view==="persp");o.startTakeoffSequence()}else Z=!1,ct=!1,k.classList.remove("running"),k.textContent="▶ 後燃點火起飛",o.abortTakeoff(!0),$.value="0",p("val-throttle").textContent="0%"}),C.addEventListener("click",()=>{if(Z&&(Z=!1,k.classList.remove("running"),k.textContent="▶ 後燃點火起飛",o.abortTakeoff(!1)),O=!O,C.classList.toggle("on",O),C.textContent=O?"運轉中":"關閉",O){const i=Math.max(26,Number($.value));$.value=String(i),p("val-throttle").textContent=`${i}%`,o.setRigState({engineOn:!0,throttle:i})}else I=!1,R.classList.remove("on"),R.textContent="關閉",$.value="0",p("val-throttle").textContent="0%",o.setRigState({engineOn:!1,afterburner:!1,throttle:0})}),R.addEventListener("click",()=>{I=!I,R.classList.toggle("on",I),R.textContent=I?"點火全開":"關閉",I&&(O=!0,C.classList.add("on"),C.textContent="運轉中",$.value="100",p("val-throttle").textContent="100%"),o.setRigState({afterburner:I})}),st.addEventListener("click",()=>{at=!at,st.classList.toggle("on",at),st.textContent=at?"開啟":"靜音",o.setAudioEnabled(at)}),q.addEventListener("click",()=>{H=!H,q.classList.toggle("on",H),q.textContent=H?"放下":"收起",o.setRigState({gearDown:H})});const ut=N("ctrl-canopy","val-canopy","°",i=>o.setRigState({canopyDeg:i})),At=N("ctrl-canard","val-canard","°",i=>o.setRigState({canardDeg:i})),Lt=N("ctrl-aileron","val-aileron","°",i=>o.setRigState({aileronDeg:i})),Pt=N("ctrl-flap","val-flap","°",i=>o.setRigState({flapDeg:i})),zt=N("ctrl-rudder","val-rudder","°",i=>o.setRigState({rudderDeg:i})),Ft=N("ctrl-speedbrake","val-speedbrake","°",i=>o.setRigState({speedBrakeDeg:i}));o.onTelemetry(i=>{var _t;const A=i.flightMode==="airborne"?"[空中]":"[地面]",B=i.flightMode==="ground"&&!i.takeoffActive?i.wheelBrake?" · 煞車[W]鎖定":" · 煞車[W]鬆開":"",Y=i.flightMode==="airborne"?` → 目標 M${i.targetMach.toFixed(1)}`:"",W=i.altitudeM>5?` · ${i.altitudeM.toLocaleString()} m`:"";X.textContent=`${A} ${i.phaseLabel}${B}${W}${Y}`,_.textContent=`${i.rpmPct}%`,z.textContent=i.mach>=.45?`Mach ${i.mach.toFixed(2)} (${i.speedKmh.toLocaleString()})`:String(i.speedKmh);const ot=K=>K>0?`+${K}°`:`${K}°`;F.textContent=ot(i.pitchDeg),v.textContent=ot(i.rollDeg),S.textContent=ot(i.yawDeg);const nt=i.takeoffActive||i.flightMode==="airborne";(i.takeoffActive!==Z||i.flightMode==="airborne"!==ct)&&(Z=i.takeoffActive,ct=i.flightMode==="airborne",k.classList.toggle("running",nt),k.textContent=nt?"■ 復位回停機坪":"▶ 後燃點火起飛"),G.disabled=i.flightMode==="airborne",(i.wheelBrake!==ft||i.flightMode==="airborne")&&(ft=i.wheelBrake,G.classList.toggle("on",i.flightMode==="ground"&&ft),G.textContent=i.flightMode==="airborne"?"空中":ft?"煞車 W":"鬆煞 W");const rt=(K,bt,ht)=>{document.activeElement!==K&&Number(K.value)!==ht&&(K.value=String(ht),p(bt).textContent=`${ht}°`)};rt(At,"val-canard",i.canardDeg),rt(Lt,"val-aileron",i.aileronDeg),rt(Pt,"val-flap",i.flapDeg),rt(zt,"val-rudder",i.rudderDeg),rt(Ft,"val-speedbrake",i.speedBrakeDeg);for(const K of Rt){const bt=Number(K.dataset.mach),ht=i.flightMode==="airborne"&&Math.abs(i.targetMach-bt)<=.16;K.classList.toggle("active",ht)}i.engineOn!==O&&(O=i.engineOn,C.classList.toggle("on",O),C.textContent=O?"運轉中":"關閉"),i.afterburnerActive!==I&&(I=i.afterburnerActive,R.classList.toggle("on",I),R.textContent=I?"點火全開":"關閉"),i.gearDown!==H&&(H=i.gearDown,q.classList.toggle("on",H),q.textContent=H?"放下":"收起"),document.activeElement!==$&&Number($.value)!==i.throttlePct&&($.value=String(i.throttlePct),p("val-throttle").textContent=`${i.throttlePct}%`),ut.disabled=i.canopyLocked,i.canopyLocked?(ut.value="0",p("val-canopy").textContent="0°（飛行鎖定）"):(_t=p("val-canopy").textContent)!=null&&_t.includes("鎖定")&&(p("val-canopy").textContent=`${ut.value}°`)}),p("btn-rig-center").addEventListener("click",()=>{o.centerFlightControls()}),p("btn-rig-reset").addEventListener("click",()=>{Z&&o.abortTakeoff(!0),Z=!1,H=!0,O=!1,I=!1,k.classList.remove("running"),k.textContent="▶ 後燃點火起飛",q.classList.add("on"),q.textContent="放下",C.classList.remove("on"),C.textContent="關閉",R.classList.remove("on"),R.textContent="關閉",$.value="0",p("val-throttle").textContent="0%";for(const[i,A]of[[ut,"val-canopy"],[At,"val-canard"],[Lt,"val-aileron"],[Pt,"val-flap"],[zt,"val-rudder"],[Ft,"val-speedbrake"]])i.value="0",p(A).textContent="0°";o.setRigState({...lt})});const yt=p("btn-overlay");yt.addEventListener("click",()=>{if(w=!w,yt.classList.toggle("on",w),yt.textContent=w?"開啟":"關閉",w&&!Nt[l]){l="top",o.setCameraView("top");for(const i of x)i.classList.toggle("active",i.dataset.view==="top")}T()});const Xt=N("ctrl-overlay-alpha","val-overlay-alpha","%",i=>{D=i,T()}),$t=N("ctrl-overlay-scale","val-overlay-scale","%",i=>{L=i,T()}),Kt=N("ctrl-overlay-x","val-overlay-x"," px",i=>{M=i,T()}),qt=N("ctrl-overlay-y","val-overlay-y"," px",i=>{m=i,T()});p("btn-overlay-reset").addEventListener("click",()=>{D=45,L=100,M=0,m=0,Xt.value="45",p("val-overlay-alpha").textContent="45%",$t.value="100",p("val-overlay-scale").textContent="100%",Kt.value="0",p("val-overlay-x").textContent="0 px",qt.value="0",p("val-overlay-y").textContent="0 px",T()});const et=(i,A,B)=>{const Y=p(i);let W=A;Y.classList.toggle("on",W),Y.textContent=W?"開啟":"關閉",Y.addEventListener("click",()=>{W=!W,Y.classList.toggle("on",W),Y.textContent=W?"開啟":"關閉",B(W)})};et("btn-wireframe",!1,i=>o.setWireframe(i)),et("btn-uvcheck",!1,i=>o.setUvCheck(i)),et("btn-ruler",!1,i=>o.setRulerVisible(i)),et("btn-pivots",!1,i=>o.setPivotsVisible(i));const Bt=p("ctrl-env");Bt.addEventListener("change",()=>{o.applyEnvironment(Bt.value)}),et("btn-orbit",!1,i=>o.setAutoOrbit(i)),et("btn-navlights",!0,i=>o.setNavLightsEnabled(i)),et("btn-landinglight",!0,i=>o.setLandingLightEnabled(i)),N("ctrl-exposure","val-exposure","",i=>o.setExposure(i)),o.loadModel("./models/firefox_high.glb",i=>{e.textContent=`正在載入 firefox_high.glb… ${i}%`}).then(i=>{t.classList.add("hidden"),s.textContent=`${i.triangles.toLocaleString()} tris · ${i.sizeX.toFixed(2)} × ${i.sizeZ.toFixed(2)} × ${i.sizeY.toFixed(2)} m · ${i.pivotsFound} Pivots`,n.innerHTML=`三角面數：<strong>${i.triangles.toLocaleString()}</strong> tris<br>頂點數：<strong>${i.vertices.toLocaleString()}</strong><br>Mesh / 材質：<strong>${i.meshes}</strong> / <strong>${i.materials}</strong><br>外框（翼展×長×高）：<strong>${i.sizeX.toFixed(2)} × ${i.sizeZ.toFixed(2)} × ${i.sizeY.toFixed(2)} m</strong><br>可動 Pivot 節點：<strong>${i.pivotsFound}</strong><br>座標系：<strong>+Y 上 / 機頭 -Z（Godot 4 一致）</strong>`,h.textContent=i.treeText}).catch(i=>{e.textContent=i instanceof Error?i.message:String(i),e.style.color="#ff7a7a",s.textContent="載入失敗"})}qe();
