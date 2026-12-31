// Организатор на сайте: «Тайный Санта» (gs) и «Скинуться» (gc) без приложения.
// Сайт заводит на сервере «гостевую семью» (тот же запрос, что и приложение), ключ хранится в этом браузере.
// Участники отвечают на гостевой странице v.html по ссылке.
(function () {
  const API = (window.VZ_API || '').replace(/\/+$/, '');
  const KIND = document.body.dataset.kind;              // gs | gc
  const STORE = 'vz_org_' + KIND, HOST = 'hW';
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rub = n => (+n || 0).toLocaleString('ru-RU') + ' ₽', fd = d => d ? new Date(d + 'T12:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : '';
  const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const uid = () => Math.random().toString(36).slice(2, 10);
  const TH = { santa: ['Тайный Санта', 'Новый год'], cupid: ['Тайный Купидон', '14 февраля'], tyl: ['Тайный штаб', '23 февраля', 1], knight: ['Тайный рыцарь', '8 Марта', 1] };
  let theme = TH[document.body.dataset.theme] ? document.body.dataset.theme : 'santa', role = 'g';
  let games = JSON.parse(localStorage.getItem(STORE) || '[]'), cur = null, err = '';
  const save = () => localStorage.setItem(STORE, JSON.stringify(games));

  async function call(method, path, body, token) {
    if (!API) throw new Error('Сервис заработает совсем скоро. Загляните чуть позже');
    const r = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({})); if (!r.ok && r.status !== 409) throw new Error(d.error || 'Не получилось. Попробуйте ещё раз'); return { status: r.status, data: d };
  }
  const item = doc => (doc[KIND] || [])[0];
  function draw(members, th) {
    if (TH[th] && TH[th][2]) { const sh = a => a.slice().sort(() => Math.random() - .5), G = sh(members.filter(m => m.role === 'g')), R = sh(members.filter(m => m.role === 'r')), d = {};
      for (let i = 0; i < Math.max(G.length, R.length); i++) { const g = G[i % G.length].id, r = R[i % R.length].id; (d[g] = d[g] || []).includes(r) || d[g].push(r); } return d; }
    const ids = members.map(m => m.id);
    for (let t = 0; t < 200; t++) { const r = ids.slice().sort(() => Math.random() - .5); if (r.every((x, i) => x !== ids[i])) return Object.fromEntries(ids.map((x, i) => [x, r[i]])); }
    return Object.fromEntries(ids.map((x, i) => [x, ids[(i + 1) % ids.length]]));
  }
  const guestUrl = (g, mine) => {
    if (mine) localStorage.setItem('vz_v_' + g.link, JSON.stringify({ a: {}, mid: HOST, n: g.name }));
    return new URL('v.html', location.href).href + '#' + enc({ api: API, tok: g.link });
  };

  async function create(e) {
    e.preventDefault(); err = '';
    const title = $('fTitle').value.trim(), name = $('fName').value.trim(), sum = Math.max(0, Math.round(+$('fSum').value || 0)), date = $('fDate').value || null;
    if (!title || !name) { err = 'Впишите название и ваше имя'; return renderForm(); }
    try {
      const id = uid(), x = KIND === 'gs'
        ? { id, title, theme, budget: sum, date, members: [{ id: HOST, name, wl: [], ready: 0, ...(TH[theme][2] ? { role } : {}) }], draw: null, at: Date.now() }
        : { id, title, goal: sum, until: date, members: [{ id: HOST, name, sum: 0, vote: null }], ideas: [], at: Date.now() };
      const doc = { mode: 'web', members: [{ id: 'W', name }], c: {}, [KIND]: [x] };
      const h = (await call('POST', '/api/households', { doc, member: 'W' })).data;
      const link = (await call('POST', `/api/links/${KIND}/${id}`, {}, h.token)).data.token;
      const g = { token: h.token, id, link, title, name, theme: KIND === 'gs' ? theme : null, at: Date.now() }; games.unshift(g); save(); cur = g;
      const mail = ($('fMail') || {}).value ? $('fMail').value.trim() : ''; if (mail) await setMail(mail);
      render();
    } catch (x) { err = x.message; renderForm(); }
  }
  // ссылка «открыть игру» для писем: с ней организатор попадёт в свою игру с любого устройства
  const manageUrl = g => location.href.split('#')[0] + '#o=' + enc({ api: API, token: g.token, id: g.id, link: g.link, title: g.title, name: g.name, theme: g.theme });
  async function setMail(mail) {
    for (let k = 0; k < 3; k++) { const { doc, version } = await load(cur), x = item(doc); x.mail = mail || null; x.mailLink = mail ? manageUrl(cur) : null;
      const r = await call('PUT', '/api/doc', { doc, base: version }, cur.token); if (r.status === 200) return true; } return false;
  }
  async function load(g) { const r = await call('GET', '/api/doc', null, g.token); return r.data; }
  async function doDraw() {
    err = '';
    try { for (let k = 0; k < 3; k++) { const { doc, version } = await load(cur), x = item(doc); if (x.draw) break; if (!canDraw(x)) { err = TH[x.theme] && TH[x.theme][2] ? 'Нужны и поздравляющие, и те, кого поздравляем' : 'Нужно хотя бы трое участников'; break; }
        if (!confirm('Провести жеребьёвку? После неё новые участники присоединиться не смогут.')) return;
        x.draw = draw(x.members, x.theme); const r = await call('PUT', '/api/doc', { doc, base: version }, cur.token); if (r.status === 200) break; } }
    catch (x) { err = x.message; } render();
  }

  const FLOW = '<div style="margin-top:12px"><a class="btn ghost small" href="https://bit-do.ru/2701-1001328-K9vvU1gypsVJ?erid=2SDnjbyhNvQ" target="_blank" rel="noopener sponsored">💐 Цветы и подарки во Flowwow</a><p class="muted" style="font-size:12px;margin:6px 0 0;overflow-wrap:anywhere">Реклама · flowwow.com · erid: 2SDnjbyhNvQ</p></div>';   // партнёрская ссылка, та же, что в js/data.js
  const canDraw = x => TH[x.theme] && TH[x.theme][2] ? x.members.some(m => m.role === 'r') && x.members.some(m => m.role !== 'r') : x.members.length >= 3;
  // «комната игры»: когда игра открыта, рекламные блоки страницы прячутся, панель игры – наверху
  const SC = { santa: 'santa', cupid: 'cupid', tyl: 'tyl', knight: 'knight', chip: 'chip' };
  const room = on => { document.body.classList.toggle('room', on); if (on) scrollTo(0, 0); };
  // ---------- смена праздника: вся страница сразу – картинки, цвета, тексты, вопросы, адрес и заголовок; введённое в форму остаётся ----------
  const PAGE = { santa: 'santa.html', cupid: 'kupidon.html', tyl: 'shtab.html', knight: 'rycar.html' }, DRAFT = 'vz_org_draft', cache = {};
  const readForm = () => { const v = {}; ['fTitle', 'fSum', 'fDate', 'fName', 'fMail'].forEach(k => { const e = $(k); if (e) v[k] = e.value; }); v.auto = v.fTitle === TH[theme][0] + ' на работе'; return v; };
  const fillForm = v => { if (v) ['fTitle', 'fSum', 'fDate', 'fName', 'fMail'].forEach(k => { const e = $(k); if (e && v[k] !== undefined && !(k === 'fTitle' && v.auto)) e.value = v[k]; }); };
  const pageOf = th => cache[th] || (cache[th] = fetch(PAGE[th]).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { const d = new DOMParser().parseFromString(t, 'text/html'); d.querySelectorAll('img').forEach(i => { new Image().src = i.getAttribute('src'); }); return d; }).catch(e => { delete cache[th]; throw e; }));
  let turn = 0;
  async function switchTo(th, push, top) {
    if (th === document.body.dataset.theme || !PAGE[th]) return; const my = ++turn, form = readForm(); document.body.classList.add('swap');
    try {
      const d = await pageOf(th), pics = [...d.querySelectorAll('.scene, #about img, .bag img')].map(i => new Promise(r => { const n = new Image(); n.onload = n.onerror = r; n.src = i.getAttribute('src'); }));
      await Promise.race([Promise.all(pics), new Promise(r => setTimeout(r, 1200))]);
      if (my !== turn) return; const app = $('app'), at = () => (top ? document.querySelector('.hhero') : app).getBoundingClientRect().top, was = at();
      document.title = d.title; ['meta[name=description]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[property="og:image"]', 'link[rel=icon]'].forEach(q => { const a = document.querySelector(q), b = d.querySelector(q); if (a && b) a.replaceWith(b.cloneNode(true)); });
      ['.hnav', '.hhero', '#about', '#how', '#create .bag', '#gifts', '#faq', '.hfoot'].forEach(q => { const a = document.querySelector(q), b = d.querySelector(q); if (a && b) a.replaceWith(document.importNode(b, true)); });
      document.body.className = d.body.className + ' swap'; document.body.dataset.theme = th; theme = th;
      const js = [...d.querySelectorAll('script')].map(x => x.textContent).find(t => t.includes("getElementById('parts')")); if (js) { const x = document.createElement('script'); x.textContent = js; document.body.appendChild(x).remove(); }
      if (push) history.pushState({ th }, '', PAGE[th]); renderForm(form);
      const hold = () => { const dy = at() - was; if (Math.abs(dy) > 1) scrollBy({ top: dy, behavior: 'instant' }); };   // форма остаётся под пальцем, даже если картинка выше дорисовалась позже
      hold(); document.querySelectorAll('.scene, #about img').forEach(i => i.complete || i.addEventListener('load', hold, { once: true })); requestAnimationFrame(hold); setTimeout(hold, 120);
      requestAnimationFrame(() => document.body.classList.remove('swap'));
    } catch (e) { sessionStorage.setItem(DRAFT, JSON.stringify(form)); location.href = PAGE[th] + '#create'; }   // не вышло без перезагрузки – обычный переход
  }
  if (KIND === 'gs') addEventListener('popstate', () => { if (location.hash) return; const f = location.pathname.split('/').pop(), th = Object.keys(PAGE).find(k => PAGE[k] === f); if (th && !cur) switchTo(th, false); });
  function renderForm(v = $('f') && readForm()) {
    room(false);
    $('app').innerHTML = `${games.length ? `<div class="card"><h3>${KIND === 'gs' ? 'Ваши игры' : 'Ваши сборы'}</h3>${games.map((g, i) => `<p><a href="#" data-open="${i}">${esc(g.title)}</a></p>`).join('')}</div>` : ''}
      <form class="card" id="f">${KIND === 'gs' ? `<div class="fhead"><div><h2>${TH[theme][0]}</h2><p>Создайте игру на ${TH[theme][1].replace(' ', '\u00a0')}</p></div><img src="img/scenes/${SC[theme]}_hero.webp" alt=""></div>` : '<h2>Создать сбор</h2>'}
        ${KIND === 'gs' ? `<div class="thpick">${Object.entries(TH).map(([id, t]) => `<button type="button" class="${id === theme ? 'on' : ''}" data-th="${id}"><b>${t[0]}</b><small>${t[1]}</small></button>`).join('')}</div>` : ''}
        <label>${KIND === 'gs' ? 'Название' : 'На что собираем'}<input id="fTitle" maxlength="60" value="${KIND === 'gs' ? esc(TH[theme][0] + ' на работе') : ''}" placeholder="${KIND === 'gs' ? TH[theme][0] + ' на работе' : 'Подарок Лене на день рождения'}"></label>
        ${KIND === 'gs' && TH[theme][2] ? `<label>Вы в этой игре</label><div class="thpick two">${[['g', 'Я поздравляю'], ['r', 'Поздравляют меня ' + TH[theme][1]]].map(([r, n]) => `<button type="button" class="${role === r ? 'on' : ''}" data-role="${r}"><b>${n}</b></button>`).join('')}</div>` : ''}
        <div class="row"><label>${KIND === 'gs' ? 'Бюджет, ₽' : 'Цель, ₽'}<input id="fSum" type="number" inputmode="numeric" placeholder="${KIND === 'gs' ? '1500' : '6000'}"></label>
          <label>${KIND === 'gs' ? 'Дата обмена' : 'Собираем до'}<input id="fDate" type="date"></label></div>
        <label>Ваше имя<input id="fName" maxlength="40" placeholder="Как вас зовут"></label>
        <label>Почта для уведомлений <span class="muted" style="font-weight:700">– необязательно</span><input id="fMail" type="email" maxlength="120" placeholder="Напишем, когда участники соберутся"></label>
        ${err ? `<p class="err">${esc(err)}</p>` : ''}<p><button class="btn" type="submit">${KIND === 'gs' ? 'Создать и получить ссылку' : 'Создать сбор'}</button></p>
        <p class="muted" style="font-size:14px">Без регистрации. Игра сохранится в этом браузере.</p></form>`;
    $('f').onsubmit = create; fillForm(v); const dr = sessionStorage.getItem(DRAFT); if (dr) { sessionStorage.removeItem(DRAFT); fillForm(JSON.parse(dr)); }
    document.querySelectorAll('[data-th]').forEach(b => { b.onclick = ev => { ev.preventDefault(); switchTo(b.dataset.th, true, !b.closest('#app')); }; b.onpointerenter = () => { pageOf(b.dataset.th).catch(() => { }); }; });
    document.querySelectorAll('[data-role]').forEach(b => b.onclick = () => { role = b.dataset.role; renderForm(); });
    document.querySelectorAll('[data-open]').forEach(a => a.onclick = ev => { ev.preventDefault(); cur = games[+a.dataset.open]; render(); });
  }

  async function render() {
    if (!cur) return renderForm();
    room(true);
    $('app').innerHTML = '<div class="card"><p class="muted">Загружаем…</p></div>';
    let d; try { d = await load(cur); } catch (x) { $('app').innerHTML = `<div class="card"><p class="err">${esc(x.message)}</p><button class="btn ghost" id="back">Назад</button></div>`; $('back').onclick = () => { cur = null; render(); }; return; }
    const x = item(d.doc), url = guestUrl(cur, false), mine = guestUrl(cur, true);
    const share = `<div class="card"><h3>Ссылка для участников</h3><p class="muted">Отправьте её в общий чат. Ставить приложение никому не нужно.</p>
      <div class="linkbox"><span id="lnk">${esc(url)}</span><button class="btn small" id="copy">Копировать</button></div>
      <div class="share">${(() => { const t = encodeURIComponent((KIND === 'gs' ? (TH[x.theme] || TH.santa)[0] + ': «' + x.title + '». Впишите имя и пару идей подарка 🎁' : 'Скидываемся: «' + x.title + '». Отметьте, сколько вносите, и проголосуйте за подарок 🤫')), u = encodeURIComponent(url);
        return `<a class="tg" target="_blank" href="https://t.me/share/url?url=${u}&text=${t}">Telegram</a><a class="wa" target="_blank" href="https://wa.me/?text=${t}%20${u}">WhatsApp</a><a class="vk" target="_blank" href="https://vk.com/share.php?url=${u}&title=${t}">ВКонтакте</a><a class="vb" href="viber://forward?text=${t}%20${u}">Viber</a>`; })()}</div></div>`;
    let body = '';
    if (KIND === 'gs') {
      const T = TH[x.theme] || TH.santa, ch = l => `<div class="chips">${l.map(m => `<span>${x.draw && m.ready ? '✓ ' : ''}${esc(m.name)}</span>`).join('')}</div>`;
      body = `<div class="card"><h3>Участники · ${x.members.length}</h3>${T[2] ? `<p class="muted">Поздравляют</p>${ch(x.members.filter(m => m.role !== 'r'))}<p class="muted">Поздравляем ${T[1]}</p>${ch(x.members.filter(m => m.role === 'r'))}` : ch(x.members)}
        ${x.draw ? '<p class="ok">Жеребьёвка прошла. Каждый видит своего получателя по ссылке.</p><p class="muted">Кто кому дарит, не видно никому, и организатору тоже. ✓ – подарок готов.</p>'
          : `<p class="muted">${canDraw(x) ? '' : T[2] ? 'Нужны и поздравляющие, и те, кого поздравляем. ' : 'Нужно хотя бы трое. '}Когда все соберутся, проведите жеребьёвку.</p><button class="btn" id="draw" ${canDraw(x) ? '' : 'disabled'}>Провести жеребьёвку</button>`}
        ${err ? `<p class="err">${esc(err)}</p>` : ''}</div>
        ${(() => { const me = x.members.find(m => m.id === HOST) || {}, rcv = T[2] && me.role === 'r';
          return `<div class="card"><h3>${rcv ? 'Вас поздравят ' + T[1] : 'Вы тоже участвуете'}</h3><p class="muted">${rcv ? 'Добавьте пару идей, чтобы тому, кто дарит, было проще.' : x.draw ? 'Ваш получатель и его вишлист – по ссылке ниже.' : T[2] ? 'Вы поздравляете. Получателя увидите после жеребьёвки.' : 'Добавьте пару идей для того, кто будет дарить.'}</p><a class="btn ghost" href="${esc(mine)}" target="_blank">${rcv || !x.draw ? 'Мой вишлист' : 'Мой получатель'}</a>${x.draw && !rcv ? FLOW : ''}</div>`; })()}`;
    } else {
      const tot = x.members.reduce((a, m) => a + (+m.sum || 0), 0), p = x.goal ? Math.min(100, Math.round(tot / x.goal * 100)) : 0, votes = i => x.members.filter(m => m.vote === i).length;
      body = `<div class="lock">🔒 Тот, кому дарим, этот сбор не видит. Ссылку получат только те, кто скидывается.</div>
        <div class="card"><h3>Собрано ${rub(tot)}${x.goal ? ' из ' + rub(x.goal) : ''}</h3>${x.goal ? `<div class="bar"><i style="width:${p}%"></i></div>` : ''}${x.until ? `<p class="muted">до ${fd(x.until)}</p>` : ''}
          ${x.members.map(m => `<div class="r2"><span>${m.id === HOST ? 'Вы' : esc(m.name)}</span><span>${m.sum ? rub(m.sum) : '–'}</span></div>`).join('')}</div>
        <div class="card"><h3>Идеи подарка</h3>${x.ideas.map(i => `<div class="r2"><span>${esc(i.t)}</span><span>${votes(i.id)} гол.</span></div>`).join('') || '<p class="muted">Пока нет идей.</p>'}
          <a class="btn ghost" href="${esc(mine)}" target="_blank">Внести сумму и голосовать</a>${FLOW}</div>`;
    }
    const sc = SC[KIND === 'gs' ? (x.theme || 'santa') : 'chip'];
    $('app').innerHTML = `<div class="roomhero"><img src="img/scenes/${sc}_hero.webp" alt=""></div><div class="card"><h2 style="margin:0">${esc(x.title)}</h2><p class="muted" style="margin:4px 0 0">${KIND === 'gs' ? `${(TH[x.theme] || TH.santa)[0]} · ${x.budget ? 'до ' + rub(x.budget) : 'без бюджета'}${x.date ? ' · обмен ' + fd(x.date) : ''}` : 'тайный сбор'}</p></div>
      ${share}${body}<div class="card"><h3>Письма организатору</h3>${x.mail ? `<p class="muted">Пишем на <b>${esc(x.mail)}</b>: когда вписываются участники${KIND === 'gs' ? ' и когда все подарки готовы' : ' и вносят деньги'}. Не чаще раза в 3 часа.</p><button class="btn ghost small" id="mailOff">Не присылать письма</button>`
        : `<p class="muted">Напишем, когда участники соберутся.</p><div class="row"><input id="mailIn" type="email" placeholder="ваша@почта.ру"><button class="btn small" id="mailOn">Присылать</button></div>`}</div>
      <p><button class="btn ghost small" id="refresh">Обновить</button> <button class="btn ghost small" id="list">Все ${KIND === 'gs' ? 'игры' : 'сборы'}</button></p>`;
    $('copy').onclick = async () => { try { await navigator.clipboard.writeText(url); $('copy').textContent = 'Скопировано'; } catch (e) { prompt('Скопируйте ссылку', url); } };
    $('refresh').onclick = () => render();
    const mo = $('mailOff'); if (mo) mo.onclick = async () => { await setMail(''); render(); };
    const mi = $('mailOn'); if (mi) mi.onclick = async () => { const v = $('mailIn').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { $('mailIn').focus(); return; } await setMail(v); render(); }; $('list').onclick = () => { cur = null; render(); };
    const dr = $('draw'); if (dr) dr.onclick = doDraw;
  }
  if (location.hash.startsWith('#o=')) { try { const g = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(3).replace(/-/g, '+').replace(/_/g, '/')))));
      if (g.api && API && g.api !== API) throw 0; games = games.filter(x => x.id !== g.id); g.at = Date.now(); games.unshift(g); save(); cur = g; history.replaceState(null, '', location.pathname); } catch (e) { } }
  if (games.length && location.hash === '#last') cur = games[0];
  render();
})();
