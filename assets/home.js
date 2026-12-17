// Главная: живая колода, растущий дом, круг своих, звёзды, зверьки, появление блоков
(function () {
  const $ = id => document.getElementById(id);

  // колода: партнёр «ответил» заранее, совпадение — где оба «да»
  const CARDS = [['food', 'Еда', 'Налепить пельменей на запас', 0], ['trip', 'Поездки', 'Домик у озера с баней', 1], ['wknd', 'Выходные', 'Обойти кофейни района и выбрать лучшую', 0],
    ['evening', 'Вечер дома', 'Гирлянда, плед и больше ничего', 1], ['dates', 'Свидания', 'Ночь в палатке', 1], ['home', 'Быт', 'Своя полка в холодильнике', 0]];
  const ICON = { food: 'deck_food', trip: 'deck_trip', wknd: 'deck_wknd', evening: 'deck_evening', dates: 'deck_dates', home: 'deck_home' };
  let i = 0; const deck = $('deck');
  function cards() {
    deck.querySelectorAll('.dk').forEach(e => e.remove());
    [2, 1, 0].forEach(k => { const c = CARDS[(i + k) % CARDS.length], el = document.createElement('div');
      el.className = `dk c-${c[0]} ${k === 1 ? 'b1' : k === 2 ? 'b2' : 'top'}`;
      el.innerHTML = `<span class="tg">${c[1]}</span><h3>${c[2]}</h3><img src="img/deck/${ICON[c[0]]}.webp" alt=""><span class="stamp y">ДА ♥</span><span class="stamp n">НЕТ</span>`;
      deck.insertBefore(el, deck.querySelector('.dans')); });
  }
  function answer(yes) {
    const top = deck.querySelector('.dk.top'); if (!top || top.dataset.busy) return; top.dataset.busy = 1;
    top.classList.add(yes ? 'lean-r' : 'lean-l'); const c = CARDS[i % CARDS.length];
    setTimeout(() => top.classList.add(yes ? 'out-r' : 'out-l'), 160);
    setTimeout(() => { i++; cards();
      if (yes && c[3]) { $('mtext').textContent = 'Вы оба хотите: ' + c[2].charAt(0).toLowerCase() + c[2].slice(1); $('match').classList.add('on'); setTimeout(() => $('match').classList.remove('on'), 2600); } }, 520);
  }
  cards(); $('yes').onclick = () => answer(true); $('no').onclick = () => answer(false);
  // свайп пальцем или мышью
  let sx = null; deck.addEventListener('pointerdown', e => { if (e.target.closest('.dk.top')) sx = e.clientX; });
  addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) answer(dx > 0); });

  // дом растёт по стадиям
  const ST = ['Гостиная', '+ Кухня', '+ Сад', '+ Спальня', '+ Ванная', '+ Терраса'];
  $('stage').innerHTML = ST.map((_, k) => `<img src="img/house/h${k + 1}.webp" alt="${ST[k]}" class="${k ? '' : 'on'}">`).join('');
  $('gsteps').innerHTML = ST.map((n, k) => `<button data-k="${k}" class="${k ? '' : 'on'}">${n}</button>`).join('');
  let h = 0, auto = true; const show = k => { h = k; document.querySelectorAll('#stage img').forEach((e, j) => e.classList.toggle('on', j === k)); document.querySelectorAll('#gsteps button').forEach((e, j) => e.classList.toggle('on', j === k)); };
  document.querySelectorAll('#gsteps button').forEach(b => b.onclick = () => { auto = false; show(+b.dataset.k); });
  setInterval(() => { if (auto) show((h + 1) % ST.length); }, 2200);

  // круг своих
  const PPL = [['bunny', 'Катя', 33], ['dog', 'Лёша', 46], ['hedgehog', 'Бабушка', 33], ['sloth', 'Оля', 46], ['cat', 'Мама', 33], ['gecko', 'Миша', 46]];
  $('spin').innerHTML = PPL.map(([a, n, r], k) => { const ang = (k / PPL.length) * Math.PI * 2 - Math.PI / 2, R = r;
    return `<div class="av" style="left:${50 + Math.cos(ang) * R * 1.0}%;top:${50 + Math.sin(ang) * R * 1.0}%"><img src="img/pets/${a}_sit.webp" alt=""><span>${n}</span></div>`; }).join('');

  // звёзды в ночном блоке
  $('stars').innerHTML = Array.from({ length: 40 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${-Math.random() * 3}s"></i>`).join('');

  // все зверьки
  $('zoo').innerHTML = ['capybara', 'axolotl', 'cat', 'dog', 'bunny', 'hedgehog', 'sloth', 'gecko'].map(a => `<img src="img/pets/${a}_happy.webp" alt="">`).join('');

  // появление блоков при прокрутке
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(e => io.observe(e));
})();
