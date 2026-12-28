{
  const $ = (s, el = document) => el.querySelector(s);
  const main = $('#main');
  const byId = id => PIECES.find(p => p.id === id);
  const money = n => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
  const sizesOf = p => p.one ? ['One size'] : p.shoe ? ['40', '41', '42', '43', '44', '45'] : p.who === 'men' ? ['S', 'M', 'L', 'XL'] : ['XS', 'S', 'M', 'L'];
  const icon = n => `<svg aria-hidden="true"><use href="#s-${n}"/></svg>`;
  // close-ups exist at 480 and 900 only
  const pic = (img, alt, sizes, focus = '50% 50%', eager = false) =>
    `<img src="img/${img}-900.webp" srcset="img/${img}-480.webp 480w, img/${img}-900.webp 900w${img.endsWith('-close') ? '' : `, img/${img}-1500.webp 1500w`}" sizes="${sizes}" alt="${alt}" style="object-position:${focus}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const near = (p, sizes) => p.second ? pic(p.second, `${p.name}, worn`, sizes) : pic(p.id + '-close', `${p.name}, close up`, sizes);

  /* ---------- bag ---------- */
  const KEY = 'mokri-bag';
  let bag = [];
  try { bag = (JSON.parse(localStorage.getItem(KEY)) || []).filter(l => byId(l.id) && l.n > 0); } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { } };
  const say = t => { $('#say').textContent = ''; requestAnimationFrame(() => $('#say').textContent = t); };

  function drawBag() {
    const n = bag.reduce((a, l) => a + l.n, 0);
    $('#bag-n').textContent = n;
    if (!n) {
      $('#bag-body').innerHTML = `<div class="empty"><p>Nothing in here yet.</p><a class="btn" href="#shop">See all pieces</a></div>`;
      return;
    }
    const total = bag.reduce((a, l) => a + l.n * byId(l.id).price, 0);
    $('#bag-body').innerHTML = `<ul class="lines">${bag.map((l, i) => {
      const p = byId(l.id);
      return `<li><a class="line-pic" href="#${p.id}" tabindex="-1" aria-hidden="true">${pic(p.id, '', '96px', p.focus)}</a>
        <div class="line-info"><a href="#${p.id}">${p.name}</a><span>${p.one ? l.size : 'Size ' + l.size}</span><span>${money(p.price * l.n)}</span></div>
        <div class="qty"><button class="icon" data-less="${i}" aria-label="${l.n > 1 ? 'One fewer' : 'Remove'} ${p.name}">${icon('minus')}</button><span>${l.n}</span><button class="icon" data-more="${i}" aria-label="One more ${p.name}">${icon('plus')}</button></div></li>`;
    }).join('')}</ul>
    <div class="bag-end"><p class="sum"><span>Total</span><span>${money(total)}</span></p><button class="btn full" id="pay">Check out</button><p id="pay-note" class="note" role="status"></p></div>`;
  }
  function add(id, size) {
    const l = bag.find(x => x.id === id && x.size === size);
    l ? l.n++ : bag.push({ id, size, n: 1 });
    save(); drawBag(); say(`${byId(id).name} added to bag`); open('bag');
  }

  /* ---------- drawers ---------- */
  function open(name) {
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    const d = $('#d-' + name);
    d.showModal(); d.scrollTop = 0;
  }
  const closeAll = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());

  const sizeForm = (p, where) => `<form class="buy" data-buy="${p.id}" novalidate>
      <fieldset><legend>${p.one ? 'Size' : 'Choose a size'}</legend><div class="size-row">${sizesOf(p).map(s =>
        `<label><input type="radio" name="size-${where}" value="${s}" ${p.one ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></fieldset>
      <p class="note err" role="alert"></p>
      <button class="btn full">Add to bag</button></form>`;

  function quick(id) {
    const p = byId(id);
    $('#quick-body').innerHTML = `<div class="sheet-top"><h2>${p.name}</h2><button class="icon" data-close aria-label="Close">${icon('close')}</button></div>
      <div class="quick"><div class="quick-pic">${pic(p.id, p.name, '(min-width:520px) 420px, 90vw', p.focus)}</div><p class="price">${money(p.price)}</p>${sizeForm(p, 'q')}</div>`;
    open('quick');
  }

  /* ---------- pieces ---------- */
  const card = (p, sizes, cls = '', eager) => `<article class="card ${cls}">
      <a class="card-pic" href="#${p.id}" tabindex="-1" aria-hidden="true">${pic(p.id, '', sizes, p.focus, eager)}</a>
      <div class="card-info"><h3><a href="#${p.id}">${p.name}</a></h3><p>${money(p.price)}</p></div>
      <button class="icon add" data-quick="${p.id}" aria-label="Add ${p.name} to bag">${icon('plus')}</button></article>`;
  const G = '(min-width:1000px) 25vw, (min-width:700px) 33vw, 50vw';

  /* ---------- pages ---------- */
  function home() {
    const big = byId('ivory-suit'), rest = ['camel-coat', 'shawl-jumper', 'lace-boots', 'sheer-blouse'].map(byId);
    return `<h1 class="vh" data-title>Mokri</h1>
    <section class="doors" id="doors" aria-label="Departments">${DEPTS.map((d, i) => `
      <a class="door" href="#${d.id}" style="--i:${Math.abs(i - 2)};--focus:${d.focus};--wide:${d.wide}">
        ${pic(d.img, '', '(min-width:700px) 40vw, 100vw', '', true).replace(/ style="[^"]*"/, '')}
        <svg class="letter" viewBox="${LETTERS[i].box}" aria-hidden="true"><path d="${LETTERS[i].d}"/></svg>
        <span class="door-name">${d.name}</span></a>`).join('')}</section>

    <section class="new"><div class="row-head"><h2>New this week</h2><a class="more" href="#shop">See all ${PIECES.length} pieces</a></div>
      <div class="grid feature">${card(big, '(min-width:1000px) 50vw, 100vw', 'big')}${rest.map(p => card(p, G)).join('')}</div></section>

    <section class="wind"><div class="wind-pic">${pic('wind', 'Woman in a black jacket, her long hair blown across her face', '(min-width:900px) 60vw, 100vw', '50% 30%')}</div>
      <div class="wind-text"><h2>Black holds its shape when nothing else does.</h2><a class="btn gold" href="#tailoring">See the tailoring</a></div></section>

    <section class="two" aria-label="Women and men">
      <a href="#women">${pic('trouser-suit', '', '(min-width:700px) 50vw, 100vw', '50% 25%')}<span>Women</span></a>
      <a href="#men">${pic('rose-overcoat', '', '(min-width:700px) 50vw, 100vw', '50% 30%')}<span>Men</span></a></section>

    <section class="new"><div class="row-head"><h2>Dressed up</h2><a class="more" href="#evening">See evening</a></div>
      <div class="grid four">${['lace-dress', 'evening-jacket', 'chain-necklace', 'dark-suit'].map(byId).map(p => card(p, G)).join('')}</div></section>`;
  }

  let sort = 'new';
  function shop(which) {
    const dept = DEPTS.find(d => d.id === which);
    const title = dept ? dept.name : which === 'women' ? 'Women' : which === 'men' ? 'Men' : 'All pieces';
    let list = PIECES.filter(p => which === 'shop' || p.dept === which || p.who === which);
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    const tab = (id, n) => `<a href="#${id}" ${id === which ? 'aria-current="page"' : ''}>${n}</a>`;
    return `<section class="shop"><div class="shop-head"><h1 data-title>${title}</h1><p>${dept ? dept.line : `${list.length} pieces`}</p></div>
      <div class="bar"><nav class="tabs" aria-label="Filter pieces">${tab('shop', 'All')}${tab('women', 'Women')}${tab('men', 'Men')}${DEPTS.map(d => tab(d.id, d.name)).join('')}</nav>
      <label class="sort" for="sort"><span>Sort</span><select id="sort"><option value="new">Newest</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></label></div>
      <div class="grid four">${list.map((p, i) => card(p, G, '', i < 4)).join('')}</div></section>`;
  }

  function piece(p) {
    const d = DEPTS.find(x => x.id === p.dept);
    const also = [...PIECES.filter(x => x.id !== p.id && x.who === p.who && x.dept !== p.dept), ...PIECES.filter(x => x.id !== p.id && x.who !== p.who)].slice(0, 4);
    const S = '(min-width:1100px) 34vw, (min-width:700px) 60vw, 100vw';
    return `<section class="piece"><div class="shots" tabindex="0" aria-label="Photos of ${p.name}"><div>${pic(p.id, p.name, S, p.focus, true)}</div><div>${near(p, S)}</div></div>
      <div class="panel"><div class="panel-in"><a class="more" href="#${d.id}">${d.name}</a><h1 data-title>${p.name}</h1><p class="price">${money(p.price)}</p><p class="desc">${p.text}</p>
      ${sizeForm(p, 'p')}${p.one || p.shoe ? '' : '<button class="linkish" data-open="sizes">Size guide</button>'}</div></div></section>
      <section class="new"><div class="row-head"><h2>Wear it with</h2></div><div class="grid four">${also.map(x => card(x, G)).join('')}</div></section>`;
  }

  /* ---------- routing ---------- */
  const PAGES = ['shop', 'women', 'men', ...DEPTS.map(d => d.id)];
  const seen = {};
  let now = null, eye;
  function go() {
    const r = location.hash.slice(1) || 'home';
    if (r === 'main') return main.focus();
    if (now) seen[now] = scrollY;
    const first = now === null, back = go.back; go.back = false;
    const p = byId(r);
    now = r;
    closeAll();
    main.innerHTML = p ? piece(p) : PAGES.includes(r) ? shop(r) : home();
    if ($('#sort')) $('#sort').value = sort;
    const cur = $('.tabs [aria-current]');
    if (cur) cur.parentNode.scrollLeft = cur.offsetLeft - cur.parentNode.offsetLeft - 20;
    const t = $('[data-title]').textContent;
    document.title = t === 'Mokri' ? 'Mokri' : `${t} | Mokri`;
    document.querySelectorAll('.top-l a').forEach(a => a.toggleAttribute('aria-current', a.hash.slice(1) === r));
    scrollTo({ top: back ? seen[r] || 0 : 0, behavior: 'instant' });
    if (!first) { main.focus({ preventScroll: true }); say(t); }
    // the header logo waits until the big letters have left the screen
    eye?.disconnect();
    const doors = $('#doors');
    $('#top').classList.toggle('over', !!doors);
    if (doors) {
      // the doors part once, on arrival
      if (first) { doors.classList.add('opening'); setTimeout(() => doors.classList.remove('opening'), 1600); }
      eye = new IntersectionObserver(([e]) => $('#top').classList.toggle('over', e.isIntersecting), { rootMargin: '-72px 0px 0px' });
      eye.observe(doors);
    }
  }
  history.scrollRestoration = 'manual';
  addEventListener('popstate', () => { go.back = true; });
  addEventListener('hashchange', go);

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('button, a, dialog');
    if (!b) return;
    if (b.matches('a[href^="#"]')) {
      go.back = false; seen.click = 1;
      if (b.hash.slice(1) === (now === 'home' ? 'home' : now)) { e.preventDefault(); closeAll(); scrollTo(0, 0); }
      return;
    }
    if (b.dataset.open) return open(b.dataset.open);
    if ('close' in b.dataset) return b.closest('dialog').close();
    if (b.dataset.quick) return quick(b.dataset.quick);
    if (b.dataset.more) { bag[b.dataset.more].n++; save(); drawBag(); $(`[data-more="${b.dataset.more}"]`)?.focus(); return; }
    if (b.dataset.less) {
      const i = +b.dataset.less;
      if (--bag[i].n < 1) bag.splice(i, 1);
      save(); drawBag(); ($(`[data-less="${i}"]`) || $('#d-bag [data-close]')).focus(); return;
    }
    if (b.id === 'pay') { $('#pay-note').textContent = 'Checkout is not open yet. Your bag stays saved on this device.'; return; }
    if (b.tagName === 'DIALOG' && e.target === b) {
      const r = b.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) b.close();
    }
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-buy]');
    if (!f) return;
    e.preventDefault();
    const s = $('input:checked', f);
    if (!s) { $('.err', f).textContent = 'Choose a size first.'; $('input', f).focus(); return; }
    add(f.dataset.buy, s.value);
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'sort') { sort = e.target.value; const y = scrollY; main.innerHTML = shop(now); $('#sort').value = sort; scrollTo({ top: y, behavior: 'instant' }); $('#sort').focus(); }
    if (e.target.type === 'radio') $('.err', e.target.form).textContent = '';
  });
  const find = () => {
    const q = $('#q').value.trim().toLowerCase();
    const hit = q ? PIECES.filter(p => q.split(/\s+/).every(w => `${p.name} ${p.dept} ${p.who} ${p.text}`.toLowerCase().includes(w))) : [];
    $('#q-out').innerHTML = !q ? '' : hit.length
      ? `<ul class="lines">${hit.map(p => `<li><a class="line-pic" href="#${p.id}" tabindex="-1" aria-hidden="true">${pic(p.id, '', '96px', p.focus)}</a><div class="line-info"><a href="#${p.id}">${p.name}</a><span>${money(p.price)}</span></div></li>`).join('')}</ul>`
      : `<p>No match. Try a colour or a type of piece, such as “black” or “coat”.</p>`;
  };
  $('#q').addEventListener('input', find);

  drawBag(); go();
}
