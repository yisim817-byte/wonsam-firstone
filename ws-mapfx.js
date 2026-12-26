/* ws-mapfx.js v2 — 시간 하나(t)로 움직이는 코드 그래픽. (v1과 같은 사용법 + 'vbz' 추가)
   - 요소에 data-fx(종류) · data-s(시작 초) · data-d(길이 초) · data-e(가속: out|io|lin|back)
   - 화면에 30% 들어오면 한 번 재생. 동작 줄이기 설정이면 끝 화면만 보여 준다.
   - 자바스크립트가 없으면 아무 스타일도 걸리지 않으므로 글과 그림이 그대로 보인다.
   - vbz : viewBox 를 배율(로그) 기준으로 확대한다. 광역 → 산업단지처럼 10배 넘는 확대에 쓴다.
   - window.WSFX.scenes[i].seek(t) : 캡처·검사용 결정적 재생 */
(function () {
  var EASE = {
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    io: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    lin: function (t) { return t; },
    back: function (t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function num(el, k, d) { var v = el.getAttribute(k); return v === null ? d : parseFloat(v); }
  function prog(el, t) {
    var s = num(el, 'data-s', 0), d = num(el, 'data-d', 1);
    return EASE[el.getAttribute('data-e') || 'out'](clamp((t - s) / d));
  }
  function lerp(a, b, p) { return a + (b - a) * p; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function Scene(root) {
    var self = this;
    self.root = root;
    self.dur = num(root, 'data-dur', 8);
    self.items = [].slice.call(root.querySelectorAll('[data-fx]'));
    if (root.hasAttribute('data-fx')) self.items.unshift(root);
    self.items.forEach(function (el) {
      var k = el.getAttribute('data-fx');
      if (k === 'draw') { el.setAttribute('pathLength', '1'); el.style.strokeDasharray = '1 1'; }
      if (k === 'walk') { el._p = root.querySelector(el.getAttribute('data-path')); el._L = el._p.getTotalLength(); }
      if (k === 'vb' || k === 'vbz') {
        el._a = el.getAttribute('data-from').split(/\s+/).map(Number);
        el._b = el.getAttribute('data-to').split(/\s+/).map(Number);
      }
    });
    self.raf = 0;
  }
  Scene.prototype.seek = function (t) {
    this.t = t;
    this.items.forEach(function (el) {
      var k = el.getAttribute('data-fx'), p = prog(el, t), s = num(el, 'data-s', 0);
      switch (k) {
        case 'draw': el.style.strokeDashoffset = String(1 - p); break;
        case 'fade': el.style.opacity = p; break;
        case 'out': el.style.opacity = 1 - p; break;
        case 'rise': el.style.opacity = p; el.style.transform = 'translateY(' + ((1 - p) * 18).toFixed(1) + 'px)'; break;
        case 'pop':
          el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
          el.style.opacity = t > s ? 1 : 0; el.style.transform = 'scale(' + p.toFixed(3) + ')'; break;
        case 'walk':
          var pt = el._p.getPointAtLength(p * el._L);
          el.setAttribute('transform', 'translate(' + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2) + ')');
          el.style.opacity = t > s ? 1 : 0; break;
        case 'count':
          var to = num(el, 'data-to', 0), fr = num(el, 'data-from', 0), dp = num(el, 'data-dp', 0), v = lerp(fr, to, p), txt;
          if (p >= 1 && el.hasAttribute('data-final')) txt = el.getAttribute('data-final');
          else txt = (el.getAttribute('data-pre') || '') + (dp ? v.toFixed(dp) : Math.round(v).toLocaleString('en-US')) + (el.getAttribute('data-suf') || '');
          el.textContent = txt; break;
        case 'vb':
          var a = el._a, b = el._b;
          el.setAttribute('viewBox', [0, 1, 2, 3].map(function (i) { return lerp(a[i], b[i], p).toFixed(2); }).join(' ')); break;
        case 'vbz':
          var A = el._a, B = el._b, w = A[2] * Math.pow(B[2] / A[2], p), h = w * A[3] / A[2],
            q = A[2] === B[2] ? p : (A[2] - w) / (A[2] - B[2]),
            cx = lerp(A[0] + A[2] / 2, B[0] + B[2] / 2, q), cy = lerp(A[1] + A[3] / 2, B[1] + B[3] / 2, q);
          el.setAttribute('viewBox', [(cx - w / 2).toFixed(2), (cy - h / 2).toFixed(2), w.toFixed(2), h.toFixed(2)].join(' ')); break;
        case 'wipe': el.style.clipPath = 'inset(0 ' + ((1 - p * num(el, 'data-to', 1)) * 100).toFixed(2) + '% 0 0)'; break;
        case 'growx': el.style.transform = 'scaleX(' + p.toFixed(3) + ')'; break;
        case 'growy': el.style.transform = 'scaleY(' + p.toFixed(3) + ')'; break;
        case 'rot':
          el.setAttribute('transform', 'rotate(' + lerp(num(el, 'data-a0', 0), num(el, 'data-a1', 360), p).toFixed(2) + ' ' + el.getAttribute('data-c') + ')'); break;
        case 'slide': el.style.left = lerp(num(el, 'data-x0', 0), num(el, 'data-x1', 100), p).toFixed(2) + '%'; break;
        case 'clipl': el.style.clipPath = 'inset(0 0 0 ' + lerp(num(el, 'data-l0', 100), num(el, 'data-l1', 0), p).toFixed(2) + '%)'; break;
        case 'attr': el.setAttribute(el.getAttribute('data-attr'), lerp(num(el, 'data-v0', 0), num(el, 'data-v1', 1), p).toFixed(2)); break;
      }
    });
  };
  Scene.prototype.play = function (t0, t1, done) {
    var self = this; cancelAnimationFrame(self.raf);
    if (reduce) { self.seek(t1); if (done) done(); return; }
    var start = null, dir = t1 >= t0 ? 1 : -1, span = Math.abs(t1 - t0);
    function f(ts) {
      if (start === null) start = ts;
      var e = (ts - start) / 1000;
      if (e >= span) { self.seek(t1); if (done) done(); return; }
      self.seek(t0 + dir * e); self.raf = requestAnimationFrame(f);
    }
    self.raf = requestAnimationFrame(f);
  };

  var mq = window.matchMedia ? window.matchMedia('(max-width: 600px)') : null;
  [].slice.call(document.querySelectorAll('svg[data-vb-m]')).forEach(function (s) {
    var full = s.getAttribute('viewBox');
    function apply() {
      var m = !!(mq && mq.matches);
      s.setAttribute('viewBox', m ? s.getAttribute('data-vb-m') : full);
      s.classList.toggle('is-m', m);
    }
    apply();
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', apply); else if (mq.addListener) mq.addListener(apply); }
  });

  var scenes = [].slice.call(document.querySelectorAll('[data-scene]')).map(function (r) { return new Scene(r); });
  scenes.forEach(function (sc) {
    if (reduce) { sc.seek(sc.dur); return; }
    sc.seek(0);
    if (!('IntersectionObserver' in window)) { sc.seek(sc.dur); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { io.disconnect(); sc.play(0, sc.dur); }
      });
    }, { threshold: 0.3 });
    io.observe(sc.root);
  });

  [].slice.call(document.querySelectorAll('[data-scene-btn]')).forEach(function (b) {
    b.addEventListener('click', function () {
      var sc = scenes.filter(function (s) { return s.root.id === b.getAttribute('data-scene-btn'); })[0];
      if (!sc) return;
      [].slice.call(document.querySelectorAll('[data-scene-btn="' + sc.root.id + '"]')).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      var t1 = num(b, 'data-t1', sc.dur), t0 = b.hasAttribute('data-t0') ? num(b, 'data-t0', 0) : sc.t;
      sc.play(t0, t1);
    });
  });

  window.WSFX = { scenes: scenes };
})();
