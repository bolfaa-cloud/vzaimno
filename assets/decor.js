// Праздничные украшения страниц: падающий снег, сердечки, звёзды, лепестки, монетки — по классу body.th-*
(function () {
  const th = (document.body.className.match(/th-(\w+)/) || [])[1]; if (!th) return;
  const P = { santa: ['❄', '❄', '❅'], cupid: ['img/e_heart.webp'], tyl: ['img/e_star.webp', '★'], knight: ['img/isl/flower.webp', '🌷'], chip: ['img/e_star.webp'] }[th];
  if (!P) return;
  const box = document.createElement('div'); box.className = 'decor'; document.body.appendChild(box);
  for (let i = 0; i < 22; i++) {
    const p = P[i % P.length], el = document.createElement(p.includes('.webp') ? 'img' : 'span');
    if (el.tagName === 'IMG') { el.src = p; el.alt = ''; } else el.textContent = p;
    const s = 14 + Math.random() * 22; el.style.cssText = `left:${Math.random() * 100}%;width:${s}px;font-size:${s}px;animation-duration:${10 + Math.random() * 14}s;animation-delay:${-Math.random() * 20}s;opacity:${.25 + Math.random() * .45}`;
    box.appendChild(el);
  }
})();
