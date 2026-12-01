// Kẹp Sách Tab v2: phần chạy nền.
// Giữ toàn bộ thao tác với tab/nhóm tab; dải dấu trang trên mỗi trang (content.js) chỉ gửi yêu cầu tới đây.

const COLOR_ORDER = ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange'];
const RECENT_MAX = 500; // số trang gần nhất được nhớ (US-02 BR07)
const STORE_FULL = 'Không kẹp được, bộ nhớ đã đầy. Hãy bỏ bớt nhóm đã kẹp.';

// ---------- Hàng đợi ghi bộ nhớ (BUG-02) ----------
// Mọi thao tác đọc-sửa-ghi trên cùng một khóa chạy lần lượt, đọc bản mới nhất ngay trước khi ghi,
// để hai thao tác chồng nhau (ví dụ Đọc tiếp + Kẹp lại) không ghi đè mất dữ liệu của nhau.
function queue() {
  let tail = Promise.resolve();
  return (fn) => { const run = tail.then(fn); tail = run.catch(() => {}); return run; };
}
const shelfQ = queue(), recentQ = queue();
const editShelf = (fn) => shelfQ(async () => {
  const { shelf = [] } = await chrome.storage.local.get('shelf');
  const next = fn(shelf);
  await chrome.storage.local.set({ shelf: next });
  return next;
});

// ---------- Nhớ "tab đang đọc" theo địa chỉ trang (EPIC-01 BR-C04, US-02 BR06, BR07) ----------
// Lưu lịch sử: địa chỉ trang -> thời điểm xem gần nhất. Không phụ thuộc mã nhóm nên giữ được qua lần khởi động lại.
function touch(url) {
  if (!url) return Promise.resolve();
  return recentQ(async () => {
  const { recent = {} } = await chrome.storage.local.get('recent');
  recent[url] = Date.now();
  const keys = Object.keys(recent);
  if (keys.length > RECENT_MAX) keys.sort((a, b) => recent[a] - recent[b]).slice(0, keys.length - RECENT_MAX).forEach((k) => delete recent[k]);
  await chrome.storage.local.set({ recent });
  });
}
// Tab đang đọc của mỗi nhóm = tab trong nhóm có trang được xem gần nhất; không có thì tab đầu tiên
function markOf(groupTabs, recent) {
  let best = groupTabs[0], bestAt = -1;
  for (const t of groupTabs) { const at = recent[t.url] ?? -1; if (at > bestAt) { best = t; bestAt = at; } }
  return best;
}
async function marks(tabs) {
  const { recent = {} } = await chrome.storage.local.get('recent');
  const by = {};
  for (const t of tabs) if (t.groupId !== -1) (by[t.groupId] ||= []).push(t);
  const out = {};
  for (const [gid, list] of Object.entries(by)) out[gid] = markOf(list, recent)?.id;
  return out;
}

// ---------- Lấy trạng thái của một cửa sổ ----------
async function state(windowId) {
  const [groups, tabs, local] = await Promise.all([
    chrome.tabGroups.query({ windowId }),
    chrome.tabs.query({ windowId }),
    chrome.storage.local.get(['shelf', 'hidden'])
  ]);
  const mine = groups.filter((g) => g.windowId === undefined || g.windowId === windowId);
  mine.sort((a, b) => tabs.findIndex((t) => t.groupId === a.id) - tabs.findIndex((t) => t.groupId === b.id));
  return {
    groups: mine.map((g) => ({ id: g.id, title: g.title, color: g.color })),
    tabs: tabs.map((t) => ({ id: t.id, title: t.title, url: t.url, favIconUrl: t.favIconUrl, active: t.active, groupId: t.groupId, pinned: t.pinned })),
    shelf: local.shelf || [],
    hidden: !!local.hidden,
    lastActive: await marks(tabs)
  };
}

// ---------- Nhận yêu cầu từ dải dấu trang ----------
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  handle(msg, sender.tab?.windowId).then((r) => reply(r ?? {}), (e) => reply({ error: String(e) }));
  return true; // trả lời bất đồng bộ
});

async function handle(m, win) {
  switch (m.type) {
    case 'state': return state(win);
    case 'activate': await chrome.tabs.update(m.tabId, { active: true }); return;
    case 'close': await chrome.tabs.remove(m.tabId); return;
    case 'read': return readGroup(win, m.groupId);
    case 'stash': return stashGroup(win, m.groupId);
    case 'restore': return restoreBook(win, m.savedAt);
    case 'remove': return removeBook(m.savedAt);
    case 'rename': await chrome.tabGroups.update(m.groupId, { title: m.title }); return;
    case 'color': {
      const g = (await chrome.tabGroups.query({ windowId: win })).find((x) => x.id === m.groupId);
      if (g) await chrome.tabGroups.update(g.id, { color: COLOR_ORDER[(COLOR_ORDER.indexOf(g.color) + 1) % COLOR_ORDER.length] });
      return;
    }
    case 'gather': return gather(win);
  }
}

const groupTabs = async (win, gid) => (await chrome.tabs.query({ windowId: win })).filter((t) => t.groupId === gid);

// "Đọc": mở nhóm này, gấp gọn các nhóm khác, nhảy tới tab đang đọc dở
async function readGroup(win, gid) {
  const groups = await chrome.tabGroups.query({ windowId: win });
  const tabs = await groupTabs(win, gid);
  const { recent = {} } = await chrome.storage.local.get('recent');
  const mark = markOf(tabs, recent);
  if (mark) await chrome.tabs.update(mark.id, { active: true });
  await Promise.all(groups.map((g) => chrome.tabGroups.update(g.id, { collapsed: g.id !== gid })));
}

// Vị trí cuộn của một tab (trang hệ thống thì bỏ qua)
async function scrollOf(tabId) {
  try {
    const [r] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        return { y: scrollY, ratio: max > 0 ? Math.min(1, scrollY / max) : 0 };
      }
    });
    return r.result || { y: 0, ratio: 0 };
  } catch { return { y: 0, ratio: 0 }; }
}

// "Kẹp lại": lưu nhóm + vị trí cuộn từng tab, rồi đóng các tab
async function stashGroup(win, gid) {
  const g = (await chrome.tabGroups.query({ windowId: win })).find((x) => x.id === gid);
  const tabs = await groupTabs(win, gid);
  if (!g || !tabs.length) return;
  const { recent = {} } = await chrome.storage.local.get('recent');
  const mark = markOf(tabs, recent);
  const pages = await Promise.all(tabs.map(async (t) => ({ url: t.url, title: t.title, favIconUrl: t.favIconUrl, ...(await scrollOf(t.id)) })));
  const book = { title: g.title, color: g.color, savedAt: Date.now(), tabs: pages,
                 markIndex: Math.max(0, tabs.indexOf(mark)) };
  // Bộ nhớ đầy: báo lỗi, không đóng tab nào (US-05 BR05)
  try { await editShelf((shelf) => [book, ...shelf]); } catch { return { toast: STORE_FULL }; }
  const all = await chrome.tabs.query({ windowId: win });
  if (all.length === tabs.length) await chrome.tabs.create({ windowId: win }); // tránh đóng mất cửa sổ
  await chrome.tabs.remove(tabs.map((t) => t.id));
  return { toast: `Đã kẹp "${g.title || 'Chưa đặt tên'}" lại` };
}

// "Đọc tiếp": mở lại cả nhóm đúng tên, đúng màu, cuộn về chỗ cũ
// Nhóm đang được mở lại: bỏ qua các lần bấm Đọc tiếp tiếp theo (US-06 BR05)
const restoring = new Set();
async function restoreBook(win, savedAt) {
  if (restoring.has(savedAt)) return;
  restoring.add(savedAt);
  try { return await doRestore(win, savedAt); } finally { restoring.delete(savedAt); }
}
async function doRestore(win, savedAt) {
  const { shelf = [] } = await chrome.storage.local.get('shelf');
  const b = shelf.find((x) => x.savedAt === savedAt);
  if (!b) return;
  // Mở từng tab; tab nào trình duyệt từ chối mở thì bỏ qua, không làm hỏng cả nhóm (BUG-04)
  const opened = []; // [vị trí trong nhóm đã kẹp, tab mới]
  for (const [i, p] of b.tabs.entries()) {
    try { opened.push([i, await chrome.tabs.create({ windowId: win, url: p.url, active: false })]); } catch { /* bỏ qua tab này */ }
  }
  const name = b.title || 'Chưa đặt tên';
  if (!opened.length) return { toast: `Không mở được tab nào của "${name}". Nhóm vẫn được giữ lại.` };
  const markPair = opened.find(([i]) => i === b.markIndex) || opened[0];
  await chrome.tabs.update(markPair[1].id, { active: true });
  const gid = await chrome.tabs.group({ tabIds: opened.map(([, t]) => t.id), createProperties: { windowId: win } });
  await chrome.tabGroups.update(gid, { title: b.title, color: b.color, collapsed: false });
  const { pendingScroll = {} } = await chrome.storage.session.get('pendingScroll');
  opened.forEach(([i, t]) => { if (b.tabs[i].y > 0) pendingScroll[t.id] = { y: b.tabs[i].y, ratio: b.tabs[i].ratio }; });
  await chrome.storage.session.set({ pendingScroll });
  await touch(b.tabs[markPair[0]]?.url); // tab đang đọc lúc kẹp vẫn là tab đang đọc (US-06 BR04)
  // Xóa khỏi kệ trên bản mới nhất, không ghi đè thay đổi xảy ra trong lúc mở tab (BUG-02)
  await editShelf((shelf) => shelf.filter((x) => x.savedAt !== savedAt));
  const failed = b.tabs.length - opened.length;
  return { toast: failed ? `Mở lại "${name}", ${failed} tab không mở được.` : `Mở lại "${name}", đọc tiếp thôi!` };
}

async function removeBook(savedAt) {
  let b;
  await editShelf((shelf) => { b = shelf.find((x) => x.savedAt === savedAt); return shelf.filter((x) => x.savedAt !== savedAt); });
  return { toast: `Đã bỏ "${b?.title || 'Chưa đặt tên'}"` };
}

async function gather(win) {
  const loose = (await chrome.tabs.query({ windowId: win })).filter((t) => t.groupId === -1 && !t.pinned);
  if (!loose.length) return;
  const gid = await chrome.tabs.group({ tabIds: loose.map((t) => t.id), createProperties: { windowId: win } });
  await chrome.tabGroups.update(gid, { title: 'Nhóm mới', color: COLOR_ORDER[Math.floor(Math.random() * COLOR_ORDER.length)] });
  return { toast: 'Đã gom trang rời thành "Nhóm mới"', open: 'g:' + gid };
}

// ---------- Ẩn/hiện dải dấu trang (Alt+B hoặc bấm icon) ----------
async function toggle() {
  const { hidden } = await chrome.storage.local.get('hidden');
  await chrome.storage.local.set({ hidden: !hidden });
}
chrome.commands.onCommand.addListener((c) => { if (c === 'toggle-bookmarks') toggle(); });
chrome.action.onClicked.addListener(toggle);

// ---------- Cập nhật lịch sử trang đã xem (US-02 BR07) ----------
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try { await touch((await chrome.tabs.get(tabId)).url); } catch { /* tab đã đóng */ }
});
// Tab đang xem chuyển sang trang khác (bấm link): nhãn đi theo trang mới (US-02 EC07)
chrome.tabs.onUpdated.addListener((tabId, info, tab) => { if (info?.url && tab?.active) touch(info.url); });

// ---------- Mở lại xong thì cuộn về chỗ cũ ----------
chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  if (info?.status !== 'complete') return;
  const { pendingScroll = {} } = await chrome.storage.session.get('pendingScroll');
  const pos = pendingScroll[tabId];
  if (!pos) return;
  delete pendingScroll[tabId];
  await chrome.storage.session.set({ pendingScroll });
  try {
    await chrome.scripting.executeScript({
      target: { tabId }, args: [pos],
      func: (p) => {
        const go = () => { const max = document.documentElement.scrollHeight - innerHeight; scrollTo({ top: p.y <= max ? p.y : p.ratio * max, behavior: 'instant' }); };
        go(); setTimeout(go, 800);
      }
    });
  } catch { /* trang hệ thống */ }
});

// ---------- Báo cho mọi trang vẽ lại khi có thay đổi ----------
let bt;
function changed() {
  clearTimeout(bt);
  bt = setTimeout(async () => {
    for (const t of await chrome.tabs.query({})) chrome.tabs.sendMessage(t.id, { type: 'changed' }).catch(() => {});
  }, 150);
}
for (const e of ['onCreated', 'onRemoved', 'onUpdated', 'onMoved', 'onActivated', 'onAttached', 'onDetached']) chrome.tabs[e].addListener(changed);
for (const e of ['onCreated', 'onUpdated', 'onRemoved', 'onMoved']) chrome.tabGroups[e].addListener(changed);
chrome.storage.onChanged.addListener(changed);
