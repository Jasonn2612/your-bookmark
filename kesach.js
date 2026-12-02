// Trang Kệ sách (US-13): danh sách nhóm đã kẹp, mở khi cất nhóm cuối của cửa sổ hoặc từ menu chuột phải icon.
const t = (k, ...a) => chrome.i18n.getMessage(k, a.map(String)) || k;
const nTabs = (n) => t(n === 1 ? 'tabsOne' : 'tabsMany', n);
const COLORS = { grey: '#8e8e93', blue: '#007aff', red: '#ff3b30', yellow: '#ffcc00', green: '#34c759',
                 pink: '#ff2d55', purple: '#af52de', cyan: '#32ade6', orange: '#ff9500' };
const $ = (id) => document.getElementById(id);
const just = Number(new URLSearchParams(location.search).get('just')) || null;
let justTitle = null; // tên nhóm vừa cất (chỉ hiện khi nhóm còn trên kệ)

function h(tag, props = {}, ...kids) {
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
}
const ago = (ts) => { const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return t('agoNow'); if (m < 60) return t('agoMin', m);
  const hr = Math.round(m / 60), d = Math.round(m / 1440);
  return m < 1440 ? (hr === 1 ? t('agoHourOne') : t('agoHourMany', hr)) : (d === 1 ? t('agoDayOne') : t('agoDayMany', d)); };
const send = (m) => chrome.runtime.sendMessage(m).catch(() => ({}));

function toast(msg, undo) {
  if (!msg) return;
  const el = $('toast');
  const kids = [h('span', {}, msg)];
  if (undo) kids.push(h('button', { cls: 'undo', onclick: async () => { hide(); const r = await send(undo); toast(r?.toast); } }, t('undo')));
  el.replaceChildren(...kids); el.classList.add('on');
  const hide = () => { clearTimeout(toast.t); el.classList.remove('on'); };
  const arm = () => { clearTimeout(toast.t); toast.t = setTimeout(hide, undo ? 8000 : 2200); };
  el.onmouseenter = () => clearTimeout(toast.t); el.onmouseleave = arm; arm();
}
async function act(e, m) {
  e.currentTarget.disabled = true; // khóa sau lần bấm đầu
  const r = await send(m);
  if (r?.toast) toast(r.toast, r.undo);
}

async function render() {
  const { shelf = [] } = await chrome.storage.local.get('shelf');
  $('count').textContent = shelf.length ? (shelf.length === 1 ? t('shelfCountOne') : t('shelfCountMany', shelf.length)) : '';
  // Chỉ báo "Đã cất" khi nhóm vẫn còn trên kệ; đã mở lại hoặc xóa thì ẩn dòng này (BUG-12)
  const j = just && shelf.find((b) => b.savedAt === just);
  justTitle = j ? (j.title || t('untitled')) : null;
  $('banner').replaceChildren(...(justTitle ? [h('div', { cls: 'banner' }, h('span', { cls: 'ok', 'aria-hidden': 'true' }, '✓'),
    h('div', {}, h('b', {}, t('bannerTitle', justTitle)), t('bannerBody')))] : []));
  $('list').replaceChildren(...(shelf.length ? shelf.map((b) => {
    const mark = b.tabs[b.markIndex] || b.tabs[0];
    const pct = Math.round((mark?.ratio || 0) * 100);
    return h('div', { cls: 'book', style: { '--c': COLORS[b.color] || COLORS.grey } },
      h('span', { cls: 'bm', 'aria-hidden': 'true' }),
      h('div', { cls: 'body' },
        h('div', { cls: 'head' }, h('div', { cls: 'title' }, b.title || t('untitled')), h('div', { cls: 'meta' }, t('bookMeta', nTabs(b.tabs.length), ago(b.savedAt)))),
        mark ? h('div', { cls: 'stop' }, t('stopPct', mark.title || mark.url, pct)) : null,
        h('div', { cls: 'prog' }, h('i', { style: { width: pct + '%' } })),
        h('div', { cls: 'acts' },
          h('button', { cls: 'btn primary', title: t('tipContinue'), onclick: (e) => act(e, { type: 'restore', savedAt: b.savedAt }) }, t('btnContinue')),
          h('button', { cls: 'btn', title: t('tipUnstash'), onclick: (e) => act(e, { type: 'unstash', savedAt: b.savedAt }) }, t('btnUngroup')),
          h('button', { cls: 'btn danger', title: t('tipDelete'), onclick: (e) => act(e, { type: 'remove', savedAt: b.savedAt }) }, t('btnDelete')))));
  }) : [h('div', { cls: 'empty' }, t('emptyShelf'))]));
}

// Chữ cố định của trang theo ngôn ngữ trình duyệt
document.documentElement.lang = chrome.i18n.getUILanguage().startsWith('vi') ? 'vi' : 'en';
document.title = t('shelfTitle'); $('h1').textContent = t('shelfTitle'); $('hint').textContent = t('shelfHint');
chrome.storage.onChanged.addListener((c) => { if (c.shelf) render(); }); // tự cập nhật (US-13 BR02)
render();
