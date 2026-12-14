/* Novara hero FX v2 (Dec 12 2026) — heavy, professional 3D hero.
   A 3D tooth made of ~8,000 champagne-gold particles assembles out of floating dust, turns in
   real 3D (follows the mouse / device tilt), then breaks into a slow field of 3D gold dust that
   drifts with depth parallax over the photograph. Scroll pulls the camera through the dust.
   Raw WebGL (no library), one draw call, pauses when the hero is off screen or the tab is hidden.
   Off for prefers-reduced-motion. Desktop and mobile (mobile uses fewer particles). */
(function () {
  var W = window, d = document;
  if (W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = d.querySelector('.hero'); if (!hero) return;
  var cv = d.createElement('canvas'); cv.className = 'nfx-canvas'; cv.setAttribute('aria-hidden', 'true');
  var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return;
  var scrim = hero.querySelector('.hero__scrim');
  if (scrim && scrim.nextSibling) hero.insertBefore(cv, scrim.nextSibling); else hero.appendChild(cv);
  hero.classList.add('nfx', 'nfx-intro');

  var mobile = W.matchMedia('(max-width: 900px)').matches;
  var N = mobile ? 4200 : 8200;

  /* ---------- tooth point cloud (molar: rounded crown with four cusps + two tapered roots) ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function sgnPow(v, e) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e); }
  var tooth = new Float32Array(N * 3), dust = new Float32Array(N * 3), seed = new Float32Array(N * 4);
  var crownN = Math.floor(N * 0.68);
  for (var i = 0; i < N; i++) {
    var x, y, z;
    if (i < crownN) {
      var u = Math.acos(rnd(-1, 1)), v = rnd(0, Math.PI * 2);
      var sx = Math.sin(u) * Math.cos(v), sy = Math.cos(u), sz = Math.sin(u) * Math.sin(v);
      x = sgnPow(sx, 0.62) * 1.0; y = sgnPow(sy, 0.8) * 0.62; z = sgnPow(sz, 0.62) * 0.86;
      if (y > 0.15) { // occlusal surface with four cusps and a central fissure
        var c = Math.cos(x * 3.1) * Math.cos(z * 3.4);
        y += 0.16 * c - 0.05 * Math.exp(-x * x * 22) ;
      }
      y += 0.25; // crown sits above the neck
      if (y < -0.05) { x *= 0.9; z *= 0.9; } // gentle waist at the neck
    } else {
      var side = (i % 2) ? 1 : -1, t = Math.pow(Math.random(), 0.8); // 0 = neck, 1 = apex
      var r = 0.34 * (1 - t) + 0.05, a = rnd(0, Math.PI * 2);
      x = side * (0.42 - 0.12 * t) + Math.cos(a) * r + side * 0.08 * Math.sin(t * 2.4);
      z = Math.sin(a) * r * 0.85;
      y = -0.2 - t * 1.55;
    }
    tooth[i * 3] = x * 1.05; tooth[i * 3 + 1] = y * 1.05 + 0.32; tooth[i * 3 + 2] = z * 1.05;
    // dust field: wide, deep volume in front of the photo
    dust[i * 3] = rnd(-7.5, 7.5); dust[i * 3 + 1] = rnd(-4.5, 4.5); dust[i * 3 + 2] = rnd(-7, 3.2);
    seed[i * 4] = Math.random(); seed[i * 4 + 1] = Math.random(); seed[i * 4 + 2] = Math.random(); seed[i * 4 + 3] = rnd(0.55, 1.35);
  }

  var VS = [
    'attribute vec3 aT;attribute vec3 aD;attribute vec4 aS;',
    'uniform float uForm,uTime,uAsp,uPx,uScroll,uMob,uSc;uniform vec2 uRot,uOff;',
    'varying float vA;varying float vG;',
    'mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}',
    'mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}',
    'void main(){',
    ' float tm=uTime;',
    // tooth position: slow turn + mouse rotation
    ' vec3 t=ry(tm*.35+uRot.x)*rx(-.22+uRot.y)*aT;',
    ' t+=vec3(sin(tm*1.3+aS.x*40.)*.012,cos(tm*1.1+aS.y*40.)*.012,0.);',
    ' t=t*1.18*uSc+vec3(uOff,0.);',
    // dust: slow 3D drift with gentle swirl
    ' vec3 q=aD;q.x+=sin(tm*.16*aS.w+aS.x*6.283)*.55;',
    ' q.y=mod(aD.y+tm*.07*aS.w+cos(tm*.12*aS.w+aS.z*6.283)*.45+4.5,9.)-4.5;',
    ' q.xy+=uRot*vec2(1.6,1.2)*(q.z+7.)/10.;',
    ' q.z+=uScroll*6.;',
    // staggered morph between tooth and dust
    ' float st=clamp(uForm*1.35-aS.x*.35,0.,1.);float e=st*st*(3.-2.*st);',
    ' vec3 p=mix(q,t,e);',
    ' float burst=sin(e*3.14159)*(.9+aS.z);p+=normalize(aD+.001)*burst*.35;',
    // camera
    ' vec3 cam=p-vec3(0.,0.,6.2);float zf=-cam.z;',
    ' vec2 sp=vec2(cam.x/uAsp,cam.y)*(2.25/zf);',
    ' gl_Position=vec4(sp,0.,1.);',
    ' float sz=(e>.5?2.3:3.5)*aS.w*uPx*(6.2/zf)*(uMob>.5?1.15:1.);',
    ' gl_PointSize=max(sz,1.);',
    ' float fog=clamp(1.-(zf-2.)/12.,0.,1.);',
    ' float tw=.62+.38*sin(tm*(1.5+aS.y*2.)+aS.x*30.);',
    ' vA=mix(.98*fog*tw,.95,e);',
    ' vG=e;',
    '}'].join('\n');
  var FS = [
    'precision mediump float;varying float vA;varying float vG;uniform float uFade;',
    'void main(){vec2 c=gl_PointCoord-.5;float r=length(c);if(r>.5)discard;',
    ' float core=smoothstep(.5,.0,r);float g=pow(core,mix(2.2,1.4,vG));',
    ' vec3 col=mix(vec3(1.,.86,.62),vec3(1.,.95,.84),g);',
    ' float a=g*vA*uFade;gl_FragColor=vec4(col*a,a);}'].join('\n');

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); hero.classList.remove('nfx', 'nfx-intro'); return; }
  gl.useProgram(pr);
  function attr(name, arr, size) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); var l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); }
  attr('aT', tooth, 3); attr('aD', dust, 3); attr('aS', seed, 4);
  var U = {}; ['uForm', 'uTime', 'uAsp', 'uPx', 'uScroll', 'uMob', 'uRot', 'uOff', 'uFade', 'uSc'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
  gl.uniform1f(U.uMob, mobile ? 1 : 0); gl.uniform1f(U.uSc, mobile ? 0.62 : 1.0);

  var dpr = Math.min(W.devicePixelRatio || 1, mobile ? 1.6 : 1.75), asp = 1;
  function size() {
    var r = hero.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); gl.viewport(0, 0, cv.width, cv.height);
    asp = w / h; gl.uniform1f(U.uAsp, asp); gl.uniform1f(U.uPx, dpr * (mobile ? 1.0 : 1.15));
    // where the tooth stands: right of the headline on desktop, upper middle on phones
    if (mobile) gl.uniform2f(U.uOff, 0.0, 0.62); else gl.uniform2f(U.uOff, Math.min(2.6, asp * 1.25), 0.15);
  }
  size(); W.addEventListener('resize', size);

  /* ---------- interaction ---------- */
  var mx = 0, my = 0, cx = 0, cy = 0;
  hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - .5) * 2; my = ((e.clientY - r.top) / r.height - .5) * 2; });
  hero.addEventListener('pointerleave', function () { mx = 0; my = 0; });
  W.addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; mx = Math.max(-1, Math.min(1, e.gamma / 30)); my = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); }, { passive: true });

  /* ---------- timeline: dust → tooth (assemble) → hold & turn → back to dust (reveal photo) ---------- */
  var t0 = performance.now(), form = 0, visible = true, raf = 0, last = t0, revealed = false;
  function formAt(s) {
    if (s < 0.35) return 0;
    if (s < 2.6) { var k = (s - 0.35) / 2.25; return k * k * (3 - 2 * k); }
    if (s < 5.2) return 1;
    if (s < 7.4) { var j = (s - 5.2) / 2.2; return 1 - j * j * (3 - 2 * j); }
    return 0;
  }
  function frame(now) {
    raf = 0; if (!visible) return;
    var s = (now - t0) / 1000;
    form = formAt(s);
    if (!revealed && s > 5.0) { revealed = true; hero.classList.remove('nfx-intro'); }
    cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
    var r = hero.getBoundingClientRect(), sc = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
    gl.uniform1f(U.uForm, form); gl.uniform1f(U.uTime, s); gl.uniform1f(U.uScroll, sc);
    gl.uniform2f(U.uRot, cx * 0.7, cy * 0.35);
    gl.uniform1f(U.uFade, Math.min(1, s / 0.6) * (1 - sc * 0.6));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, N);
    last = now; raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && visible && !d.hidden) raf = requestAnimationFrame(frame); }
  if ('IntersectionObserver' in W) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(hero);
  d.addEventListener('visibilitychange', function () { if (!d.hidden) start(); });
  // replay the assembly when the visitor clicks the empty area of the hero (not links/buttons)
  hero.addEventListener('click', function (e) { if (e.target.closest('a,button,input,select,textarea,aside')) return; if ((performance.now() - t0) / 1000 > 7.4) { t0 = performance.now(); revealed = false; hero.classList.add('nfx-intro'); } });
  // safety: never keep the photo dimmed
  setTimeout(function () { hero.classList.remove('nfx-intro'); }, 6500);
  start();
})();
