(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stil = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TEL = '31684323796';

// Openingstijden in minuten, zondag = 0
const UREN = {1:[720,1080],2:[540,1080],3:[540,1080],4:[540,1080],5:[540,1260],6:[540,1020]};
const DAG = ['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];
const MND = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const nu = new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Amsterdam'}));
const vandaag = iso(nu), min = nu.getHours()*60 + nu.getMinutes();
const uur = m => `${Math.floor(m/60)}.${String(m%60).padStart(2,'0')}`;
const FEEST = ['01-01','12-25'];  // vaste feestdagen: geen dag aanbieden
const tijd = d => FEEST.includes(iso(d).slice(5)) ? null : UREN[d.getDay()] || null;
const plus = i => { const d = new Date(nu); d.setDate(d.getDate()+i); return d; };
let status = '', kort = [];
const t = tijd(nu);
if (t && min >= t[0] && min < t[1]) status = `Nu open, vandaag tot ${uur(t[1])}`, kort = ['Nu open', `Tot ${uur(t[1])}`];
else for (let i = 0; i < 9; i++) {
  const d = plus(i), u = tijd(d);
  if (u && (i || min < u[0])) { status = `Nu gesloten, ${i ? DAG[d.getDay()] : 'vandaag'} open vanaf ${uur(u[0])}`; kort = ['Nu gesloten', `${i ? DAG[d.getDay()] : 'vandaag'} vanaf ${uur(u[0])}`]; break; }
}
$$('.nu').forEach(e => e.textContent = status);
$$(`.uren tr[data-d="${nu.getDay()}"]`).forEach(e => e.classList.add('dag'));

$$('.stand').forEach(e => { e.querySelector('b').textContent = kort[0]; e.querySelector('i').textContent = kort[1]; });

// Kop: doorzichtig boven de video, dicht na het scrollen
const kop = $('#top'), hero = $('#hero');
const spoor = $('.spoor'), links = $$('.top nav a:not(.btn)');
const scroll = () => {
  kop.classList.toggle('dicht', scrollY > (hero?.offsetHeight ? innerHeight*.6 : 40));
  spoor.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`;
  let hier = null;  // het deel dat nu in beeld is, licht op in het menu
  links.forEach(a => { const h = a.getAttribute('href'), d = h[0] === '#' && $(h); if (d && d.offsetParent && d.getBoundingClientRect().top < innerHeight*.45) hier = a; });
  links.forEach(a => a === hier ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
};
addEventListener('scroll', scroll, {passive:true}); scroll();

// Vensters
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-dicht]')) d.close(); }));
const menu = $('#dmenu'), knop = $('#menu');
knop.onclick = () => { menu.showModal(); knop.setAttribute('aria-expanded', 'true'); };
menu.addEventListener('close', () => knop.setAttribute('aria-expanded', 'false'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.close()));
$('#pv').onclick = () => $('#dpriv').showModal();

// Video
const film = $('#film');
if (film) {
  const p = $('#pauze'), zet = () => { const s = film.paused; p.setAttribute('aria-label', s ? 'Video afspelen' : 'Video pauzeren'); p.querySelector('use').setAttribute('href', s ? '#i-speel' : '#i-pauze'); };
  film.muted = true; film.src = matchMedia('(max-width:48rem) and (orientation:portrait)').matches ? film.dataset.m : film.dataset.d;
  film.addEventListener('playing', () => film.classList.add('loopt'));
  film.addEventListener('play', zet); film.addEventListener('pause', zet);
  if (stil) film.pause(); else film.play().catch(zet);
  let zelf = stil; zet();
  p.onclick = () => { zelf = !film.paused; film.paused ? film.play() : film.pause(); };
  new IntersectionObserver(([e]) => { if (zelf) return; e.isIntersecting ? film.play().catch(() => {}) : film.pause(); }).observe(hero);
}

// Lattenwand: één lat staat open, de andere laten een strook zien
const wand = $('#latten');
if (wand) {
  const li = [...wand.children], breed = matchMedia('(min-width:60rem)'), GAT = 8, SMAL = 84; let open = 2, wacht;
  const leg = () => {
    wand.classList.toggle('wand', breed.matches);
    if (!breed.matches) return li.forEach(e => { e.removeAttribute('style'); e.classList.remove('aan'); });
    const W = wand.clientWidth; if (!W) return;
    const vol = W - (li.length-1)*(SMAL+GAT), rand = (vol-SMAL)/2;
    li.forEach((e, i) => {
      const aan = i === open, x = i*(SMAL+GAT) + (i > open ? vol-SMAL : 0) - (aan ? 0 : rand);
      e.style.width = vol + 'px'; e.style.transform = `translateX(${x}px)`;
      e.style.clipPath = aan ? 'inset(0 0 0 0)' : `inset(0 ${rand}px 0 ${rand}px)`;
      e.classList.toggle('aan', aan);
    });
  };
  const naar = i => { if (i !== open) { open = i; leg(); } };
  li.forEach((e, i) => {
    e.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') { clearTimeout(wacht); wacht = setTimeout(() => naar(i), 90); } });
    e.addEventListener('pointerleave', () => clearTimeout(wacht));
    e.firstChild.addEventListener('focus', () => { if (e.firstChild.matches(':focus-visible')) naar(i); });
    e.firstChild.addEventListener('click', ev => { if (breed.matches && i !== open) { ev.preventDefault(); ev.stopPropagation(); naar(i); } });
  });
  wand.addEventListener('keydown', e => {
    const r = {ArrowLeft:-1, ArrowRight:1}[e.key]; if (!r) return;
    e.preventDefault(); li[(li.findIndex(x => x.contains(document.activeElement)) + r + li.length) % li.length].firstChild.focus();
  });
  new ResizeObserver(leg).observe(wand); breed.addEventListener('change', leg); leg();
}

// Glans: sterren en foto's lichten één keer op zodra ze in beeld komen
if (!stil) {
  const zien = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('glim'); zien.unobserve(e.target); } }), {threshold:.4});
  $$('.sterren,figure:has(img),.lijst').forEach(e => zien.observe(e));
  const lak = $('.lak');  // licht op het gelakte hout volgt de muis
  if (lak) lak.parentNode.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = lak.parentNode.getBoundingClientRect(); lak.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; });
}

// Bericht samenstellen
const maak = $('#maak');
let kiesUitLink = () => {};
if (maak) {
  const PRIJS = {knippen:20, knipbaard:30, baard:15, tondeuse:15, kind:17, permanent:70, waxen:5, wassen:2.5};
  const euro = n => '€ ' + (n % 1 ? n.toFixed(2).replace('.', ',') : n);
  const NAAM = {}, STIJL = {};
  $$('[name=dienst],[name=extra]').forEach(e => NAAM[e.value] = e.nextElementSibling.querySelector('i').textContent);
  $$('[name=stijl]').forEach(e => STIJL[e.value] = e.parentNode.querySelector('span').textContent);
  const optie = (naam, waarde, html, extra = '') => `<label class="optie"><input type="radio" name="${naam}" value="${waarde}"${extra}><span>${html}</span></label>`;
  // Drie weken vanaf deze maandag. Voorbije en gesloten dagen zijn gewone tekst
  const VOOR = 30, kan = d => { const u = tijd(d); return u && iso(d) >= vandaag && (iso(d) !== vandaag || min + VOOR <= u[1]-30); };
  const eerste = -((nu.getDay() + 6) % 7), dagen = [];
  for (let i = eerste; i < eerste + 21; i++) dagen.push(plus(i));
  $('#dagen').innerHTML = dagen.map(d => { const m = MND[d.getMonth()].slice(0,3), h = `<b>${d.getDate()}</b><i>${m}</i>`; return kan(d) ? optie('dag', iso(d), h, ` aria-label="${DAG[d.getDay()]} ${d.getDate()} ${MND[d.getMonth()]}"`) : `<s aria-hidden="true">${h}</s>`; }).join('');
  const waarde = n => maak.querySelector(`[name=${n}]:checked`)?.value;
  const extras = () => $$('[name=extra]:checked').map(e => e.value);
  const gekozen = () => dagen.find(x => iso(x) === waarde('dag'));
  const tijden = () => {
    const oud = waarde('tijd'), d = gekozen(); if (!d) return;
    const u = tijd(d), l = [];
    for (let m = u[0]; m <= u[1]-30; m += 30) if (iso(d) !== vandaag || m >= min + VOOR) l.push(uur(m));
    $('#tijden').innerHTML = l.map(x => optie('tijd', x, x)).join('');
    $('#tijdhulp').textContent = `Op ${DAG[d.getDay()]} open van ${uur(u[0])} tot ${uur(u[1])}.`;
    const r = maak.querySelector(`[name=tijd][value="${oud}"]`); if (r) r.checked = true;
  };
  const som = () => [waarde('dienst'), ...extras()].reduce((s, k) => s + (PRIJS[k] || 0), 0);
  const datum = d => `${DAG[d.getDay()]} ${d.getDate()} ${MND[d.getMonth()]}`;
  const lees = () => {
    const k = waarde('dienst'), s = waarde('stijl'), d = gekozen(), t = waarde('tijd'), wie = waarde('wie'), x = extras();
    const naam = $('#naam').value.trim(), opm = $('#opm').value.trim();
    return 'Hoi Bravo kapper, ik wil graag een afspraak maken.\n\n' + [
      `Behandeling: ${k ? NAAM[k] : 'nog kiezen'}`,
      x.length && `Erbij: ${x.map(e => NAAM[e]).join(' en ')}`,
      s && `Zoals op de site: ${STIJL[s]}`,
      wie !== 'Maakt niet uit' && `Kapper: ${wie}`,
      d ? `Wanneer: ${datum(d)}${t ? `, rond ${t} uur` : ', tijd in overleg'}` : 'Wanneer: in overleg',
      k && `Richtprijs: ${euro(som())}`,
      naam && `Naam: ${naam}`, opm && `Opmerking: ${opm}`].filter(Boolean).join('\n');
  };
  const bon = $('#bon');
  const werkBij = () => {
    const k = waarde('dienst'), s = waarde('stijl'), d = gekozen(), t = waarde('tijd'), x = extras();
    $('#voorbeeld').textContent = lees(); $('#som').textContent = euro(som());
    bon.textContent = '';
    [['Behandeling', k && NAAM[k], 'Nog kiezen'], ['Erbij', x.map(e => NAAM[e]).join(' en '), 'Niets'], ['Kapsel', s && STIJL[s], 'Geen voorbeeld'], ['Dag', d && datum(d), 'In overleg'], ['Tijd', t && `Rond ${t} uur`, 'In overleg'], ['Kapper', waarde('wie'), '']].forEach(([n, v, leeg]) => {
      const r = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = n; dd.textContent = v || leeg; if (!v) dd.className = 'leeg'; r.append(dt, dd); bon.append(r);
    });
  };
  const fout = (id, tekst) => { $('#e-'+id).textContent = tekst; return !tekst; };
  // Stappen
  const stappen = $$('.stap'), knoppen = $$('.voortgang button'); let nr = 0, verst = 0;
  const dienstOk = () => fout('dienst', waarde('dienst') ? '' : 'Kies eerst waarvoor je komt.');
  const toon = (n, focus = true) => {
    nr = n; verst = Math.max(verst, n);
    stappen.forEach((e, i) => e.hidden = i !== n);
    knoppen.forEach((e, i) => { e.classList.toggle('klaar', i < verst && i !== n); i === n ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current'); });
    $('#terug').hidden = !n; $('#verder').hidden = n === stappen.length-1; $('#stuur').hidden = n !== stappen.length-1;
    if (focus) { stappen[n].querySelector('h2').focus({preventScroll:true}); if ($('.blok').getBoundingClientRect().top < 0) $('.blok').scrollIntoView({behavior: stil ? 'auto' : 'smooth'}); }
  };
  const ganaar = n => { if (n > nr && !dienstOk()) { if (nr) toon(0); $('[name=dienst]').focus(); return; } toon(n); };
  knoppen.forEach((e, i) => e.onclick = () => ganaar(i));
  $('#verder').onclick = () => ganaar(nr + 1); $('#terug').onclick = () => ganaar(nr - 1);
  maak.addEventListener('change', e => {
    if (e.target.name === 'dienst') fout('dienst','');
    if (e.target.name === 'dag') tijden();
    werkBij();
  });
  maak.addEventListener('input', werkBij);
  $('#naam').addEventListener('input', () => { if ($('#naam').value.trim()) { fout('naam',''); $('#naam').removeAttribute('aria-invalid'); } });
  maak.addEventListener('submit', e => {
    e.preventDefault();
    if (nr < stappen.length-1) return ganaar(nr + 1);
    if (!dienstOk()) { toon(0); $('[name=dienst]').focus(); return; }
    if (!fout('naam', $('#naam').value.trim() ? '' : 'Vul je naam in, dan weet de kapper wie er komt.')) { $('#naam').setAttribute('aria-invalid', 'true'); $('#naam').focus(); return; }
    open(`https://wa.me/${TEL}?text=${encodeURIComponent(lees())}`, '_blank', 'noopener');
  });
  const HOORT = {baard:'knipbaard'};
  kiesUitLink = zoek => {
    const q = new URLSearchParams(zoek), s = q.get('s'), e = q.get('e'), k = q.get('d') || (STIJL[s] && (HOORT[s] || 'knippen'));
    const zet = (n, v) => { const r = $$(`[name=${n}]`).find(x => x.value === v); if (r) r.checked = true; };
    if (k) zet('dienst', k); if (s) zet('stijl', s); if (e) zet('extra', e);
    werkBij(); toon(0, false);
  };
  kiesUitLink(location.search);
}

// Voorbeeld in één bestand: beide pagina's staan in hetzelfde document
if ($('#pg-contact')) {
  const ga = (contact, anker) => { $('#pg-home').hidden = contact; $('#pg-contact').hidden = !contact; document.body.classList.toggle('heeft-film', !contact); const e = anker && $(anker); e ? e.scrollIntoView() : scrollTo({top:0, behavior:'instant'}); scroll(); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.defaultPrevented) return; const h = a.getAttribute('href') || '';
    if (h.startsWith('contact.html')) { e.preventDefault(); kiesUitLink(h.split('?')[1] || ''); ga(true); history.pushState({c:1}, '', '#aanvraag'); }
    else if (h[0] === '#' && h.length > 1 && !$('#pg-contact').hidden && h !== '#main2') { e.preventDefault(); ga(false, h === '#main' ? '' : h); history.pushState({}, '', h); }
  });
  addEventListener('popstate', () => ga(location.hash === '#aanvraag', location.hash !== '#aanvraag' && location.hash));
}
})();
