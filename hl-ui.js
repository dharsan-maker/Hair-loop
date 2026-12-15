/* Hair Loop - shared UI helpers: logo, toast messages, full-screen pages. */
(() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Brand mark: a loop with a leaf growing out of it.
  const logo = (px, id) => {
    const n = 'hlg' + (id || Math.random().toString(36).slice(2, 7));
    return `<svg class="hl-logo" width="${px || 64}" height="${px || 64}" viewBox="0 0 96 96" role="img" aria-label="Hair Loop"><defs><linearGradient id="${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dccbff"/><stop offset="1" stop-color="#8d71e6"/></linearGradient></defs><rect width="96" height="96" rx="28" fill="url(#${n})"/><g transform="translate(-3 2)"><circle cx="45" cy="54" r="21" fill="none" stroke="#1b1233" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="108 24" transform="rotate(8 45 54)"/><path d="M58 44c-1-15 7-24 22-24 1 15-7 24-22 24z" fill="#fff"/><path d="M60 42c5-7 10-12 16-17" stroke="#8d71e6" stroke-width="2" stroke-linecap="round" fill="none"/></g></svg>`;
  };

  const ICON = {
    ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>',
    err: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.4v.1"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/></svg>'
  };
  const msgHtml = (type, text) => `<div class="hl-msg ${type}" role="${type === 'err' ? 'alert' : 'status'}">${ICON[type] || ICON.info}<span>${esc(text)}</span></div>`;

  // Small floating message (saved, copied, errors from actions).
  let tmr;
  function toast(text, type) {
    let host = document.getElementById('hl-toast');
    if (!host) { host = document.createElement('div'); host.id = 'hl-toast'; document.body.appendChild(host); }
    host.innerHTML = msgHtml(type || 'info', text);
    host.classList.add('on');
    clearTimeout(tmr);
    tmr = setTimeout(() => host.classList.remove('on'), 3600);
  }

  // Full-screen page that slides up (used by Account, My products, Add product).
  function page(html, opts) {
    close();
    const w = document.createElement('div');
    w.id = 'hl-page';
    w.innerHTML = `<div class="hl-pg-top"><button class="hl-back" data-hl="close" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${esc((opts && opts.title) || '')}</h2><span></span></div><div class="hl-pg-body">${html}</div>`;
    document.body.appendChild(w);
    requestAnimationFrame(() => w.classList.add('on'));
    w.addEventListener('click', e => { if (e.target.closest('[data-hl=close]')) close(); });
    return w;
  }
  function close() { const w = document.getElementById('hl-page'); if (w) w.remove(); }

  // Large confirmation dialog (replaces alert/confirm).
  function confirmBox(title, body, okText, danger) {
    return new Promise(res => {
      const w = document.createElement('div');
      w.className = 'hl-dlg';
      w.innerHTML = `<div class="hl-dlg-card"><h3>${esc(title)}</h3><p>${esc(body)}</p><div class="hl-dlg-row"><button class="hl-btn ghost" data-v="0">Cancel</button><button class="hl-btn ${danger ? 'danger' : ''}" data-v="1">${esc(okText || 'OK')}</button></div></div>`;
      w.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { w.remove(); res(b.dataset.v === '1'); } });
      document.body.appendChild(w);
    });
  }

  window.HL = { esc, logo, msgHtml, toast, page, closePage: close, confirmBox };
})();
