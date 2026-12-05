/* Above Average Club — shared site behavior */
(function () {
  'use strict';

  // Mobile navigation
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#mobile-toggle');
    if (t) {
      var nav = document.getElementById('site-nav');
      var open = nav.classList.toggle('open');
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  });

  var SVGNS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, text) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function colorFor(v) { return v >= 3 ? '#34D399' : (v <= 1 ? '#E07A5F' : '#E7CC8F'); }

  // Five-axis radar with the dashed Average Line (2.0).
  // dims: {spiritual, physical, intellectual, social, emotional} on 0–4.
  function drawRadar(svg, dims, opts) {
    opts = opts || {};
    var order = (window.AAC && window.AAC.DIMS) || [];
    var W = 420, H = 400, cx = 210, cy = 205, R = 128;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    function pt(i, v) {
      var a = (Math.PI * 2 * i) / 5 - Math.PI / 2, r = (v / 4) * R;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    }
    function poly(v) { return order.map(function (_, i) { return pt(i, typeof v === 'number' ? v : v[i]).map(function (n) { return n.toFixed(1); }).join(','); }).join(' '); }
    [1, 2, 3, 4].forEach(function (lvl) {
      svg.appendChild(el('polygon', lvl === 2
        ? { points: poly(lvl), fill: 'none', stroke: 'rgba(244,241,234,0.55)', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }
        : { points: poly(lvl), fill: 'none', stroke: 'rgba(244,241,234,0.14)', 'stroke-width': 1.1 }));
    });
    order.forEach(function (_, i) {
      var o = pt(i, 4);
      svg.appendChild(el('line', { x1: cx, y1: cy, x2: o[0].toFixed(1), y2: o[1].toFixed(1), stroke: 'rgba(244,241,234,0.14)', 'stroke-width': 1 }));
    });
    var vals = order.map(function (d) { return Math.max(dims[d.key], 0.12); });
    svg.appendChild(el('polygon', { points: poly(vals), fill: 'rgba(200,159,79,0.26)', stroke: '#C89F4F', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    var offs = [[0, -24, 'middle'], [16, 0, 'start'], [12, 18, 'start'], [-12, 18, 'end'], [-16, 0, 'end']];
    order.forEach(function (d, i) {
      var v = dims[d.key], p = pt(i, Math.max(v, 0.12)), o = pt(i, 4), off = offs[i];
      svg.appendChild(el('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5.5, fill: colorFor(v), stroke: '#0F1D32', 'stroke-width': 2 }));
      svg.appendChild(el('text', { x: (o[0] + off[0]).toFixed(1), y: (o[1] + off[1]).toFixed(1), 'text-anchor': off[2], 'font-size': 13, 'font-weight': 700, fill: '#F4F1EA', 'font-family': 'Inter, sans-serif' }, d.label));
      svg.appendChild(el('text', { x: (o[0] + off[0]).toFixed(1), y: (o[1] + off[1] + 15).toFixed(1), 'text-anchor': off[2], 'font-size': 11.5, 'font-weight': 600, fill: colorFor(v), 'font-family': 'Inter, sans-serif' }, v.toFixed(2) + ' / 4'));
    });
    if (opts.label !== false) {
      var a0 = pt(0, 2), a1 = pt(1, 2), mx = (a0[0] + a1[0]) / 2 + 10, my = (a0[1] + a1[1]) / 2 - 6;
      svg.appendChild(el('rect', { x: (mx - 4).toFixed(1), y: (my - 10).toFixed(1), width: 94, height: 16, rx: 4, fill: '#0F1D32', stroke: '#F4F1EA', 'stroke-opacity': .5 }));
      svg.appendChild(el('text', { x: (mx + 43).toFixed(1), y: (my + 1.5).toFixed(1), 'text-anchor': 'middle', 'font-size': 8.5, 'font-weight': 700, fill: '#D5DAE3', 'letter-spacing': '0.06em', 'font-family': 'Inter, sans-serif' }, 'THE AVERAGE LINE'));
    }
  }

  // Countdown to a fixed moment (America/New_York offset written explicitly).
  function startCountdown(rootId, isoTarget, doneText) {
    var root = document.getElementById(rootId);
    if (!root) return;
    var target = new Date(isoTarget).getTime();
    function pad(n) { return String(Math.max(0, n)).padStart(2, '0'); }
    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) { root.innerHTML = '<p class="serif" style="font-size:24px;">' + doneText + '</p>'; return; }
      var s = Math.floor(diff / 1000);
      root.querySelector('[data-d]').textContent = pad(Math.floor(s / 86400));
      root.querySelector('[data-h]').textContent = pad(Math.floor((s % 86400) / 3600));
      root.querySelector('[data-m]').textContent = pad(Math.floor((s % 3600) / 60));
      root.querySelector('[data-s]').textContent = pad(s % 60);
      setTimeout(tick, 1000);
    }
    tick();
  }

  // Weekly Witness sign-up
  function wireSubscribe(formId) {
    var f = document.getElementById(formId);
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = f.querySelector('.form-msg'), btn = f.querySelector('button[type=submit]');
      var email = f.email.value.trim(), first = (f.first_name.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.className = 'form-msg err'; msg.textContent = 'Please enter a valid email address.'; return; }
      btn.disabled = true; msg.className = 'form-msg'; msg.textContent = 'Signing you up…';
      fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, first_name: first, company: f.company.value, source: 'home' }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.j && res.j.error || 'error');
          f.reset(); msg.className = 'form-msg ok';
          msg.textContent = 'You are on the list. Check your inbox for a welcome note.';
        })
        .catch(function () { msg.className = 'form-msg err'; msg.textContent = 'Something went wrong on our side and you were not signed up. Please try again, or email info@aboveaverageclub.com.'; })
        .finally(function () { btn.disabled = false; });
    });
  }

  window.AACSite = { drawRadar: drawRadar, startCountdown: startCountdown, wireSubscribe: wireSubscribe, colorFor: colorFor };
})();
