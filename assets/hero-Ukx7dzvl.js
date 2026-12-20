var Kt=Object.defineProperty;var qt=(w,t,e)=>t in w?Kt(w,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):w[t]=e;var a=(w,t,e)=>qt(w,typeof t!="symbol"?t+"":t,e);import"./modulepreload-polyfill-B5Qt9EMX.js";import{G as pt,S as j,D as Q,A as O,P as mt,M as I,C as it,N as Zt,a as Qt,b as Jt,c as Tt,B as Nt,d as kt,e as jt,f as te,g as St,h as vt,i as ee,V as J,Q as ie,W as se,j as ae,k as oe,l as re,m as ne,n as he,O as le,o as ce,H as fe,p as wt,q as xt,r as ge,L as ue,s as de,t as pe,u as me,v as _t,w as ut,x as dt,y as ve,z as Me,E as ye,F as be,I as we,J as xe,R as zt}from"./env-BQ7G4wuw.js";const lt={gearDown:!0,engineOn:!1,throttle:0,afterburner:!1,canopyDeg:0,canardDeg:0,aileronDeg:0,flapDeg:0,rudderDeg:0,speedBrakeDeg:0},Ce=`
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
`,Te=`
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
`,Ht=`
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
`,ke=`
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
`,Se=`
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
`;class De{constructor(){a(this,"group");a(this,"ribbonMat");a(this,"ribbons",[]);a(this,"vaporConeMesh");a(this,"vaporConeMat");a(this,"machConeMesh");a(this,"machConeMat");this.group=new pt,this.group.name="Firefox_Aero_FX",this.ribbonMat=new j({vertexShader:Ce,fragmentShader:Te,uniforms:{uTime:{value:0},uStrength:{value:0},uSpeedScale:{value:0}},transparent:!0,depthWrite:!1,blending:O,side:Q});const t=new mt(1,1,2,16);t.translate(0,.5,0),t.rotateX(Math.PI*.5);const e=new mt(1,1,2,16);e.translate(0,.5,0),e.rotateX(Math.PI*.5),e.rotateZ(Math.PI*.5);const s=[{pos:[-6.66,1.06,6.42],width:.42,len:13.5},{pos:[6.66,1.06,6.42],width:.42,len:13.5},{pos:[-1.42,2.02,-.85],width:.55,len:11.5},{pos:[1.42,2.02,-.85],width:.55,len:11.5},{pos:[-1.86,2.04,-4.85],width:.24,len:7.2},{pos:[1.86,2.04,-4.85],width:.24,len:7.2}];for(const h of s){const l=new I(t,this.ribbonMat);l.position.set(h.pos[0],h.pos[1],h.pos[2]),l.frustumCulled=!1,this.group.add(l),this.ribbons.push({mesh:l,baseLen:h.len,baseWidth:h.width});const g=new I(e,this.ribbonMat);g.position.set(h.pos[0],h.pos[1],h.pos[2]),g.frustumCulled=!1,this.group.add(g),this.ribbons.push({mesh:g,baseLen:h.len,baseWidth:h.width})}const r=new it(1,.12,1,48,12,!0);r.translate(0,.5,0),r.rotateX(Math.PI*.5),this.vaporConeMat=new j({vertexShader:Ht,fragmentShader:ke,uniforms:{uTime:{value:0},uStrength:{value:0}},transparent:!0,depthWrite:!1,blending:O,side:Q}),this.vaporConeMesh=new I(r,this.vaporConeMat),this.vaporConeMesh.position.set(0,2.12,-.8),this.vaporConeMesh.visible=!1,this.vaporConeMesh.frustumCulled=!1,this.group.add(this.vaporConeMesh);const n=new it(1,.02,1,48,16,!0);n.translate(0,.5,0),n.rotateX(Math.PI*.5),this.machConeMat=new j({vertexShader:Ht,fragmentShader:Se,uniforms:{uTime:{value:0},uStrength:{value:0},uMachNorm:{value:0}},transparent:!0,depthWrite:!1,blending:O,side:Q}),this.machConeMesh=new I(n,this.machConeMat),this.machConeMesh.position.set(0,2.02,-9.02),this.machConeMesh.visible=!1,this.machConeMesh.frustumCulled=!1,this.group.add(this.machConeMesh)}update(t,e,s){let r=0;if(e>.25){const u=Math.min(1,(e-.25)/.55),p=Math.exp(-Math.pow((e-1)/.38,2))*.45,x=s*.35,c=e>1.8?.52+.18*Math.min(1,(e-1.8)/3.2):.72;r=Math.min(1,u*c+p+x)}const n=r>.01,h=Math.min(1,e/5),l=.55+Math.min(1,e/2.2)*.85;this.ribbonMat.uniforms.uTime.value=t,this.ribbonMat.uniforms.uStrength.value=r,this.ribbonMat.uniforms.uSpeedScale.value=h;for(let u=0;u<this.ribbons.length;u++){const p=this.ribbons[u];p.mesh.visible=n,n&&p.mesh.scale.set(p.baseWidth,p.baseWidth,p.baseLen*l)}const g=Math.abs(e-1.01),o=g<.11?Math.pow(1-g/.11,1.5):0;if(this.vaporConeMesh.visible=o>.01,this.vaporConeMesh.visible){const u=Math.max(0,Math.min(1,(e-.9)/.22)),p=2.6+u*4.8,x=3.2+u*3;this.vaporConeMesh.position.z=-1.2+u*4.2,this.vaporConeMesh.scale.set(p,p,x),this.vaporConeMat.uniforms.uTime.value=t,this.vaporConeMat.uniforms.uStrength.value=o}const f=e>1.08?Math.min(1,(e-1.08)/.35):0;if(this.machConeMesh.visible=f>.01,this.machConeMesh.visible){const u=Math.max(1.1,Math.min(5,e)),p=Math.asin(1/u),x=22.5,c=Math.min(18,x*Math.tan(p));this.machConeMesh.scale.set(c,c,x),this.machConeMat.uniforms.uTime.value=t,this.machConeMat.uniforms.uStrength.value=f,this.machConeMat.uniforms.uMachNorm.value=Math.max(0,Math.min(1,(u-1.1)/3.9))}}dispose(){const t=new Set;for(const e of this.ribbons)t.has(e.mesh.geometry)||(e.mesh.geometry.dispose(),t.add(e.mesh.geometry));this.vaporConeMesh.geometry.dispose(),this.machConeMesh.geometry.dispose(),this.ribbonMat.dispose(),this.vaporConeMat.dispose(),this.machConeMat.dispose()}}const Et=`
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
`,Re=`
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
`,Ae=`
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
`,Le=`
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
`,Pe=`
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
`,Fe=`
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
`,Be=`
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
`;function Ge(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),s=e.createRadialGradient(128/2,128/2,4,128/2,128/2,128/2);s.addColorStop(0,"rgba(255, 255, 255, 0.92)"),s.addColorStop(.35,"rgba(205, 215, 255, 0.52)"),s.addColorStop(.7,"rgba(155, 145, 210, 0.16)"),s.addColorStop(1,"rgba(120, 110, 180, 0.0)"),e.fillStyle=s,e.fillRect(0,0,128,128);const r=new St(t);return r.colorSpace=vt,r}class Vt{constructor(t=0){a(this,"group");a(this,"outerMesh");a(this,"coreMesh");a(this,"heatHazeMesh");a(this,"finGroup");a(this,"glowDisc");a(this,"glowMat");a(this,"outerMat");a(this,"coreMat");a(this,"heatHazeMat");a(this,"finMat");a(this,"light");a(this,"wispCount",68);a(this,"wisps",[]);a(this,"wispPositions");a(this,"wispColors");a(this,"wispGeom");a(this,"wispPoints");a(this,"wispMat");a(this,"wispTex");this.group=new pt,this.group.name="Realistic_Afterburner_FX";const e=new it(.11,.44,1,32,24,!0);e.translate(0,.5,0),e.rotateX(Math.PI*.5);const s=new it(.06,.3,1,24,18,!0);s.translate(0,.5,0),s.rotateX(Math.PI*.5),this.outerMat=new j({vertexShader:Et,fragmentShader:Re,uniforms:{uTime:{value:t},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:O,side:Q}),this.coreMat=new j({vertexShader:Et,fragmentShader:Ae,uniforms:{uTime:{value:t+1.3},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:O,side:Q}),this.outerMesh=new I(e,this.outerMat),this.outerMesh.position.z=.22,this.outerMesh.frustumCulled=!1,this.group.add(this.outerMesh),this.coreMesh=new I(s,this.coreMat),this.coreMesh.position.z=.16,this.coreMesh.frustumCulled=!1,this.group.add(this.coreMesh);const r=new it(.46,.44,1,28,22,!0);r.translate(0,.5,0),r.rotateX(Math.PI*.5),this.heatHazeMat=new j({vertexShader:Fe,fragmentShader:Be,uniforms:{uTime:{value:t+.7},uHeat:{value:0}},transparent:!0,depthWrite:!1,blending:Zt,side:Q}),this.heatHazeMesh=new I(r,this.heatHazeMat),this.heatHazeMesh.position.z=.24,this.heatHazeMesh.visible=!1,this.heatHazeMesh.frustumCulled=!1,this.group.add(this.heatHazeMesh),this.finMat=new j({vertexShader:Le,fragmentShader:Pe,uniforms:{uTime:{value:t+2.7},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:O,side:Q}),this.finGroup=new pt,this.finGroup.position.z=.24;const n=new mt(.92,1,4,18);n.translate(0,.5,0),n.rotateX(Math.PI*.5);for(let l=0;l<3;l++){const g=new I(n,this.finMat);g.rotation.z=l*Math.PI/3,g.frustumCulled=!1,this.finGroup.add(g)}this.group.add(this.finGroup);const h=new Qt(.43,28);this.glowMat=new Jt({color:7123199,transparent:!0,opacity:0,blending:O,depthWrite:!1,side:Q}),this.glowDisc=new I(h,this.glowMat),this.glowDisc.position.z=.22,this.group.add(this.glowDisc),this.light=new Tt(8961279,0,16,1.6),this.light.position.set(0,0,1.35),this.group.add(this.light),this.wispTex=Ge(),this.wispPositions=new Float32Array(this.wispCount*3),this.wispColors=new Float32Array(this.wispCount*3);for(let l=0;l<this.wispCount;l++)this.wisps.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,age:Math.random()*.35,life:.18+Math.random()*.22});this.wispGeom=new Nt,this.wispGeom.setAttribute("position",new kt(this.wispPositions,3)),this.wispGeom.setAttribute("color",new kt(this.wispColors,3)),this.wispMat=new jt({size:.62,map:this.wispTex,vertexColors:!0,transparent:!0,opacity:.85,blending:O,depthWrite:!1,sizeAttenuation:!0}),this.wispPoints=new te(this.wispGeom,this.wispMat),this.wispPoints.frustumCulled=!1,this.group.add(this.wispPoints)}respawnWisp(t,e){const s=Math.random()*Math.PI*2,r=Math.random()*.26;t.x=Math.cos(s)*r,t.y=Math.sin(s)*r,t.z=.85+Math.random()*.95;const n=.45+Math.random()*.95;t.vx=Math.cos(s)*n,t.vy=Math.sin(s)*n,t.vz=(9+Math.random()*9.5)*(.65+.55*e),t.age=0,t.life=.16+Math.random()*.24}update(t,e,s,r,n){const h=Math.max(0,Math.min(1,r)),l=Math.max(0,Math.min(1,n)),g=.6+h*2.35+l*.75,o=.92+h*.18+l*.16,f=h>.01;this.outerMesh.visible=f,this.coreMesh.visible=f,this.finGroup.visible=f,f&&(this.outerMesh.scale.set(o,o,g),this.outerMat.uniforms.uTime.value=e,this.outerMat.uniforms.uIntensity.value=h,this.outerMat.uniforms.uFlash.value=l,this.coreMesh.scale.set(o*.94,o*.94,g*.8),this.coreMat.uniforms.uTime.value=e,this.coreMat.uniforms.uIntensity.value=h,this.coreMat.uniforms.uFlash.value=l,this.finGroup.scale.set(o*1.05,o*1.05,g*1.08),this.finMat.uniforms.uTime.value=e,this.finMat.uniforms.uIntensity.value=h,this.finMat.uniforms.uFlash.value=l);const u=s>.06?Math.min(1,(s-.06)/.32):0;if(this.heatHazeMesh.visible=u>.01,this.heatHazeMesh.visible){const b=2.4+s*3.4+h*1.4,M=.96+s*.18;this.heatHazeMesh.scale.set(M,M,b),this.heatHazeMat.uniforms.uTime.value=e,this.heatHazeMat.uniforms.uHeat.value=u*(1-h*.35)}const p=Math.max(0,(s-.52)/.48)*.35+h*.9+l*.35;this.glowDisc.visible=p>.02,this.glowMat.opacity=Math.min(.98,p),this.glowMat.color.setRGB(.62+.38*Math.min(1,h+l*.5),.8+.2*Math.min(1,h+l*.5),1);const x=.88+.12*Math.sin(e*62);this.light.intensity=(h*16+l*22+Math.max(0,s-.6)*2.2)*x,this.light.color.setRGB(.68+.24*l,.82+.14*l,1);const c=h>.06;if(this.wispPoints.visible=c,c){for(let b=0;b<this.wispCount;b++){const M=this.wisps[b];M.age+=t,M.age>=M.life?this.respawnWisp(M,h):(M.x+=M.vx*t,M.y+=M.vy*t,M.z+=M.vz*t);const m=M.age/M.life,S=Math.sin(m*Math.PI)*h*.52,T=b*3;this.wispPositions[T]=M.x,this.wispPositions[T+1]=M.y,this.wispPositions[T+2]=M.z,this.wispColors[T]=S*(.78-.15*m),this.wispColors[T+1]=S*(.76-.22*m),this.wispColors[T+2]=S*(1-.18*m)}this.wispGeom.attributes.position.needsUpdate=!0,this.wispGeom.attributes.color.needsUpdate=!0}}dispose(){this.outerMesh.geometry.dispose(),this.coreMesh.geometry.dispose(),this.heatHazeMesh.geometry.dispose();for(const t of this.finGroup.children)if(t instanceof I){t.geometry.dispose();break}this.glowDisc.geometry.dispose(),this.outerMat.dispose(),this.coreMat.dispose(),this.heatHazeMat.dispose(),this.finMat.dispose(),this.glowMat.dispose(),this.wispGeom.dispose(),this.wispMat.dispose(),this.wispTex.dispose()}}const Ot=[{id:"whine1",file:"xban11.wav",band:[.02,.18,.34,.52],maxGain:.26,pitchRange:[.62,1.32]},{id:"whine2",file:"xban12.wav",band:[.22,.38,.52,.72],maxGain:.28,pitchRange:[.74,1.26]},{id:"whine3",file:"xban13.wav",band:[.42,.58,.78,.96],maxGain:.3,pitchRange:[.92,1.5]},{id:"whine4",file:"xban14.wav",band:[.66,.84,1,1.2],maxGain:.32,pitchRange:[.88,1.4]},{id:"comb1",file:"xban21.wav",band:[.01,.12,.28,.44],maxGain:.38,pitchRange:[.64,1.16]},{id:"comb2",file:"xban22.wav",band:[.18,.34,.52,.68],maxGain:.48,pitchRange:[.68,1.28]},{id:"comb3",file:"xban23.wav",band:[.42,.58,.76,.92],maxGain:.56,pitchRange:[.66,1.28]},{id:"comb4",file:"xban24.wav",band:[.62,.8,1,1.2],maxGain:.64,pitchRange:[.74,1.26],afterburnerBoost:.28},{id:"ab_roar",file:"xban2t.wav",band:[0,.01,1,1.2],maxGain:.92,pitchRange:[.86,1.12],afterburnerOnly:!0}],_e=["xban1strt.wav","xbbn1strt.wav","xban2strt.wav","xbbn2strt.wav","xban2shut.wav","xbbn2shut.wav","bmgearup.wav","bmgeardn.wav","bmflaps.wav"];function ze(w,t){const[e,s,r,n]=t;return w<=e||w>=n?0:w<s?(w-e)/Math.max(s-e,1e-4):w<=r?1:(n-w)/Math.max(n-r,1e-4)}class He{constructor(){a(this,"ctx",null);a(this,"masterGain",null);a(this,"engineBusGain",null);a(this,"abBassBoost",null);a(this,"buffers",new Map);a(this,"activeLoops",[]);a(this,"transientNodes",new Set);a(this,"loadingPromise",null);a(this,"loopsStarted",!1);a(this,"enabled",!0);a(this,"paused",!1);a(this,"masterVolume",.72);a(this,"lastFlapSoundAt",0)}async unlock(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.abBassBoost=this.ctx.createBiquadFilter(),this.abBassBoost.type="lowshelf",this.abBassBoost.frequency.value=105,this.abBassBoost.gain.value=0,this.engineBusGain=this.ctx.createGain(),this.engineBusGain.gain.value=1,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.computeEffectiveVolume(),this.abBassBoost.connect(this.engineBusGain),this.engineBusGain.connect(this.masterGain),this.masterGain.connect(this.ctx.destination)}this.ctx.state==="suspended"&&await this.ctx.resume().catch(()=>{}),this.loadingPromise||(this.loadingPromise=this.preloadAll()),await this.loadingPromise,this.ensureLoopsRunning()}async preloadAll(){if(!this.ctx)return;const t=new Set([...Ot.map(s=>s.file),..._e]),e=Array.from(t).map(async s=>{if(!(this.buffers.has(s)||!this.ctx))try{const r=await fetch(`./sounds/${s}`);if(!r.ok)throw new Error(`HTTP ${r.status}`);const n=await r.arrayBuffer(),h=await this.ctx.decodeAudioData(n);this.buffers.set(s,h)}catch(r){console.warn(`[FirefoxAudio] 無法載入音效檔 ./sounds/${s}（請確認為 16-bit PCM WAV）：`,r)}});await Promise.all(e)}ensureLoopsRunning(){if(!(this.loopsStarted||!this.ctx||!this.abBassBoost)&&this.buffers.size!==0){for(const t of Ot){const e=this.buffers.get(t.file);if(!e)continue;const s=this.ctx.createBufferSource();s.buffer=e,s.loop=!0;const r=this.ctx.createGain();r.gain.value=0,s.connect(r),r.connect(this.abBassBoost),s.start(),this.activeLoops.push({def:t,source:s,gain:r})}this.loopsStarted=!0}}computeEffectiveVolume(){return this.enabled&&!this.paused?this.masterVolume:0}syncMasterGain(){!this.ctx||!this.masterGain||this.masterGain.gain.setTargetAtTime(this.computeEffectiveVolume(),this.ctx.currentTime,.05)}setEnabled(t){this.enabled=t,t&&this.unlock(),this.syncMasterGain()}setMasterVolume(t){this.masterVolume=Math.max(0,Math.min(1,t)),this.syncMasterGain()}setPaused(t){this.paused=t,this.syncMasterGain()}updateEngine(t,e){if(!this.ctx||!this.loopsStarted||!this.abBassBoost)return;const s=this.ctx.currentTime,r=Math.max(0,Math.min(1,t)),n=Math.max(0,Math.min(1,e));this.abBassBoost.gain.setTargetAtTime(n*8,s,.07);for(let h=0;h<this.activeLoops.length;h++){const{def:l,source:g,gain:o}=this.activeLoops[h];let f=0;if(l.afterburnerOnly)f=n*l.maxGain;else if(r>=.015){const p=ze(r,l.band),x=l.afterburnerBoost?n*l.afterburnerBoost:0;f=Math.min(1,p*l.maxGain+x)}const u=l.pitchRange[0]+(l.pitchRange[1]-l.pitchRange[0])*r+n*(l.afterburnerOnly?.14:.06);o.gain.setTargetAtTime(f,s,.06),g.playbackRate.setTargetAtTime(Math.max(.4,Math.min(2.2,u)),s,.06)}}stopTransients(){for(const t of this.transientNodes)try{t.stop(),t.disconnect()}catch{}this.transientNodes.clear()}playOneShot(t,e=.7,s=1,r=0,n=!1){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const h=this.buffers.get(t);if(!h)return;const l=this.ctx.createBufferSource();l.buffer=h,l.playbackRate.value=s;const g=this.ctx.createGain();g.gain.value=e,l.connect(g),g.connect(this.masterGain),n&&(this.transientNodes.add(l),l.onended=()=>{this.transientNodes.delete(l)}),l.start(this.ctx.currentTime+r)})}playIgnitionThump(){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createOscillator(),s=this.ctx.createGain();e.type="triangle",e.frequency.setValueAtTime(76,t),e.frequency.exponentialRampToValueAtTime(26,t+.36),s.gain.setValueAtTime(.001,t),s.gain.linearRampToValueAtTime(.55,t+.025),s.gain.exponentialRampToValueAtTime(.001,t+.42),e.connect(s),s.connect(this.masterGain),e.start(t),e.stop(t+.45)})}playEngineStart(){this.stopTransients(),this.playOneShot("xban1strt.wav",.55,1,0,!0),this.playOneShot("xbbn1strt.wav",.5,.98,.28,!0),this.playOneShot("xban2strt.wav",.68,.96,.95,!0),this.playOneShot("xbbn2strt.wav",.62,.94,1.2,!0)}playEngineShutdown(){this.stopTransients(),this.playOneShot("xban2shut.wav",.72,1,0,!0),this.playOneShot("xbbn2shut.wav",.66,.97,.22,!0)}playAfterburnerIgnite(){this.playIgnitionThump(),this.playOneShot("xban2strt.wav",.88,.88,0,!0),this.playOneShot("xbbn2strt.wav",.82,.84,.07,!0)}playSonicBoom(){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createDynamicsCompressor();e.threshold.setValueAtTime(-6,t),e.knee.setValueAtTime(8,t),e.ratio.setValueAtTime(10,t),e.attack.setValueAtTime(.002,t),e.release.setValueAtTime(.25,t);const s=this.ctx.createGain();s.gain.setValueAtTime(1.85,t),e.connect(s),s.connect(this.masterGain),this.engineBusGain&&(this.engineBusGain.gain.cancelScheduledValues(t),this.engineBusGain.gain.setValueAtTime(this.engineBusGain.gain.value,t),this.engineBusGain.gain.linearRampToValueAtTime(.55,t+.03),this.engineBusGain.gain.exponentialRampToValueAtTime(1,t+.55));for(const f of[0,.1]){const u=this.ctx.createOscillator(),p=this.ctx.createGain();u.type="triangle",u.frequency.setValueAtTime(118,t+f),u.frequency.exponentialRampToValueAtTime(24,t+f+.52),p.gain.setValueAtTime(.001,t+f),p.gain.linearRampToValueAtTime(f===0?1.55:1.15,t+f+.012),p.gain.exponentialRampToValueAtTime(.001,t+f+.65),u.connect(p),p.connect(e),u.start(t+f),u.stop(t+f+.7)}const r=Math.floor(this.ctx.sampleRate*.85),n=this.ctx.createBuffer(1,r,this.ctx.sampleRate),h=n.getChannelData(0);for(let f=0;f<r;f++){const u=f/r,p=Math.exp(-u*5.2)*.72+Math.exp(-u*2.2)*.35;h[f]=(Math.random()*2-1)*p}const l=this.ctx.createBufferSource();l.buffer=n;const g=this.ctx.createBiquadFilter();g.type="lowpass",g.frequency.setValueAtTime(1650,t),g.frequency.exponentialRampToValueAtTime(110,t+.78);const o=this.ctx.createGain();o.gain.setValueAtTime(1.65,t),o.gain.exponentialRampToValueAtTime(.001,t+.84),l.connect(g),g.connect(o),o.connect(e),l.start(t)})}playGear(t){this.playOneShot(t?"bmgeardn.wav":"bmgearup.wav",.68,1,0)}playFlaps(){const t=performance.now();t-this.lastFlapSoundAt<1100||(this.lastFlapSoundAt=t,this.playOneShot("bmflaps.wav",.52,1,0))}dispose(){this.stopTransients();for(const t of this.activeLoops)try{t.source.stop(),t.source.disconnect(),t.gain.disconnect()}catch{}this.activeLoops.length=0,this.ctx&&(this.ctx.close(),this.ctx=null)}}const y=Math.PI/180,et=340.3;function Ct(w,t,e,s){if(!e)return .3;const r=Math.max(0,Math.min(100,w));let n;if(r<=25)n=.35+r/25*.05;else if(r<=78)n=.4+(r-25)/53*1.2;else{const l=(r-78)/22;n=t?1.6+l*3.4:1.6+l*.35}const h=1-Math.max(0,Math.min(55,s))/55*.38;return Math.max(.3,n*h)}function Ee(w){const t=Math.max(.35,Math.min(5,w));return t<=.4?{throttle:Math.round((t-.35)/.05*25),afterburner:!1}:t<=1.6?{throttle:Math.round(25+(t-.4)/1.2*53),afterburner:!1}:{throttle:Math.round(78+(t-1.6)/3.4*22),afterburner:!0}}const Ve=`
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
`,Oe=`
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
`;function Ie(){const e=document.createElement("canvas");e.width=256,e.height=256;const s=e.getContext("2d");s.clearRect(0,0,256,256);const r=s.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,"rgba(255, 255, 255, 1.0)"),r.addColorStop(.14,"rgba(255, 255, 255, 0.92)"),r.addColorStop(.34,"rgba(255, 255, 255, 0.42)"),r.addColorStop(.65,"rgba(255, 255, 255, 0.12)"),r.addColorStop(1,"rgba(255, 255, 255, 0.0)"),s.fillStyle=r,s.fillRect(0,0,256,256),s.save(),s.translate(128,128);for(const h of[0,Math.PI*.5]){s.save(),s.rotate(h);const l=s.createLinearGradient(-128,0,128,0);l.addColorStop(0,"rgba(255, 255, 255, 0.0)"),l.addColorStop(.35,"rgba(255, 255, 255, 0.28)"),l.addColorStop(.5,"rgba(255, 255, 255, 0.95)"),l.addColorStop(.65,"rgba(255, 255, 255, 0.28)"),l.addColorStop(1,"rgba(255, 255, 255, 0.0)"),s.fillStyle=l,s.fillRect(-128,-3.5,256,7),s.restore()}s.restore();const n=new St(e);return n.colorSpace=vt,n}function Ne(){const t=document.createElement("canvas");t.width=512,t.height=512;const e=t.getContext("2d");e.fillStyle="#171d27",e.fillRect(0,0,512,512);for(let n=0;n<4200;n++){const h=Math.random()*512,l=Math.random()*512,g=18+Math.floor(Math.random()*20);e.fillStyle=`rgba(${g+8}, ${g+12}, ${g+20}, 0.25)`,e.fillRect(h,l,2,2)}const s=e.createLinearGradient(512*.38,0,512*.62,0);s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(.5,"rgba(4,6,10,0.45)"),s.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=s,e.fillRect(512*.35,0,512*.3,512),e.fillStyle="rgba(218, 228, 240, 0.38)",e.fillRect(512*.5-5,42,10,172),e.fillRect(512*.5-5,298,10,172),e.fillStyle="rgba(180, 198, 220, 0.22)",e.fillRect(512*.14,0,5,512),e.fillRect(512*.86-5,0,5,512);const r=new St(t);return r.wrapS=zt,r.wrapT=zt,r.repeat.set(1,6),r.anisotropy=8,r.colorSpace=vt,r}function G(w,t,e){const s=Math.max(0,Math.min(1,(e-w)/Math.max(t-w,1e-5)));return s*s*(3-2*s)}const We={idle:"地面停機 · 原地試車",spool_up:"雙發啟動 · 渦輪加速",ab_hold:"後燃點火 · 全推煞車",ground_roll:"跑道全速滑跑",liftoff:"拉桿抬頭 · 離地爬升",gear_retract:"收起落架 · 跨音速加速",cruise:"空中巡航 · 自由飛控"};class Ue{constructor(t){a(this,"canvas");a(this,"renderer");a(this,"scene");a(this,"perspCam");a(this,"orthoCam");a(this,"activeCam");a(this,"controls");a(this,"keyLight");a(this,"fillLight");a(this,"rimLight");a(this,"hemiLight");a(this,"floorMesh");a(this,"floorMat");a(this,"runwayTex");a(this,"gridHelper");a(this,"envPalette",ee());a(this,"floorBaseVisible",!0);a(this,"streakCount",44);a(this,"streaks",[]);a(this,"streakPositions");a(this,"streakGeom");a(this,"streakMat");a(this,"streakLines");a(this,"audio",new He);a(this,"afterburnerFx",[]);a(this,"aeroFx",null);a(this,"modelRoot",null);a(this,"pivots",new Map);a(this,"pivotAxes",[]);a(this,"allMeshes",[]);a(this,"gearMeshes",[]);a(this,"legacyAfterburnerMeshes",[]);a(this,"navRedWhiteMats",[]);a(this,"navGreenMats",[]);a(this,"navLightFx",[]);a(this,"navFlareTex");a(this,"landingLightFx",null);a(this,"origMaterials",new Map);a(this,"uvCheckerMat");a(this,"rulerGroup",null);a(this,"rigTarget",{...lt});a(this,"gearProgress",1);a(this,"canopyCurrentDeg",0);a(this,"canardCurrentDeg",0);a(this,"aileronCurrentDeg",0);a(this,"flapCurrentDeg",0);a(this,"rudderCurrentDeg",0);a(this,"speedBrakeCurrentDeg",0);a(this,"autoSpeedBrakeActive",!1);a(this,"keyInput",{pitch:0,roll:0,yaw:0});a(this,"keyControlActivePitch",!1);a(this,"keyControlActiveRoll",!1);a(this,"keyControlActiveYaw",!1);a(this,"wheelBrake",!0);a(this,"engineRpm",0);a(this,"abIntensity",0);a(this,"abFlash",0);a(this,"fanAngleL",0);a(this,"fanAngleR",0);a(this,"flightMode","ground");a(this,"takeoffActive",!1);a(this,"takeoffTimer",0);a(this,"takeoffPhase","idle");a(this,"takeoffGearRetracted",!1);a(this,"takeoffFlapRetracted",!1);a(this,"sonicBoomPlayed",!1);a(this,"manualRollLiftoff",!1);a(this,"manualLiftoffTimer",0);a(this,"groundSpeed",0);a(this,"currentPitchDeg",0);a(this,"currentRollDeg",0);a(this,"currentYawDeg",0);a(this,"flightOffsetX",0);a(this,"flightOffsetY",0);a(this,"altitudeM",0);a(this,"runwayScroll",0);a(this,"telemetryCallback",null);a(this,"lastTelemetryAt",0);a(this,"autoOrbit",!1);a(this,"navLightsEnabled",!0);a(this,"landingLightEnabled",!0);a(this,"currentView","persp");a(this,"orthoHalfHeight",9.8);a(this,"rafId",0);a(this,"paused",!1);a(this,"lastTime",performance.now());a(this,"elapsed",0);a(this,"tmpAxisX",new J(1,0,0));a(this,"tmpAxisY",new J(0,1,0));a(this,"tmpAxisZ",new J(0,0,1));a(this,"tmpQuat",new ie);a(this,"tmpTargetPos",new J(0,2.2,0));a(this,"tmpOffset",new J);a(this,"onResize",()=>{const t=window.innerWidth,e=Math.max(window.innerHeight,1),s=t/e;this.renderer.setSize(t,e),this.perspCam.aspect=s,this.perspCam.updateProjectionMatrix(),this.orthoCam.left=-this.orthoHalfHeight*s,this.orthoCam.right=this.orthoHalfHeight*s,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix()});a(this,"onWheelOrtho",t=>{if(this.currentView==="persp")return;const e=t.deltaY>0?1.08:.92;this.orthoHalfHeight=Math.max(1.8,Math.min(28,this.orthoHalfHeight*e));const s=window.innerWidth/Math.max(window.innerHeight,1);this.orthoCam.left=-this.orthoHalfHeight*s,this.orthoCam.right=this.orthoHalfHeight*s,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix()});a(this,"animate",()=>{if(this.rafId=requestAnimationFrame(this.animate),this.paused)return;const t=performance.now(),e=Math.min((t-this.lastTime)*.001,.05);this.lastTime=t,this.elapsed+=e,this.modelRoot&&this.updateRig(e),this.controls.update(),this.renderer.render(this.scene,this.activeCam)});this.canvas=t,this.renderer=new se({canvas:t,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.toneMapping=ae,this.renderer.toneMappingExposure=1.15,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=oe,this.renderer.outputColorSpace=vt,this.scene=new re,this.scene.environment=ne(this.renderer);const e=window.innerWidth/Math.max(window.innerHeight,1);this.perspCam=new he(42,e,.1,280),this.perspCam.position.set(14.5,6.8,-15.5),this.orthoCam=new le(-this.orthoHalfHeight*e,this.orthoHalfHeight*e,this.orthoHalfHeight,-this.orthoHalfHeight,.1,280),this.activeCam=this.perspCam,this.controls=new ce(this.perspCam,t),this.controls.enableDamping=!0,this.controls.dampingFactor=.06,this.controls.target.set(0,2.1,0),this.controls.minDistance=3.5,this.controls.maxDistance=68,this.controls.update(),this.hemiLight=new fe(12571886,2370616,1),this.scene.add(this.hemiLight),this.keyLight=new wt(16774632,2.8),this.keyLight.position.set(16,22,-14),this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.set(2048,2048),this.keyLight.shadow.camera.near=2,this.keyLight.shadow.camera.far=65;const s=13;this.keyLight.shadow.camera.left=-s,this.keyLight.shadow.camera.right=s,this.keyLight.shadow.camera.top=s,this.keyLight.shadow.camera.bottom=-s,this.keyLight.shadow.bias=-5e-4,this.scene.add(this.keyLight),this.fillLight=new wt(9156336,1.4),this.fillLight.position.set(-18,9,8),this.scene.add(this.fillLight),this.rimLight=new wt(12179711,2.2),this.rimLight.position.set(-8,11,20),this.scene.add(this.rimLight),this.runwayTex=Ne(),this.floorMat=new xt({color:16777215,map:this.runwayTex,roughness:.86,metalness:.14,transparent:!0,opacity:1}),this.floorMesh=new I(new mt(54,150),this.floorMat),this.floorMesh.rotation.x=-Math.PI*.5,this.floorMesh.receiveShadow=!0,this.scene.add(this.floorMesh),this.gridHelper=new ge(48,24,3886438,2107960),this.gridHelper.position.y=.006,this.scene.add(this.gridHelper),this.streakPositions=new Float32Array(this.streakCount*6);for(let r=0;r<this.streakCount;r++)this.streaks.push({x:(Math.random()-.5)*34,y:.6+Math.random()*11,z:(Math.random()-.5)*70,len:2.2+Math.random()*4.5,speedMul:.85+Math.random()*.45});this.streakGeom=new Nt,this.streakGeom.setAttribute("position",new kt(this.streakPositions,3)),this.streakMat=new ue({color:11195135,transparent:!0,opacity:0,depthWrite:!1,blending:O}),this.streakLines=new de(this.streakGeom,this.streakMat),this.streakLines.visible=!1,this.streakLines.frustumCulled=!1,this.scene.add(this.streakLines),this.uvCheckerMat=new xt({map:pe(),roughness:.65,metalness:.05}),this.navFlareTex=Ie(),this.applyEnvironment("studio"),window.addEventListener("resize",this.onResize),this.canvas.addEventListener("wheel",this.onWheelOrtho,{passive:!0}),this.animate()}onTelemetry(t){this.telemetryCallback=t}async loadModel(t,e){const s=new me,n=(await new Promise((c,b)=>{s.load(t,M=>c(M),M=>{M.total>0&&e&&e(Math.round(M.loaded/M.total*100))},M=>{b(new Error(`載入模型失敗 (${t})：請確認 web/public/models/firefox_high.glb 存在且透過 HTTP 伺服器存取。原始錯誤：${String(M)}`))})})).scene;n.rotation.order="YXZ",this.modelRoot=n,this.scene.add(n),this.aeroFx=new De,n.add(this.aeroFx.group);let h=0,l=0;const g=new Set;n.traverse(c=>{if(c.name.startsWith("Pivot_")){this.pivots.set(c.name,{node:c,baseQuat:c.quaternion.clone()});const b=new _t(.65);b.visible=!1,c.add(b),this.pivotAxes.push(b)}if(c instanceof I){c.castShadow=!c.name.startsWith("Afterburner_Core_"),c.receiveShadow=!0,this.allMeshes.push(c),this.origMaterials.set(c,c.material);const b=c.geometry;l+=b.attributes.position?b.attributes.position.count:0,b.index?h+=Math.floor(b.index.count/3):b.attributes.position&&(h+=Math.floor(b.attributes.position.count/3));const M=Array.isArray(c.material)?c.material:[c.material];for(const m of M)g.add(m),m instanceof xt&&(m.name==="Mat_Canopy_Glass"&&(m.transparent=!0,m.opacity=.46,m.depthWrite=!1,m.roughness=.08,m.metalness=.12),(m.name==="Mat_Nav_Red"||m.name==="Mat_Nav_White")&&this.navRedWhiteMats.push(m),m.name==="Mat_Nav_Green"&&this.navGreenMats.push(m));if(c.name.startsWith("Afterburner_Core_")&&(c.visible=!1,this.legacyAfterburnerMeshes.push(c)),(c.name.startsWith("Gear_")||c.name.startsWith("Wheel_"))&&this.gearMeshes.push(c),c.name==="Sensor_ChinLens"){c.updateWorldMatrix(!0,!1),c.geometry.computeBoundingBox();const m=c.geometry.boundingBox;if(m&&this.modelRoot){const S=new J;m.getCenter(S),c.localToWorld(S);const T=this.modelRoot.worldToLocal(S.clone());T.z-=.05;const D=new pt;D.name="LandingLight_FX",D.position.copy(T),this.modelRoot.add(D);const A=new ut({map:this.navFlareTex,color:16774100,transparent:!0,opacity:.92,blending:O,depthWrite:!1}),_=new dt(A);_.scale.set(1.35,1.35,1),D.add(_);const z=new ut({map:this.navFlareTex,color:16777215,transparent:!0,opacity:1,blending:O,depthWrite:!1}),P=new dt(z);P.scale.set(.5,.5,1),D.add(P);const v=new ve;v.position.set(0,-2.35,-16.5),D.add(v);const C=new Me(16774882,55,55,.42,.65,1.25);C.position.set(0,0,0),C.target=v,D.add(C);const E=18,F=new it(2.8,.08,E,32,1,!0);F.translate(0,E*.5,0),F.rotateX(-Math.PI*.5);const k=new j({vertexShader:Ve,fragmentShader:Oe,transparent:!0,depthWrite:!1,blending:O,side:Q}),B=new I(F,k);B.rotation.x=-8*y,B.frustumCulled=!1,D.add(B),D.visible=this.landingLightEnabled,this.landingLightFx={group:D,spotLight:C,spotTarget:v,beamMesh:B,beamMat:k,coreSprite:P,haloSprite:_,coreMat:z,haloMat:A}}}if(c.name.startsWith("NavLight_")){c.geometry.computeBoundingBox();const m=c.geometry.boundingBox;if(m){const S=new J;m.getCenter(S);const T=c.name.endsWith("_L"),D=c.name.includes("_Tail_"),A=c.name.includes("_Nose_");D?(S.z+=.05,S.y+=.02):(S.x+=T?-.045:.045,A&&(S.z-=.03));const _=D?14479615:T?16719396:65386,z=D?16777215:T?16758968:13172702,P=A?1.15:D?1.05:1.35,v=new ut({map:this.navFlareTex,color:_,transparent:!0,opacity:.92,blending:O,depthWrite:!1}),C=new dt(v);C.name="NavLight_Glow_FX",C.position.copy(S),C.scale.set(P,P,1),c.add(C);const E=new ut({map:this.navFlareTex,color:z,transparent:!0,opacity:1,blending:O,depthWrite:!1}),F=new dt(E);F.name="NavLight_Glow_FX",F.position.copy(S),F.scale.set(P*.42,P*.42,1),c.add(F);let k=null;(A||c.name.includes("_Wing_"))&&(k=new Tt(_,0,3.6,2),k.position.copy(S),c.add(k)),this.navLightFx.push({coreSprite:F,haloSprite:C,coreMat:E,haloMat:v,pointLight:k,baseSize:P})}}}});const o=this.pivots.get("Pivot_Nozzle_L"),f=this.pivots.get("Pivot_Nozzle_R");if(o){const c=new Vt(0);o.node.add(c.group),this.afterburnerFx.push(c)}if(f){const c=new Vt(3.17);f.node.add(c.group),this.afterburnerFx.push(c)}const u=new ye;for(const c of this.allMeshes)c.name.startsWith("Afterburner_Core_")||(c.updateWorldMatrix(!0,!1),u.expandByObject(c));const p=new J;u.getSize(p),this.rulerGroup=be(u),this.rulerGroup.visible=!1,this.scene.add(this.rulerGroup);const x=[];return this.buildTreeText(n,0,x),{triangles:h,vertices:l,meshes:this.allMeshes.length,materials:g.size,pivotsFound:this.pivots.size,sizeX:p.x,sizeY:p.y,sizeZ:p.z,treeText:x.join(`
`)}}buildTreeText(t,e,s){if(s.length>160)return;const r="  ".repeat(e),n=t.name.startsWith("Pivot_")?" [PIVOT]":t instanceof I?" [MESH]":"";s.push(`${r}• ${t.name||"(unnamed)"}${n}`);for(const h of t.children)h instanceof _t||h instanceof Tt||h.name==="Realistic_Afterburner_FX"||h.name==="Firefox_Aero_FX"||h.name==="NavLight_Glow_FX"||h.name==="LandingLight_FX"||this.buildTreeText(h,e+1,s)}setWheelBrake(t){this.wheelBrake=t,this.flightMode==="ground"&&!this.takeoffActive&&(t||(this.rigTarget.engineOn&&this.rigTarget.throttle<45?this.rigTarget.throttle=68:this.rigTarget.engineOn||(this.audio.unlock(),this.rigTarget.engineOn=!0,this.rigTarget.throttle=68,this.audio.playEngineStart()),this.rigTarget.canopyDeg=0,this.rigTarget.flapDeg<14&&(this.rigTarget.flapDeg=16,this.audio.playFlaps()))),this.emitTelemetry(!0)}toggleWheelBrake(){return this.setWheelBrake(!this.wheelBrake),this.wheelBrake}setFlightControlInput(t){t.pitch!==void 0&&(this.keyInput.pitch=Math.max(-1,Math.min(1,t.pitch)),this.keyInput.pitch!==0&&(this.keyControlActivePitch=!0)),t.roll!==void 0&&(this.keyInput.roll=Math.max(-1,Math.min(1,t.roll)),this.keyInput.roll!==0&&(this.keyControlActiveRoll=!0)),t.yaw!==void 0&&(this.keyInput.yaw=Math.max(-1,Math.min(1,t.yaw)),this.keyInput.yaw!==0&&(this.keyControlActiveYaw=!0))}centerFlightControls(){this.keyInput.pitch=0,this.keyInput.roll=0,this.keyInput.yaw=0,this.keyControlActivePitch=!1,this.keyControlActiveRoll=!1,this.keyControlActiveYaw=!1,this.rigTarget.canardDeg=0,this.rigTarget.aileronDeg=0,this.rigTarget.rudderDeg=0,this.emitTelemetry(!0)}stepThrottle(t){const e=Math.max(0,Math.min(100,Math.round(this.rigTarget.throttle+t)));this.setRigState({throttle:e})}cycleFlaps(){const t=this.rigTarget.flapDeg,e=t<10?16:t<28?35:0;this.setRigState({flapDeg:e})}toggleSpeedBrake(){const t=this.rigTarget.speedBrakeDeg>10?0:55;this.autoSpeedBrakeActive=!1,this.setRigState({speedBrakeDeg:t})}isCanopyLocked(t=this.rigTarget){return this.flightMode==="airborne"||this.takeoffActive||this.manualRollLiftoff||!t.gearDown||this.groundSpeed>.5}enterAirborneCruise(t=.8){this.audio.unlock();const e=this.flightMode==="ground";this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.altitudeM<1500&&(this.altitudeM=6500),e&&this.groundSpeed<120&&(this.groundSpeed=Math.max(180,t*et*.72)),this.rigTarget.gearDown&&(this.rigTarget.gearDown=!1,this.audio.playGear(!1)),this.rigTarget.canopyDeg=0,this.rigTarget.engineOn||(this.rigTarget.engineOn=!0,this.audio.playEngineStart()),this.emitTelemetry(!0)}setTargetMachPreset(t){this.audio.unlock();const{throttle:e,afterburner:s}=Ee(t),r=this.rigTarget.throttle;this.flightMode==="ground"&&!this.takeoffActive?this.enterAirborneCruise(t):this.takeoffActive&&this.takeoffTimer<14.4&&(this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.rigTarget.gearDown=!1);const n=s&&(!this.rigTarget.afterburner||r<78);this.rigTarget={...this.rigTarget,engineOn:!0,throttle:e,afterburner:s,gearDown:!1,canopyDeg:0},n&&(this.abFlash=.85,this.audio.playAfterburnerIgnite()),this.emitTelemetry(!0)}setRigState(t){const e=this.rigTarget,s={...e,...t};if(t.gearDown!==void 0&&t.gearDown!==e.gearDown&&(this.audio.playGear(t.gearDown),this.takeoffActive||(!t.gearDown&&this.flightMode==="ground"?(this.flightMode="airborne",this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.altitudeM=4200,s.engineOn||(s.engineOn=!0,s.throttle=Math.max(s.throttle,45),this.audio.playEngineStart()),this.groundSpeed<120&&(this.groundSpeed=240)):t.gearDown&&this.flightMode==="airborne"&&(this.flightMode="ground",this.takeoffPhase="idle",this.groundSpeed=0,this.altitudeM=0,this.currentPitchDeg=0,this.currentRollDeg=0,this.currentYawDeg=0,this.flightOffsetX=0,this.flightOffsetY=0,this.sonicBoomPlayed=!1,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.streakLines.visible=!1,this.modelRoot&&(this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0))))),t.flapDeg!==void 0&&Math.abs(t.flapDeg-e.flapDeg)>=3&&this.audio.playFlaps(),t.engineOn!==void 0&&t.engineOn!==e.engineOn&&(t.engineOn?(this.audio.unlock(),this.audio.playEngineStart(),s.throttle<22&&(s.throttle=26)):(this.audio.playEngineShutdown(),s.afterburner=!1,s.throttle=0)),t.afterburner!==void 0&&t.afterburner!==e.afterburner&&(t.afterburner?(this.audio.unlock(),s.engineOn||(s.engineOn=!0,this.audio.playEngineStart()),s.throttle=Math.max(s.throttle,92),this.abFlash=1,this.audio.playAfterburnerIgnite()):s.throttle>78&&(s.throttle=78)),t.throttle!==void 0){const r=Math.max(0,Math.min(100,t.throttle));s.throttle=r,r>0&&!s.engineOn&&(this.audio.unlock(),s.engineOn=!0,this.audio.playEngineStart()),r>=80&&e.throttle<80?(s.afterburner=!0,this.abFlash=.85,this.audio.playAfterburnerIgnite()):r<76&&e.afterburner&&t.afterburner===void 0&&(s.afterburner=!1)}t.canardDeg!==void 0&&(this.keyControlActivePitch=!1),t.aileronDeg!==void 0&&(this.keyControlActiveRoll=!1),t.rudderDeg!==void 0&&(this.keyControlActiveYaw=!1),t.speedBrakeDeg!==void 0&&(this.autoSpeedBrakeActive=!1),this.isCanopyLocked(s)&&(s.canopyDeg=0),this.rigTarget=s,this.emitTelemetry(!0)}startTakeoffSequence(){this.audio.unlock(),this.flightMode="ground",this.wheelBrake=!0,this.manualRollLiftoff=!1,this.manualLiftoffTimer=0,this.takeoffActive=!0,this.takeoffTimer=0,this.takeoffPhase="ab_hold",this.takeoffGearRetracted=!1,this.takeoffFlapRetracted=!1,this.sonicBoomPlayed=!1,this.groundSpeed=0,this.currentPitchDeg=0,this.currentRollDeg=0,this.currentYawDeg=0,this.flightOffsetX=0,this.flightOffsetY=0,this.altitudeM=0,this.autoSpeedBrakeActive=!1,this.keyInput.pitch=0,this.keyInput.roll=0,this.keyInput.yaw=0,this.keyControlActivePitch=!1,this.keyControlActiveRoll=!1,this.keyControlActiveYaw=!1,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.rigTarget={...this.rigTarget,gearDown:!0,engineOn:!0,throttle:100,afterburner:!0,canopyDeg:0,speedBrakeDeg:0,flapDeg:16,canardDeg:0,aileronDeg:0,rudderDeg:0},this.gearProgress=1,this.abFlash=1,this.currentView!=="persp"&&this.setCameraView("persp"),this.perspCam.position.set(16.5,4.6,14.5),this.controls.target.set(0,2.2,.5),this.controls.update(),this.audio.playEngineStart(),this.audio.playAfterburnerIgnite(),this.audio.playFlaps(),this.emitTelemetry(!0)}abortTakeoff(t=!0){const e=this.rigTarget.engineOn||this.engineRpm>.15;this.flightMode="ground",this.wheelBrake=!0,this.manualRollLiftoff=!1,this.manualLiftoffTimer=0,this.takeoffActive=!1,this.takeoffTimer=0,this.takeoffPhase="idle",this.sonicBoomPlayed=!1,this.groundSpeed=0,this.currentPitchDeg=0,this.currentRollDeg=0,this.currentYawDeg=0,this.flightOffsetX=0,this.flightOffsetY=0,this.altitudeM=0,this.autoSpeedBrakeActive=!1,this.keyInput.pitch=0,this.keyInput.roll=0,this.keyInput.yaw=0,this.keyControlActivePitch=!1,this.keyControlActiveRoll=!1,this.keyControlActiveYaw=!1,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.streakLines.visible=!1,this.modelRoot&&(this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0)),this.rigTarget={...this.rigTarget,gearDown:!0,afterburner:!1,engineOn:t?!1:this.rigTarget.engineOn,throttle:t?0:this.rigTarget.throttle,flapDeg:0,canardDeg:0,speedBrakeDeg:0},t&&e&&this.audio.playEngineShutdown(),this.emitTelemetry(!0)}setAudioEnabled(t){this.audio.setEnabled(t)}setAudioVolume(t){this.audio.setMasterVolume(t)}setCameraView(t){this.currentView=t;const e=window.innerWidth/Math.max(window.innerHeight,1);if(t==="persp"){this.activeCam=this.perspCam,this.controls.object=this.perspCam,this.controls.enableRotate=!0,this.perspCam.position.set(14.5,6.8,-15.5),this.controls.target.set(0,2.1,0),this.perspCam.up.set(0,1,0),this.controls.update();return}switch(this.activeCam=this.orthoCam,this.controls.object=this.orthoCam,this.controls.enableRotate=!1,this.controls.target.set(0,2.35,0),t){case"top":this.orthoHalfHeight=10.2,this.orthoCam.position.set(0,32,0),this.orthoCam.up.set(0,0,-1),this.controls.target.set(0,2,0);break;case"bottom":this.orthoHalfHeight=10.2,this.orthoCam.position.set(0,-32,0),this.orthoCam.up.set(0,0,-1),this.controls.target.set(0,2,0);break;case"left":this.orthoHalfHeight=4.2,this.orthoCam.position.set(-32,2.35,0),this.orthoCam.up.set(0,1,0);break;case"right":this.orthoHalfHeight=4.2,this.orthoCam.position.set(32,2.35,0),this.orthoCam.up.set(0,1,0);break;case"front":this.orthoHalfHeight=3.8,this.orthoCam.position.set(0,2.35,-32),this.orthoCam.up.set(0,1,0);break;case"rear":this.orthoHalfHeight=3.8,this.orthoCam.position.set(0,2.35,32),this.orthoCam.up.set(0,1,0);break}this.orthoCam.left=-this.orthoHalfHeight*e,this.orthoCam.right=this.orthoHalfHeight*e,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix(),this.controls.update()}setWireframe(t){const e=new Set;for(const s of this.allMeshes){const r=Array.isArray(s.material)?s.material:[s.material];for(const n of r)e.has(n)||(e.add(n),"wireframe"in n&&(n.wireframe=t))}}setUvCheck(t){for(const e of this.allMeshes)if(!e.name.startsWith("Afterburner_Core_"))if(t)e.material=this.uvCheckerMat;else{const s=this.origMaterials.get(e);s&&(e.material=s)}}setRulerVisible(t){this.rulerGroup&&(this.rulerGroup.visible=t)}setPivotsVisible(t){for(const e of this.pivotAxes)e.visible=t}applyEnvironment(t){const e=this.envPalette[t];this.scene.background=new we(e.bg),this.scene.fog=new xe(e.fogColor,e.fogNear,e.fogFar),this.keyLight.color.setHex(e.keyColor),this.keyLight.intensity=e.keyIntensity,this.fillLight.color.setHex(e.fillColor),this.fillLight.intensity=e.fillIntensity,this.rimLight.color.setHex(e.rimColor),this.rimLight.intensity=e.rimIntensity,this.hemiLight.color.setHex(e.hemiSky),this.hemiLight.groundColor.setHex(e.hemiGround),this.hemiLight.intensity=e.hemiIntensity,this.floorBaseVisible=e.floorVisible,(!this.takeoffActive||this.altitudeM<5)&&(this.floorMesh.visible=e.floorVisible,this.gridHelper.visible=e.floorVisible),this.floorMat.color.setHex(t==="hangar"?14411509:12635360);const s=this.gridHelper.material;Array.isArray(s)&&(s[0].color.setHex(e.gridColor1),s[1].color.setHex(e.gridColor2))}setAutoOrbit(t){this.autoOrbit=t}setNavLightsEnabled(t){this.navLightsEnabled=t}setLandingLightEnabled(t){this.landingLightEnabled=t,this.landingLightFx&&(this.landingLightFx.group.visible=t)}setExposure(t){this.renderer.toneMappingExposure=t}applyPivotRotation(t,e,s){const r=this.pivots.get(t);r&&(this.tmpQuat.setFromAxisAngle(e,s),r.node.quaternion.copy(r.baseQuat).multiply(this.tmpQuat))}updateTakeoffSequence(t){if(!this.takeoffActive||!this.modelRoot)return;this.takeoffTimer+=t;const e=this.takeoffTimer;let s=0,r=0,n=0,h=0;if(e<2.6){this.wheelBrake=!0,this.takeoffPhase="ab_hold",this.rigTarget.throttle=100,this.rigTarget.afterburner=!0;const o=G(.2,.85,e);s=-1.6*o,n=-.04*o,h=.016*o,this.groundSpeed=0,this.altitudeM=0}else if(e<7.6){this.wheelBrake=!1,this.takeoffPhase="ground_roll";const o=G(2.6,7.6,e),f=G(2.6,3.1,e);this.groundSpeed=92*(o*o*.45+o*.55),s=-1.6*(1-f)+.6*G(5.6,7.6,e),n=Math.sin(e*28)*.014*o+Math.sin(e*47)*.008*o,h=.012,this.altitudeM=0}else if(e<11){this.takeoffPhase="liftoff";const o=G(7.6,9.4,e),f=G(8.1,11,e);this.groundSpeed=92+f*58,this.rigTarget.canardDeg=12*o,s=.6+11.4*o,n=2.6*f,this.altitudeM=f*140,h=.007*(1-f*.5);const u=f*24;this.floorMesh.position.y=-u,this.gridHelper.position.y=-u+.006,this.floorMat.opacity=Math.max(0,1-G(8.6,10.8,e)),this.gridHelper.visible=this.floorBaseVisible&&this.floorMat.opacity>.15}else if(e<14.4){this.takeoffPhase="gear_retract",this.takeoffGearRetracted||(this.takeoffGearRetracted=!0,this.rigTarget.gearDown=!1,this.audio.playGear(!1)),!this.takeoffFlapRetracted&&e>12.4&&(this.takeoffFlapRetracted=!0,this.rigTarget.flapDeg=0,this.audio.playFlaps());const o=G(11,14.4,e);this.groundSpeed=150+o*260,this.altitudeM=140+o*2400,this.rigTarget.canardDeg=12*(1-o)+1.5*o,s=12*(1-o)+3.2*o,n=2.6-.5*o+Math.sin(e*1.8)*.12,r=Math.sin(e*1.1)*2.2*o,this.floorMesh.visible=!1,this.gridHelper.visible=!1}else{this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.updateAirborneFlight(t);return}!this.sonicBoomPlayed&&this.groundSpeed>=et&&(this.sonicBoomPlayed=!0,this.audio.playSonicBoom()),this.currentPitchDeg=s,this.currentRollDeg=r,this.currentYawDeg=0;const l=h>0?(Math.sin(this.elapsed*73)*.6+Math.cos(this.elapsed*119)*.4)*h:0,g=h>0?(Math.cos(this.elapsed*89)*.6+Math.sin(this.elapsed*137)*.4)*h:0;this.modelRoot.position.set(l,n+g,0),this.modelRoot.rotation.set(s*y,0,-r*y),this.groundSpeed>.1&&this.floorMesh.visible&&(this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll)}updateAirborneFlight(t){if(!this.modelRoot)return;const s=Ct(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,0)*et,r=this.groundSpeed-s;if(r>22){const k=Math.min(55,Math.round(28+Math.min(1,r/260)*27));this.rigTarget.speedBrakeDeg<k&&(this.rigTarget.speedBrakeDeg=k,this.autoSpeedBrakeActive=!0)}else r<10&&this.autoSpeedBrakeActive&&this.rigTarget.speedBrakeDeg>0&&(this.rigTarget.speedBrakeDeg=0,this.autoSpeedBrakeActive=!1);const n=Math.max(0,Math.min(1,this.flapCurrentDeg/35)),h=Ct(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,this.speedBrakeCurrentDeg)*(1-n*.14),l=Math.max(.3,h)*et,g=l-this.groundSpeed;if(Math.abs(g)>.25){const k=Math.max(0,Math.min(1,this.speedBrakeCurrentDeg/55));if(g>0){const B=(42+this.engineRpm*68+this.abIntensity*95)*(1-k*.55-n*.12);this.groundSpeed=Math.min(l,this.groundSpeed+Math.max(8,B)*t)}else{const st=(48+this.groundSpeed/et*34)*(1+k*1.85+n*.35);this.groundSpeed=Math.max(l,this.groundSpeed-st*t)}}else this.autoSpeedBrakeActive&&this.rigTarget.speedBrakeDeg>0&&(this.rigTarget.speedBrakeDeg=0,this.autoSpeedBrakeActive=!1);const o=this.groundSpeed/et;o<.9?this.sonicBoomPlayed=!1:!this.sonicBoomPlayed&&o>=1&&(this.sonicBoomPlayed=!0,this.audio.playSonicBoom());const f=this.canardCurrentDeg/25,u=this.aileronCurrentDeg/22,p=this.rudderCurrentDeg/25,x=this.speedBrakeCurrentDeg/55,c=Math.min(1,Math.abs(f)+Math.abs(u)+Math.abs(p)),b=1-c*.72,M=1.6*b+Math.sin(this.elapsed*.85)*.85*b+f*32+n*3.4+x*1.4,m=Math.sin(this.elapsed*.68)*3.2*b+u*52+p*8.5,S=p*22+u*6.5,T=1-Math.exp(-t*5.2);this.currentPitchDeg+=(M-this.currentPitchDeg)*T,this.currentRollDeg+=(m-this.currentRollDeg)*T,this.currentYawDeg+=(S-this.currentYawDeg)*T;const D=Math.sin(this.currentPitchDeg*y)*this.groundSpeed*.32,A=o>1&&Math.abs(f)<.05?40+o*24:0;this.altitudeM=Math.max(150,Math.min(24e3,this.altitudeM+(D+A)*t));const _=Math.max(-2.2,Math.min(2.2,this.currentRollDeg/52*1.55+this.currentYawDeg/22*.85)),z=Math.max(-1.25,Math.min(1.45,this.currentPitchDeg/32*1.15+n*.38)),P=1-Math.exp(-t*3.8);this.flightOffsetX+=(_-this.flightOffsetX)*P,this.flightOffsetY+=(z-this.flightOffsetY)*P;const v=2.1+Math.sin(this.elapsed*1.15)*.2*b,C=.002+Math.max(0,o-1.5)*.0028+x*.006+c*.004,E=(Math.sin(this.elapsed*73)*.6+Math.cos(this.elapsed*119)*.4)*C,F=(Math.cos(this.elapsed*89)*.6+Math.sin(this.elapsed*137)*.4)*C;this.modelRoot.position.set(this.flightOffsetX+E,v+this.flightOffsetY+F,0),this.modelRoot.rotation.set(this.currentPitchDeg*y,-this.currentYawDeg*y,-this.currentRollDeg*y)}updateGroundPhysics(t){if(this.modelRoot){if(this.manualRollLiftoff){this.manualLiftoffTimer+=t;const e=this.manualLiftoffTimer,s=G(0,2,e),r=G(.4,3.8,e);this.takeoffPhase=e<2.8?"liftoff":"gear_retract",this.groundSpeed=Math.min(260,this.groundSpeed+(24+this.engineRpm*26+this.abIntensity*35)*t),this.rigTarget.canardDeg=10.5*s*(1-G(2.8,4.4,e));const n=10.5*s*(1-G(3,4.5,e))+2.2*G(3,4.5,e),h=2.2*r;this.altitudeM=r*220,this.currentPitchDeg=n;const l=r*24;this.floorMesh.position.y=-l,this.gridHelper.position.y=-l+.006,this.floorMat.opacity=Math.max(0,1-G(1.4,3.4,e)),this.gridHelper.visible=this.floorBaseVisible&&this.floorMat.opacity>.15,e>=2.6&&this.rigTarget.gearDown&&(this.rigTarget.gearDown=!1,this.audio.playGear(!1)),e>=3.4&&this.rigTarget.flapDeg>0&&(this.rigTarget.flapDeg=0,this.audio.playFlaps()),this.modelRoot.position.set(0,h,0),this.modelRoot.rotation.set(n*y,0,0),this.floorMesh.visible&&this.groundSpeed>.1&&(this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll),e>=4.5&&(this.manualRollLiftoff=!1,this.flightMode="airborne",this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.emitTelemetry(!0));return}if(this.wheelBrake){this.groundSpeed>.1&&(this.groundSpeed=Math.max(0,this.groundSpeed-42*t),this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll),this.takeoffPhase="idle",this.altitudeM=0,this.currentPitchDeg=0;const e=this.engineRpm>.28?this.engineRpm*.004+this.abIntensity*.009:0;if(e>0){const s=Math.sin(this.elapsed*79)*e,r=Math.cos(this.elapsed*97)*e*.5;this.modelRoot.position.set(s,Math.max(0,r),0),this.modelRoot.rotation.set(-(this.engineRpm*.55+this.abIntensity*1.05)*y,0,0)}else this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0)}else{const e=this.rigTarget.engineOn?this.engineRpm*14.5+this.abIntensity*18:-6,s=1.8+this.groundSpeed*.04;if(this.groundSpeed=Math.max(0,this.groundSpeed+(e-s)*t),this.groundSpeed>.5){this.takeoffPhase="ground_roll",this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll;const n=Math.min(1,this.groundSpeed/78),h=G(2,48,this.groundSpeed),l=G(.5,18,this.groundSpeed),g=Math.sin(this.elapsed*26)*.012*n,o=this.canardCurrentDeg/25,f=this.aileronCurrentDeg/22,u=this.rudderCurrentDeg/25,p=Math.max(0,Math.min(1,this.flapCurrentDeg/35)),x=Math.max(-1.5,G(55,78,this.groundSpeed)*2.2+o*8*h+p*1.4*h),c=u*11*l,b=f*2.6*h+u*1.2*l,M=Math.max(-2.6,Math.min(2.6,u*1.9*h)),m=1-Math.exp(-t*6.5);this.currentPitchDeg+=(x-this.currentPitchDeg)*m,this.currentRollDeg+=(b-this.currentRollDeg)*m,this.currentYawDeg+=(c-this.currentYawDeg)*m,this.flightOffsetX+=(M-this.flightOffsetX)*m,this.flightOffsetY+=(0-this.flightOffsetY)*m,this.modelRoot.position.set(this.flightOffsetX,g,0),this.modelRoot.rotation.set(this.currentPitchDeg*y,-this.currentYawDeg*y,-this.currentRollDeg*y)}else{this.takeoffPhase="idle";const n=1-Math.exp(-t*8);this.currentPitchDeg+=(0-this.currentPitchDeg)*n,this.currentRollDeg+=(0-this.currentRollDeg)*n,this.currentYawDeg+=(0-this.currentYawDeg)*n,this.flightOffsetX+=(0-this.flightOffsetX)*n,this.flightOffsetY=0,this.modelRoot.position.set(this.flightOffsetX,0,0),this.modelRoot.rotation.set(this.currentPitchDeg*y,-this.currentYawDeg*y,-this.currentRollDeg*y)}const r=this.groundSpeed>=58&&this.canardCurrentDeg>=10;(this.groundSpeed>=78||r)&&(this.manualRollLiftoff=!0,this.manualLiftoffTimer=0,this.takeoffPhase="liftoff",this.emitTelemetry(!0))}}}updateAirflowStreaks(t){const e=G(32,420,this.groundSpeed),s=(this.takeoffActive||this.flightMode==="airborne"||this.manualRollLiftoff)&&e>.02;if(this.streakLines.visible=s,!s)return;this.streakMat.opacity=.08+e*.36;const r=Math.min(240,Math.max(45,this.groundSpeed*.42))*t,n=.8+e*3,h=this.flightMode==="airborne"?Math.sin(this.currentPitchDeg*y)*.55:0,l=this.flightMode==="airborne"?Math.sin(this.currentYawDeg*y)*.55:0;for(let g=0;g<this.streakCount;g++){const o=this.streaks[g];if(o.z+=r*o.speedMul,o.y-=r*h*o.speedMul,o.x-=r*l*o.speedMul,o.z>36||o.y<-8||o.y>18||Math.abs(o.x)>24){o.z=-38-Math.random()*16;const p=Math.random()>.5?1:-1;o.x=p*(3.2+Math.random()*14),o.y=.5+Math.random()*10.5}const f=g*6,u=o.len*n;this.streakPositions[f]=o.x,this.streakPositions[f+1]=o.y,this.streakPositions[f+2]=o.z,this.streakPositions[f+3]=o.x+u*l,this.streakPositions[f+4]=o.y+u*h,this.streakPositions[f+5]=o.z-u}this.streakGeom.attributes.position.needsUpdate=!0}applyKeyboardFlightControls(t){if(this.takeoffActive)return;const e=(s,r,n,h,l,g)=>{if(r!==0){const o=r*n,f=l*t;return s<o?Math.min(o,s+f):s>o?Math.max(o,s-f):o}if(h&&Math.abs(s)>.01){const o=g*t;return s>0?Math.max(0,s-o):Math.min(0,s+o)}return s};this.rigTarget.canardDeg=e(this.rigTarget.canardDeg,this.keyInput.pitch,25,this.keyControlActivePitch,88,72),this.keyControlActivePitch&&this.keyInput.pitch===0&&Math.abs(this.rigTarget.canardDeg)<.05&&(this.rigTarget.canardDeg=0,this.keyControlActivePitch=!1),this.rigTarget.aileronDeg=e(this.rigTarget.aileronDeg,this.keyInput.roll,22,this.keyControlActiveRoll,92,78),this.keyControlActiveRoll&&this.keyInput.roll===0&&Math.abs(this.rigTarget.aileronDeg)<.05&&(this.rigTarget.aileronDeg=0,this.keyControlActiveRoll=!1),this.rigTarget.rudderDeg=e(this.rigTarget.rudderDeg,this.keyInput.yaw,25,this.keyControlActiveYaw,88,72),this.keyControlActiveYaw&&this.keyInput.yaw===0&&Math.abs(this.rigTarget.rudderDeg)<.05&&(this.rigTarget.rudderDeg=0,this.keyControlActiveYaw=!1)}updateRig(t){this.applyKeyboardFlightControls(t);const e=1-Math.exp(-t*14);this.canardCurrentDeg+=(this.rigTarget.canardDeg-this.canardCurrentDeg)*e,this.aileronCurrentDeg+=(this.rigTarget.aileronDeg-this.aileronCurrentDeg)*e,this.flapCurrentDeg+=(this.rigTarget.flapDeg-this.flapCurrentDeg)*(1-Math.exp(-t*6.5)),this.rudderCurrentDeg+=(this.rigTarget.rudderDeg-this.rudderCurrentDeg)*e,this.takeoffActive?this.updateTakeoffSequence(t):this.flightMode==="airborne"?this.updateAirborneFlight(t):this.updateGroundPhysics(t);const s=this.rigTarget.gearDown?1:0,r=t*1.15;this.gearProgress<s?this.gearProgress=Math.min(s,this.gearProgress+r):this.gearProgress>s&&(this.gearProgress=Math.max(s,this.gearProgress-r));const n=1-this.gearProgress;this.applyPivotRotation("Pivot_Gear_Nose",this.tmpAxisX,n*-102*y),this.applyPivotRotation("Pivot_GearDoor_Nose",this.tmpAxisZ,n*-90*y),this.applyPivotRotation("Pivot_Gear_Main_L",this.tmpAxisZ,n*102*y),this.applyPivotRotation("Pivot_Gear_Main_R",this.tmpAxisZ,n*-102*y),this.applyPivotRotation("Pivot_GearDoor_Main_L",this.tmpAxisZ,n*90*y),this.applyPivotRotation("Pivot_GearDoor_Main_R",this.tmpAxisZ,n*-90*y);const h=this.gearProgress>.04;for(let v=0;v<this.gearMeshes.length;v++)this.gearMeshes[v].visible=h;const l=this.isCanopyLocked()?0:this.rigTarget.canopyDeg,g=t*95;this.canopyCurrentDeg<l?this.canopyCurrentDeg=Math.min(l,this.canopyCurrentDeg+g):this.canopyCurrentDeg>l&&(this.canopyCurrentDeg=Math.max(l,this.canopyCurrentDeg-g)),this.applyPivotRotation("Pivot_Canopy",this.tmpAxisX,this.canopyCurrentDeg*y),this.applyPivotRotation("Pivot_Canard_L",this.tmpAxisX,this.canardCurrentDeg*y),this.applyPivotRotation("Pivot_Canard_R",this.tmpAxisX,this.canardCurrentDeg*y),this.applyPivotRotation("Pivot_Aileron_L",this.tmpAxisX,this.aileronCurrentDeg*y),this.applyPivotRotation("Pivot_Aileron_R",this.tmpAxisX,-this.aileronCurrentDeg*y),this.applyPivotRotation("Pivot_Flap_L",this.tmpAxisX,this.flapCurrentDeg*y),this.applyPivotRotation("Pivot_Flap_R",this.tmpAxisX,this.flapCurrentDeg*y),this.applyPivotRotation("Pivot_Rudder_L",this.tmpAxisX,this.rudderCurrentDeg*y),this.applyPivotRotation("Pivot_Rudder_R",this.tmpAxisX,this.rudderCurrentDeg*y);const o=this.rigTarget.speedBrakeDeg,f=t*88;this.speedBrakeCurrentDeg<o?this.speedBrakeCurrentDeg=Math.min(o,this.speedBrakeCurrentDeg+f):this.speedBrakeCurrentDeg>o&&(this.speedBrakeCurrentDeg=Math.max(o,this.speedBrakeCurrentDeg-f)),this.applyPivotRotation("Pivot_SpeedBrake",this.tmpAxisX,-this.speedBrakeCurrentDeg*y);const u=this.rigTarget.engineOn?Math.max(.24,Math.min(1,this.rigTarget.afterburner?1:this.rigTarget.throttle/100)):0,p=u>this.engineRpm?.36:.22;if(this.engineRpm<u?this.engineRpm=Math.min(u,this.engineRpm+t*p):this.engineRpm>u&&(this.engineRpm=Math.max(u,this.engineRpm-t*p)),this.engineRpm>.002){const v=(4.5+this.engineRpm*46)*this.engineRpm;this.fanAngleL=(this.fanAngleL+v*t)%(Math.PI*2),this.fanAngleR=(this.fanAngleR-v*t)%(Math.PI*2),this.applyPivotRotation("Pivot_Turbofan_L",this.tmpAxisZ,this.fanAngleL),this.applyPivotRotation("Pivot_Turbofan_R",this.tmpAxisZ,this.fanAngleR)}const x=this.rigTarget.engineOn?Math.max(0,Math.min(1,this.rigTarget.throttle/100)):0;let c=0;x>.5&&(x<.78?c=(x-.5)/.28*.28:c=.28+(x-.78)/.22*.72);const b=this.rigTarget.afterburner?Math.max(.35,c):c,M=G(.22,.72,this.engineRpm),m=this.rigTarget.engineOn?b*M:0,S=m>this.abIntensity?3.8:2.8;this.abIntensity<m?this.abIntensity=Math.min(m,this.abIntensity+t*S):this.abIntensity>m&&(this.abIntensity=Math.max(m,this.abIntensity-t*S)),this.abFlash>0&&(this.abFlash=Math.max(0,this.abFlash-t*2.8));for(let v=0;v<this.afterburnerFx.length;v++)this.afterburnerFx[v].update(t,this.elapsed,this.engineRpm,this.abIntensity,this.abFlash);const T=this.groundSpeed/340.3,D=Math.max(0,Math.min(1,this.currentPitchDeg/12));this.aeroFx&&this.aeroFx.update(this.elapsed,T,D),this.audio.updateEngine(this.engineRpm,this.abIntensity),this.updateAirflowStreaks(t);const A=this.flightMode==="ground"&&!this.takeoffActive&&!this.manualRollLiftoff&&this.groundSpeed<.5;let _=0,z=0;if(this.navLightsEnabled)if(A){const v=this.elapsed%1.25,C=v<.14?Math.sin(v/.14*Math.PI):0,E=v>=.22&&v<.36?Math.sin((v-.22)/.14*Math.PI):0,F=Math.max(C,E);_=.5+F*9.5,z=.16+F*1.15}else _=4.5,z=.78;for(let v=0;v<this.navRedWhiteMats.length;v++)this.navRedWhiteMats[v].emissiveIntensity=_;for(let v=0;v<this.navGreenMats.length;v++)this.navGreenMats[v].emissiveIntensity=_;const P=z>.01;for(let v=0;v<this.navLightFx.length;v++){const C=this.navLightFx[v];if(C.haloSprite.visible=P,C.coreSprite.visible=P,P){const E=C.baseSize*(.65+z*.75),F=C.baseSize*(.28+z*.34);C.haloSprite.scale.set(E,E,1),C.coreSprite.scale.set(F,F,1),C.haloMat.opacity=Math.min(1,z*.92),C.coreMat.opacity=Math.min(1,z*1.05)}C.pointLight&&(C.pointLight.intensity=P?z*5.2:0)}this.autoOrbit&&this.currentView==="persp"&&(this.tmpTargetPos.copy(this.controls.target),this.tmpOffset.copy(this.perspCam.position).sub(this.tmpTargetPos),this.tmpOffset.applyAxisAngle(this.tmpAxisY,t*.28),this.perspCam.position.copy(this.tmpTargetPos).add(this.tmpOffset)),this.emitTelemetry(!1)}emitTelemetry(t){if(!this.telemetryCallback)return;const e=performance.now();if(!t&&e-this.lastTelemetryAt<85)return;this.lastTelemetryAt=e;const s=this.flightMode==="airborne"?Ct(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,this.rigTarget.speedBrakeDeg):0;this.telemetryCallback({flightMode:this.flightMode,phase:this.takeoffPhase,phaseLabel:We[this.takeoffPhase],rpmPct:Math.round(this.engineRpm*100),throttlePct:Math.round(this.rigTarget.throttle),speedKmh:Math.round(this.groundSpeed*3.6),mach:this.groundSpeed/et,targetMach:s,altitudeM:Math.round(this.altitudeM),takeoffActive:this.takeoffActive||this.manualRollLiftoff,afterburnerActive:this.rigTarget.afterburner,engineOn:this.rigTarget.engineOn,gearDown:this.rigTarget.gearDown,wheelBrake:this.wheelBrake,canopyLocked:this.isCanopyLocked(),canopyDeg:Math.round(this.canopyCurrentDeg),canardDeg:Math.round(this.rigTarget.canardDeg),aileronDeg:Math.round(this.rigTarget.aileronDeg),flapDeg:Math.round(this.rigTarget.flapDeg),rudderDeg:Math.round(this.rigTarget.rudderDeg),speedBrakeDeg:Math.round(this.speedBrakeCurrentDeg),pitchDeg:Math.round(this.currentPitchDeg),rollDeg:Math.round(this.currentRollDeg),yawDeg:Math.round(this.currentYawDeg)})}setPaused(t){this.paused=t,this.audio.setPaused(t),t||(this.lastTime=performance.now())}dispose(){cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.onResize),this.canvas.removeEventListener("wheel",this.onWheelOrtho),this.audio.dispose();for(const t of this.afterburnerFx)t.dispose();this.aeroFx&&this.aeroFx.dispose();for(const t of this.navLightFx)t.haloMat.dispose(),t.coreMat.dispose();this.landingLightFx&&(this.landingLightFx.beamMesh.geometry.dispose(),this.landingLightFx.beamMat.dispose(),this.landingLightFx.haloMat.dispose(),this.landingLightFx.coreMat.dispose()),this.navFlareTex.dispose(),this.runwayTex.dispose(),this.floorMat.dispose(),this.streakGeom.dispose(),this.streakMat.dispose(),this.controls.dispose(),this.renderer.dispose()}}const It={top:"./refs/top.png",left:"./refs/left.png",front:"./refs/front.png"};function d(w){const t=document.getElementById(w);if(!t)throw new Error(`找不到必要介面元素 #${w}，請檢查 web/hero.html 結構。`);return t}function Ye(){const w=d("gl-canvas"),t=d("loading-overlay"),e=d("loading-text"),s=d("stats-badge"),r=d("tech-summary"),n=d("node-tree"),h=d("ref-overlay"),l=d("control-panel"),g=d("panel-toggle"),o=new Ue(w);window.addEventListener("message",i=>{i.data&&i.data.type==="ff-tab-active"&&o.setPaused(!i.data.active)});const f=g.querySelector(".handle-arrow");g.addEventListener("click",()=>{const i=l.classList.toggle("collapsed");g.setAttribute("aria-expanded",String(!i)),g.title=i?"展開右側控制面板":"收合右側控制面板",f&&(f.textContent=i?"‹":"›")});const u=Array.from(document.querySelectorAll(".tab-btn")),p=Array.from(document.querySelectorAll(".pane"));for(const i of u)i.addEventListener("click",()=>{const R=i.dataset.tab;for(const L of u)L.classList.toggle("active",L===i);for(const L of p)L.classList.toggle("active",L.dataset.pane===R)});let x=!1,c="persp",b=45,M=100,m=0,S=0;const T=()=>{const i=It[c];x&&i?(h.src.endsWith(i.slice(1))||(h.src=i),h.classList.add("visible"),h.style.opacity=String(b/100),h.style.transform=`translate(calc(-50% + ${m}px), calc(-50% + ${S}px)) scale(${M/100})`):(h.classList.remove("visible"),h.style.opacity="0")},D=Array.from(document.querySelectorAll(".hud-views button"));for(const i of D)i.addEventListener("click",()=>{const R=i.dataset.view;c=R;for(const L of D)L.classList.toggle("active",L===i);o.setCameraView(R),T()});const A=d("btn-takeoff"),_=d("btn-brake"),z=d("tel-phase"),P=d("tel-rpm"),v=d("tel-speed"),C=d("tel-pitch"),E=d("tel-roll"),F=d("tel-yaw"),k=d("btn-engine"),B=d("btn-afterburner"),st=d("btn-audio"),q=d("btn-gear");let Z=!1,ct=!1,ft=!0,V=lt.engineOn,N=lt.afterburner,at=!0,H=lt.gearDown;const Dt=Array.from(document.querySelectorAll(".mach-presets button"));for(const i of Dt)i.addEventListener("click",()=>{const R=Number(i.dataset.mach);Number.isFinite(R)&&o.setTargetMachPreset(R)});_.addEventListener("click",()=>{o.toggleWheelBrake()});const Y=new Set,Mt=()=>{const i=(Y.has("ArrowUp")?1:0)-(Y.has("ArrowDown")?1:0),R=(Y.has("ArrowRight")?1:0)-(Y.has("ArrowLeft")?1:0),L=Y.has("KeyX")?1:0,X=Y.has("KeyZ")?1:0;o.setFlightControlInput({pitch:i,roll:R,yaw:L-X})},Wt=i=>{const R=i;if(!R)return!1;if(R.tagName==="TEXTAREA"||R.tagName==="SELECT")return!0;if(R.tagName==="INPUT"){const L=R.type;return L!=="range"&&L!=="button"&&L!=="checkbox"}return!1};window.addEventListener("keydown",i=>{if(!(i.ctrlKey||i.altKey||i.metaKey)&&!Wt(i.target)){if(i.code==="ArrowUp"||i.code==="ArrowDown"||i.code==="ArrowLeft"||i.code==="ArrowRight"||i.code==="KeyZ"||i.code==="KeyX"){i.preventDefault(),document.activeElement instanceof HTMLElement&&document.activeElement.tagName==="INPUT"&&document.activeElement.blur(),Y.has(i.code)||(Y.add(i.code),Mt());return}if(i.code==="Equal"||i.code==="NumpadAdd"){i.preventDefault(),o.stepThrottle(5);return}if(i.code==="Minus"||i.code==="NumpadSubtract"){i.preventDefault(),o.stepThrottle(-5);return}i.repeat||(i.code==="KeyW"?o.toggleWheelBrake():i.code==="KeyG"?(H=!H,q.classList.toggle("on",H),q.textContent=H?"放下":"收起",o.setRigState({gearDown:H})):i.code==="KeyF"?o.cycleFlaps():i.code==="KeyB"?o.toggleSpeedBrake():i.code==="Space"&&(i.preventDefault(),o.centerFlightControls()))}}),window.addEventListener("keyup",i=>{Y.delete(i.code)&&Mt()}),window.addEventListener("blur",()=>{Y.size>0&&(Y.clear(),Mt())});const W=(i,R,L,X)=>{const U=d(i),ot=d(R);return U.addEventListener("input",()=>{const rt=Number(U.value);ot.textContent=`${rt}${L}`,X(rt)}),U},$=W("ctrl-throttle","val-throttle","%",i=>{i>0&&!V&&(V=!0,k.classList.add("on"),k.textContent="運轉中"),o.setRigState({throttle:i})});W("ctrl-volume","val-volume","%",i=>{o.setAudioVolume(i/100)}),A.addEventListener("click",()=>{if(!Z&&!ct){Z=!0,V=!0,N=!0,A.classList.add("running"),A.textContent="■ 復位回停機坪",k.classList.add("on"),k.textContent="運轉中",B.classList.add("on"),B.textContent="點火全開",$.value="100",d("val-throttle").textContent="100%",c="persp";for(const i of D)i.classList.toggle("active",i.dataset.view==="persp");o.startTakeoffSequence()}else Z=!1,ct=!1,A.classList.remove("running"),A.textContent="▶ 後燃點火起飛",o.abortTakeoff(!0),$.value="0",d("val-throttle").textContent="0%"}),k.addEventListener("click",()=>{if(Z&&(Z=!1,A.classList.remove("running"),A.textContent="▶ 後燃點火起飛",o.abortTakeoff(!1)),V=!V,k.classList.toggle("on",V),k.textContent=V?"運轉中":"關閉",V){const i=Math.max(26,Number($.value));$.value=String(i),d("val-throttle").textContent=`${i}%`,o.setRigState({engineOn:!0,throttle:i})}else N=!1,B.classList.remove("on"),B.textContent="關閉",$.value="0",d("val-throttle").textContent="0%",o.setRigState({engineOn:!1,afterburner:!1,throttle:0})}),B.addEventListener("click",()=>{N=!N,B.classList.toggle("on",N),B.textContent=N?"點火全開":"關閉",N&&(V=!0,k.classList.add("on"),k.textContent="運轉中",$.value="100",d("val-throttle").textContent="100%"),o.setRigState({afterburner:N})}),st.addEventListener("click",()=>{at=!at,st.classList.toggle("on",at),st.textContent=at?"開啟":"靜音",o.setAudioEnabled(at)}),q.addEventListener("click",()=>{H=!H,q.classList.toggle("on",H),q.textContent=H?"放下":"收起",o.setRigState({gearDown:H})});const gt=W("ctrl-canopy","val-canopy","°",i=>o.setRigState({canopyDeg:i})),Rt=W("ctrl-canard","val-canard","°",i=>o.setRigState({canardDeg:i})),At=W("ctrl-aileron","val-aileron","°",i=>o.setRigState({aileronDeg:i})),Lt=W("ctrl-flap","val-flap","°",i=>o.setRigState({flapDeg:i})),Pt=W("ctrl-rudder","val-rudder","°",i=>o.setRigState({rudderDeg:i})),Ft=W("ctrl-speedbrake","val-speedbrake","°",i=>o.setRigState({speedBrakeDeg:i}));o.onTelemetry(i=>{var Gt;const R=i.flightMode==="airborne"?"[空中]":"[地面]",L=i.flightMode==="ground"&&!i.takeoffActive?i.wheelBrake?" · 煞車[W]鎖定":" · 煞車[W]鬆開":"",X=i.flightMode==="airborne"?` → 目標 M${i.targetMach.toFixed(1)}`:"",U=i.altitudeM>5?` · ${i.altitudeM.toLocaleString()} m`:"";z.textContent=`${R} ${i.phaseLabel}${L}${U}${X}`,P.textContent=`${i.rpmPct}%`,v.textContent=i.mach>=.45?`Mach ${i.mach.toFixed(2)} (${i.speedKmh.toLocaleString()})`:String(i.speedKmh);const ot=K=>K>0?`+${K}°`:`${K}°`;C.textContent=ot(i.pitchDeg),E.textContent=ot(i.rollDeg),F.textContent=ot(i.yawDeg);const rt=i.takeoffActive||i.flightMode==="airborne";(i.takeoffActive!==Z||i.flightMode==="airborne"!==ct)&&(Z=i.takeoffActive,ct=i.flightMode==="airborne",A.classList.toggle("running",rt),A.textContent=rt?"■ 復位回停機坪":"▶ 後燃點火起飛"),_.disabled=i.flightMode==="airborne",(i.wheelBrake!==ft||i.flightMode==="airborne")&&(ft=i.wheelBrake,_.classList.toggle("on",i.flightMode==="ground"&&ft),_.textContent=i.flightMode==="airborne"?"空中":ft?"煞車 W":"鬆煞 W");const nt=(K,bt,ht)=>{document.activeElement!==K&&Number(K.value)!==ht&&(K.value=String(ht),d(bt).textContent=`${ht}°`)};nt(Rt,"val-canard",i.canardDeg),nt(At,"val-aileron",i.aileronDeg),nt(Lt,"val-flap",i.flapDeg),nt(Pt,"val-rudder",i.rudderDeg),nt(Ft,"val-speedbrake",i.speedBrakeDeg);for(const K of Dt){const bt=Number(K.dataset.mach),ht=i.flightMode==="airborne"&&Math.abs(i.targetMach-bt)<=.16;K.classList.toggle("active",ht)}i.engineOn!==V&&(V=i.engineOn,k.classList.toggle("on",V),k.textContent=V?"運轉中":"關閉"),i.afterburnerActive!==N&&(N=i.afterburnerActive,B.classList.toggle("on",N),B.textContent=N?"點火全開":"關閉"),i.gearDown!==H&&(H=i.gearDown,q.classList.toggle("on",H),q.textContent=H?"放下":"收起"),document.activeElement!==$&&Number($.value)!==i.throttlePct&&($.value=String(i.throttlePct),d("val-throttle").textContent=`${i.throttlePct}%`),gt.disabled=i.canopyLocked,i.canopyLocked?(gt.value="0",d("val-canopy").textContent="0°（飛行鎖定）"):(Gt=d("val-canopy").textContent)!=null&&Gt.includes("鎖定")&&(d("val-canopy").textContent=`${gt.value}°`)}),d("btn-rig-center").addEventListener("click",()=>{o.centerFlightControls()}),d("btn-rig-reset").addEventListener("click",()=>{Z&&o.abortTakeoff(!0),Z=!1,H=!0,V=!1,N=!1,A.classList.remove("running"),A.textContent="▶ 後燃點火起飛",q.classList.add("on"),q.textContent="放下",k.classList.remove("on"),k.textContent="關閉",B.classList.remove("on"),B.textContent="關閉",$.value="0",d("val-throttle").textContent="0%";for(const[i,R]of[[gt,"val-canopy"],[Rt,"val-canard"],[At,"val-aileron"],[Lt,"val-flap"],[Pt,"val-rudder"],[Ft,"val-speedbrake"]])i.value="0",d(R).textContent="0°";o.setRigState({...lt})});const yt=d("btn-overlay");yt.addEventListener("click",()=>{if(x=!x,yt.classList.toggle("on",x),yt.textContent=x?"開啟":"關閉",x&&!It[c]){c="top",o.setCameraView("top");for(const i of D)i.classList.toggle("active",i.dataset.view==="top")}T()});const Ut=W("ctrl-overlay-alpha","val-overlay-alpha","%",i=>{b=i,T()}),Yt=W("ctrl-overlay-scale","val-overlay-scale","%",i=>{M=i,T()}),Xt=W("ctrl-overlay-x","val-overlay-x"," px",i=>{m=i,T()}),$t=W("ctrl-overlay-y","val-overlay-y"," px",i=>{S=i,T()});d("btn-overlay-reset").addEventListener("click",()=>{b=45,M=100,m=0,S=0,Ut.value="45",d("val-overlay-alpha").textContent="45%",Yt.value="100",d("val-overlay-scale").textContent="100%",Xt.value="0",d("val-overlay-x").textContent="0 px",$t.value="0",d("val-overlay-y").textContent="0 px",T()});const tt=(i,R,L)=>{const X=d(i);let U=R;X.classList.toggle("on",U),X.textContent=U?"開啟":"關閉",X.addEventListener("click",()=>{U=!U,X.classList.toggle("on",U),X.textContent=U?"開啟":"關閉",L(U)})};tt("btn-wireframe",!1,i=>o.setWireframe(i)),tt("btn-uvcheck",!1,i=>o.setUvCheck(i)),tt("btn-ruler",!1,i=>o.setRulerVisible(i)),tt("btn-pivots",!1,i=>o.setPivotsVisible(i));const Bt=d("ctrl-env");Bt.addEventListener("change",()=>{o.applyEnvironment(Bt.value)}),tt("btn-orbit",!1,i=>o.setAutoOrbit(i)),tt("btn-navlights",!0,i=>o.setNavLightsEnabled(i)),tt("btn-landinglight",!0,i=>o.setLandingLightEnabled(i)),W("ctrl-exposure","val-exposure","",i=>o.setExposure(i)),o.loadModel("./models/firefox_high.glb",i=>{e.textContent=`正在載入 firefox_high.glb… ${i}%`}).then(i=>{t.classList.add("hidden"),s.textContent=`${i.triangles.toLocaleString()} tris · ${i.sizeX.toFixed(2)} × ${i.sizeZ.toFixed(2)} × ${i.sizeY.toFixed(2)} m · ${i.pivotsFound} Pivots`,r.innerHTML=`三角面數：<strong>${i.triangles.toLocaleString()}</strong> tris<br>頂點數：<strong>${i.vertices.toLocaleString()}</strong><br>Mesh / 材質：<strong>${i.meshes}</strong> / <strong>${i.materials}</strong><br>外框（翼展×長×高）：<strong>${i.sizeX.toFixed(2)} × ${i.sizeZ.toFixed(2)} × ${i.sizeY.toFixed(2)} m</strong><br>可動 Pivot 節點：<strong>${i.pivotsFound}</strong><br>座標系：<strong>+Y 上 / 機頭 -Z（Godot 4 一致）</strong>`,n.textContent=i.treeText}).catch(i=>{e.textContent=i instanceof Error?i.message:String(i),e.style.color="#ff7a7a",s.textContent="載入失敗"})}Ye();
