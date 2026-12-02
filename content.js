// Kẹp Sách Tab v2: dải dấu trang dính ở mép phải mỗi trang web.
// Giao diện nằm trong Shadow DOM để CSS của trang web không làm hỏng, và ngược lại.
(() => {
  if (window.top !== window || window.__kepSachTab) return; // chỉ chạy ở khung chính, chỉ một lần
  window.__kepSachTab = true;

  // Chữ giao diện theo ngôn ngữ trình duyệt: tiếng Anh mặc định, tiếng Việt cho trình duyệt tiếng Việt (_locales)
  const t = (k, ...a) => chrome.i18n.getMessage(k, a.map(String)) || k;
  const nTabs = (n) => t(n === 1 ? 'tabsOne' : 'tabsMany', n);
  const COLORS = { grey: '#8e8e93', blue: '#007aff', red: '#ff3b30', yellow: '#ffcc00', green: '#34c759',
                   pink: '#ff2d55', purple: '#af52de', cyan: '#32ade6', orange: '#ff9500' };

  const CSS = `
  :host { --ink: light-dark(#1d1d1f, #f5f5f7); --muted: light-dark(#6e6e73, #98989d); --sep: light-dark(rgba(60,60,67,.18), rgba(235,235,245,.18));
          --card: light-dark(rgba(255,255,255,.86), rgba(36,36,38,.84)); --solid: light-dark(#fff, #1c1c1e);
          --fill: light-dark(rgba(120,120,128,.14), rgba(120,120,128,.28)); --loose: light-dark(#e5e5ea, #3a3a3c);
          --blue: light-dark(#007aff, #0a84ff); --fill2: light-dark(rgba(120,120,128,.24), rgba(120,120,128,.4)); --spring: cubic-bezier(.2,.9,.25,1.1); }
  .strip, .card, .toast, .coach { font: 14px/1.4 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable", "Segoe UI", system-ui, sans-serif;
          letter-spacing: -0.01em; -webkit-font-smoothing: antialiased; color: var(--ink); text-align: left; }
  * { box-sizing: border-box; }
  button { font: inherit; letter-spacing: inherit; cursor: pointer; }
  button:focus-visible { outline: 3px solid color-mix(in srgb, var(--blue) 50%, transparent); outline-offset: 1px; }

  .strip { position: fixed; right: 0; top: 150px; display: flex; flex-direction: column; align-items: flex-end;
           padding: 8px 0 8px 24px; max-height: calc(100vh - 190px); overflow-y: auto; overflow-x: hidden; scrollbar-width: none; }
  .flag { flex: none; display: flex; align-items: center; gap: 6px; width: 38px; height: 40px; margin-bottom: 6px; padding: 0 10px 0 9px;
          border: 0; border-radius: 10px 0 0 10px; overflow: hidden; text-align: left; color: #fff; background: var(--c);
          background-image: linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0) 60%);
          box-shadow: 0 2px 8px -2px rgba(0,0,0,.28); transition: width .35s var(--spring); }
  .flag.on { width: 46px; }
  .strip.ex .flag { width: 160px; }
  .strip.ex .flag.on { width: 176px; }
  .flag[data-color="yellow"] { color: #3d2f00; }
  .flag[data-kind="stashed"] { background: color-mix(in srgb, var(--c) 20%, var(--solid)); background-image: none;
          color: color-mix(in srgb, var(--c) 65%, var(--ink)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 40%, transparent); }
  .flag[data-kind="loose"] { background: var(--loose); background-image: none; color: var(--ink); box-shadow: inset 0 0 0 1px var(--sep); }
  .flag .i { width: 20px; flex: none; text-align: center; font-size: 13px; font-weight: 700; }
  .flag .lb { flex: 1; min-width: 0; opacity: 0; transition: opacity .2s; }
  .strip.ex .flag .lb { opacity: 1; }
  .ft { display: block; font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .fc { display: block; font-size: 11px; opacity: .85; white-space: nowrap; }
  .sep { flex: none; width: 22px; height: 2px; border-radius: 2px; background: var(--sep); margin: 8px 7px 8px 0; }

  .card { position: fixed; right: 76px; top: 150px; width: 320px; max-height: min(70vh, 560px); overflow-y: auto; scrollbar-width: thin;
          padding: 16px 16px 10px 18px; border-radius: 18px; background: var(--card);
          -webkit-backdrop-filter: saturate(180%) blur(24px); backdrop-filter: saturate(180%) blur(24px);
          box-shadow: 0 0 0 .5px var(--sep), 0 24px 48px -16px rgba(0,0,0,.32);
          opacity: 0; transform: translateX(12px) scale(.98); transform-origin: right center; pointer-events: none;
          transition: opacity .2s, transform .3s var(--spring), right .35s var(--spring); }
  .card.on { opacity: 1; transform: none; pointer-events: auto; }
  .strip.ex ~ .card { right: 196px; }
  .ch { display: flex; gap: 10px; align-items: flex-start; }
  .bm { flex: none; width: 18px; height: 24px; margin-top: 2px; border: 0; padding: 0; background: var(--c);
        clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%); border-radius: 4px 4px 0 0; transition: transform .25s var(--spring); }
  button.bm:hover { transform: scale(1.15); }
  .hd { flex: 1; min-width: 0; }
  .title { font-size: 19px; font-weight: 700; letter-spacing: -0.022em; line-height: 1.2; outline: none; border-radius: 6px; overflow-wrap: anywhere; }
  .title[contenteditable="true"] { background: var(--fill); padding: 0 6px; box-shadow: 0 0 0 3px color-mix(in srgb, var(--blue) 35%, transparent); }
  .meta { font-size: 13px; color: var(--muted); margin-top: 2px; }
  .x { flex: none; width: 28px; height: 28px; border: 0; border-radius: 50%; background: var(--fill); color: var(--muted); font-size: 16px; line-height: 28px; padding: 0; }
  .prog { height: 4px; border-radius: 999px; background: var(--fill); margin-top: 8px; overflow: hidden; }
  .prog i { display: block; height: 100%; border-radius: 999px; background: var(--c); }
  .acts { display: flex; gap: 6px; margin: 14px 0 6px; flex-wrap: wrap; }
  .btn { border: 0; border-radius: 999px; padding: 0 16px; height: 32px; font-size: 13px; font-weight: 500; background: var(--fill); color: var(--ink);
         transition: transform .15s, filter .2s; }
  .btn:active { transform: scale(.95); }
  .btn:disabled { opacity: .5; cursor: default; }
  .btn.primary { background: var(--c); color: #fff; font-weight: 600; }
  .btn.primary:hover { filter: brightness(1.08); }
  .rows { list-style: none; margin: 0 -6px; padding: 0; }
  .row { display: flex; align-items: center; gap: 10px; padding: 10px 6px; border-radius: 10px; position: relative; }
  .row + .row::before { content: ""; position: absolute; top: 0; left: 34px; right: 6px; height: 1px; background: var(--sep); transform: scaleY(.5); }
  .rows.live .row { cursor: pointer; }
  .rows.live .row:hover { background: var(--fill); }
  .ic { width: 18px; height: 18px; flex: none; border-radius: 5px; object-fit: cover; }
  .lt { display: flex; align-items: center; justify-content: center; background: var(--fill); color: var(--muted); font-size: 10px; font-weight: 700; }
  .t { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .row.active .t { font-weight: 600; }
  .mark { flex: none; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; color: var(--c);
          background: color-mix(in srgb, var(--c) 14%, transparent); }
  .rx { flex: none; width: 20px; height: 20px; border: 0; border-radius: 50%; background: var(--fill); color: var(--muted); padding: 0; font-size: 14px; line-height: 20px; opacity: 0; }
  .row:hover .rx { opacity: 1; }
  .toast { position: fixed; left: 50%; bottom: 24px; transform: translate(-50%, 10px); max-width: 90vw; padding: 9px 16px; border-radius: 999px;
           background: rgba(30,30,32,.8); color: #fff; font-size: 13px; font-weight: 500; opacity: 0; pointer-events: none;
           -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); transition: .3s var(--spring); }
  .toast.on { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
  .toast { display: flex; align-items: center; gap: 12px; }
  .toast .undo { border: 0; border-radius: 999px; padding: 0 12px; height: 28px; font-size: 13px; font-weight: 600; background: rgba(255,255,255,.14); color: #64d2ff; }
  .btn.danger { background: none; color: light-dark(#ff3b30, #ff453a); padding: 0 6px; margin-left: auto; }
  .btn.danger:hover { background: color-mix(in srgb, #ff3b30 10%, transparent); }
  .confirm { margin: 14px 0 6px; padding: 12px 14px; border-radius: 12px; background: color-mix(in srgb, var(--c) 14%, transparent); }
  .confirm b { display: block; font-size: 14px; }
  .confirm p { margin: 2px 0 10px; font-size: 13px; color: var(--muted); }
  .tip { position: fixed; z-index: 3; max-width: 240px; padding: 8px 10px; border-radius: 10px; background: rgba(30,30,32,.94); color: #fff;
         font: 500 12px/1.35 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif;
         box-shadow: 0 8px 20px -8px rgba(0,0,0,.4); opacity: 0; pointer-events: none; transition: opacity .15s; }
  .tip.on { opacity: 1; }
  .dim { position: fixed; inset: 0; background: rgba(0,0,0,.18); display: none; pointer-events: none; }
  .dim.on { display: block; }
  .flag.hl { box-shadow: 0 0 0 3px light-dark(#fff, #1c1c1e), 0 0 0 6px var(--blue); }
  .coach { position: fixed; right: 200px; top: 150px; width: 340px; padding: 18px 18px 14px; border-radius: 18px; background: var(--card);
           -webkit-backdrop-filter: saturate(180%) blur(24px); backdrop-filter: saturate(180%) blur(24px);
           box-shadow: 0 0 0 .5px var(--sep), 0 24px 48px -16px rgba(0,0,0,.35); display: none; }
  .coach.on { display: block; }
  .coach .no { font-size: 12px; font-weight: 600; color: var(--blue); }
  .coach h3 { margin: 4px 0 0; font-size: 19px; font-weight: 700; letter-spacing: -0.022em; line-height: 1.25; }
  .coach p { margin: 6px 0 0; font-size: 14px; line-height: 1.5; color: var(--muted); }
  .coach .demo { display: flex; gap: 6px; margin-top: 12px; padding: 10px; border-radius: 12px; background: var(--fill); }
  .coach .demo span { border-radius: 999px; padding: 6px 14px; font-size: 13px; font-weight: 600; background: #ff9500; color: #fff; }
  .coach .demo span + span { background: rgba(30,30,32,.86); color: #64d2ff; }
  .coach .foot { display: flex; align-items: center; gap: 8px; margin-top: 16px; }
  .coach .dots { display: flex; gap: 5px; flex: 1; }
  .coach .dots i { width: 6px; height: 6px; border-radius: 3px; background: var(--fill2, rgba(120,120,128,.3)); }
  .coach .dots i.cur { width: 18px; background: var(--blue); }
  .coach .skip { border: 0; background: none; color: var(--muted); font-size: 13px; height: 32px; padding: 0 8px; }
  .coach .next { border: 0; border-radius: 999px; padding: 0 18px; height: 32px; font-size: 13px; font-weight: 600; background: var(--blue); color: #fff; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }`;

  // ---------- Dựng khung ----------
  const host = document.createElement('div');
  host.id = 'kep-sach-tab-root';
  host.style.cssText = 'all: initial; position: fixed; top: 0; right: 0; width: 0; height: 0; z-index: 2147483646; color-scheme: light dark;';
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `<style>${CSS}</style><div class="dim"></div><div class="strip"></div><div class="card" role="dialog"></div><div class="coach" role="dialog" aria-label="${t('guide')}"></div><div class="toast" role="status"></div><div class="tip" role="tooltip"></div>`;
  const $r = (s) => root.querySelector(s);
  const strip = $r('.strip'), card = $r('.card'), toastEl = $r('.toast'), tipEl = $r('.tip'), coach = $r('.coach'), dim = $r('.dim');
  document.documentElement.append(host);

  let D = null, open = null, pinned = false, hover = false, editing = false, timer = null;
  let confirmKey = null;   // nhóm đang chờ xác nhận Kẹp (US-05 BR08)
  let tour = 0;            // bước hướng dẫn đang hiện, 0 = không hiện (US-14)
  const pageId = Math.random().toString(36).slice(2) + Date.now().toString(36);

  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null) continue;
      if (k === 'cls') el.className = v;
      else if (k === 'style') for (const [sk, sv] of Object.entries(v)) el.style.setProperty(sk, sv);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null) el.append(c);
    return el;
  };
  // Khi extension được cập nhật/tải lại, script cũ trên trang mất kết nối: gỡ dải cũ thay vì để nó "chết" (BUG-03)
  let dead = false;
  const alive = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  function teardown() { dead = true; clearTimeout(timer); host.remove(); }
  async function send(m) {
    if (dead) return {};
    if (!alive()) { teardown(); return {}; }
    try { return (await chrome.runtime.sendMessage(m)) || {}; }
    catch (e) { if (!alive() || /context invalidated/i.test(String(e))) teardown(); return {}; }
  }
  const initial = (s) => ([...(s || '').trim()][0] || '•').toUpperCase();
  const ago = (ts) => { const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return t('agoNow'); if (m < 60) return t('agoMin', m);
    const hr = Math.round(m / 60), d = Math.round(m / 1440);
    return m < 1440 ? (hr === 1 ? t('agoHourOne') : t('agoHourMany', hr)) : (d === 1 ? t('agoDayOne') : t('agoDayMany', d)); };
  // Thông báo; có undo thì kèm nút Hoàn tác và giữ 8 giây, rê chuột vào thì tạm dừng đếm giờ (US-12)
  function toast(msg, undo) {
    if (!msg) return;
    const ms = undo ? 8000 : 2200;
    const kids = [h('span', {}, msg)];
    if (undo) kids.push(h('button', { cls: 'undo', onclick: async () => { hideToast(); const r = await send(undo); toast(r?.toast); } }, t('undo')));
    toastEl.replaceChildren(...kids); toastEl.classList.add('on');
    const arm = () => { clearTimeout(toast.t); toast.t = setTimeout(hideToast, ms); };
    toastEl.onmouseenter = () => clearTimeout(toast.t); toastEl.onmouseleave = arm; arm();
  }
  const hideToast = () => { clearTimeout(toast.t); toastEl.classList.remove('on'); };
  async function act(m) {
    const r = await send(m);
    if (r?.toast) toast(r.toast, r.undo);
    if (r?.open) { open = r.open; pinned = true; }
    // Vẽ lại thẻ theo trạng thái mới, kể cả khi thao tác lỗi (không có dữ liệu nào đổi) để nút không bị khóa mãi (BUG-10)
    if (D) drawCard();
  }

  // Tooltip: hiện sau 0,4 giây rê chuột hoặc khi chọn bằng phím Tab, không tràn màn hình (US-02 BR08)
  let tipT = null;
  const hideTip = () => { clearTimeout(tipT); tipEl.classList.remove('on'); };
  function showTip(el, text) {
    if (el.isContentEditable) return; // đang sửa tên thì không che ô nhập (BUG-11)
    tipEl.textContent = text; tipEl.classList.add('on');
    const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, ht = tipEl.offsetHeight;
    let top = r.top - ht - 8; if (top < 8) top = r.bottom + 8;
    tipEl.style.top = top + 'px';
    tipEl.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8)) + 'px';
  }
  function tip(el, text) {
    el.setAttribute('aria-description', text);
    el.addEventListener('mouseenter', () => { clearTimeout(tipT); tipT = setTimeout(() => showTip(el, text), 400); });
    el.addEventListener('focus', () => showTip(el, text));
    for (const ev of ['mouseleave', 'blur', 'mousedown']) el.addEventListener(ev, hideTip);
    return el;
  }
  // Nút có tooltip; lock = khóa sau lần bấm đầu để không chạy 2 lần (BUG-07)
  const btn = (label, cls, text, onclick, lock) => tip(h('button', { cls: 'btn ' + cls, onclick: (e) => { if (lock) e.currentTarget.disabled = true; hideTip(); onclick(e); } }, label), text);

  // ---------- Dữ liệu ----------
  async function load() {
    if (dead || document.hidden || editing) return;
    const s = await send({ type: 'state' });
    if (!s || !s.tabs) return;
    D = s;
    if (open && !find(open)) { open = null; pinned = false; }
    draw();
  }
  const loose = () => D.tabs.filter((t) => t.groupId === -1 && !t.pinned);
  function find(key) {
    const [k, id] = key.split(':');
    if (k === 'loose') return loose().length ? { loose: true } : null;
    if (k === 'g') return D.groups.find((g) => g.id === +id);
    return D.shelf.find((b) => b.savedAt === +id);
  }

  // ---------- Vẽ dải dấu trang ----------
  function draw() {
    host.style.display = D.hidden || document.fullscreenElement ? 'none' : '';
    const items = [];
    const active = D.tabs.find((t) => t.active);
    for (const g of D.groups) items.push({ key: 'g:' + g.id, kind: 'live', color: g.color, title: g.title || t('untitled'), raw: g.title,
      count: nTabs(D.tabs.filter((x) => x.groupId === g.id).length) + (active?.groupId === g.id ? t('viewing') : '') });
    D.shelf.forEach((b, i) => items.push({ key: 's:' + b.savedAt, kind: 'stashed', sep: i === 0 && items.length > 0, color: b.color,
      title: b.title || t('untitled'), raw: b.title, count: nTabs(b.tabs.length) + t('clippedTag') }));
    const l = loose();
    if (l.length) items.push({ key: 'loose', kind: 'loose', sep: items.length > 0, color: 'grey', title: t('loose'), count: nTabs(l.length) });

    strip.replaceChildren(...items.flatMap((it) => [
      it.sep ? h('div', { cls: 'sep', 'aria-hidden': 'true' }) : null,
      h('button', {
        cls: 'flag' + (it.key === open ? ' on' : ''), 'data-key': it.key, 'data-kind': it.kind, 'data-color': it.color,
        style: { '--c': COLORS[it.color] || COLORS.grey }, 'aria-label': `${it.title}, ${it.count}`,
        onmouseenter: () => { if (!pinned && !tour) setOpen(it.key); },
        onfocus: () => { if (!tour) setOpen(it.key); },
        onclick: () => { if (tour) return; const was = pinned && open === it.key; pinned = !was; setOpen(it.key); }
      }, h('span', { cls: 'i', 'aria-hidden': 'true' }, initial(it.raw ?? it.title)), // tên trống hiện '•' (US-01 BR03)
         h('span', { cls: 'lb' }, h('span', { cls: 'ft' }, it.title), h('span', { cls: 'fc' }, it.count)))
    ]).filter(Boolean));
    strip.classList.toggle('ex', hover || !!open || !!tour);
    drawCard();
    if (tour) drawTour(); else maybeTour();
  }

  function setOpen(key) {
    if (key !== open) confirmKey = null;
    hideTip();
    open = key;
    strip.querySelectorAll('.flag').forEach((f) => f.classList.toggle('on', f.dataset.key === key));
    strip.classList.toggle('ex', hover || !!open || !!tour);
    drawCard();
  }

  // ---------- Thẻ danh sách tab ----------
  function drawCard() {
    const item = open && find(open);
    card.classList.toggle('on', !!item);
    if (!item) return;
    const kids = open === 'loose' ? loosePage() : open.startsWith('g:') ? groupPage(item) : shelfPage(item);
    card.replaceChildren(...kids);
    // canh thẻ ngang với dấu trang đang chọn, không tràn khỏi màn hình
    requestAnimationFrame(() => {
      const f = [...strip.querySelectorAll(".flag")].find((x) => x.dataset.key === open);
      const top = f ? f.getBoundingClientRect().top - 14 : 150;
      card.style.top = Math.max(12, Math.min(top, innerHeight - card.offsetHeight - 12)) + 'px';
    });
  }

  const closeBtn = () => tip(h('button', { cls: 'x', 'aria-label': t('closeCard'), onclick: () => { pinned = false; hover = false; setOpen(null); } }, '×'), t('closeCard'));
  const icon = (tb) => {
    const letter = h('span', { cls: 'ic lt', 'aria-hidden': 'true' }, initial(tb.title));
    if (!tb.favIconUrl || !/^(https?|data):/.test(tb.favIconUrl)) return letter;
    return h('img', { cls: 'ic', src: tb.favIconUrl, alt: '', onerror: (e) => e.target.replaceWith(letter) });
  };
  const row = (tb, marked, live) => h('li', {
      cls: 'row' + (tb.active ? ' active' : ''), title: tb.url || '',
      onclick: live ? () => send({ type: 'activate', tabId: tb.id }) : null },
    icon(tb), h('span', { cls: 't' }, tb.title || tb.url || ''),
    marked ? h('span', { cls: 'mark' }, t('reading')) : null,
    live ? tip(h('button', { cls: 'rx', 'aria-label': t('closeTab'), onclick: (e) => { e.stopPropagation(); hideTip(); send({ type: 'close', tabId: tb.id }); } }, '×'), t('closeTab')) : null);

  function groupPage(g) {
    const tabs = D.tabs.filter((t) => t.groupId === g.id);
    const markId = D.lastActive[g.id] ?? tabs[0]?.id;
    const marked = tabs.find((t) => t.id === markId);
    const title = tip(h('div', { cls: 'title', tabindex: '0' }, g.title || t('untitled')), t('dblRename'));
    title.addEventListener('dblclick', () => { hideTip(); editTitle(title, g); });
    card.style.setProperty('--c', COLORS[g.color]);
    const key = 'g:' + g.id;
    const stash = () => { open = null; pinned = false; confirmKey = null; act({ type: 'stash', groupId: g.id }); };
    // Nhóm từ 10 tab trở lên: hỏi xác nhận ngay trong thẻ (US-05 BR08)
    const acts = confirmKey === key
      ? h('div', { cls: 'confirm' }, h('b', {}, t('confirmTitle', nTabs(tabs.length))), h('p', {}, t('confirmBody')),
          h('div', { cls: 'acts', style: { margin: '0' } },
            h('button', { cls: 'btn primary', onclick: (e) => { e.currentTarget.disabled = true; stash(); } }, t('btnClip')),
            h('button', { cls: 'btn', onclick: () => { confirmKey = null; drawCard(); } }, t('btnCancel'))))
      : h('div', { cls: 'acts' },
          btn(t('btnRead'), 'primary', t('tipRead'), () => act({ type: 'read', groupId: g.id })),
          btn(t('btnClip'), '', t('tipClip'),
            () => { if (tabs.length >= 10) { confirmKey = key; drawCard(); } else stash(); }, tabs.length < 10),
          btn(t('btnUngroup'), '', t('tipUngroup'), () => { open = null; pinned = false; act({ type: 'ungroup', groupId: g.id }); }, true));
    return [
      h('div', { cls: 'ch' },
        tip(h('button', { cls: 'bm', 'aria-label': t('recolor'), onclick: () => send({ type: 'color', groupId: g.id }) }), t('recolor')),
        h('div', { cls: 'hd' }, title, h('div', { cls: 'meta' }, nTabs(tabs.length) + (marked ? t('stoppedAt', marked.title || marked.url) : ''))),
        closeBtn()),
      acts,
      h('ul', { cls: 'rows live' }, tabs.map((t) => row(t, t.id === markId, true)))
    ];
  }

  function shelfPage(b) {
    const mark = b.tabs[b.markIndex] || b.tabs[0];
    const pct = Math.round((mark?.ratio || 0) * 100);
    card.style.setProperty('--c', COLORS[b.color]);
    return [
      h('div', { cls: 'ch' }, h('span', { cls: 'bm', 'aria-hidden': 'true' }),
        h('div', { cls: 'hd' }, h('div', { cls: 'title' }, b.title || t('untitled')), h('div', { cls: 'meta' }, t('metaClipped', ago(b.savedAt), nTabs(b.tabs.length)))),
        closeBtn()),
      mark ? h('div', { cls: 'meta', style: { 'margin-top': '12px' } }, t('stopPct', mark.title || mark.url, pct)) : null, // BUG-05
      h('div', { cls: 'prog' }, h('i', { style: { width: pct + '%' } })),
      h('div', { cls: 'acts' },
        btn(t('btnContinue'), 'primary', t('tipContinue'), () => { open = null; pinned = false; act({ type: 'restore', savedAt: b.savedAt }); }, true),
        btn(t('btnUngroup'), '', t('tipUnstash'), () => { open = null; pinned = false; act({ type: 'unstash', savedAt: b.savedAt }); }, true),
        btn(t('btnDelete'), 'danger', t('tipDelete'), () => { open = null; pinned = false; act({ type: 'remove', savedAt: b.savedAt }); }, true)),
      h('ul', { cls: 'rows' }, b.tabs.map((p, i) => row(p, i === b.markIndex, false)))
    ].filter(Boolean);
  }

  function loosePage() {
    const l = loose();
    card.style.setProperty('--c', 'var(--blue)');
    return [
      h('div', { cls: 'ch' }, h('span', { cls: 'bm', style: { background: '#8e8e93' }, 'aria-hidden': 'true' }),
        h('div', { cls: 'hd' }, h('div', { cls: 'title' }, t('loose')), h('div', { cls: 'meta' }, t('looseMeta', nTabs(l.length)))),
        closeBtn()),
      h('div', { cls: 'acts' }, btn(t('btnGather'), 'primary', t('tipGather'), () => act({ type: 'gather' }), true)),
      h('ul', { cls: 'rows live' }, l.map((t) => row(t, false, true)))
    ];
  }

  // ---------- Hướng dẫn lần đầu (US-14) ----------
  const TOUR = [
    { focus: 'live', title: t('tour1Title'), body: t('tour1Body') },
    { focus: 'live', title: t('tour2Title'), body: t('tour2Body'), demo: [t('btnClip'), t('undo')] },
    { focus: 'stashed', title: t('tour3Title'), body: t('tour3Body'), demo: [t('btnContinue'), t('btnUngroup')] }
  ];
  let claiming = false;
  async function maybeTour() {
    // Không hiện khi dải đang ẩn hoặc trang đang toàn màn hình (US-14 EC03, EC04)
    if (tour || claiming || !D || D.hidden || document.fullscreenElement) return;
    claiming = true;
    const r = await send({ type: 'onboardClaim', pageId });
    claiming = false;
    if (r?.show && !tour) { tour = 1; open = null; pinned = false; hover = false; draw(); }
  }
  function endTour() {
    tour = 0; coach.classList.remove('on'); dim.classList.remove('on');
    strip.querySelectorAll('.flag.hl').forEach((f) => f.classList.remove('hl'));
    send({ type: 'onboardDone' }); draw();
  }
  function drawTour() {
    const st = TOUR[tour - 1];
    const flags = [...strip.querySelectorAll('.flag')];
    const target = flags.find((f) => f.dataset.kind === st.focus) || flags.find((f) => f.dataset.kind === 'live') || flags[0];
    flags.forEach((f) => f.classList.toggle('hl', f === target));
    dim.classList.add('on');
    // Lọc phần tử rỗng: replaceChildren biến null thành chữ "null" trên màn hình (BUG-14)
    coach.replaceChildren(...[
      h('div', { cls: 'no' }, t('stepN', tour)), h('h3', {}, st.title), h('p', {}, st.body),
      st.demo ? h('div', { cls: 'demo', 'aria-hidden': 'true' }, h('span', {}, st.demo[0]), h('span', {}, st.demo[1])) : null,
      h('div', { cls: 'foot' },
        h('div', { cls: 'dots', 'aria-hidden': 'true' }, [1, 2, 3].map((n) => h('i', { cls: n === tour ? 'cur' : '' }))),
        tour < 3 ? h('button', { cls: 'skip', onclick: endTour }, t('skip')) : null,
        h('button', { cls: 'next', onclick: () => { if (tour < 3) { tour++; drawTour(); } else endTour(); } }, tour < 3 ? t('next') : t('done')))].filter(Boolean));
    coach.classList.add('on');
    requestAnimationFrame(() => {
      const top = target ? target.getBoundingClientRect().top - 20 : 150;
      coach.style.top = Math.max(12, Math.min(top, innerHeight - coach.offsetHeight - 12)) + 'px';
    });
  }

  function editTitle(el, g) {
    editing = true; pinned = true;
    el.contentEditable = 'true'; el.focus();
    root.getSelection?.()?.selectAllChildren?.(el);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
      if (e.key === 'Escape') { el.textContent = g.title || ''; el.blur(); }
    });
    el.addEventListener('blur', async () => {
      el.contentEditable = 'false'; editing = false;
      await send({ type: 'rename', groupId: g.id, title: el.textContent.trim() });
      load();
    }, { once: true });
  }

  // ---------- Rê chuột: mở khi vào, gấp lại khi rời ----------
  const hold = () => clearTimeout(timer);
  const leave = () => {
    hold();
    if (pinned || editing) return;
    timer = setTimeout(() => { hover = false; setOpen(null); }, 260);
  };
  strip.addEventListener('mouseenter', () => { hold(); hover = true; strip.classList.add('ex'); });
  strip.addEventListener('mouseleave', leave);
  card.addEventListener('mouseenter', hold);
  card.addEventListener('mouseleave', leave);
  // Không để phím tắt của trang web "nuốt" chữ khi đang gõ tên nhóm
  card.addEventListener('keydown', (e) => e.stopPropagation());
  // Bấm ra ngoài thì bỏ ghim
  document.addEventListener('mousedown', (e) => { if (pinned && !e.composedPath().includes(host)) { pinned = false; hover = false; setOpen(null); } }, true);

  // Trang web vào toàn màn hình (video, trò chơi): tạm ẩn dải. F11 không kích hoạt sự kiện này (US-11 BR04, BR05)
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) { pinned = false; hover = false; open = null; hideTip(); host.style.display = 'none'; }
    else if (D) draw();
  });

  chrome.runtime.onMessage.addListener((m) => { if (m.type === 'changed') load(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  load();
})();
