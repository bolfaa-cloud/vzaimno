// «Идеи подарков»: праздник меняется на месте (у каждого свой адрес для поиска), ниже – отбор, кому подарок
(function () {
  const $ = q => document.querySelector(q), cache = {}, name = u => new URL(u, location.href).pathname.split('/').pop() || 'idei.html'; let cur = name(location.href), turn = 0;
  function parts() { const b = $('#parts'), P = JSON.parse(document.body.dataset.parts); b.innerHTML = Array.from({ length: 16 }, (_, i) => { const p = P[i % P.length]; return `<i style="left:${8 + Math.random() * 84}%;top:${8 + Math.random() * 84}%;animation-delay:${-Math.random() * 6}s;font-size:${18 + Math.random() * 22}px">${p.endsWith('.webp') ? `<img src="${p}" alt="">` : p}</i>`; }).join(''); }
  function show(id) {
    const P = $('#pick'); if (!P.querySelector(`[data-w="${id}"]`)) id = 'all';
    P.querySelectorAll('button').forEach(b => { const on = b.dataset.w === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    document.querySelectorAll('.idea').forEach(c => { c.hidden = id !== 'all' && !c.dataset.for.split(' ').includes(id); });
    document.querySelectorAll('.ggroup').forEach(g => { g.hidden = !g.querySelector('.idea:not([hidden])'); });
  }
  const load = f => cache[f] || (cache[f] = fetch(f).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => new DOMParser().parseFromString(t, 'text/html')).catch(e => { delete cache[f]; throw e; }));
  async function go(f, push) {
    if (f === cur) return; const my = ++turn; document.body.classList.add('swap');
    try {
      const d = await load(f), im = new Image(); im.src = d.querySelector('.scene').getAttribute('src'); await Promise.race([im.decode().catch(() => { }), new Promise(r => setTimeout(r, 1200))]); if (my !== turn) return;
      document.title = d.title; ['meta[name=description]', 'link[rel=canonical]', 'link[rel=icon]', '.hnav', '.hhero', '#ideas', '#how', '#game', '#faq'].forEach(q => { const a = $(q), b = d.querySelector(q); if (a && b) a.replaceWith(document.importNode(b, true)); });
      document.body.className = d.body.className + ' swap'; document.body.dataset.parts = d.body.dataset.parts; cur = f; if (push) history.pushState(null, '', f); parts(); show(location.hash.slice(1) || 'all'); requestAnimationFrame(() => document.body.classList.remove('swap'));
    } catch (e) { location.href = f; }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('.hpick a'), b = e.target.closest('#pick button');
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); go(name(a.href), true); }
    if (b) { show(b.dataset.w); history.replaceState(null, '', location.pathname + (b.dataset.w === 'all' ? '' : '#' + b.dataset.w)); }
  });
  document.addEventListener('pointerover', e => { const a = e.target.closest('.hpick a'); if (a) load(name(a.href)).catch(() => { }); });
  addEventListener('popstate', () => { const f = name(location.href); f === cur ? show(location.hash.slice(1) || 'all') : go(f, false); });
  parts(); show(location.hash.slice(1) || 'all');
})();
