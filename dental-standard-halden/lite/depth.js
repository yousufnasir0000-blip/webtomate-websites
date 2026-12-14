/* Living-photo hero: WebGL depth parallax from a depth map (desktop only). <script src="depth.js" data-img="..jpg" data-depth="..jpg"> */
(function () {
  var d = document, W = window, me = d.currentScript || d.querySelector('script[src*="depth.js"]');
  if (!me || !W.matchMedia('(min-width: 901px)').matches || W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = d.querySelector('.hero'), pic = hero && hero.querySelector('.hero__media'); if (!pic) return;
  var cv = d.createElement('canvas'); cv.className = 'cn-depth'; cv.setAttribute('aria-hidden', 'true');
  var gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) return;
  pic.parentNode.insertBefore(cv, pic.nextSibling);
  var pz = getComputedStyle(pic); cv.style.zIndex = pz.zIndex === 'auto' ? '0' : pz.zIndex;
  var vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
  var fs = 'precision mediump float;varying vec2 v;uniform sampler2D img,dep;uniform vec2 m,sc,of;uniform float t;' +
    'void main(){vec2 uv=v*sc+of;float z=texture2D(dep,uv).r;vec2 o=m*(z-.35)*.032;' +
    'vec2 u2=uv-o;float z2=texture2D(dep,u2).r;u2=uv-m*(z2-.35)*.032;' +
    'vec3 c=texture2D(img,u2).rgb;float sw=smoothstep(.0,.9,1.-abs(v.x-(.15+.7*(.5+.5*sin(t*.25))))*2.2)*.06*z2;' +
    'gl_FragColor=vec4(c+sw*vec3(1.,.93,.8),1.);}';
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  var U = function (n) { return gl.getUniformLocation(pr, n); };
  var loaded = 0, iw = 1920, ih = 1080;
  function tex(unit, src, cb) {
    var im = new Image(); im.decoding = 'async';
    im.onload = function () { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); cb && cb(im); if (++loaded === 2) start(); };
    im.src = src;
  }
  gl.uniform1i(U('img'), 0); gl.uniform1i(U('dep'), 1);
  tex(0, me.getAttribute('data-img'), function (im) { iw = im.naturalWidth; ih = im.naturalHeight; });
  tex(1, me.getAttribute('data-depth'));
  var mx = 0, my = 0, tx = 0, ty = 0, t0 = performance.now(), visible = true;
  addEventListener('mousemove', function (e) { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; });
  if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(hero);
  function size() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(1.5, W.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); gl.viewport(0, 0, cv.width, cv.height);
    var ca = r.width / r.height, ia = iw / ih, sx = 1, sy = 1;
    if (ca > ia) sy = ia / ca; else sx = ca / ia;
    sx *= .94; sy *= .94; /* small overscan so the edges never show */
    gl.uniform2f(U('sc'), sx, sy); gl.uniform2f(U('of'), (1 - sx) / 2, (1 - sy) / 2);
  }
  function start() {
    size(); addEventListener('resize', size);
    gl.uniform2f(U('m'), 0, 0); gl.uniform1f(U('t'), 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    /* safety: only show the canvas if WebGL really drew the photo */
    var px = new Uint8Array(4); gl.readPixels(cv.width >> 1, cv.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (gl.getError() || (px[0] + px[1] + px[2]) < 15) { cv.remove(); return; }
    cv.classList.add('on'); requestAnimationFrame(loop);
  }
  cv.addEventListener('webglcontextlost', function () { cv.remove(); });
  function loop(now) {
    requestAnimationFrame(loop); if (!visible) return;
    var t = (now - t0) / 1000;
    var ax = tx + Math.sin(t * .45) * .35, ay = ty + Math.cos(t * .37) * .25;
    mx += (ax - mx) * .05; my += (ay - my) * .05;
    gl.uniform2f(U('m'), mx, my); gl.uniform1f(U('t'), t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
})();
