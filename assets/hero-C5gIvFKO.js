var Ot=Object.defineProperty;var It=(M,t,e)=>t in M?Ot(M,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):M[t]=e;var a=(M,t,e)=>It(M,typeof t!="symbol"?t+"":t,e);import"./modulepreload-polyfill-B5Qt9EMX.js";import{G as lt,S as K,D as q,A as H,P as ct,M as V,C as J,N as Nt,a as Wt,b as Ut,c as mt,B as At,d as vt,e as $t,f as Xt,g as bt,h as ft,i as qt,V as Y,Q as Yt,W as Kt,j as Zt,k as Qt,l as Jt,m as jt,n as te,O as ee,o as ie,H as se,p as dt,q as gt,r as ae,L as oe,s as ne,t as re,u as he,v as xt,w as rt,x as ht,y as le,z as ce,E as fe,F as ue,I as de,J as ge,R as Tt}from"./env-BQ7G4wuw.js";const et={gearDown:!0,engineOn:!1,throttle:0,afterburner:!1,canopyDeg:0,canardDeg:0,aileronDeg:0,flapDeg:0,rudderDeg:0,speedBrakeDeg:0},pe=`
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
`,me=`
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
`,Ct=`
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
`,ve=`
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
`,be=`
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
`;class Me{constructor(){a(this,"group");a(this,"ribbonMat");a(this,"ribbons",[]);a(this,"vaporConeMesh");a(this,"vaporConeMat");a(this,"machConeMesh");a(this,"machConeMat");this.group=new lt,this.group.name="Firefox_Aero_FX",this.ribbonMat=new K({vertexShader:pe,fragmentShader:me,uniforms:{uTime:{value:0},uStrength:{value:0},uSpeedScale:{value:0}},transparent:!0,depthWrite:!1,blending:H,side:q});const t=new ct(1,1,2,16);t.translate(0,.5,0),t.rotateX(Math.PI*.5);const e=new ct(1,1,2,16);e.translate(0,.5,0),e.rotateX(Math.PI*.5),e.rotateZ(Math.PI*.5);const i=[{pos:[-6.66,1.06,6.42],width:.42,len:13.5},{pos:[6.66,1.06,6.42],width:.42,len:13.5},{pos:[-1.42,2.02,-.85],width:.55,len:11.5},{pos:[1.42,2.02,-.85],width:.55,len:11.5},{pos:[-1.86,2.04,-4.85],width:.24,len:7.2},{pos:[1.86,2.04,-4.85],width:.24,len:7.2}];for(const n of i){const r=new V(t,this.ribbonMat);r.position.set(n.pos[0],n.pos[1],n.pos[2]),r.frustumCulled=!1,this.group.add(r),this.ribbons.push({mesh:r,baseLen:n.len,baseWidth:n.width});const f=new V(e,this.ribbonMat);f.position.set(n.pos[0],n.pos[1],n.pos[2]),f.frustumCulled=!1,this.group.add(f),this.ribbons.push({mesh:f,baseLen:n.len,baseWidth:n.width})}const o=new J(1,.12,1,48,12,!0);o.translate(0,.5,0),o.rotateX(Math.PI*.5),this.vaporConeMat=new K({vertexShader:Ct,fragmentShader:ve,uniforms:{uTime:{value:0},uStrength:{value:0}},transparent:!0,depthWrite:!1,blending:H,side:q}),this.vaporConeMesh=new V(o,this.vaporConeMat),this.vaporConeMesh.position.set(0,2.12,-.8),this.vaporConeMesh.visible=!1,this.vaporConeMesh.frustumCulled=!1,this.group.add(this.vaporConeMesh);const l=new J(1,.02,1,48,16,!0);l.translate(0,.5,0),l.rotateX(Math.PI*.5),this.machConeMat=new K({vertexShader:Ct,fragmentShader:be,uniforms:{uTime:{value:0},uStrength:{value:0},uMachNorm:{value:0}},transparent:!0,depthWrite:!1,blending:H,side:q}),this.machConeMesh=new V(l,this.machConeMat),this.machConeMesh.position.set(0,2.02,-9.02),this.machConeMesh.visible=!1,this.machConeMesh.frustumCulled=!1,this.group.add(this.machConeMesh)}update(t,e,i){let o=0;if(e>.25){const g=Math.min(1,(e-.25)/.55),v=Math.exp(-Math.pow((e-1)/.38,2))*.45,w=i*.35,c=e>1.8?.52+.18*Math.min(1,(e-1.8)/3.2):.72;o=Math.min(1,g*c+v+w)}const l=o>.01,n=Math.min(1,e/5),r=.55+Math.min(1,e/2.2)*.85;this.ribbonMat.uniforms.uTime.value=t,this.ribbonMat.uniforms.uStrength.value=o,this.ribbonMat.uniforms.uSpeedScale.value=n;for(let g=0;g<this.ribbons.length;g++){const v=this.ribbons[g];v.mesh.visible=l,l&&v.mesh.scale.set(v.baseWidth,v.baseWidth,v.baseLen*r)}const f=Math.abs(e-1.01),h=f<.11?Math.pow(1-f/.11,1.5):0;if(this.vaporConeMesh.visible=h>.01,this.vaporConeMesh.visible){const g=Math.max(0,Math.min(1,(e-.9)/.22)),v=2.6+g*4.8,w=3.2+g*3;this.vaporConeMesh.position.z=-1.2+g*4.2,this.vaporConeMesh.scale.set(v,v,w),this.vaporConeMat.uniforms.uTime.value=t,this.vaporConeMat.uniforms.uStrength.value=h}const u=e>1.08?Math.min(1,(e-1.08)/.35):0;if(this.machConeMesh.visible=u>.01,this.machConeMesh.visible){const g=Math.max(1.1,Math.min(5,e)),v=Math.asin(1/g),w=22.5,c=Math.min(18,w*Math.tan(v));this.machConeMesh.scale.set(c,c,w),this.machConeMat.uniforms.uTime.value=t,this.machConeMat.uniforms.uStrength.value=u,this.machConeMat.uniforms.uMachNorm.value=Math.max(0,Math.min(1,(g-1.1)/3.9))}}dispose(){const t=new Set;for(const e of this.ribbons)t.has(e.mesh.geometry)||(e.mesh.geometry.dispose(),t.add(e.mesh.geometry));this.vaporConeMesh.geometry.dispose(),this.machConeMesh.geometry.dispose(),this.ribbonMat.dispose(),this.vaporConeMat.dispose(),this.machConeMat.dispose()}}const St=`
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
`,ye=`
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
`,we=`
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
`,xe=`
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
`,Te=`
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
`,Ce=`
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
`,Se=`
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
`;function ke(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),i=e.createRadialGradient(128/2,128/2,4,128/2,128/2,128/2);i.addColorStop(0,"rgba(255, 255, 255, 0.92)"),i.addColorStop(.35,"rgba(205, 215, 255, 0.52)"),i.addColorStop(.7,"rgba(155, 145, 210, 0.16)"),i.addColorStop(1,"rgba(120, 110, 180, 0.0)"),e.fillStyle=i,e.fillRect(0,0,128,128);const o=new bt(t);return o.colorSpace=ft,o}class kt{constructor(t=0){a(this,"group");a(this,"outerMesh");a(this,"coreMesh");a(this,"heatHazeMesh");a(this,"finGroup");a(this,"glowDisc");a(this,"glowMat");a(this,"outerMat");a(this,"coreMat");a(this,"heatHazeMat");a(this,"finMat");a(this,"light");a(this,"wispCount",68);a(this,"wisps",[]);a(this,"wispPositions");a(this,"wispColors");a(this,"wispGeom");a(this,"wispPoints");a(this,"wispMat");a(this,"wispTex");this.group=new lt,this.group.name="Realistic_Afterburner_FX";const e=new J(.11,.44,1,32,24,!0);e.translate(0,.5,0),e.rotateX(Math.PI*.5);const i=new J(.06,.3,1,24,18,!0);i.translate(0,.5,0),i.rotateX(Math.PI*.5),this.outerMat=new K({vertexShader:St,fragmentShader:ye,uniforms:{uTime:{value:t},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:H,side:q}),this.coreMat=new K({vertexShader:St,fragmentShader:we,uniforms:{uTime:{value:t+1.3},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:H,side:q}),this.outerMesh=new V(e,this.outerMat),this.outerMesh.position.z=.22,this.outerMesh.frustumCulled=!1,this.group.add(this.outerMesh),this.coreMesh=new V(i,this.coreMat),this.coreMesh.position.z=.16,this.coreMesh.frustumCulled=!1,this.group.add(this.coreMesh);const o=new J(.46,.44,1,28,22,!0);o.translate(0,.5,0),o.rotateX(Math.PI*.5),this.heatHazeMat=new K({vertexShader:Ce,fragmentShader:Se,uniforms:{uTime:{value:t+.7},uHeat:{value:0}},transparent:!0,depthWrite:!1,blending:Nt,side:q}),this.heatHazeMesh=new V(o,this.heatHazeMat),this.heatHazeMesh.position.z=.24,this.heatHazeMesh.visible=!1,this.heatHazeMesh.frustumCulled=!1,this.group.add(this.heatHazeMesh),this.finMat=new K({vertexShader:xe,fragmentShader:Te,uniforms:{uTime:{value:t+2.7},uIntensity:{value:0},uFlash:{value:0}},transparent:!0,depthWrite:!1,blending:H,side:q}),this.finGroup=new lt,this.finGroup.position.z=.24;const l=new ct(.92,1,4,18);l.translate(0,.5,0),l.rotateX(Math.PI*.5);for(let r=0;r<3;r++){const f=new V(l,this.finMat);f.rotation.z=r*Math.PI/3,f.frustumCulled=!1,this.finGroup.add(f)}this.group.add(this.finGroup);const n=new Wt(.43,28);this.glowMat=new Ut({color:7123199,transparent:!0,opacity:0,blending:H,depthWrite:!1,side:q}),this.glowDisc=new V(n,this.glowMat),this.glowDisc.position.z=.22,this.group.add(this.glowDisc),this.light=new mt(8961279,0,16,1.6),this.light.position.set(0,0,1.35),this.group.add(this.light),this.wispTex=ke(),this.wispPositions=new Float32Array(this.wispCount*3),this.wispColors=new Float32Array(this.wispCount*3);for(let r=0;r<this.wispCount;r++)this.wisps.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,age:Math.random()*.35,life:.18+Math.random()*.22});this.wispGeom=new At,this.wispGeom.setAttribute("position",new vt(this.wispPositions,3)),this.wispGeom.setAttribute("color",new vt(this.wispColors,3)),this.wispMat=new $t({size:.62,map:this.wispTex,vertexColors:!0,transparent:!0,opacity:.85,blending:H,depthWrite:!1,sizeAttenuation:!0}),this.wispPoints=new Xt(this.wispGeom,this.wispMat),this.wispPoints.frustumCulled=!1,this.group.add(this.wispPoints)}respawnWisp(t,e){const i=Math.random()*Math.PI*2,o=Math.random()*.26;t.x=Math.cos(i)*o,t.y=Math.sin(i)*o,t.z=.85+Math.random()*.95;const l=.45+Math.random()*.95;t.vx=Math.cos(i)*l,t.vy=Math.sin(i)*l,t.vz=(9+Math.random()*9.5)*(.65+.55*e),t.age=0,t.life=.16+Math.random()*.24}update(t,e,i,o,l){const n=Math.max(0,Math.min(1,o)),r=Math.max(0,Math.min(1,l)),f=.6+n*2.35+r*.75,h=.92+n*.18+r*.16,u=n>.01;this.outerMesh.visible=u,this.coreMesh.visible=u,this.finGroup.visible=u,u&&(this.outerMesh.scale.set(h,h,f),this.outerMat.uniforms.uTime.value=e,this.outerMat.uniforms.uIntensity.value=n,this.outerMat.uniforms.uFlash.value=r,this.coreMesh.scale.set(h*.94,h*.94,f*.8),this.coreMat.uniforms.uTime.value=e,this.coreMat.uniforms.uIntensity.value=n,this.coreMat.uniforms.uFlash.value=r,this.finGroup.scale.set(h*1.05,h*1.05,f*1.08),this.finMat.uniforms.uTime.value=e,this.finMat.uniforms.uIntensity.value=n,this.finMat.uniforms.uFlash.value=r);const g=i>.06?Math.min(1,(i-.06)/.32):0;if(this.heatHazeMesh.visible=g>.01,this.heatHazeMesh.visible){const x=2.4+i*3.4+n*1.4,d=.96+i*.18;this.heatHazeMesh.scale.set(d,d,x),this.heatHazeMat.uniforms.uTime.value=e,this.heatHazeMat.uniforms.uHeat.value=g*(1-n*.35)}const v=Math.max(0,(i-.52)/.48)*.35+n*.9+r*.35;this.glowDisc.visible=v>.02,this.glowMat.opacity=Math.min(.98,v),this.glowMat.color.setRGB(.62+.38*Math.min(1,n+r*.5),.8+.2*Math.min(1,n+r*.5),1);const w=.88+.12*Math.sin(e*62);this.light.intensity=(n*16+r*22+Math.max(0,i-.6)*2.2)*w,this.light.color.setRGB(.68+.24*r,.82+.14*r,1);const c=n>.06;if(this.wispPoints.visible=c,c){for(let x=0;x<this.wispCount;x++){const d=this.wisps[x];d.age+=t,d.age>=d.life?this.respawnWisp(d,n):(d.x+=d.vx*t,d.y+=d.vy*t,d.z+=d.vz*t);const b=d.age/d.life,T=Math.sin(b*Math.PI)*n*.52,S=x*3;this.wispPositions[S]=d.x,this.wispPositions[S+1]=d.y,this.wispPositions[S+2]=d.z,this.wispColors[S]=T*(.78-.15*b),this.wispColors[S+1]=T*(.76-.22*b),this.wispColors[S+2]=T*(1-.18*b)}this.wispGeom.attributes.position.needsUpdate=!0,this.wispGeom.attributes.color.needsUpdate=!0}}dispose(){this.outerMesh.geometry.dispose(),this.coreMesh.geometry.dispose(),this.heatHazeMesh.geometry.dispose();for(const t of this.finGroup.children)if(t instanceof V){t.geometry.dispose();break}this.glowDisc.geometry.dispose(),this.outerMat.dispose(),this.coreMat.dispose(),this.heatHazeMat.dispose(),this.finMat.dispose(),this.glowMat.dispose(),this.wispGeom.dispose(),this.wispMat.dispose(),this.wispTex.dispose()}}const Lt=[{id:"whine1",file:"xban11.wav",band:[.02,.18,.34,.52],maxGain:.26,pitchRange:[.62,1.32]},{id:"whine2",file:"xban12.wav",band:[.22,.38,.52,.72],maxGain:.28,pitchRange:[.74,1.26]},{id:"whine3",file:"xban13.wav",band:[.42,.58,.78,.96],maxGain:.3,pitchRange:[.92,1.5]},{id:"whine4",file:"xban14.wav",band:[.66,.84,1,1.2],maxGain:.32,pitchRange:[.88,1.4]},{id:"comb1",file:"xban21.wav",band:[.01,.12,.28,.44],maxGain:.38,pitchRange:[.64,1.16]},{id:"comb2",file:"xban22.wav",band:[.18,.34,.52,.68],maxGain:.48,pitchRange:[.68,1.28]},{id:"comb3",file:"xban23.wav",band:[.42,.58,.76,.92],maxGain:.56,pitchRange:[.66,1.28]},{id:"comb4",file:"xban24.wav",band:[.62,.8,1,1.2],maxGain:.64,pitchRange:[.74,1.26],afterburnerBoost:.28},{id:"ab_roar",file:"xban2t.wav",band:[0,.01,1,1.2],maxGain:.92,pitchRange:[.86,1.12],afterburnerOnly:!0}],Le=["xban1strt.wav","xbbn1strt.wav","xban2strt.wav","xbbn2strt.wav","xban2shut.wav","xbbn2shut.wav","bmgearup.wav","bmgeardn.wav","bmflaps.wav"];function Re(M,t){const[e,i,o,l]=t;return M<=e||M>=l?0:M<i?(M-e)/Math.max(i-e,1e-4):M<=o?1:(l-M)/Math.max(l-o,1e-4)}class Ae{constructor(){a(this,"ctx",null);a(this,"masterGain",null);a(this,"engineBusGain",null);a(this,"abBassBoost",null);a(this,"buffers",new Map);a(this,"activeLoops",[]);a(this,"transientNodes",new Set);a(this,"loadingPromise",null);a(this,"loopsStarted",!1);a(this,"enabled",!0);a(this,"paused",!1);a(this,"masterVolume",.72);a(this,"lastFlapSoundAt",0)}async unlock(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.abBassBoost=this.ctx.createBiquadFilter(),this.abBassBoost.type="lowshelf",this.abBassBoost.frequency.value=105,this.abBassBoost.gain.value=0,this.engineBusGain=this.ctx.createGain(),this.engineBusGain.gain.value=1,this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.computeEffectiveVolume(),this.abBassBoost.connect(this.engineBusGain),this.engineBusGain.connect(this.masterGain),this.masterGain.connect(this.ctx.destination)}this.ctx.state==="suspended"&&await this.ctx.resume().catch(()=>{}),this.loadingPromise||(this.loadingPromise=this.preloadAll()),await this.loadingPromise,this.ensureLoopsRunning()}async preloadAll(){if(!this.ctx)return;const t=new Set([...Lt.map(i=>i.file),...Le]),e=Array.from(t).map(async i=>{if(!(this.buffers.has(i)||!this.ctx))try{const o=await fetch(`./sounds/${i}`);if(!o.ok)throw new Error(`HTTP ${o.status}`);const l=await o.arrayBuffer(),n=await this.ctx.decodeAudioData(l);this.buffers.set(i,n)}catch(o){console.warn(`[FirefoxAudio] 無法載入音效檔 ./sounds/${i}（請確認為 16-bit PCM WAV）：`,o)}});await Promise.all(e)}ensureLoopsRunning(){if(!(this.loopsStarted||!this.ctx||!this.abBassBoost)&&this.buffers.size!==0){for(const t of Lt){const e=this.buffers.get(t.file);if(!e)continue;const i=this.ctx.createBufferSource();i.buffer=e,i.loop=!0;const o=this.ctx.createGain();o.gain.value=0,i.connect(o),o.connect(this.abBassBoost),i.start(),this.activeLoops.push({def:t,source:i,gain:o})}this.loopsStarted=!0}}computeEffectiveVolume(){return this.enabled&&!this.paused?this.masterVolume:0}syncMasterGain(){!this.ctx||!this.masterGain||this.masterGain.gain.setTargetAtTime(this.computeEffectiveVolume(),this.ctx.currentTime,.05)}setEnabled(t){this.enabled=t,t&&this.unlock(),this.syncMasterGain()}setMasterVolume(t){this.masterVolume=Math.max(0,Math.min(1,t)),this.syncMasterGain()}setPaused(t){this.paused=t,this.syncMasterGain()}updateEngine(t,e){if(!this.ctx||!this.loopsStarted||!this.abBassBoost)return;const i=this.ctx.currentTime,o=Math.max(0,Math.min(1,t)),l=Math.max(0,Math.min(1,e));this.abBassBoost.gain.setTargetAtTime(l*8,i,.07);for(let n=0;n<this.activeLoops.length;n++){const{def:r,source:f,gain:h}=this.activeLoops[n];let u=0;if(r.afterburnerOnly)u=l*r.maxGain;else if(o>=.015){const v=Re(o,r.band),w=r.afterburnerBoost?l*r.afterburnerBoost:0;u=Math.min(1,v*r.maxGain+w)}const g=r.pitchRange[0]+(r.pitchRange[1]-r.pitchRange[0])*o+l*(r.afterburnerOnly?.14:.06);h.gain.setTargetAtTime(u,i,.06),f.playbackRate.setTargetAtTime(Math.max(.4,Math.min(2.2,g)),i,.06)}}stopTransients(){for(const t of this.transientNodes)try{t.stop(),t.disconnect()}catch{}this.transientNodes.clear()}playOneShot(t,e=.7,i=1,o=0,l=!1){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const n=this.buffers.get(t);if(!n)return;const r=this.ctx.createBufferSource();r.buffer=n,r.playbackRate.value=i;const f=this.ctx.createGain();f.gain.value=e,r.connect(f),f.connect(this.masterGain),l&&(this.transientNodes.add(r),r.onended=()=>{this.transientNodes.delete(r)}),r.start(this.ctx.currentTime+o)})}playIgnitionThump(){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createOscillator(),i=this.ctx.createGain();e.type="triangle",e.frequency.setValueAtTime(76,t),e.frequency.exponentialRampToValueAtTime(26,t+.36),i.gain.setValueAtTime(.001,t),i.gain.linearRampToValueAtTime(.55,t+.025),i.gain.exponentialRampToValueAtTime(.001,t+.42),e.connect(i),i.connect(this.masterGain),e.start(t),e.stop(t+.45)})}playEngineStart(){this.stopTransients(),this.playOneShot("xban1strt.wav",.55,1,0,!0),this.playOneShot("xbbn1strt.wav",.5,.98,.28,!0),this.playOneShot("xban2strt.wav",.68,.96,.95,!0),this.playOneShot("xbbn2strt.wav",.62,.94,1.2,!0)}playEngineShutdown(){this.stopTransients(),this.playOneShot("xban2shut.wav",.72,1,0,!0),this.playOneShot("xbbn2shut.wav",.66,.97,.22,!0)}playAfterburnerIgnite(){this.playIgnitionThump(),this.playOneShot("xban2strt.wav",.88,.88,0,!0),this.playOneShot("xbbn2strt.wav",.82,.84,.07,!0)}playSonicBoom(){!this.enabled||this.paused||this.unlock().then(()=>{if(!this.ctx||!this.masterGain)return;const t=this.ctx.currentTime,e=this.ctx.createDynamicsCompressor();e.threshold.setValueAtTime(-6,t),e.knee.setValueAtTime(8,t),e.ratio.setValueAtTime(10,t),e.attack.setValueAtTime(.002,t),e.release.setValueAtTime(.25,t);const i=this.ctx.createGain();i.gain.setValueAtTime(1.85,t),e.connect(i),i.connect(this.masterGain),this.engineBusGain&&(this.engineBusGain.gain.cancelScheduledValues(t),this.engineBusGain.gain.setValueAtTime(this.engineBusGain.gain.value,t),this.engineBusGain.gain.linearRampToValueAtTime(.55,t+.03),this.engineBusGain.gain.exponentialRampToValueAtTime(1,t+.55));for(const u of[0,.1]){const g=this.ctx.createOscillator(),v=this.ctx.createGain();g.type="triangle",g.frequency.setValueAtTime(118,t+u),g.frequency.exponentialRampToValueAtTime(24,t+u+.52),v.gain.setValueAtTime(.001,t+u),v.gain.linearRampToValueAtTime(u===0?1.55:1.15,t+u+.012),v.gain.exponentialRampToValueAtTime(.001,t+u+.65),g.connect(v),v.connect(e),g.start(t+u),g.stop(t+u+.7)}const o=Math.floor(this.ctx.sampleRate*.85),l=this.ctx.createBuffer(1,o,this.ctx.sampleRate),n=l.getChannelData(0);for(let u=0;u<o;u++){const g=u/o,v=Math.exp(-g*5.2)*.72+Math.exp(-g*2.2)*.35;n[u]=(Math.random()*2-1)*v}const r=this.ctx.createBufferSource();r.buffer=l;const f=this.ctx.createBiquadFilter();f.type="lowpass",f.frequency.setValueAtTime(1650,t),f.frequency.exponentialRampToValueAtTime(110,t+.78);const h=this.ctx.createGain();h.gain.setValueAtTime(1.65,t),h.gain.exponentialRampToValueAtTime(.001,t+.84),r.connect(f),f.connect(h),h.connect(e),r.start(t)})}playGear(t){this.playOneShot(t?"bmgeardn.wav":"bmgearup.wav",.68,1,0)}playFlaps(){const t=performance.now();t-this.lastFlapSoundAt<1100||(this.lastFlapSoundAt=t,this.playOneShot("bmflaps.wav",.52,1,0))}dispose(){this.stopTransients();for(const t of this.activeLoops)try{t.source.stop(),t.source.disconnect(),t.gain.disconnect()}catch{}this.activeLoops.length=0,this.ctx&&(this.ctx.close(),this.ctx=null)}}const C=Math.PI/180,Q=340.3;function pt(M,t,e,i){if(!e)return .3;const o=Math.max(0,Math.min(100,M));let l;if(o<=25)l=.35+o/25*.05;else if(o<=78)l=.4+(o-25)/53*1.2;else{const r=(o-78)/22;l=t?1.6+r*3.4:1.6+r*.35}const n=1-Math.max(0,Math.min(55,i))/55*.38;return Math.max(.3,l*n)}function Pe(M){const t=Math.max(.35,Math.min(5,M));return t<=.4?{throttle:Math.round((t-.35)/.05*25),afterburner:!1}:t<=1.6?{throttle:Math.round(25+(t-.4)/1.2*53),afterburner:!1}:{throttle:Math.round(78+(t-1.6)/3.4*22),afterburner:!0}}const De=`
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
`,Fe=`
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
`;function Be(){const e=document.createElement("canvas");e.width=256,e.height=256;const i=e.getContext("2d");i.clearRect(0,0,256,256);const o=i.createRadialGradient(128,128,0,128,128,128);o.addColorStop(0,"rgba(255, 255, 255, 1.0)"),o.addColorStop(.14,"rgba(255, 255, 255, 0.92)"),o.addColorStop(.34,"rgba(255, 255, 255, 0.42)"),o.addColorStop(.65,"rgba(255, 255, 255, 0.12)"),o.addColorStop(1,"rgba(255, 255, 255, 0.0)"),i.fillStyle=o,i.fillRect(0,0,256,256),i.save(),i.translate(128,128);for(const n of[0,Math.PI*.5]){i.save(),i.rotate(n);const r=i.createLinearGradient(-128,0,128,0);r.addColorStop(0,"rgba(255, 255, 255, 0.0)"),r.addColorStop(.35,"rgba(255, 255, 255, 0.28)"),r.addColorStop(.5,"rgba(255, 255, 255, 0.95)"),r.addColorStop(.65,"rgba(255, 255, 255, 0.28)"),r.addColorStop(1,"rgba(255, 255, 255, 0.0)"),i.fillStyle=r,i.fillRect(-128,-3.5,256,7),i.restore()}i.restore();const l=new bt(e);return l.colorSpace=ft,l}function _e(){const t=document.createElement("canvas");t.width=512,t.height=512;const e=t.getContext("2d");e.fillStyle="#171d27",e.fillRect(0,0,512,512);for(let l=0;l<4200;l++){const n=Math.random()*512,r=Math.random()*512,f=18+Math.floor(Math.random()*20);e.fillStyle=`rgba(${f+8}, ${f+12}, ${f+20}, 0.25)`,e.fillRect(n,r,2,2)}const i=e.createLinearGradient(512*.38,0,512*.62,0);i.addColorStop(0,"rgba(0,0,0,0)"),i.addColorStop(.5,"rgba(4,6,10,0.45)"),i.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=i,e.fillRect(512*.35,0,512*.3,512),e.fillStyle="rgba(218, 228, 240, 0.38)",e.fillRect(512*.5-5,42,10,172),e.fillRect(512*.5-5,298,10,172),e.fillStyle="rgba(180, 198, 220, 0.22)",e.fillRect(512*.14,0,5,512),e.fillRect(512*.86-5,0,5,512);const o=new bt(t);return o.wrapS=Tt,o.wrapT=Tt,o.repeat.set(1,6),o.anisotropy=8,o.colorSpace=ft,o}function B(M,t,e){const i=Math.max(0,Math.min(1,(e-M)/Math.max(t-M,1e-5)));return i*i*(3-2*i)}const Ge={idle:"地面停機 · 原地試車",spool_up:"雙發啟動 · 渦輪加速",ab_hold:"後燃點火 · 全推煞車",ground_roll:"跑道全速滑跑",liftoff:"拉桿抬頭 · 離地爬升",gear_retract:"收起落架 · 跨音速加速",cruise:"空中巡航 · 自由飛控"};class ze{constructor(t){a(this,"canvas");a(this,"renderer");a(this,"scene");a(this,"perspCam");a(this,"orthoCam");a(this,"activeCam");a(this,"controls");a(this,"keyLight");a(this,"fillLight");a(this,"rimLight");a(this,"hemiLight");a(this,"floorMesh");a(this,"floorMat");a(this,"runwayTex");a(this,"gridHelper");a(this,"envPalette",qt());a(this,"floorBaseVisible",!0);a(this,"streakCount",44);a(this,"streaks",[]);a(this,"streakPositions");a(this,"streakGeom");a(this,"streakMat");a(this,"streakLines");a(this,"audio",new Ae);a(this,"afterburnerFx",[]);a(this,"aeroFx",null);a(this,"modelRoot",null);a(this,"pivots",new Map);a(this,"pivotAxes",[]);a(this,"allMeshes",[]);a(this,"gearMeshes",[]);a(this,"legacyAfterburnerMeshes",[]);a(this,"navRedWhiteMats",[]);a(this,"navGreenMats",[]);a(this,"navLightFx",[]);a(this,"navFlareTex");a(this,"landingLightFx",null);a(this,"origMaterials",new Map);a(this,"uvCheckerMat");a(this,"rulerGroup",null);a(this,"rigTarget",{...et});a(this,"gearProgress",1);a(this,"canopyCurrentDeg",0);a(this,"speedBrakeCurrentDeg",0);a(this,"wheelBrake",!0);a(this,"engineRpm",0);a(this,"abIntensity",0);a(this,"abFlash",0);a(this,"fanAngleL",0);a(this,"fanAngleR",0);a(this,"flightMode","ground");a(this,"takeoffActive",!1);a(this,"takeoffTimer",0);a(this,"takeoffPhase","idle");a(this,"takeoffGearRetracted",!1);a(this,"takeoffFlapRetracted",!1);a(this,"sonicBoomPlayed",!1);a(this,"manualRollLiftoff",!1);a(this,"manualLiftoffTimer",0);a(this,"groundSpeed",0);a(this,"currentPitchDeg",0);a(this,"altitudeM",0);a(this,"runwayScroll",0);a(this,"telemetryCallback",null);a(this,"lastTelemetryAt",0);a(this,"autoOrbit",!1);a(this,"navLightsEnabled",!0);a(this,"landingLightEnabled",!0);a(this,"currentView","persp");a(this,"orthoHalfHeight",9.8);a(this,"rafId",0);a(this,"paused",!1);a(this,"lastTime",performance.now());a(this,"elapsed",0);a(this,"tmpAxisX",new Y(1,0,0));a(this,"tmpAxisY",new Y(0,1,0));a(this,"tmpAxisZ",new Y(0,0,1));a(this,"tmpQuat",new Yt);a(this,"tmpTargetPos",new Y(0,2.2,0));a(this,"tmpOffset",new Y);a(this,"onResize",()=>{const t=window.innerWidth,e=Math.max(window.innerHeight,1),i=t/e;this.renderer.setSize(t,e),this.perspCam.aspect=i,this.perspCam.updateProjectionMatrix(),this.orthoCam.left=-this.orthoHalfHeight*i,this.orthoCam.right=this.orthoHalfHeight*i,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix()});a(this,"onWheelOrtho",t=>{if(this.currentView==="persp")return;const e=t.deltaY>0?1.08:.92;this.orthoHalfHeight=Math.max(1.8,Math.min(28,this.orthoHalfHeight*e));const i=window.innerWidth/Math.max(window.innerHeight,1);this.orthoCam.left=-this.orthoHalfHeight*i,this.orthoCam.right=this.orthoHalfHeight*i,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix()});a(this,"animate",()=>{if(this.rafId=requestAnimationFrame(this.animate),this.paused)return;const t=performance.now(),e=Math.min((t-this.lastTime)*.001,.05);this.lastTime=t,this.elapsed+=e,this.modelRoot&&this.updateRig(e),this.controls.update(),this.renderer.render(this.scene,this.activeCam)});this.canvas=t,this.renderer=new Kt({canvas:t,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.toneMapping=Zt,this.renderer.toneMappingExposure=1.15,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Qt,this.renderer.outputColorSpace=ft,this.scene=new Jt,this.scene.environment=jt(this.renderer);const e=window.innerWidth/Math.max(window.innerHeight,1);this.perspCam=new te(42,e,.1,280),this.perspCam.position.set(14.5,6.8,-15.5),this.orthoCam=new ee(-this.orthoHalfHeight*e,this.orthoHalfHeight*e,this.orthoHalfHeight,-this.orthoHalfHeight,.1,280),this.activeCam=this.perspCam,this.controls=new ie(this.perspCam,t),this.controls.enableDamping=!0,this.controls.dampingFactor=.06,this.controls.target.set(0,2.1,0),this.controls.minDistance=3.5,this.controls.maxDistance=68,this.controls.update(),this.hemiLight=new se(12571886,2370616,1),this.scene.add(this.hemiLight),this.keyLight=new dt(16774632,2.8),this.keyLight.position.set(16,22,-14),this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.set(2048,2048),this.keyLight.shadow.camera.near=2,this.keyLight.shadow.camera.far=65;const i=13;this.keyLight.shadow.camera.left=-i,this.keyLight.shadow.camera.right=i,this.keyLight.shadow.camera.top=i,this.keyLight.shadow.camera.bottom=-i,this.keyLight.shadow.bias=-5e-4,this.scene.add(this.keyLight),this.fillLight=new dt(9156336,1.4),this.fillLight.position.set(-18,9,8),this.scene.add(this.fillLight),this.rimLight=new dt(12179711,2.2),this.rimLight.position.set(-8,11,20),this.scene.add(this.rimLight),this.runwayTex=_e(),this.floorMat=new gt({color:16777215,map:this.runwayTex,roughness:.86,metalness:.14,transparent:!0,opacity:1}),this.floorMesh=new V(new ct(54,150),this.floorMat),this.floorMesh.rotation.x=-Math.PI*.5,this.floorMesh.receiveShadow=!0,this.scene.add(this.floorMesh),this.gridHelper=new ae(48,24,3886438,2107960),this.gridHelper.position.y=.006,this.scene.add(this.gridHelper),this.streakPositions=new Float32Array(this.streakCount*6);for(let o=0;o<this.streakCount;o++)this.streaks.push({x:(Math.random()-.5)*34,y:.6+Math.random()*11,z:(Math.random()-.5)*70,len:2.2+Math.random()*4.5,speedMul:.85+Math.random()*.45});this.streakGeom=new At,this.streakGeom.setAttribute("position",new vt(this.streakPositions,3)),this.streakMat=new oe({color:11195135,transparent:!0,opacity:0,depthWrite:!1,blending:H}),this.streakLines=new ne(this.streakGeom,this.streakMat),this.streakLines.visible=!1,this.streakLines.frustumCulled=!1,this.scene.add(this.streakLines),this.uvCheckerMat=new gt({map:re(),roughness:.65,metalness:.05}),this.navFlareTex=Be(),this.applyEnvironment("studio"),window.addEventListener("resize",this.onResize),this.canvas.addEventListener("wheel",this.onWheelOrtho,{passive:!0}),this.animate()}onTelemetry(t){this.telemetryCallback=t}async loadModel(t,e){const i=new he,l=(await new Promise((c,x)=>{i.load(t,d=>c(d),d=>{d.total>0&&e&&e(Math.round(d.loaded/d.total*100))},d=>{x(new Error(`載入模型失敗 (${t})：請確認 web/public/models/firefox_high.glb 存在且透過 HTTP 伺服器存取。原始錯誤：${String(d)}`))})})).scene;this.modelRoot=l,this.scene.add(l),this.aeroFx=new Me,l.add(this.aeroFx.group);let n=0,r=0;const f=new Set;l.traverse(c=>{if(c.name.startsWith("Pivot_")){this.pivots.set(c.name,{node:c,baseQuat:c.quaternion.clone()});const x=new xt(.65);x.visible=!1,c.add(x),this.pivotAxes.push(x)}if(c instanceof V){c.castShadow=!c.name.startsWith("Afterburner_Core_"),c.receiveShadow=!0,this.allMeshes.push(c),this.origMaterials.set(c,c.material);const x=c.geometry;r+=x.attributes.position?x.attributes.position.count:0,x.index?n+=Math.floor(x.index.count/3):x.attributes.position&&(n+=Math.floor(x.attributes.position.count/3));const d=Array.isArray(c.material)?c.material:[c.material];for(const b of d)f.add(b),b instanceof gt&&(b.name==="Mat_Canopy_Glass"&&(b.transparent=!0,b.opacity=.46,b.depthWrite=!1,b.roughness=.08,b.metalness=.12),(b.name==="Mat_Nav_Red"||b.name==="Mat_Nav_White")&&this.navRedWhiteMats.push(b),b.name==="Mat_Nav_Green"&&this.navGreenMats.push(b));if(c.name.startsWith("Afterburner_Core_")&&(c.visible=!1,this.legacyAfterburnerMeshes.push(c)),(c.name.startsWith("Gear_")||c.name.startsWith("Wheel_"))&&this.gearMeshes.push(c),c.name==="Sensor_ChinLens"){c.updateWorldMatrix(!0,!1),c.geometry.computeBoundingBox();const b=c.geometry.boundingBox;if(b&&this.modelRoot){const T=new Y;b.getCenter(T),c.localToWorld(T);const S=this.modelRoot.worldToLocal(T.clone());S.z-=.05;const R=new lt;R.name="LandingLight_FX",R.position.copy(S),this.modelRoot.add(R);const k=new rt({map:this.navFlareTex,color:16774100,transparent:!0,opacity:.92,blending:H,depthWrite:!1}),P=new ht(k);P.scale.set(1.35,1.35,1),R.add(P);const W=new rt({map:this.navFlareTex,color:16777215,transparent:!0,opacity:1,blending:H,depthWrite:!1}),m=new ht(W);m.scale.set(.5,.5,1),R.add(m);const A=new le;A.position.set(0,-2.35,-16.5),R.add(A);const y=new ce(16774882,55,55,.42,.65,1.25);y.position.set(0,0,0),y.target=A,R.add(y);const L=18,E=new J(2.8,.08,L,32,1,!0);E.translate(0,L*.5,0),E.rotateX(-Math.PI*.5);const _=new K({vertexShader:De,fragmentShader:Fe,transparent:!0,depthWrite:!1,blending:H,side:q}),G=new V(E,_);G.rotation.x=-8*C,G.frustumCulled=!1,R.add(G),R.visible=this.landingLightEnabled,this.landingLightFx={group:R,spotLight:y,spotTarget:A,beamMesh:G,beamMat:_,coreSprite:m,haloSprite:P,coreMat:W,haloMat:k}}}if(c.name.startsWith("NavLight_")){c.geometry.computeBoundingBox();const b=c.geometry.boundingBox;if(b){const T=new Y;b.getCenter(T);const S=c.name.endsWith("_L"),R=c.name.includes("_Tail_"),k=c.name.includes("_Nose_");R?(T.z+=.05,T.y+=.02):(T.x+=S?-.045:.045,k&&(T.z-=.03));const P=R?14479615:S?16719396:65386,W=R?16777215:S?16758968:13172702,m=k?1.15:R?1.05:1.35,A=new rt({map:this.navFlareTex,color:P,transparent:!0,opacity:.92,blending:H,depthWrite:!1}),y=new ht(A);y.name="NavLight_Glow_FX",y.position.copy(T),y.scale.set(m,m,1),c.add(y);const L=new rt({map:this.navFlareTex,color:W,transparent:!0,opacity:1,blending:H,depthWrite:!1}),E=new ht(L);E.name="NavLight_Glow_FX",E.position.copy(T),E.scale.set(m*.42,m*.42,1),c.add(E);let _=null;(k||c.name.includes("_Wing_"))&&(_=new mt(P,0,3.6,2),_.position.copy(T),c.add(_)),this.navLightFx.push({coreSprite:E,haloSprite:y,coreMat:L,haloMat:A,pointLight:_,baseSize:m})}}}});const h=this.pivots.get("Pivot_Nozzle_L"),u=this.pivots.get("Pivot_Nozzle_R");if(h){const c=new kt(0);h.node.add(c.group),this.afterburnerFx.push(c)}if(u){const c=new kt(3.17);u.node.add(c.group),this.afterburnerFx.push(c)}const g=new fe;for(const c of this.allMeshes)c.name.startsWith("Afterburner_Core_")||(c.updateWorldMatrix(!0,!1),g.expandByObject(c));const v=new Y;g.getSize(v),this.rulerGroup=ue(g),this.rulerGroup.visible=!1,this.scene.add(this.rulerGroup);const w=[];return this.buildTreeText(l,0,w),{triangles:n,vertices:r,meshes:this.allMeshes.length,materials:f.size,pivotsFound:this.pivots.size,sizeX:v.x,sizeY:v.y,sizeZ:v.z,treeText:w.join(`
`)}}buildTreeText(t,e,i){if(i.length>160)return;const o="  ".repeat(e),l=t.name.startsWith("Pivot_")?" [PIVOT]":t instanceof V?" [MESH]":"";i.push(`${o}• ${t.name||"(unnamed)"}${l}`);for(const n of t.children)n instanceof xt||n instanceof mt||n.name==="Realistic_Afterburner_FX"||n.name==="Firefox_Aero_FX"||n.name==="NavLight_Glow_FX"||n.name==="LandingLight_FX"||this.buildTreeText(n,e+1,i)}setWheelBrake(t){this.wheelBrake=t,this.flightMode==="ground"&&!this.takeoffActive&&(t||(this.rigTarget.engineOn&&this.rigTarget.throttle<45?this.rigTarget.throttle=68:this.rigTarget.engineOn||(this.audio.unlock(),this.rigTarget.engineOn=!0,this.rigTarget.throttle=68,this.audio.playEngineStart()),this.rigTarget.canopyDeg=0,this.rigTarget.flapDeg<14&&(this.rigTarget.flapDeg=16,this.audio.playFlaps()))),this.emitTelemetry(!0)}toggleWheelBrake(){return this.setWheelBrake(!this.wheelBrake),this.wheelBrake}isCanopyLocked(t=this.rigTarget){return this.flightMode==="airborne"||this.takeoffActive||this.manualRollLiftoff||!t.gearDown||this.groundSpeed>.5}enterAirborneCruise(t=.8){this.audio.unlock();const e=this.flightMode==="ground";this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.altitudeM<1500&&(this.altitudeM=6500),e&&this.groundSpeed<120&&(this.groundSpeed=Math.max(180,t*Q*.72)),this.rigTarget.gearDown&&(this.rigTarget.gearDown=!1,this.audio.playGear(!1)),this.rigTarget.canopyDeg=0,this.rigTarget.engineOn||(this.rigTarget.engineOn=!0,this.audio.playEngineStart()),this.emitTelemetry(!0)}setTargetMachPreset(t){this.audio.unlock();const{throttle:e,afterburner:i}=Pe(t),o=this.rigTarget.throttle;this.flightMode==="ground"&&!this.takeoffActive?this.enterAirborneCruise(t):this.takeoffActive&&this.takeoffTimer<14.4&&(this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.rigTarget.gearDown=!1);const l=i&&(!this.rigTarget.afterburner||o<78);this.rigTarget={...this.rigTarget,engineOn:!0,throttle:e,afterburner:i,gearDown:!1,canopyDeg:0},l&&(this.abFlash=.85,this.audio.playAfterburnerIgnite()),this.emitTelemetry(!0)}setRigState(t){const e=this.rigTarget,i={...e,...t};if(t.gearDown!==void 0&&t.gearDown!==e.gearDown&&(this.audio.playGear(t.gearDown),this.takeoffActive||(!t.gearDown&&this.flightMode==="ground"?(this.flightMode="airborne",this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.altitudeM=4200,i.engineOn||(i.engineOn=!0,i.throttle=Math.max(i.throttle,45),this.audio.playEngineStart()),this.groundSpeed<120&&(this.groundSpeed=240)):t.gearDown&&this.flightMode==="airborne"&&(this.flightMode="ground",this.takeoffPhase="idle",this.groundSpeed=0,this.altitudeM=0,this.currentPitchDeg=0,this.sonicBoomPlayed=!1,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.streakLines.visible=!1,this.modelRoot&&(this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0))))),t.flapDeg!==void 0&&Math.abs(t.flapDeg-e.flapDeg)>=3&&this.audio.playFlaps(),t.engineOn!==void 0&&t.engineOn!==e.engineOn&&(t.engineOn?(this.audio.unlock(),this.audio.playEngineStart(),i.throttle<22&&(i.throttle=26)):(this.audio.playEngineShutdown(),i.afterburner=!1,i.throttle=0)),t.afterburner!==void 0&&t.afterburner!==e.afterburner&&(t.afterburner?(this.audio.unlock(),i.engineOn||(i.engineOn=!0,this.audio.playEngineStart()),i.throttle=Math.max(i.throttle,92),this.abFlash=1,this.audio.playAfterburnerIgnite()):i.throttle>78&&(i.throttle=78)),t.throttle!==void 0){const o=Math.max(0,Math.min(100,t.throttle));i.throttle=o,o>0&&!i.engineOn&&(this.audio.unlock(),i.engineOn=!0,this.audio.playEngineStart()),o>=80&&e.throttle<80?(i.afterburner=!0,this.abFlash=.85,this.audio.playAfterburnerIgnite()):o<76&&e.afterburner&&t.afterburner===void 0&&(i.afterburner=!1)}this.isCanopyLocked(i)&&(i.canopyDeg=0),this.rigTarget=i,this.emitTelemetry(!0)}startTakeoffSequence(){this.audio.unlock(),this.flightMode="ground",this.wheelBrake=!0,this.manualRollLiftoff=!1,this.manualLiftoffTimer=0,this.takeoffActive=!0,this.takeoffTimer=0,this.takeoffPhase="ab_hold",this.takeoffGearRetracted=!1,this.takeoffFlapRetracted=!1,this.sonicBoomPlayed=!1,this.groundSpeed=0,this.currentPitchDeg=0,this.altitudeM=0,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.rigTarget={...this.rigTarget,gearDown:!0,engineOn:!0,throttle:100,afterburner:!0,canopyDeg:0,speedBrakeDeg:0,flapDeg:16,canardDeg:0,aileronDeg:0,rudderDeg:0},this.gearProgress=1,this.abFlash=1,this.currentView!=="persp"&&this.setCameraView("persp"),this.perspCam.position.set(16.5,4.6,14.5),this.controls.target.set(0,2.2,.5),this.controls.update(),this.audio.playEngineStart(),this.audio.playAfterburnerIgnite(),this.audio.playFlaps(),this.emitTelemetry(!0)}abortTakeoff(t=!0){const e=this.rigTarget.engineOn||this.engineRpm>.15;this.flightMode="ground",this.wheelBrake=!0,this.manualRollLiftoff=!1,this.manualLiftoffTimer=0,this.takeoffActive=!1,this.takeoffTimer=0,this.takeoffPhase="idle",this.sonicBoomPlayed=!1,this.groundSpeed=0,this.currentPitchDeg=0,this.altitudeM=0,this.floorMesh.position.y=0,this.gridHelper.position.y=.006,this.floorMat.opacity=1,this.floorMesh.visible=this.floorBaseVisible,this.gridHelper.visible=this.floorBaseVisible,this.streakLines.visible=!1,this.modelRoot&&(this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0)),this.rigTarget={...this.rigTarget,gearDown:!0,afterburner:!1,engineOn:t?!1:this.rigTarget.engineOn,throttle:t?0:this.rigTarget.throttle,flapDeg:0,canardDeg:0,speedBrakeDeg:0},t&&e&&this.audio.playEngineShutdown(),this.emitTelemetry(!0)}setAudioEnabled(t){this.audio.setEnabled(t)}setAudioVolume(t){this.audio.setMasterVolume(t)}setCameraView(t){this.currentView=t;const e=window.innerWidth/Math.max(window.innerHeight,1);if(t==="persp"){this.activeCam=this.perspCam,this.controls.object=this.perspCam,this.controls.enableRotate=!0,this.perspCam.position.set(14.5,6.8,-15.5),this.controls.target.set(0,2.1,0),this.perspCam.up.set(0,1,0),this.controls.update();return}switch(this.activeCam=this.orthoCam,this.controls.object=this.orthoCam,this.controls.enableRotate=!1,this.controls.target.set(0,2.35,0),t){case"top":this.orthoHalfHeight=10.2,this.orthoCam.position.set(0,32,0),this.orthoCam.up.set(0,0,-1),this.controls.target.set(0,2,0);break;case"bottom":this.orthoHalfHeight=10.2,this.orthoCam.position.set(0,-32,0),this.orthoCam.up.set(0,0,-1),this.controls.target.set(0,2,0);break;case"left":this.orthoHalfHeight=4.2,this.orthoCam.position.set(-32,2.35,0),this.orthoCam.up.set(0,1,0);break;case"right":this.orthoHalfHeight=4.2,this.orthoCam.position.set(32,2.35,0),this.orthoCam.up.set(0,1,0);break;case"front":this.orthoHalfHeight=3.8,this.orthoCam.position.set(0,2.35,-32),this.orthoCam.up.set(0,1,0);break;case"rear":this.orthoHalfHeight=3.8,this.orthoCam.position.set(0,2.35,32),this.orthoCam.up.set(0,1,0);break}this.orthoCam.left=-this.orthoHalfHeight*e,this.orthoCam.right=this.orthoHalfHeight*e,this.orthoCam.top=this.orthoHalfHeight,this.orthoCam.bottom=-this.orthoHalfHeight,this.orthoCam.updateProjectionMatrix(),this.controls.update()}setWireframe(t){const e=new Set;for(const i of this.allMeshes){const o=Array.isArray(i.material)?i.material:[i.material];for(const l of o)e.has(l)||(e.add(l),"wireframe"in l&&(l.wireframe=t))}}setUvCheck(t){for(const e of this.allMeshes)if(!e.name.startsWith("Afterburner_Core_"))if(t)e.material=this.uvCheckerMat;else{const i=this.origMaterials.get(e);i&&(e.material=i)}}setRulerVisible(t){this.rulerGroup&&(this.rulerGroup.visible=t)}setPivotsVisible(t){for(const e of this.pivotAxes)e.visible=t}applyEnvironment(t){const e=this.envPalette[t];this.scene.background=new de(e.bg),this.scene.fog=new ge(e.fogColor,e.fogNear,e.fogFar),this.keyLight.color.setHex(e.keyColor),this.keyLight.intensity=e.keyIntensity,this.fillLight.color.setHex(e.fillColor),this.fillLight.intensity=e.fillIntensity,this.rimLight.color.setHex(e.rimColor),this.rimLight.intensity=e.rimIntensity,this.hemiLight.color.setHex(e.hemiSky),this.hemiLight.groundColor.setHex(e.hemiGround),this.hemiLight.intensity=e.hemiIntensity,this.floorBaseVisible=e.floorVisible,(!this.takeoffActive||this.altitudeM<5)&&(this.floorMesh.visible=e.floorVisible,this.gridHelper.visible=e.floorVisible),this.floorMat.color.setHex(t==="hangar"?14411509:12635360);const i=this.gridHelper.material;Array.isArray(i)&&(i[0].color.setHex(e.gridColor1),i[1].color.setHex(e.gridColor2))}setAutoOrbit(t){this.autoOrbit=t}setNavLightsEnabled(t){this.navLightsEnabled=t}setLandingLightEnabled(t){this.landingLightEnabled=t,this.landingLightFx&&(this.landingLightFx.group.visible=t)}setExposure(t){this.renderer.toneMappingExposure=t}applyPivotRotation(t,e,i){const o=this.pivots.get(t);o&&(this.tmpQuat.setFromAxisAngle(e,i),o.node.quaternion.copy(o.baseQuat).multiply(this.tmpQuat))}updateTakeoffSequence(t){if(!this.takeoffActive||!this.modelRoot)return;this.takeoffTimer+=t;const e=this.takeoffTimer;let i=0,o=0,l=0,n=0;if(e<2.6){this.wheelBrake=!0,this.takeoffPhase="ab_hold",this.rigTarget.throttle=100,this.rigTarget.afterburner=!0;const h=B(.2,.85,e);i=-1.6*h,l=-.04*h,n=.016*h,this.groundSpeed=0,this.altitudeM=0}else if(e<7.6){this.wheelBrake=!1,this.takeoffPhase="ground_roll";const h=B(2.6,7.6,e),u=B(2.6,3.1,e);this.groundSpeed=92*(h*h*.45+h*.55),i=-1.6*(1-u)+.6*B(5.6,7.6,e),l=Math.sin(e*28)*.014*h+Math.sin(e*47)*.008*h,n=.012,this.altitudeM=0}else if(e<11){this.takeoffPhase="liftoff";const h=B(7.6,9.4,e),u=B(8.1,11,e);this.groundSpeed=92+u*58,this.rigTarget.canardDeg=12*h,i=.6+11.4*h,l=2.6*u,this.altitudeM=u*140,n=.007*(1-u*.5);const g=u*24;this.floorMesh.position.y=-g,this.gridHelper.position.y=-g+.006,this.floorMat.opacity=Math.max(0,1-B(8.6,10.8,e)),this.gridHelper.visible=this.floorBaseVisible&&this.floorMat.opacity>.15}else if(e<14.4){this.takeoffPhase="gear_retract",this.takeoffGearRetracted||(this.takeoffGearRetracted=!0,this.rigTarget.gearDown=!1,this.audio.playGear(!1)),!this.takeoffFlapRetracted&&e>12.4&&(this.takeoffFlapRetracted=!0,this.rigTarget.flapDeg=0,this.audio.playFlaps());const h=B(11,14.4,e);this.groundSpeed=150+h*260,this.altitudeM=140+h*2400,this.rigTarget.canardDeg=12*(1-h)+1.5*h,i=12*(1-h)+3.2*h,l=2.6-.5*h+Math.sin(e*1.8)*.12,o=Math.sin(e*1.1)*2.2*h,this.floorMesh.visible=!1,this.gridHelper.visible=!1}else{this.flightMode="airborne",this.takeoffActive=!1,this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.updateAirborneFlight(t);return}!this.sonicBoomPlayed&&this.groundSpeed>=Q&&(this.sonicBoomPlayed=!0,this.audio.playSonicBoom()),this.currentPitchDeg=i;const r=n>0?(Math.sin(this.elapsed*73)*.6+Math.cos(this.elapsed*119)*.4)*n:0,f=n>0?(Math.cos(this.elapsed*89)*.6+Math.sin(this.elapsed*137)*.4)*n:0;this.modelRoot.position.set(r,l+f,0),this.modelRoot.rotation.set(i*C,0,o*C),this.groundSpeed>.1&&this.floorMesh.visible&&(this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll)}updateAirborneFlight(t){if(!this.modelRoot)return;const i=pt(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,0)*Q,o=this.groundSpeed-i;if(o>22){const d=Math.min(55,Math.round(28+Math.min(1,o/260)*27));this.rigTarget.speedBrakeDeg<d&&(this.rigTarget.speedBrakeDeg=d)}else o<10&&this.rigTarget.speedBrakeDeg>0&&(this.rigTarget.speedBrakeDeg=0);const n=pt(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,this.speedBrakeCurrentDeg)*Q,r=n-this.groundSpeed;if(Math.abs(r)>.25){const d=Math.max(0,Math.min(1,this.speedBrakeCurrentDeg/55));if(r>0){const b=(42+this.engineRpm*68+this.abIntensity*95)*(1-d*.55);this.groundSpeed=Math.min(n,this.groundSpeed+b*t)}else{const T=(48+this.groundSpeed/Q*34)*(1+d*1.85);this.groundSpeed=Math.max(n,this.groundSpeed-T*t)}}else this.rigTarget.speedBrakeDeg>0&&(this.rigTarget.speedBrakeDeg=0);const f=this.groundSpeed/Q;f<.9?this.sonicBoomPlayed=!1:!this.sonicBoomPlayed&&f>=1&&(this.sonicBoomPlayed=!0,this.audio.playSonicBoom()),f>1&&(this.altitudeM=Math.min(24e3,this.altitudeM+t*(40+f*28)));const h=this.speedBrakeCurrentDeg/55,u=1.8+Math.sin(this.elapsed*.85)*.9+h*1.4,g=Math.sin(this.elapsed*.68)*4.2,v=2.1+Math.sin(this.elapsed*1.15)*.22,w=.002+Math.max(0,f-1.5)*.0028+h*.006,c=(Math.sin(this.elapsed*73)*.6+Math.cos(this.elapsed*119)*.4)*w,x=(Math.cos(this.elapsed*89)*.6+Math.sin(this.elapsed*137)*.4)*w;this.currentPitchDeg=u,this.modelRoot.position.set(c,v+x,0),this.modelRoot.rotation.set(u*C,0,g*C)}updateGroundPhysics(t){if(this.modelRoot){if(this.manualRollLiftoff){this.manualLiftoffTimer+=t;const e=this.manualLiftoffTimer,i=B(0,2,e),o=B(.4,3.8,e);this.takeoffPhase=e<2.8?"liftoff":"gear_retract",this.groundSpeed=Math.min(260,this.groundSpeed+(24+this.engineRpm*26+this.abIntensity*35)*t),this.rigTarget.canardDeg=10.5*i*(1-B(2.8,4.4,e));const l=10.5*i*(1-B(3,4.5,e))+2.2*B(3,4.5,e),n=2.2*o;this.altitudeM=o*220,this.currentPitchDeg=l;const r=o*24;this.floorMesh.position.y=-r,this.gridHelper.position.y=-r+.006,this.floorMat.opacity=Math.max(0,1-B(1.4,3.4,e)),this.gridHelper.visible=this.floorBaseVisible&&this.floorMat.opacity>.15,e>=2.6&&this.rigTarget.gearDown&&(this.rigTarget.gearDown=!1,this.audio.playGear(!1)),e>=3.4&&this.rigTarget.flapDeg>0&&(this.rigTarget.flapDeg=0,this.audio.playFlaps()),this.modelRoot.position.set(0,n,0),this.modelRoot.rotation.set(l*C,0,0),this.floorMesh.visible&&this.groundSpeed>.1&&(this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll),e>=4.5&&(this.manualRollLiftoff=!1,this.flightMode="airborne",this.takeoffPhase="cruise",this.floorMesh.visible=!1,this.gridHelper.visible=!1,this.emitTelemetry(!0));return}if(this.wheelBrake){this.groundSpeed>.1&&(this.groundSpeed=Math.max(0,this.groundSpeed-42*t),this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll),this.takeoffPhase="idle",this.altitudeM=0,this.currentPitchDeg=0;const e=this.engineRpm>.28?this.engineRpm*.004+this.abIntensity*.009:0;if(e>0){const i=Math.sin(this.elapsed*79)*e,o=Math.cos(this.elapsed*97)*e*.5;this.modelRoot.position.set(i,Math.max(0,o),0),this.modelRoot.rotation.set(-(this.engineRpm*.55+this.abIntensity*1.05)*C,0,0)}else this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0)}else{const e=this.rigTarget.engineOn?this.engineRpm*14.5+this.abIntensity*18:-6,i=1.8+this.groundSpeed*.04;if(this.groundSpeed=Math.max(0,this.groundSpeed+(e-i)*t),this.groundSpeed>.5){this.takeoffPhase="ground_roll",this.runwayScroll+=this.groundSpeed*t/25,this.runwayTex.offset.y=this.runwayScroll;const o=Math.min(1,this.groundSpeed/78),l=Math.sin(this.elapsed*26)*.012*o,n=B(55,78,this.groundSpeed)*2.2;this.modelRoot.position.set(0,l,0),this.modelRoot.rotation.set(n*C,0,0)}else this.takeoffPhase="idle",this.modelRoot.position.set(0,0,0),this.modelRoot.rotation.set(0,0,0);this.groundSpeed>=78&&(this.manualRollLiftoff=!0,this.manualLiftoffTimer=0,this.takeoffPhase="liftoff",this.emitTelemetry(!0))}}}updateAirflowStreaks(t){const e=B(32,420,this.groundSpeed),i=(this.takeoffActive||this.flightMode==="airborne"||this.manualRollLiftoff)&&e>.02;if(this.streakLines.visible=i,!i)return;this.streakMat.opacity=.08+e*.36;const o=Math.min(240,Math.max(45,this.groundSpeed*.42))*t,l=.8+e*3;for(let n=0;n<this.streakCount;n++){const r=this.streaks[n];if(r.z+=o*r.speedMul,r.z>36){r.z=-38-Math.random()*16;const u=Math.random()>.5?1:-1;r.x=u*(3.2+Math.random()*14),r.y=.5+Math.random()*10.5}const f=n*6,h=r.len*l;this.streakPositions[f]=r.x,this.streakPositions[f+1]=r.y,this.streakPositions[f+2]=r.z,this.streakPositions[f+3]=r.x,this.streakPositions[f+4]=r.y,this.streakPositions[f+5]=r.z-h}this.streakGeom.attributes.position.needsUpdate=!0}updateRig(t){this.takeoffActive?this.updateTakeoffSequence(t):this.flightMode==="airborne"?this.updateAirborneFlight(t):this.updateGroundPhysics(t);const e=this.rigTarget.gearDown?1:0,i=t*1.15;this.gearProgress<e?this.gearProgress=Math.min(e,this.gearProgress+i):this.gearProgress>e&&(this.gearProgress=Math.max(e,this.gearProgress-i));const o=1-this.gearProgress;this.applyPivotRotation("Pivot_Gear_Nose",this.tmpAxisX,o*-102*C),this.applyPivotRotation("Pivot_GearDoor_Nose",this.tmpAxisZ,o*-90*C),this.applyPivotRotation("Pivot_Gear_Main_L",this.tmpAxisZ,o*102*C),this.applyPivotRotation("Pivot_Gear_Main_R",this.tmpAxisZ,o*-102*C),this.applyPivotRotation("Pivot_GearDoor_Main_L",this.tmpAxisZ,o*90*C),this.applyPivotRotation("Pivot_GearDoor_Main_R",this.tmpAxisZ,o*-90*C);const l=this.gearProgress>.04;for(let m=0;m<this.gearMeshes.length;m++)this.gearMeshes[m].visible=l;const n=this.isCanopyLocked()?0:this.rigTarget.canopyDeg,r=t*95;this.canopyCurrentDeg<n?this.canopyCurrentDeg=Math.min(n,this.canopyCurrentDeg+r):this.canopyCurrentDeg>n&&(this.canopyCurrentDeg=Math.max(n,this.canopyCurrentDeg-r)),this.applyPivotRotation("Pivot_Canopy",this.tmpAxisX,this.canopyCurrentDeg*C),this.applyPivotRotation("Pivot_Canard_L",this.tmpAxisX,this.rigTarget.canardDeg*C),this.applyPivotRotation("Pivot_Canard_R",this.tmpAxisX,this.rigTarget.canardDeg*C),this.applyPivotRotation("Pivot_Aileron_L",this.tmpAxisX,this.rigTarget.aileronDeg*C),this.applyPivotRotation("Pivot_Aileron_R",this.tmpAxisX,-this.rigTarget.aileronDeg*C),this.applyPivotRotation("Pivot_Flap_L",this.tmpAxisX,this.rigTarget.flapDeg*C),this.applyPivotRotation("Pivot_Flap_R",this.tmpAxisX,this.rigTarget.flapDeg*C),this.applyPivotRotation("Pivot_Rudder_L",this.tmpAxisX,this.rigTarget.rudderDeg*C),this.applyPivotRotation("Pivot_Rudder_R",this.tmpAxisX,this.rigTarget.rudderDeg*C);const f=this.rigTarget.speedBrakeDeg,h=t*88;this.speedBrakeCurrentDeg<f?this.speedBrakeCurrentDeg=Math.min(f,this.speedBrakeCurrentDeg+h):this.speedBrakeCurrentDeg>f&&(this.speedBrakeCurrentDeg=Math.max(f,this.speedBrakeCurrentDeg-h)),this.applyPivotRotation("Pivot_SpeedBrake",this.tmpAxisX,-this.speedBrakeCurrentDeg*C);const u=this.rigTarget.engineOn?Math.max(.24,Math.min(1,this.rigTarget.afterburner?1:this.rigTarget.throttle/100)):0,g=u>this.engineRpm?.36:.22;if(this.engineRpm<u?this.engineRpm=Math.min(u,this.engineRpm+t*g):this.engineRpm>u&&(this.engineRpm=Math.max(u,this.engineRpm-t*g)),this.engineRpm>.002){const m=(4.5+this.engineRpm*46)*this.engineRpm;this.fanAngleL=(this.fanAngleL+m*t)%(Math.PI*2),this.fanAngleR=(this.fanAngleR-m*t)%(Math.PI*2),this.applyPivotRotation("Pivot_Turbofan_L",this.tmpAxisZ,this.fanAngleL),this.applyPivotRotation("Pivot_Turbofan_R",this.tmpAxisZ,this.fanAngleR)}const v=this.rigTarget.engineOn?Math.max(0,Math.min(1,this.rigTarget.throttle/100)):0;let w=0;v>.5&&(v<.78?w=(v-.5)/.28*.28:w=.28+(v-.78)/.22*.72);const c=this.rigTarget.afterburner?Math.max(.35,w):w,x=B(.22,.72,this.engineRpm),d=this.rigTarget.engineOn?c*x:0,b=d>this.abIntensity?3.8:2.8;this.abIntensity<d?this.abIntensity=Math.min(d,this.abIntensity+t*b):this.abIntensity>d&&(this.abIntensity=Math.max(d,this.abIntensity-t*b)),this.abFlash>0&&(this.abFlash=Math.max(0,this.abFlash-t*2.8));for(let m=0;m<this.afterburnerFx.length;m++)this.afterburnerFx[m].update(t,this.elapsed,this.engineRpm,this.abIntensity,this.abFlash);const T=this.groundSpeed/340.3,S=Math.max(0,Math.min(1,this.currentPitchDeg/12));this.aeroFx&&this.aeroFx.update(this.elapsed,T,S),this.audio.updateEngine(this.engineRpm,this.abIntensity),this.updateAirflowStreaks(t);const R=this.flightMode==="ground"&&!this.takeoffActive&&!this.manualRollLiftoff&&this.groundSpeed<.5;let k=0,P=0;if(this.navLightsEnabled)if(R){const m=this.elapsed%1.25,A=m<.14?Math.sin(m/.14*Math.PI):0,y=m>=.22&&m<.36?Math.sin((m-.22)/.14*Math.PI):0,L=Math.max(A,y);k=.5+L*9.5,P=.16+L*1.15}else k=4.5,P=.78;for(let m=0;m<this.navRedWhiteMats.length;m++)this.navRedWhiteMats[m].emissiveIntensity=k;for(let m=0;m<this.navGreenMats.length;m++)this.navGreenMats[m].emissiveIntensity=k;const W=P>.01;for(let m=0;m<this.navLightFx.length;m++){const A=this.navLightFx[m];if(A.haloSprite.visible=W,A.coreSprite.visible=W,W){const y=A.baseSize*(.65+P*.75),L=A.baseSize*(.28+P*.34);A.haloSprite.scale.set(y,y,1),A.coreSprite.scale.set(L,L,1),A.haloMat.opacity=Math.min(1,P*.92),A.coreMat.opacity=Math.min(1,P*1.05)}A.pointLight&&(A.pointLight.intensity=W?P*5.2:0)}this.autoOrbit&&this.currentView==="persp"&&(this.tmpTargetPos.copy(this.controls.target),this.tmpOffset.copy(this.perspCam.position).sub(this.tmpTargetPos),this.tmpOffset.applyAxisAngle(this.tmpAxisY,t*.28),this.perspCam.position.copy(this.tmpTargetPos).add(this.tmpOffset)),this.emitTelemetry(!1)}emitTelemetry(t){if(!this.telemetryCallback)return;const e=performance.now();if(!t&&e-this.lastTelemetryAt<85)return;this.lastTelemetryAt=e;const i=this.flightMode==="airborne"?pt(this.rigTarget.throttle,this.rigTarget.afterburner,this.rigTarget.engineOn,this.rigTarget.speedBrakeDeg):0;this.telemetryCallback({flightMode:this.flightMode,phase:this.takeoffPhase,phaseLabel:Ge[this.takeoffPhase],rpmPct:Math.round(this.engineRpm*100),throttlePct:Math.round(this.rigTarget.throttle),speedKmh:Math.round(this.groundSpeed*3.6),mach:this.groundSpeed/Q,targetMach:i,altitudeM:Math.round(this.altitudeM),takeoffActive:this.takeoffActive||this.manualRollLiftoff,afterburnerActive:this.rigTarget.afterburner,engineOn:this.rigTarget.engineOn,gearDown:this.rigTarget.gearDown,wheelBrake:this.wheelBrake,canopyLocked:this.isCanopyLocked(),canopyDeg:Math.round(this.canopyCurrentDeg),speedBrakeDeg:Math.round(this.speedBrakeCurrentDeg)})}setPaused(t){this.paused=t,this.audio.setPaused(t),t||(this.lastTime=performance.now())}dispose(){cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.onResize),this.canvas.removeEventListener("wheel",this.onWheelOrtho),this.audio.dispose();for(const t of this.afterburnerFx)t.dispose();this.aeroFx&&this.aeroFx.dispose();for(const t of this.navLightFx)t.haloMat.dispose(),t.coreMat.dispose();this.landingLightFx&&(this.landingLightFx.beamMesh.geometry.dispose(),this.landingLightFx.beamMat.dispose(),this.landingLightFx.haloMat.dispose(),this.landingLightFx.coreMat.dispose()),this.navFlareTex.dispose(),this.runwayTex.dispose(),this.floorMat.dispose(),this.streakGeom.dispose(),this.streakMat.dispose(),this.controls.dispose(),this.renderer.dispose()}}const Rt={top:"./refs/top.png",left:"./refs/left.png",front:"./refs/front.png"};function p(M){const t=document.getElementById(M);if(!t)throw new Error(`找不到必要介面元素 #${M}，請檢查 web/hero.html 結構。`);return t}function He(){const M=p("gl-canvas"),t=p("loading-overlay"),e=p("loading-text"),i=p("stats-badge"),o=p("tech-summary"),l=p("node-tree"),n=p("ref-overlay"),r=p("control-panel"),f=p("panel-toggle"),h=new ze(M);window.addEventListener("message",s=>{s.data&&s.data.type==="ff-tab-active"&&h.setPaused(!s.data.active)});const u=f.querySelector(".handle-arrow");f.addEventListener("click",()=>{const s=r.classList.toggle("collapsed");f.setAttribute("aria-expanded",String(!s)),f.title=s?"展開右側控制面板":"收合右側控制面板",u&&(u.textContent=s?"‹":"›")});const g=Array.from(document.querySelectorAll(".tab-btn")),v=Array.from(document.querySelectorAll(".pane"));for(const s of g)s.addEventListener("click",()=>{const D=s.dataset.tab;for(const F of g)F.classList.toggle("active",F===s);for(const F of v)F.classList.toggle("active",F.dataset.pane===D)});let w=!1,c="persp",x=45,d=100,b=0,T=0;const S=()=>{const s=Rt[c];w&&s?(n.src.endsWith(s.slice(1))||(n.src=s),n.classList.add("visible"),n.style.opacity=String(x/100),n.style.transform=`translate(calc(-50% + ${b}px), calc(-50% + ${T}px)) scale(${d/100})`):(n.classList.remove("visible"),n.style.opacity="0")},R=Array.from(document.querySelectorAll(".hud-views button"));for(const s of R)s.addEventListener("click",()=>{const D=s.dataset.view;c=D;for(const F of R)F.classList.toggle("active",F===s);h.setCameraView(D),S()});const k=p("btn-takeoff"),P=p("btn-brake"),W=p("tel-phase"),m=p("tel-rpm"),A=p("tel-speed"),y=p("btn-engine"),L=p("btn-afterburner"),E=p("btn-audio"),_=p("btn-gear");let G=!1,it=!1,st=!0,z=et.engineOn,O=et.afterburner,j=!0,U=et.gearDown;const Mt=Array.from(document.querySelectorAll(".mach-presets button"));for(const s of Mt)s.addEventListener("click",()=>{const D=Number(s.dataset.mach);Number.isFinite(D)&&h.setTargetMachPreset(D)});P.addEventListener("click",()=>{h.toggleWheelBrake()}),window.addEventListener("keydown",s=>{var F;if(s.repeat||s.ctrlKey||s.altKey||s.metaKey)return;const D=(F=s.target)==null?void 0:F.tagName;D==="INPUT"||D==="TEXTAREA"||D==="SELECT"||s.code==="KeyW"&&h.toggleWheelBrake()});const I=(s,D,F,X)=>{const N=p(s),nt=p(D);return N.addEventListener("input",()=>{const tt=Number(N.value);nt.textContent=`${tt}${F}`,X(tt)}),N},$=I("ctrl-throttle","val-throttle","%",s=>{s>0&&!z&&(z=!0,y.classList.add("on"),y.textContent="運轉中"),h.setRigState({throttle:s})});I("ctrl-volume","val-volume","%",s=>{h.setAudioVolume(s/100)}),k.addEventListener("click",()=>{if(!G&&!it){G=!0,z=!0,O=!0,k.classList.add("running"),k.textContent="■ 復位回停機坪",y.classList.add("on"),y.textContent="運轉中",L.classList.add("on"),L.textContent="點火全開",$.value="100",p("val-throttle").textContent="100%",c="persp";for(const s of R)s.classList.toggle("active",s.dataset.view==="persp");h.startTakeoffSequence()}else G=!1,it=!1,k.classList.remove("running"),k.textContent="▶ 後燃點火起飛",h.abortTakeoff(!0),$.value="0",p("val-throttle").textContent="0%"}),y.addEventListener("click",()=>{if(G&&(G=!1,k.classList.remove("running"),k.textContent="▶ 後燃點火起飛",h.abortTakeoff(!1)),z=!z,y.classList.toggle("on",z),y.textContent=z?"運轉中":"關閉",z){const s=Math.max(26,Number($.value));$.value=String(s),p("val-throttle").textContent=`${s}%`,h.setRigState({engineOn:!0,throttle:s})}else O=!1,L.classList.remove("on"),L.textContent="關閉",$.value="0",p("val-throttle").textContent="0%",h.setRigState({engineOn:!1,afterburner:!1,throttle:0})}),L.addEventListener("click",()=>{O=!O,L.classList.toggle("on",O),L.textContent=O?"點火全開":"關閉",O&&(z=!0,y.classList.add("on"),y.textContent="運轉中",$.value="100",p("val-throttle").textContent="100%"),h.setRigState({afterburner:O})}),E.addEventListener("click",()=>{j=!j,E.classList.toggle("on",j),E.textContent=j?"開啟":"靜音",h.setAudioEnabled(j)}),_.addEventListener("click",()=>{U=!U,_.classList.toggle("on",U),_.textContent=U?"放下":"收起",h.setRigState({gearDown:U})});const at=I("ctrl-canopy","val-canopy","°",s=>h.setRigState({canopyDeg:s})),Pt=I("ctrl-canard","val-canard","°",s=>h.setRigState({canardDeg:s})),Dt=I("ctrl-aileron","val-aileron","°",s=>h.setRigState({aileronDeg:s})),Ft=I("ctrl-flap","val-flap","°",s=>h.setRigState({flapDeg:s})),Bt=I("ctrl-rudder","val-rudder","°",s=>h.setRigState({rudderDeg:s})),ot=I("ctrl-speedbrake","val-speedbrake","°",s=>h.setRigState({speedBrakeDeg:s}));h.onTelemetry(s=>{var tt;const D=s.flightMode==="airborne"?"[空中]":"[地面]",F=s.flightMode==="ground"&&!s.takeoffActive?s.wheelBrake?" · 煞車[W]鎖定":" · 煞車[W]鬆開":"",X=s.flightMode==="airborne"?` → 目標 M${s.targetMach.toFixed(1)}`:"",N=s.altitudeM>5?` · ${s.altitudeM.toLocaleString()} m`:"";W.textContent=`${D} ${s.phaseLabel}${F}${N}${X}`,m.textContent=`${s.rpmPct}%`,A.textContent=s.mach>=.45?`Mach ${s.mach.toFixed(2)} (${s.speedKmh.toLocaleString()})`:String(s.speedKmh);const nt=s.takeoffActive||s.flightMode==="airborne";(s.takeoffActive!==G||s.flightMode==="airborne"!==it)&&(G=s.takeoffActive,it=s.flightMode==="airborne",k.classList.toggle("running",nt),k.textContent=nt?"■ 復位回停機坪":"▶ 後燃點火起飛"),P.disabled=s.flightMode==="airborne",(s.wheelBrake!==st||s.flightMode==="airborne")&&(st=s.wheelBrake,P.classList.toggle("on",s.flightMode==="ground"&&st),P.textContent=s.flightMode==="airborne"?"空中":st?"煞車 W":"鬆煞 W"),document.activeElement!==ot&&Number(ot.value)!==s.speedBrakeDeg&&(ot.value=String(s.speedBrakeDeg),p("val-speedbrake").textContent=`${s.speedBrakeDeg}°`);for(const wt of Mt){const Vt=Number(wt.dataset.mach),Et=s.flightMode==="airborne"&&Math.abs(s.targetMach-Vt)<=.16;wt.classList.toggle("active",Et)}s.engineOn!==z&&(z=s.engineOn,y.classList.toggle("on",z),y.textContent=z?"運轉中":"關閉"),s.afterburnerActive!==O&&(O=s.afterburnerActive,L.classList.toggle("on",O),L.textContent=O?"點火全開":"關閉"),s.gearDown!==U&&(U=s.gearDown,_.classList.toggle("on",U),_.textContent=U?"放下":"收起"),document.activeElement!==$&&Number($.value)!==s.throttlePct&&($.value=String(s.throttlePct),p("val-throttle").textContent=`${s.throttlePct}%`),at.disabled=s.canopyLocked,s.canopyLocked?(at.value="0",p("val-canopy").textContent="0°（飛行鎖定）"):(tt=p("val-canopy").textContent)!=null&&tt.includes("鎖定")&&(p("val-canopy").textContent=`${at.value}°`)}),p("btn-rig-reset").addEventListener("click",()=>{G&&h.abortTakeoff(!0),G=!1,U=!0,z=!1,O=!1,k.classList.remove("running"),k.textContent="▶ 後燃點火起飛",_.classList.add("on"),_.textContent="放下",y.classList.remove("on"),y.textContent="關閉",L.classList.remove("on"),L.textContent="關閉",$.value="0",p("val-throttle").textContent="0%";for(const[s,D]of[[at,"val-canopy"],[Pt,"val-canard"],[Dt,"val-aileron"],[Ft,"val-flap"],[Bt,"val-rudder"],[ot,"val-speedbrake"]])s.value="0",p(D).textContent="0°";h.setRigState({...et})});const ut=p("btn-overlay");ut.addEventListener("click",()=>{if(w=!w,ut.classList.toggle("on",w),ut.textContent=w?"開啟":"關閉",w&&!Rt[c]){c="top",h.setCameraView("top");for(const s of R)s.classList.toggle("active",s.dataset.view==="top")}S()});const _t=I("ctrl-overlay-alpha","val-overlay-alpha","%",s=>{x=s,S()}),Gt=I("ctrl-overlay-scale","val-overlay-scale","%",s=>{d=s,S()}),zt=I("ctrl-overlay-x","val-overlay-x"," px",s=>{b=s,S()}),Ht=I("ctrl-overlay-y","val-overlay-y"," px",s=>{T=s,S()});p("btn-overlay-reset").addEventListener("click",()=>{x=45,d=100,b=0,T=0,_t.value="45",p("val-overlay-alpha").textContent="45%",Gt.value="100",p("val-overlay-scale").textContent="100%",zt.value="0",p("val-overlay-x").textContent="0 px",Ht.value="0",p("val-overlay-y").textContent="0 px",S()});const Z=(s,D,F)=>{const X=p(s);let N=D;X.classList.toggle("on",N),X.textContent=N?"開啟":"關閉",X.addEventListener("click",()=>{N=!N,X.classList.toggle("on",N),X.textContent=N?"開啟":"關閉",F(N)})};Z("btn-wireframe",!1,s=>h.setWireframe(s)),Z("btn-uvcheck",!1,s=>h.setUvCheck(s)),Z("btn-ruler",!1,s=>h.setRulerVisible(s)),Z("btn-pivots",!1,s=>h.setPivotsVisible(s));const yt=p("ctrl-env");yt.addEventListener("change",()=>{h.applyEnvironment(yt.value)}),Z("btn-orbit",!1,s=>h.setAutoOrbit(s)),Z("btn-navlights",!0,s=>h.setNavLightsEnabled(s)),Z("btn-landinglight",!0,s=>h.setLandingLightEnabled(s)),I("ctrl-exposure","val-exposure","",s=>h.setExposure(s)),h.loadModel("./models/firefox_high.glb",s=>{e.textContent=`正在載入 firefox_high.glb… ${s}%`}).then(s=>{t.classList.add("hidden"),i.textContent=`${s.triangles.toLocaleString()} tris · ${s.sizeX.toFixed(2)} × ${s.sizeZ.toFixed(2)} × ${s.sizeY.toFixed(2)} m · ${s.pivotsFound} Pivots`,o.innerHTML=`三角面數：<strong>${s.triangles.toLocaleString()}</strong> tris<br>頂點數：<strong>${s.vertices.toLocaleString()}</strong><br>Mesh / 材質：<strong>${s.meshes}</strong> / <strong>${s.materials}</strong><br>外框（翼展×長×高）：<strong>${s.sizeX.toFixed(2)} × ${s.sizeZ.toFixed(2)} × ${s.sizeY.toFixed(2)} m</strong><br>可動 Pivot 節點：<strong>${s.pivotsFound}</strong><br>座標系：<strong>+Y 上 / 機頭 -Z（Godot 4 一致）</strong>`,l.textContent=s.treeText}).catch(s=>{e.textContent=s instanceof Error?s.message:String(s),e.style.color="#ff7a7a",i.textContent="載入失敗"})}He();
