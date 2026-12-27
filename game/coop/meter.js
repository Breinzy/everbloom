'use strict';
// For testing on a real phone: how often it's painting, how even that is, and how much is
// being said. Off unless it's asked for in Our Book. It keeps the last quarter of an hour, a
// line a minute, so a walk can be done first and read afterwards. None of it leaves the phone.
(() => {
  const E = window.EBShared, W = E.parts.world, S = E.parts.stage, O = E.parts.people, M = E.parts.meter = {log: []};
  let gaps = [], out = 0, in_ = 0, began = 0, last = 0, minute = null, sentWas = 0;
  const el = document.createElement('div'); el.id = 'eb-meter'; el.className = 'hide'; el.setAttribute('aria-hidden', 'true'); stage.appendChild(el);
  const p95 = l => { const s = l.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * .95))] : 0; };
  const _frame = frame;
  frame = dt => {
    _frame(dt);
    if (!E.device.meter) return;
    const now = performance.now();
    if (last && now - last < 1500) { gaps.push(now - last); minute.gaps.push(now - last); minute.want.push(1000 / paceNow(now)); }
    last = now;
    if (now - began < 1000) return;
    const secs = (now - began) / 1000, said = (O.sent || 0) - sentWas; sentWas = O.sent || 0;
    M.now = {fps: Math.round(gaps.length / secs), want: Math.min(60, Math.round(paceNow(now))), p95: Math.round(p95(gaps)), out: +((out + said) / secs).toFixed(1), in: +(in_ / secs).toFixed(1)};
    minute.msgs += out + said + in_;
    el.textContent = `${E.config.build || 'here'} · ${M.now.fps}/${M.now.want} fps · p95 ${M.now.p95} ms · ${M.now.out} out ${M.now.in} in`;
    gaps = []; out = in_ = 0; began = now;
    if (now - minute.at > 60000) close();
  };
  const fresh = () => { minute = {at: performance.now(), gaps: [], want: [], msgs: 0}; };
  function close() {
    const g = minute.gaps, w = minute.want; if (g.length > 30) M.log.push({fps: Math.round(g.length / (g.reduce((a, b) => a + b, 0) / 1000)), want: Math.round(1000 / (w.reduce((a, b) => a + b, 0) / w.length)), p95: Math.round(p95(g)), msgs: +(minute.msgs / 60).toFixed(1)});
    if (M.log.length > 15) M.log.shift();
    fresh();
  }
  S.meter = on => { el.classList.toggle('hide', !on); if (on && !M.on) { gaps = []; began = performance.now(); last = 0; sentWas = O.sent || 0; fresh(); } M.on = on; };
  for (const e of ['pose', 'note', 'snap', 'ball']) E.on(e, () => { in_++; });
  const _act = W.act; W.act = (...a) => { out++; return _act(...a); };
  E.on('shown', () => { last = 0; });
  E.parts.book.settings.push(() => `<label class="ebset"><span><b>Speed meter</b><small>For testing. A line at the bottom of the picture.</small></span><input type="checkbox" role="switch" data-set="meter"${E.device.meter ? ' checked' : ''}></label>${E.device.meter && M.log.length ? `<table class="eblog"><tr><th>Minute</th><th>fps</th><th>wanted</th><th>p95</th><th>msgs/s</th></tr>${M.log.map((m, i) => `<tr><td>${i + 1}</td><td>${m.fps}</td><td>${m.want}</td><td>${m.p95} ms</td><td>${m.msgs}</td></tr>`).join('')}</table>` : ''}`);
})();
