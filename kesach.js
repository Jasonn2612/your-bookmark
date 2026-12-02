// Trang Kệ sách (US-13): danh sách nhóm đã kẹp, mở khi cất nhóm cuối của cửa sổ hoặc từ menu chuột phải icon.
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
  return m < 1 ? 'vừa xong' : m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.round(m / 60)} giờ trước` : `${Math.round(m / 1440)} ngày trước`; };
const send = (m) => chrome.runtime.sendMessage(m).catch(() => ({}));

function toast(msg, undo) {
  if (!msg) return;
  const el = $('toast');
  const kids = [h('span', {}, msg)];
  if (undo) kids.push(h('button', { cls: 'undo', onclick: async () => { hide(); const r = await send(undo); toast(r?.toast); } }, 'Hoàn tác'));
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
  $('count').textContent = shelf.length ? `${shelf.length} nhóm đã kẹp` : '';
  // Chỉ báo "Đã cất" khi nhóm vẫn còn trên kệ; đã mở lại hoặc xóa thì ẩn dòng này (BUG-12)
  const j = just && shelf.find((b) => b.savedAt === just);
  justTitle = j ? (j.title || 'Chưa đặt tên') : null;
  $('banner').replaceChildren(...(justTitle ? [h('div', { cls: 'banner' }, h('span', { cls: 'ok', 'aria-hidden': 'true' }, '✓'),
    h('div', {}, h('b', {}, `Đã cất "${justTitle}".`), ' Không tab nào bị mất. Các nhóm đã cất nằm ở đây và ở dấu trang mờ bên mép phải mọi trang web.'))] : []));
  $('list').replaceChildren(...(shelf.length ? shelf.map((b) => {
    const mark = b.tabs[b.markIndex] || b.tabs[0];
    const pct = Math.round((mark?.ratio || 0) * 100);
    return h('div', { cls: 'book', style: { '--c': COLORS[b.color] || COLORS.grey } },
      h('span', { cls: 'bm', 'aria-hidden': 'true' }),
      h('div', { cls: 'body' },
        h('div', { cls: 'head' }, h('div', { cls: 'title' }, b.title || 'Chưa đặt tên'), h('div', { cls: 'meta' }, `${b.tabs.length} tab · kẹp ${ago(b.savedAt)}`)),
        mark ? h('div', { cls: 'stop' }, `Dừng ở "${mark.title || mark.url}" · ${pct}%`) : null,
        h('div', { cls: 'prog' }, h('i', { style: { width: pct + '%' } })),
        h('div', { cls: 'acts' },
          h('button', { cls: 'btn primary', title: 'Mở lại cả nhóm và cuộn về chỗ đang đọc', onclick: (e) => act(e, { type: 'restore', savedAt: b.savedAt }) }, 'Đọc tiếp'),
          h('button', { cls: 'btn', title: 'Mở lại các tab dạng rời, không gom nhóm', onclick: (e) => act(e, { type: 'unstash', savedAt: b.savedAt }) }, 'Bỏ nhóm'),
          h('button', { cls: 'btn danger', title: 'Xóa hẳn nhóm này. Có 8 giây để hoàn tác', onclick: (e) => act(e, { type: 'remove', savedAt: b.savedAt }) }, 'Xóa'))));
  }) : [h('div', { cls: 'empty' }, 'Kệ sách đang trống. Bấm "Kẹp" trên một dấu trang để cất nhóm vào đây.')]));
}

chrome.storage.onChanged.addListener((c) => { if (c.shelf) render(); }); // tự cập nhật (US-13 BR02)
render();
