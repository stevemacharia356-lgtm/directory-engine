(function () {
  'use strict';

  const DISMISS_KEY = 'ke_pub_install_dismissed_at';
  const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;
  const BOOKINGS_STORAGE_KEY = 'kedirectory_my_bookings_v1';
  let deferredPrompt = null;
  let wasOffline = !navigator.onLine;
  let scanTimer = null;

  function isStandalone() {
    try { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; }
    catch (e) { return false; }
  }
  function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent || '') && !window.MSStream; }
  function isDismissed() {
    try { const ts = Number(localStorage.getItem(DISMISS_KEY) || 0); return ts > 0 && Date.now() - ts < DISMISS_TTL_MS; }
    catch (e) { return false; }
  }
  function esc(str) {
    return String(str == null ? '' : str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  function injectStyles() {
    if (document.getElementById('kePubPwaStyles')) return;
    const style = document.createElement('style');
    style.id = 'kePubPwaStyles';
    style.textContent = `
      .ke-offline-banner { display:none; position:sticky; top:0; z-index:99990; background:#fffbeb; color:#92400e; border-bottom:1px solid #fcd34d; padding:8px 14px; font-size:13px; font-weight:600; line-height:1.4; text-align:center; }
      .ke-offline-banner.visible { display:block; }
      .ke-online-toast { display:none; position:fixed; bottom:20px; left:50%; transform:translateX(-50%); z-index:99995; background:#166534; color:#fff; padding:9px 16px; border-radius:999px; font-size:13px; font-weight:700; box-shadow:0 6px 20px rgba(0,0,0,0.2); white-space:nowrap; }
      .ke-online-toast.visible { display:block; }
      .ke-pub-install-bar-outer { padding:0 12px; }
      .ke-pub-install-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; max-width:1160px; margin:8px auto 0; padding:8px 12px; background:linear-gradient(135deg,#eff6ff 0%,#fff7ed 100%); border:1px solid #bfdbfe; border-radius:12px; box-shadow:0 2px 8px rgba(0,102,204,0.08); flex-wrap:wrap; }
      .ke-pub-install-left { display:flex; align-items:center; gap:9px; flex:1 1 200px; min-width:0; }
      .ke-pub-install-left img { width:34px; height:34px; border-radius:8px; flex-shrink:0; }
      .ke-pub-install-title { font-size:13px; font-weight:800; color:#0f172a; line-height:1.25; }
      .ke-pub-install-sub { font-size:11.5px; color:#475569; line-height:1.3; }
      .ke-pub-install-btns { display:flex; align-items:center; gap:6px; flex-shrink:0; }
      .ke-pub-install-cta { background:#0066cc; color:#fff; border:none; border-radius:8px; padding:7px 12px; font-size:12px; font-weight:800; cursor:pointer; white-space:nowrap; }
      .ke-pub-install-x { background:#fff; color:#475569; border:1px solid #cbd5e1; border-radius:7px; width:28px; height:28px; font-size:15px; font-weight:700; cursor:pointer; line-height:1; }
      .ke-pub-install-guide { display:none; width:100%; font-size:12px; color:#1e3a8a; background:#fff; border:1px solid #bfdbfe; border-radius:8px; padding:8px 10px; line-height:1.45; margin-top:6px; }
      .ke-pub-install-guide.show { display:block; }
      .ke-order-pwa-card { margin:12px 0 4px; padding:12px 13px; background:linear-gradient(135deg,#eff6ff 0%,#fff7ed 100%); border:1.5px solid #93c5fd; border-radius:12px; text-align:left; }
      .ke-order-pwa-title { font-size:13.5px; font-weight:800; color:#0f172a; margin-bottom:4px; }
      .ke-order-pwa-desc { font-size:12px; color:#334155; line-height:1.42; margin-bottom:9px; }
      .ke-order-pwa-row { display:flex; flex-wrap:wrap; gap:7px; align-items:center; }
      .ke-order-pwa-btn { background:#0066cc; color:#fff; border:none; border-radius:8px; padding:8px 12px; font-size:12px; font-weight:800; cursor:pointer; }
      .ke-order-pwa-btn.alt { background:#0f172a; }
      .ke-order-pwa-ios { margin-top:8px; padding:7px 9px; background:#fff; border:1px solid #fed7aa; border-radius:8px; font-size:11.5px; color:#7c2d12; line-height:1.42; }
      .ke-order-pwa-ref { margin-top:7px; font-size:11.5px; color:#475569; word-break:break-all; }
      .ke-floating-order-pwa { position:fixed; bottom:16px; left:12px; right:12px; max-width:440px; margin:0 auto; z-index:99985; box-shadow:0 12px 32px rgba(15,23,42,0.28); }
      .ke-recovery-banner { background:#eff6ff; border-bottom:1px solid #93c5fd; color:#1e3a8a; padding:9px 14px; font-size:12.5px; text-align:center; font-weight:600; }
      [data-ke-offline-paused="1"] { opacity:0.55 !important; cursor:not-allowed !important; }
    `;
    document.head.appendChild(style);
  }

  function ensureConnectionElements() {
    let banner = document.getElementById('keOfflineBanner');
    if (!banner && document.body) {
      banner = document.createElement('div');
      banner.id = 'keOfflineBanner';
      banner.className = 'ke-offline-banner';
      banner.setAttribute('role', 'status');
      banner.textContent = 'You are offline — showing saved info. Turn on mobile data or Wi-Fi to load latest updates or send orders.';
      document.body.insertBefore(banner, document.body.firstChild);
    }
    let toast = document.getElementById('keOnlineToast');
    if (!toast && document.body) {
      toast = document.createElement('div');
      toast.id = 'keOnlineToast';
      toast.className = 'ke-online-toast';
      toast.setAttribute('role', 'status');
      toast.textContent = 'Back online — live updates restored!';
      document.body.appendChild(toast);
    }
    return { banner, toast };
  }

  async function triggerInstall(guideEl) {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          const bar = document.getElementById('kePubInstallOuter');
          if (bar) bar.remove();
          return true;
        }
        return false;
      } catch (e) {}
    }
    if (guideEl) {
      guideEl.innerHTML = isIos()
        ? '<strong>On iPhone / iPad Safari:</strong> 1. Tap <strong>Share (↑)</strong> at the bottom &rarr; 2. Tap <strong>Add to Home Screen</strong> &rarr; 3. Tap <strong>Add</strong>.'
        : '<strong>Quick Install (&lt; 1 MB):</strong> Tap your browser menu (<strong>⋮</strong>) &rarr; tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.';
      guideEl.classList.add('show');
    }
    return false;
  }

  function copyText(text, btnEl, label) {
    const ok = () => {
      if (!btnEl) return;
      const old = btnEl.textContent;
      btnEl.textContent = 'Copied!';
      setTimeout(() => { btnEl.textContent = label || old; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(() => window.prompt('Copy this:', text));
    } else { window.prompt('Copy this:', text); }
  }

  function getLatestSavedBooking() {
    try {
      const raw = JSON.parse(localStorage.getItem(BOOKINGS_STORAGE_KEY) || '[]');
      const list = Array.isArray(raw) ? raw : [];
      if (!list.length) return null;
      return list[0] || list[list.length - 1];
    } catch (e) { return null; }
  }

  function buildPostOrderCard(opts) {
    const latest = (!opts || !opts.bookingRef) ? getLatestSavedBooking() : null;
    const ref = (opts && opts.bookingRef) || (latest && (latest.bookingRef || latest.ref)) || '';
    const baseUrl = window.location.origin + window.location.pathname;
    const recoveryUrl = (opts && opts.recoveryUrl) || (ref ? `${baseUrl}?ke_ref=${encodeURIComponent(ref)}` : window.location.href);
    const ios = isIos();
    const installed = isStandalone();
    if (installed && !ref) return '';
    return `
      <div class="ke-order-pwa-card" data-ke-pwa-post="1">
        <div class="ke-order-pwa-title">📲 Save App to Track Your Order (&lt; 1 MB)</div>
        <div class="ke-order-pwa-desc">Install Kedirectory (just <strong>&lt; 1 MB</strong>) to track your booking or order status, copy M-Pesa details, and message the shop anytime.</div>
        <div class="ke-order-pwa-row">
          ${installed ? '' : `<button type="button" class="ke-order-pwa-btn" data-ke-install="1">${ios ? 'How to Save on iPhone' : 'Install Kedirectory (< 1 MB)'}</button>`}
          ${ref ? `<button type="button" class="ke-order-pwa-btn alt" data-ke-copy-ref="${esc('Order Ref: ' + ref + ' | ' + recoveryUrl)}">Copy Ref &amp; Recovery Link</button>` : ''}
        </div>
        <div class="ke-pub-install-guide" data-ke-guide="1"></div>
        ${ios ? '<div class="ke-order-pwa-ios"><strong>iPhone Tip:</strong> Tap <strong>Share (↑)</strong> &rarr; <strong>Add to Home Screen</strong>. Copy your Order Ref above so Safari\'s isolated Home Screen storage never loses your order.</div>' : ''}
        ${ref ? `<div class="ke-order-pwa-ref">Order Ref: <strong>${esc(ref)}</strong></div>` : ''}
      </div>
    `;
  }

  function injectPostOrderIntoVisibleContainer() {
    const html = buildPostOrderCard();
    if (!html) return;
    const candidates = Array.from(document.querySelectorAll('#mktDrawerOverlay, #bookingModal, #myBookingsModal, [role="dialog"], .bkm-modal, .mkt-drawer'));
    const visible = candidates.find((el) => {
      if (!el || el.querySelector('[data-ke-pwa-post="1"]')) return false;
      const st = window.getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
      return /BK-\d{4}|submitted|received|request sent|order placed|booking sent/i.test(el.textContent || '');
    });
    if (visible) {
      const target = visible.querySelector('.mkt-drawer-body, .bkm-body, .modal-body') || visible;
      const wrap = document.createElement('div');
      wrap.innerHTML = html;
      target.appendChild(wrap.firstElementChild);
      return;
    }
    if (document.querySelector('.ke-floating-order-pwa')) return;
    const wrap = document.createElement('div');
    wrap.className = 'ke-floating-order-pwa';
    wrap.innerHTML = html.replace('class="ke-order-pwa-card"', 'class="ke-order-pwa-card" style="position:relative;padding-right:34px;"');
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Dismiss');
    close.textContent = '×';
    close.style.cssText = 'position:absolute;top:8px;right:8px;background:#fff;border:1px solid #cbd5e1;border-radius:6px;width:24px;height:24px;font-weight:800;cursor:pointer;color:#334155;';
    close.addEventListener('click', () => wrap.remove());
    wrap.firstElementChild.appendChild(close);
    document.body.appendChild(wrap);
  }

  function maybeInjectIntoMyBookingsDrawer() {
    if (isStandalone()) return;
    const drawers = document.querySelectorAll('#myBookingsDrawer, #myBookingsOverlay, [aria-label*="My Orders"], [aria-label*="My Bookings"]');
    drawers.forEach((el) => {
      if (!el || el.querySelector('[data-ke-pwa-post="1"]')) return;
      const st = window.getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      const latest = getLatestSavedBooking();
      if (!latest) return;
      const body = el.querySelector('.mbd-body, .drawer-body') || el;
      const wrap = document.createElement('div');
      wrap.style.padding = '0 12px 6px';
      wrap.innerHTML = buildPostOrderCard({ bookingRef: latest.bookingRef || latest.ref || '' });
      body.insertBefore(wrap, body.firstChild);
    });
  }

  function renderInstallBar() {
    if (isStandalone() || isDismissed() || document.getElementById('kePubInstallOuter') || !document.body) return;
    const header = document.querySelector('header');
    const outer = document.createElement('div');
    outer.id = 'kePubInstallOuter';
    outer.className = 'ke-pub-install-bar-outer';
    outer.innerHTML = `
      <div class="ke-pub-install-bar" role="region" aria-label="Install Kedirectory App">
        <div class="ke-pub-install-left">
          <img src="/icons/icon-192.png" alt="Kedirectory" width="34" height="34" />
          <div>
            <div class="ke-pub-install-title">📲 Install Kedirectory App (&lt; 1 MB)</div>
            <div class="ke-pub-install-sub">Faster local search, prices &amp; easy order tracking — just &lt; 1 MB.</div>
          </div>
        </div>
        <div class="ke-pub-install-btns">
          <button type="button" id="kePubInstallBtn" class="ke-pub-install-cta">${isIos() ? 'How to Install' : 'Install (< 1 MB)'}</button>
          <button type="button" id="kePubInstallClose" class="ke-pub-install-x" aria-label="Dismiss">&times;</button>
        </div>
        <div id="kePubInstallGuide" class="ke-pub-install-guide"></div>
      </div>
    `;
    if (header && header.parentNode) header.parentNode.insertBefore(outer, header.nextSibling);
    else document.body.insertBefore(outer, document.body.firstChild);
    document.getElementById('kePubInstallBtn').addEventListener('click', () => triggerInstall(document.getElementById('kePubInstallGuide')));
    document.getElementById('kePubInstallClose').addEventListener('click', () => {
      try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
      outer.remove();
    });
  }

  function showRecoveryNoticeIfPresent() {
    try {
      const ref = new URLSearchParams(window.location.search).get('ke_ref');
      if (!ref || !document.body) return;
      const div = document.createElement('div');
      div.className = 'ke-recovery-banner';
      div.innerHTML = `Saved Order Reference: <strong>${esc(ref)}</strong> &mdash; keep this code ready when chatting with the shop on WhatsApp or checking My Orders.`;
      document.body.insertBefore(div, document.body.firstChild);
    } catch (e) {}
  }

  function setOfflineButtons(offline) {
    document.querySelectorAll('button').forEach((btn) => {
      if (btn.closest('.ke-pub-install-bar') || btn.closest('.ke-order-pwa-card')) return;
      const isSubmit = btn.type === 'submit' || /submit|send order|send booking|confirm order|ask ai/i.test((btn.textContent || '') + ' ' + (btn.id || ''));
      if (offline && isSubmit && !btn.disabled) {
        btn.disabled = true;
        btn.setAttribute('data-ke-offline-paused', '1');
        btn.title = 'Paused while offline — reconnect to send.';
      } else if (!offline && btn.getAttribute('data-ke-offline-paused') === '1') {
        btn.disabled = false;
        btn.removeAttribute('data-ke-offline-paused');
        btn.title = '';
      }
    });
  }

  function syncConnectionUI() {
    injectStyles();
    const { banner, toast } = ensureConnectionElements();
    const offline = !navigator.onLine;
    if (banner) banner.classList.toggle('visible', offline);
    setOfflineButtons(offline);
    if (offline) wasOffline = true;
    else if (wasOffline) {
      wasOffline = false;
      if (toast) { toast.classList.add('visible'); setTimeout(() => toast.classList.remove('visible'), 2500); }
      window.dispatchEvent(new CustomEvent('ke-back-online'));
    }
  }

  document.addEventListener('click', (e) => {
    const installBtn = e.target.closest('[data-ke-install="1"]');
    if (installBtn) {
      const card = installBtn.closest('.ke-order-pwa-card');
      triggerInstall(card ? card.querySelector('[data-ke-guide="1"]') : null);
      return;
    }
    const copyBtn = e.target.closest('[data-ke-copy-ref]');
    if (copyBtn) copyText(copyBtn.getAttribute('data-ke-copy-ref') || '', copyBtn, 'Copy Ref & Recovery Link');
  });

  window.addEventListener('kedirectory-bookings-updated', () => {
    injectStyles();
    setTimeout(injectPostOrderIntoVisibleContainer, 350);
  });

  window.__kePwa = { isStandalone, isIos, promptInstall: triggerInstall, copyText, buildPostOrderCard };

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    injectStyles();
    renderInstallBar();
    const btn = document.getElementById('kePubInstallBtn');
    if (btn) btn.textContent = 'Install (< 1 MB)';
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    const bar = document.getElementById('kePubInstallOuter');
    if (bar) bar.remove();
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => null);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncConnectionUI();
    showRecoveryNoticeIfPresent();
    renderInstallBar();
    if (typeof MutationObserver !== 'undefined' && document.body) {
      const obs = new MutationObserver(() => {
        if (!navigator.onLine) setOfflineButtons(true);
        clearTimeout(scanTimer);
        scanTimer = setTimeout(maybeInjectIntoMyBookingsDrawer, 250);
      });
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
  });
  window.addEventListener('online', syncConnectionUI);
  window.addEventListener('offline', syncConnectionUI);
})();