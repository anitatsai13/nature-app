/* 動畫圖卡：單元封面列＋全螢幕播放器（試做 2026-12-07）
   - 每個單元標題下面放一排封面，左右滑著挑，點了全螢幕播放。
   - 重點文字裡原本的大圖卡框收起來，換成一顆「🎞 動畫圖卡」小按鈕。
   - 播放器：左右翻頁（圖卡本身）；上下滑、▲▼ 或方向鍵上下＝換同單元的上一份／下一份；Esc、✕、返回鍵＝關閉；📖＝回到對應重點。
   拿掉這個功能：刪掉 index.html 裡載入 reel-deck.js 的那一行即可，原本的嵌入區塊都還在。
   [AI協助 Claude] 2026-12-07 */
(function () {
  const css = `
.rdk-strip{margin:8px 0 14px;padding:10px 12px 12px;border-radius:16px;background:var(--card,#fff);border:1px solid var(--line,#e3dccf)}
.rdk-hd{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:8px;font-weight:800;font-size:.95rem;margin:0 2px 8px}
.rdk-hd>span{white-space:nowrap}
.rdk-hd small{font-weight:600;opacity:.6;font-size:.78rem}
.rdk-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px;-webkit-overflow-scrolling:touch;scrollbar-width:thin}
.rdk-tile{flex:0 0 112px;scroll-snap-align:start;border:0;background:none;padding:0;cursor:pointer;text-align:left;color:inherit;font:inherit}
.rdk-tile img{display:block;width:112px;aspect-ratio:9/16;object-fit:cover;border-radius:12px;border:1px solid var(--line,#ddd);background:#f7f1e6}
.rdk-tile b{display:block;font-size:.78rem;line-height:1.3;margin-top:5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rdk-tile span{display:block;font-size:.7rem;opacity:.6;margin-top:2px}
.rdk-tile:hover img,.rdk-tile:focus-visible img{outline:3px solid var(--sub-c,#6a4fb3);outline-offset:1px}
.rdk-chip{display:inline-flex;align-items:center;gap:6px;margin:6px 0 10px;padding:6px 14px;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:.85rem;font-weight:700;cursor:pointer;opacity:.85}
.rdk-chip:hover{opacity:1}
.rdk-ov{position:fixed;inset:0;z-index:9999;background:rgba(20,16,12,.92);display:flex;align-items:center;justify-content:center;touch-action:none}
.rdk-ov[hidden]{display:none}
.rdk-box{position:relative;height:min(100dvh - 72px,(100vw - 24px) * 16 / 9);aspect-ratio:9/16;max-width:calc(100vw - 24px);margin-top:44px}
.rdk-box iframe{width:100%;height:100%;border:0;border-radius:18px;background:#f7f1e6;display:block}
.rdk-top{position:fixed;left:50%;transform:translateX(-50%);top:8px;width:min(640px,100vw - 24px);display:flex;align-items:center;gap:8px;color:#fff;font-size:.85rem}
.rdk-btn{border:0;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-weight:800;cursor:pointer;padding:8px 13px;line-height:1}
.rdk-btn:hover{background:rgba(255,255,255,.3)}
.rdk-btn[disabled]{opacity:.25;cursor:default}
.rdk-side{position:absolute;right:-58px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px}
.rdk-side .rdk-btn{width:46px;height:46px;padding:0;font-size:1.1rem}
.rdk-bar{position:fixed;left:12px;right:12px;bottom:max(8px,env(safe-area-inset-bottom));display:flex;justify-content:space-between}
.rdk-bar .rdk-btn{font-size:.82rem}
.rdk-hint{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.7);color:#fff;padding:10px 16px;border-radius:14px;font-size:.9rem;font-weight:700;pointer-events:none;opacity:0;transition:opacity .25s;white-space:nowrap}
.rdk-hint.on{opacity:1}
@media (max-width:700px){.rdk-side{display:none}.rdk-box{height:min(100dvh - 104px,(100vw - 16px) * 16 / 9);max-width:calc(100vw - 16px);margin-top:-4px}}
@media (min-width:701px){.rdk-bar{display:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ── 讀每份圖卡的資料（從原本嵌入的 figure 抓）
  const info = f => {
    const fr = f.querySelector('iframe');
    const src = fr.getAttribute('src').split('?')[0];               // reels/07_asexual.html
    const cap = (f.querySelector('figcaption span') || {}).textContent || '';
    const pages = +((cap.match(/（(\d+) 頁/) || [])[1] || 0);
    const title = (fr.getAttribute('title') || '').replace(/^動畫圖卡：/, '');
    const art = f.closest('article.kp-card');
    const kpn = art ? ((art.textContent.match(/重點\s*(\d+)/) || [])[1] || '') : '';
    return { id: f.dataset.reel, src, cover: src.replace(/\.html$/, '_cover.jpg'), pages, title, fig: f, kpn };
  };

  // ── 播放器
  const ov = document.createElement('div'); ov.className = 'rdk-ov'; ov.hidden = true;
  ov.innerHTML = `<div class="rdk-box"><div class="rdk-top"><button class="rdk-btn" data-a="x" title="關閉（Esc）">✕</button><span class="rdk-t" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span><button class="rdk-btn" data-a="kp" title="回到這份圖卡對應的重點">📖 看重點</button></div>
<iframe title="動畫圖卡"></iframe>
<div class="rdk-side"><button class="rdk-btn" data-a="up" title="上一份（↑）">▲</button><button class="rdk-btn" data-a="dn" title="下一份（↓）">▼</button></div>
<div class="rdk-bar"><button class="rdk-btn" data-a="up">▲ 上一份</button><button class="rdk-btn" data-a="dn">下一份 ▼</button></div>
<div class="rdk-hint"></div></div>`;
  document.body.appendChild(ov);
  const fr = ov.querySelector('iframe'), tEl = ov.querySelector('.rdk-t'), hint = ov.querySelector('.rdk-hint');
  let list = [], cur = 0, unitName = '', hintTm = 0;

  const showHint = s => { hint.textContent = s; hint.classList.add('on'); clearTimeout(hintTm); hintTm = setTimeout(() => hint.classList.remove('on'), 1100); };
  function load(i, p, announce) {
    cur = Math.max(0, Math.min(list.length - 1, i)); const r = list[cur];
    fr.src = r.src + '?cards' + (p ? '&p=' + p : '');
    tEl.textContent = `${unitName}｜${cur + 1} / ${list.length}　${r.title}`;
    ov.querySelectorAll('[data-a="up"]').forEach(b => b.disabled = cur === 0);
    ov.querySelectorAll('[data-a="dn"]').forEach(b => b.disabled = cur === list.length - 1);
    if (announce) showHint(`${cur + 1} / ${list.length}　${r.title}`);
  }
  function open(units, i, p) {
    list = units.reels; unitName = units.name;
    if (ov.hidden) { ov.hidden = false; document.documentElement.style.overflow = 'hidden'; history.pushState({ rdk: 1 }, ''); }
    load(i, p, list.length > 1);
  }
  function close(fromPop) {
    if (ov.hidden) return;
    ov.hidden = true; fr.src = 'about:blank'; document.documentElement.style.overflow = '';
    if (!fromPop && history.state && history.state.rdk) history.back();
  }
  function toKp() {
    const r = list[cur]; close();
    const c = r.fig.previousElementSibling && r.fig.previousElementSibling.classList.contains('rdk-chip') ? r.fig.previousElementSibling : r.fig.parentElement;
    c.style.scrollMarginTop = '96px'; c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const step = d => { if (list[cur + d]) load(cur + d, 0, true); else showHint(d > 0 ? '已經是本單元最後一份' : '已經是第一份'); };
  ov.addEventListener('click', e => {
    const a = e.target.closest('[data-a]'); if (a) { const k = a.dataset.a; if (k === 'x') close(); else if (k === 'kp') toKp(); else step(k === 'up' ? -1 : 1); return; }
    if (e.target === ov) close();
  });
  addEventListener('popstate', () => close(true));
  const key = e => {
    if (ov.hidden) return;
    if (e.key === 'Escape') { close(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { step(-1); e.preventDefault(); }
    else if (e.key === 'ArrowDown') { step(1); e.preventDefault(); }
  };
  addEventListener('keydown', key);
  // 圖卡在 iframe 裡：同源，直接在裡面聽上下滑和方向鍵（左右留給圖卡自己翻頁）
  fr.addEventListener('load', () => {
    let d; try { d = fr.contentDocument; } catch (e) { return; } if (!d || !d.body) return;
    d.addEventListener('keydown', key);
    let x0 = 0, y0 = 0, t0 = 0;
    d.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); }, { passive: true });
    d.addEventListener('touchend', e => {
      const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.5 && Date.now() - t0 < 800) step(dy < 0 ? 1 : -1);
    }, { passive: true });
    try { fr.contentWindow.focus(); } catch (e) {}
  });
  // 圖卡最後一頁的「看重點 ↓」
  addEventListener('message', e => { if (!ov.hidden && e.source === fr.contentWindow && e.data && e.data.reelNotes) toKp(); }, true);

  // ── 把每個單元的圖卡收成封面列
  const UNITS = new Map();   // reel id → {name, reels}
  function build() {
    document.querySelectorAll('h2.sec').forEach(h => {
      if (h.dataset.rdk) return;
      const figs = []; let n = h.nextElementSibling;
      while (n && !(n.matches && n.matches('h2.sec'))) { n.querySelectorAll && n.querySelectorAll('figure.reel-card').forEach(f => figs.push(f)); n = n.nextElementSibling; }
      if (!figs.length) return;
      h.dataset.rdk = 1;
      const u = { name: h.textContent.replace(/^第\s*\d+\s*單元\s*/, '').trim(), reels: figs.map(info) };
      u.reels.forEach((r, i) => {
        UNITS.set(r.id, u);
        r.fig.style.display = 'none';                       // 原本的大框收起來（還留著，拿掉 reel-deck.js 就恢復）
        const c = document.createElement('button'); c.type = 'button'; c.className = 'rdk-chip';
        c.innerHTML = `🎞 動畫圖卡：${r.title}<span style="opacity:.6;font-weight:600">（${r.pages} 頁）</span> ▸`;
        c.onclick = () => open(u, i);
        r.fig.before(c);
      });
      const s = document.createElement('div'); s.className = 'rdk-strip';
      s.innerHTML = `<div class="rdk-hd"><span>🎞 本單元動畫圖卡</span><small>${u.reels.length} 份｜左右滑動挑選，點了全螢幕看</small></div><div class="rdk-row"></div>`;
      const row = s.querySelector('.rdk-row');
      u.reels.forEach((r, i) => {
        const t = document.createElement('button'); t.type = 'button'; t.className = 'rdk-tile'; t.title = r.title;
        t.innerHTML = `<img loading="lazy" alt="" src="${r.cover}"><b>${r.title}</b><span>${r.kpn ? '重點 ' + r.kpn + '｜' : ''}${r.pages} 頁</span>`;
        t.onclick = () => open(u, i);
        row.appendChild(t);
      });
      const after = h.nextElementSibling && h.nextElementSibling.classList.contains('unit-summary-wrap') ? h.nextElementSibling : h;
      after.after(s);
    });
  }
  // 重點標題的「🎞 圖卡第 N 頁」按鈕改成直接開播放器
  const go0 = window.reelGo;
  window.reelGo = function (id, p) { const u = UNITS.get(id); if (!u) return go0 && go0(id, p); open(u, u.reels.findIndex(r => r.id === id), p); };

  let tm = 0; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(build, 80); }).observe(document.body, { childList: true, subtree: true });
  build();
})();
