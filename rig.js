/* AsciiRig – leuchtende Wesen aus frei gesetzten Zeichen auf dunklem Grund.
 *
 * Anders als das Zeichenraster von ascii.js sitzt hier jedes Zeichen genau auf der Form: Es liegt auf einem Knochen, dreht sich mit
 * und wird vom Licht getroffen. Die Zeichen selbst rechnet die Grafikkarte, JavaScript bewegt nur die Knochen.
 *
 * Trimmed for Pusteblume from AsciiLive (https://github.com/samet04/AsciiLive), CC BY-NC-SA 4.0.
 */
(function () {
  "use strict";
  const AW = window.AsciiLive, { sin, cos, hypot, min, max, PI, abs, sqrt, floor, ceil, atan2 } = Math;
  const CH = " .:-=+*#%@&8$WMB0OQXHNKEAZSVTLCUJxoeanszcvilr/\\|()[]{}<>_~^'\"`,;!?1234567890jkhdbpqgmwtufyRPDGFIY";
  const HOT = "#%@&8$WMB0QXHNK", MID = "*+=xoeanszcvXZ8%#", THIN = ".:-=+~';,", idx = {}; [...CH].forEach((c, i) => (idx[c] = i));
  const COLS = 12, CELL = 64;

  const VS = `layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 g; layout(location=3) in vec4 c; layout(location=4) in vec4 l;
    uniform highp sampler2D uBones; uniform vec4 uView; uniform float uTime,uSolid,uScale,uMirror; uniform vec3 uSun,uWind; out vec2 vU; out vec4 vC; flat out float vCh;
    float h(float n){ return fract(sin(n*91.3458)*47453.5453); }
    void main(){ vec2 p, X=vec2(1.0,0.0); vec3 col=c.rgb; float al=c.a, dep=0.999, sz=g.y, sx=1.0, rot=g.z, ch=g.x, tw=h(g.w+floor(uTime*(1.5+3.0*h(g.w))+g.w*7.0)); if(g.w<0.0) tw=0.55; vec3 add=vec3(0.0);
      if(a.w>=0.0){ int b=int(a.w+0.5); vec4 A=texelFetch(uBones,ivec2(0,b),0), B=texelFetch(uBones,ivec2(1,b),0), K=texelFetch(uBones,ivec2(2,b),0); dep=B.z;
        if(K.w>=0.0){ vec2 d=A.zw-A.xy; float L=length(d); d=L>1e-3?d/L:vec2(1.0,0.0); vec2 n=vec2(-d.y,d.x); float r=mix(B.x,B.y,a.x), w=sqrt(max(0.0,1.0-a.z*a.z)); p=mix(A.xy,A.zw,a.x)+d*a.z*r+n*a.y*w*r; X=d;
          vec3 N=normalize(vec3(n*a.y*w+d*a.z,0.25+sqrt(max(0.0,1.0-a.y*a.y*w*w-a.z*a.z)))); float f=max(dot(N,uSun),0.0), s=pow(f,mix(5.0,16.0,K.w)), seam=smoothstep(0.0,0.16,a.x+max(0.0,-a.z))*smoothstep(1.0,0.86,a.x-max(0.0,a.z)); float rim=pow(abs(a.y),5.0)*0.55; col*=K.rgb*(0.16+1.25*f*f+rim)*(0.22+0.78*seam); add=(K.rgb*0.45+0.55)*s*seam*(0.5+2.1*K.w); al*=B.w; }
        else { X=A.zw; float len=length(X); p=A.xy+A.zw*a.x+B.xy*a.y; vec2 Yv=B.xy; sx=clamp(abs(X.x*Yv.y-X.y*Yv.x)/max(1.0,dot(Yv,Yv)),0.12,1.2); X=normalize(Yv*vec2(1.0,1.0)); X=vec2(X.y,-X.x); col*=K.rgb; al*=B.w; sz*=1.0; } }
      else { p=a.xy; if(a.z>0.0){ float w=a.z; p.x+=(sin(uTime*0.9+p.y*0.004+g.w*0.3)*0.6+sin(uTime*2.1+p.x*0.02+g.w))*w*uWind.x+uWind.y*w*3.0; p.y+=sin(uTime*1.3+p.x*0.013)*w*0.35*uWind.x; } dep=-a.w-1.0; if(dep<=0.0) dep=0.999; if(uSolid>0.5) sz*=1.12; }
      if(l.y>0.0){ float age=uTime-l.x, gr=1.0-exp(-age*l.w); if(l.z>gr*1.03||age<0.0||age>l.y) al=0.0; else { al*=smoothstep(l.y,l.y*0.72,age); add+=(col*0.6+0.4)*exp(-age*1.4)*0.9; al*=0.70+0.75*exp(-age*0.45)+0.18*sin(age*4.0-l.z*18.0); } }
      if(uMirror>0.0){ p.y=uMirror+(uMirror-p.y)*0.46; float e=(p.y-uMirror); sz*=0.8; p.x+=sin(e*0.09-uTime*1.7+p.x*0.006)*(1.5+e*0.035)+sin(e*0.31+uTime*2.3)*1.2; al*=0.50*exp(-e*0.0042)*(0.55+0.45*sin(e*0.24-uTime*1.4+p.x*0.01)); if(e<1.0) al=0.0; dep=0.999; }
      if(tw>0.93&&a.w>=0.0) ch=floor(h(g.w+floor(uTime*4.0))*70.0)+3.0; vC=vec4((col+add)*al*(0.80+0.36*tw),al); vCh=ch; float cr=cos(rot), sr=sin(rot); vec2 o=q*sz*uScale*(uSolid>0.5?1.18:1.0); o=vec2(o.x*cr-o.y*sr,o.x*sr+o.y*cr); o.x*=sx; o=X*o.x+vec2(-X.y,X.x)*o.y; vU=q+0.5; if(al<=0.003) p=vec2(-9999.0);
      vec2 P=(p+o)*uView.xy; gl_Position=vec4(P.x*2.0-1.0,1.0-P.y*2.0,dep*2.0-1.0,1.0); }`;
  const FS = `in vec2 vU; in vec4 vC; flat in float vCh; uniform sampler2D uAtlas; uniform float uSolid; uniform vec3 uBg; out vec4 o; void main(){ if(uSolid>0.5){ o=vec4(uBg*0.8+min(vC.rgb,1.0)*0.030,1.0); return; } vec2 c=vec2(mod(vCh,${COLS}.0),floor(vCh/${COLS}.0)); float m=texture(uAtlas,(c+clamp(vU,0.02,0.98))/vec2(${COLS}.0,${COLS}.0)).r; o=vec4(vC.rgb*m,1.0); }`;
  const QV = "layout(location=0) in vec2 v; out vec2 q; void main(){ q=v*0.5+0.5; gl_Position=vec4(v,0.0,1.0); }";
  const BGF = `in vec2 q; out vec4 o; uniform sampler2D uCode; uniform vec3 uBg,uTint; uniform vec4 uSpot[3]; uniform float uTime,uAsp,uCodeA; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec2 p=vec2(q.x*uAsp,1.0-q.y); float v=1.0-0.55*length((q-0.5)*vec2(1.1,1.2)); vec3 c=uBg*v*0.7+uTint*0.016*vn(p*2.0+uTime*0.02); float lit=0.0, near=0.0; for(int i=0;i<3;i++){ vec2 d=p-uSpot[i].xy; float e=exp(-dot(d,d)/(uSpot[i].z*uSpot[i].z)); lit+=e*uSpot[i].w; near+=exp(-dot(d,d)/(uSpot[i].z*uSpot[i].z*4.0))*uSpot[i].w; } c+=uTint*0.030*near;
      if(uCodeA>0.0){ vec4 k=texture(uCode,vec2(q.x,1.0-q.y)); float block=smoothstep(0.35,0.75,vn(vec2(floor(p.x*2.6)*3.1,floor(p.y*5.0)*0.35)+uTime*0.05)); c+=mix(uTint*0.75+0.08,k.rgb,clamp(lit*1.2,0.0,1.0))*k.a*uCodeA*(0.04+0.15*block+0.40*lit); } o=vec4(c,1.0); }`;
  const DOWN = "in vec2 q; out vec4 o; uniform sampler2D uT; uniform vec2 uP; uniform float uCut; void main(){ vec3 c=texture(uT,q).rgb*4.0+texture(uT,q+uP*vec2(1,1)).rgb+texture(uT,q+uP*vec2(-1,1)).rgb+texture(uT,q+uP*vec2(1,-1)).rgb+texture(uT,q+uP*vec2(-1,-1)).rgb; c/=8.0; if(uCut>0.0) c*=smoothstep(uCut*0.4,uCut*1.6,max(c.r,max(c.g,c.b))); o=vec4(c,1.0); }";
  const UP = "in vec2 q; out vec4 o; uniform sampler2D uT; uniform vec2 uP; uniform float uK; void main(){ vec3 c=(texture(uT,q+uP*vec2(2,0)).rgb+texture(uT,q-uP*vec2(2,0)).rgb+texture(uT,q+uP*vec2(0,2)).rgb+texture(uT,q-uP*vec2(0,2)).rgb+2.0*(texture(uT,q+uP).rgb+texture(uT,q-uP).rgb+texture(uT,q+uP*vec2(1,-1)).rgb+texture(uT,q+uP*vec2(-1,1)).rgb))/12.0; o=vec4(c*uK,1.0); }";
  const FIN = "in vec2 q; out vec4 o; uniform sampler2D uT,uB; uniform float uGlow,uTime; uniform vec4 uTheme; uniform vec3 uFxA,uFxB; float hx(float n){ return fract(sin(n*91.7)*43758.5); } vec3 at(vec2 p){ return texture(uT,p).rgb+texture(uB,p).rgb*uGlow; } void main(){ vec2 p=q, e=q*2.0-1.0; if(uFxA.y>0.0){ e*=1.0+uFxA.y*0.10*dot(e.yx,e.yx)+uFxA.y*0.02; p=e*0.5+0.5; } if(uFxB.z>0.0){ float tk=floor(uTime*9.0), ro=floor(p.y*38.0), on=step(1.0-uFxB.z*0.30,hx(tk*1.7))*step(0.72,hx(ro+tk*3.1)); p.x+=on*(hx(ro*2.3+tk)-0.5)*0.10*uFxB.z; } vec3 c=at(p); if(uFxA.z>0.0||uFxB.z>0.0){ float d=(uFxA.z*0.0045+uFxB.z*0.001)*(0.4+length(e)); c.r=at(p+vec2(d,0.0)).r; c.b=at(p-vec2(d,0.0)).b; } float m=max(c.r,max(c.g,c.b)); if(m>1.0) c=mix(c/m,vec3(1.0),min(1.0,(m-1.0)*0.42)); if(uTheme.w>0.5){ float l=pow(dot(c,vec3(0.35,0.5,0.15)),0.85); c=l<0.62?uTheme.rgb*pow(l/0.62,0.95):mix(uTheme.rgb,vec3(1.0),(l-0.62)/0.38*0.72); } if(uFxA.x>0.0) c*=1.0-uFxA.x*0.55*step(1.5,mod(gl_FragCoord.y,3.0)); if(uFxB.x>0.0) c*=1.0-uFxB.x*smoothstep(0.35,1.45,length(e)); if(uFxB.y>0.0) c+=(hx(dot(gl_FragCoord.xy,vec2(0.137,0.713))+fract(uTime)*7.0)-0.5)*uFxB.y*0.22; if(p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0) c=vec3(0.0); float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))); o=vec4(c+(d-0.5)/255.0,1.0); }";

  let ctx = null; // eine Fläche, auch wenn sich die Fenstergröße ändert
  function make() {
    if (ctx) return ctx; const canvas = document.createElement("canvas"); canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none;";
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance", preserveDrawingBuffer: /[?&](preview|clip)=1/.test(location.search) }); if (!gl) return null;
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); setTimeout(() => location.reload(), 2500); });
    const half = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"); gl.getExtension("OES_texture_float_linear");
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, "#version 300 es\nprecision highp float; precision highp int;\n" + src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error("AsciiRig: " + gl.getShaderInfoLog(o)); return o; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error("AsciiRig: " + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = [gl.getUniformLocation(p, a.name), a.type]; }
      return (vals) => { gl.useProgram(p); for (const k in vals) { const q = u[k]; if (!q) continue; const w = vals[k]; if (q[1] === gl.FLOAT) gl.uniform1f(q[0], w); else if (q[1] === gl.FLOAT_VEC2) gl.uniform2fv(q[0], w); else if (q[1] === gl.FLOAT_VEC3) gl.uniform3fv(q[0], w); else if (q[1] === gl.FLOAT_VEC4) gl.uniform4fv(q[0], w); else gl.uniform1i(q[0], w); } }; };
    const tex = (o) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, o || gl.LINEAR], [gl.TEXTURE_MAG_FILTER, o || gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
    // Zeichenvorrat als Textur
    const c = document.createElement("canvas"); c.width = c.height = COLS * CELL; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold " + CELL * 0.86 + 'px "Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace'; [...CH].forEach((z, i) => g.fillText(z, (i % COLS + 0.5) * CELL, (floor(i / COLS) + 0.53) * CELL));
    const soft = COLS * COLS - 1, sx = (COLS - 0.5) * CELL, gr = g.createRadialGradient(sx, sx, 0, sx, sx, CELL * 0.48); gr.addColorStop(0, "#777"); gr.addColorStop(0.35, "#2c2c2c"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect((COLS - 1) * CELL, (COLS - 1) * CELL, CELL, CELL); g.fillStyle = "#fff";
    const atlas = tex(), upload = () => { gl.bindTexture(gl.TEXTURE_2D, atlas); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); }; upload(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    let used = CH.length; const glyph = (z) => { if (idx[z] != null) return idx[z]; if (used >= soft) return idx["?"]; const i = used++; g.fillText(z, (i % COLS + 0.5) * CELL, (floor(i / COLS) + 0.53) * CELL); upload(); return (idx[z] = i); };
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5]), gl.STATIC_DRAW);
    const full = gl.createVertexArray(); gl.bindVertexArray(full); const fb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    const bones = tex(gl.NEAREST); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 3, 1024);
    return (ctx = { canvas, soft, glyph, gl, half, tex, atlas, quad, full, bones, code: tex(), P: { glyph: prog(VS, FS), bg: prog(QV, BGF), down: prog(QV, DOWN), up: prog(QV, UP), fin: prog(QV, FIN) }, W: 0, H: 0 });
  }

  /** Puffer für Zeichen: 16 Zahlen pro Stück (a, g, c, l) */
  function pool(gl, cap, quad) {
    const data = new Float32Array(cap * 16), vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i + 1, 1); } gl.bindVertexArray(null);
    const o = { n: 0, at: 0, cap, d0: 1e9, d1: -1, put(i, ...v) { data.set(v, i * 16); o.d0 = min(o.d0, i); o.d1 = max(o.d1, i); }, add(...v) { if (o.n < cap) o.put(o.n++, ...v); },
      /** schneller Weg für lose Zeichen mit Tiefe (ohne Knochen) */
      raw(x, y, dep, ch, size, rot, r, g, b, a) { if (o.n >= cap) return; const i = o.n++, k = i * 16; data[k] = x; data[k + 1] = y; data[k + 2] = 0; data[k + 3] = -1 - dep; data[k + 4] = ch; data[k + 5] = size; data[k + 6] = rot; data[k + 7] = -1; data[k + 8] = r; data[k + 9] = g; data[k + 10] = b; data[k + 11] = a; data[k + 12] = data[k + 13] = data[k + 14] = data[k + 15] = 0; if (i < o.d0) o.d0 = i; if (i > o.d1) o.d1 = i; }, ring(...v) { o.put(o.at, ...v); o.at = (o.at + 1) % cap; o.n = max(o.n, o.at || cap); },
      draw() { if (!o.n) return; gl.bindVertexArray(vao); if (o.d1 >= o.d0) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, o.d0 * 64, data.subarray(o.d0 * 16, (o.d1 + 1) * 16)); o.d0 = 1e9; o.d1 = -1; } gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, o.n); } };
    return o;
  }

  window.AsciiRig = function (s, opt) {
    opt = opt || {}; const C = make(); if (!C) return { ok: false }; const { gl } = C, hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255), rnd = AW.rng(opt.seed || 5);
    if (!C.canvas.parentNode) document.body.appendChild(C.canvas);
    const dpr = min(window.devicePixelRatio || 1, 1440 / innerHeight), W = max(16, Math.round(innerWidth * dpr)), H = max(16, Math.round(innerHeight * dpr)), WU = 1000 * innerWidth / innerHeight, small = (s.preview ? 1.35 : 1) * AW.clamp((+s.props.fontSize || 16) / 16, 0.7, 1.6); C.canvas.width = W; C.canvas.height = H;
    const bg = hex(opt.bg || "#03060f"), tint = hex(opt.tint || "#2a5cff");
    // Bild mit Tiefe, dazu fünf verkleinerte Stufen für das Leuchten
    for (const f of C.fbos || []) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); if (f.z) gl.deleteRenderbuffer(f.z); }
    const target = (w, h, z) => { const t = C.tex(); gl.texStorage2D(gl.TEXTURE_2D, 1, C.half ? gl.RGBA16F : gl.RGBA8, w, h); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let r = null; if (z) { r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); } return { t, f, z: r, w, h }; };
    const scene = target(W, H, true), mips = []; for (let i = 1; i <= 6; i++) { const w = W >> i, h = H >> i; if (w < 4 || h < 4) break; mips.push(target(w, h)); } C.fbos = [scene, ...mips];
    for (const p of C.pools || []) p.n = 0; if (!C.pools) C.pools = [pool(gl, opt.body || 26000, C.quad), pool(gl, opt.freeMax || 2600, C.quad), pool(gl, opt.lineMax || 9000, C.quad), pool(gl, opt.still || 26000, C.quad), pool(gl, opt.backMax || 16, C.quad)];
    const [body, free, lines, still, back] = C.pools; lines.at = 0;
    const B = new Float32Array(1024 * 12); let nb = 0, built = 0, T = 0, view = null; const pick = (set) => idx[set[(rnd() * set.length) | 0]];

    // Background text from text.js: each paragraph is drawn once, at its own place.
    const textLayer = (list) => {
      const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), fs = max(11 * dpr, (window.TEXT_SIZE || 18) * H / 1000), lh = fs * 1.45, tall = W < H;
      g.font = fs + 'px "Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace'; g.textBaseline = "top"; g.fillStyle = "#cfe0ff";
      let next = H * 0.03;
      for (const p of list) {
        // Upright phone screens are too narrow for the positions, so stack the paragraphs instead
        const x = tall ? W * 0.06 : W * p.x / 100, max_w = tall ? W * 0.88 : W * p.width / 100; let y = tall ? next : H * p.y / 100;
        for (const part of p.text.trim().split("\n")) { let line = ""; for (const w of part.split(/\s+/)) { const t = line ? line + " " + w : w; if (line && g.measureText(t).width > max_w) { g.fillText(line, x, y, max_w); y += lh; line = w; } else line = t; } g.fillText(line, x, y, max_w); y += lh; }
        next = y + lh * 0.8;
      }
      gl.bindTexture(gl.TEXTURE_2D, C.code); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); R.code = 1;
    };
    const R = { ok: true, W: WU, H: 1000, rnd, code: 0, soft: C.soft, glyph: C.glyph, small, spots: [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]], sun: [-0.42, -0.50, 0.76], wind: [1, 0, 0], idx, HOT, MID, THIN,
      /** Maus in Einheiten. s.mouse zählt Gerätepixel, innerHeight dagegen CSS-Pixel: bei Windows-Skalierung über 100 % ist das nicht dasselbe */
      mouse() { const k = 1000 / (innerHeight * (s.preview ? 1 : window.devicePixelRatio || 1)); return [s.mouse.px * k, s.mouse.py * k]; },
      begin(t) { T = t; nb = 0; free.n = 0; back.n = 0; if (opt.loose) body.n = 0; },
      free(x, y, size, rot, ch, r, g, b, a) { free.raw(x, y, 0, typeof ch === "string" ? idx[ch] : ch, size * small, rot, r, g, b, a); },
      /** Festes Zeichen (Landschaft); weight = wie stark der Wind es bewegt */
      still(x, y, size, rot, ch, r, g, b, a, weight, depth) { still.add(x, y, weight || 0, -1 - (depth || 0), typeof ch === "string" ? idx[ch] : ch, size * small, rot, rnd() * 97, r, g, b, a, 0, 0, 0, 0); },
      pick,
      end() {
        const fx = (k) => AW.clamp(+s.props[k] || 0, 0, 1), glow = max(0, +s.props.glow || 0), base = { uView: [1 / WU, 1 / 1000, 0, 0], uTime: T, uScale: opt.scale || 1, uSun: R.sun, uWind: R.wind, uBones: 1, uAtlas: 0, uBg: bg, uMirror: 0 }, pass = (f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); };
        gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, C.bones); if (nb) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, nb, gl.RGBA, gl.FLOAT, B.subarray(0, nb * 12));
        pass(scene.f, W, H); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, C.code); C.P.bg({ uCode: 0, uBg: bg, uTint: tint, uTime: T, uAsp: WU / 1000, uCodeA: R.code * (opt.codeAlpha == null ? 1 : opt.codeAlpha), uSpot: new Float32Array(R.spots.flatMap((q) => [q[0] / 1000, q[1] / 1000, q[2] / 1000, q[3]])) }); gl.bindVertexArray(C.full); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindTexture(gl.TEXTURE_2D, C.atlas); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
        if (R.mirror) { C.P.glyph({ ...base, uSolid: 0, uMirror: R.mirror }); still.draw(); back.draw(); free.draw(); }
        C.P.glyph({ ...base, uSolid: 0 }); back.draw(); lines.draw(); still.draw();
        if (body.n) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); C.P.glyph({ ...base, uSolid: 1 }); body.draw(); gl.depthMask(false); gl.enable(gl.BLEND); C.P.glyph({ ...base, uSolid: 0 }); body.draw(); gl.disable(gl.DEPTH_TEST); } else C.P.glyph({ ...base, uSolid: 0 });
        free.draw(); gl.disable(gl.BLEND); gl.bindVertexArray(C.full);
        let src = scene; mips.forEach((m, i) => { pass(m.f, m.w, m.h); gl.bindTexture(gl.TEXTURE_2D, src.t); C.P.down({ uT: 0, uP: [1 / src.w, 1 / src.h], uCut: i ? 0 : 0.22 }); gl.drawArrays(gl.TRIANGLES, 0, 3); src = m; });
        gl.enable(gl.BLEND); for (let i = mips.length - 1; i > 0; i--) { const m = mips[i - 1]; pass(m.f, m.w, m.h); gl.bindTexture(gl.TEXTURE_2D, mips[i].t); C.P.up({ uT: 0, uP: [0.5 / mips[i].w, 0.5 / mips[i].h], uK: 0.82 }); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.BLEND);
        pass(null, W, H); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mips[0].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene.t); const th = AW.theme && (AW.themes[AW.theme] || AW.theme); C.P.fin({ uT: 0, uB: 1, uGlow: glow * 2.3, uTime: T % 1000, uFxA: [fx("fxScan"), fx("fxCurve"), fx("fxChroma")], uFxB: [fx("fxVignette"), fx("fxGrain"), fx("fxGlitch")], uTheme: th ? [...hex(th), 1] : [0, 0, 0, 0] }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
        const pet = !!AW.pet; if (pet !== C.pet) { C.pet = pet; C.canvas.style.mixBlendMode = pet ? "screen" : ""; }
      },
    };
    AW._shot = C.canvas;
    if (s.props.code !== false && window.PARAGRAPHS) textLayer(window.PARAGRAPHS);
    return R;
  };
})();
