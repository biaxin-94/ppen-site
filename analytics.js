/* ppen.in.th visitor statistics: Google Analytics 4, only after the visitor presses ยอมรับ.
   Nothing from Google is loaded before that. The choice is kept on the phone (localStorage). */
(function () {
  'use strict';

  // Replace with the real GA4 Measurement ID (Admin > Data streams). While it is the placeholder,
  // the bar still works but Google is never contacted.
  var GA_ID = 'G-XXXXXXXXXX';
  var KEY = 'ppen.consent.v1';
  var loaded = false;
  var seen = {};

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  function idReady() { return /^G-[A-Z0-9]{6,}$/.test(GA_ID) && GA_ID !== 'G-XXXXXXXXXX'; }

  function track(name, params) {
    if (!loaded || typeof window.gtag !== 'function') return;
    params = params || {};
    params.transport_type = 'beacon';
    window.gtag('event', name, params);
  }

  function loadGA() {
    if (loaded || !idReady()) return;
    window['ga-disable-' + GA_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    loaded = true;
    Object.keys(seen).forEach(function (id) { track('section_view', { section: id }); });
  }

  function unloadGA() {
    window['ga-disable-' + GA_ID] = true;
    loaded = false;
    // remove the Google Analytics cookies on this domain
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid') {
        var host = location.hostname;
        [host, '.' + host, '.' + host.replace(/^www\./, '')].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d;
        });
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      }
    });
  }

  /* ---- consent bar ---- */
  var bar = null;
  function closeBar() { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null; }

  function choose(v) {
    store(v);
    closeBar();
    if (v === 'granted') loadGA(); else unloadGA();
  }

  function btn(label, v) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('data-consent', v);
    // identical size and weight on purpose: refusing is as easy as accepting
    b.style.cssText = 'flex:1 1 0;min-width:120px;padding:12px 16px;border-radius:14px;font-size:15px;font-weight:700;' +
      'cursor:pointer;background:#fffdf9;color:#2f4a2c;border:2px solid #5f8a5a;font-family:inherit;';
    b.addEventListener('click', function () { choose(v); });
    return b;
  }

  function showBar() {
    if (bar) return;
    bar = document.createElement('div');
    bar.id = 'cookie-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'การตั้งค่าคุกกี้');
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:70;background:#fffdf9;border-top:1px solid #e3dccb;' +
      'box-shadow:0 -4px 20px rgba(0,0,0,.12);padding:14px 16px;font-family:inherit;';
    var inner = document.createElement('div');
    inner.style.cssText = 'max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:12px;';
    var p = document.createElement('p');
    p.style.cssText = 'margin:0;font-size:14px;line-height:1.6;color:#3b3a33;';
    p.innerHTML = 'เว็บไซต์นี้อยากใช้คุกกี้ของ Google Analytics เพื่อนับว่ามีคนเข้ามากี่คนและกดปุ่มเพิ่มเพื่อนจากส่วนไหน ' +
      'ข้อมูลนี้ช่วยให้เราปรับปรุงหน้าเว็บ ไม่ใช้เพื่อโฆษณา ถ้าไม่กดยอมรับ เราจะไม่โหลดอะไรจาก Google เลย ' +
      '<a href="#" data-cookie-more style="color:#4a7346;text-decoration:underline;">อ่านรายละเอียด</a>';
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;';
    row.appendChild(btn('ไม่ยอมรับ', 'denied'));
    row.appendChild(btn('ยอมรับ', 'granted'));
    inner.appendChild(p);
    inner.appendChild(row);
    bar.appendChild(inner);
    document.body.appendChild(bar);
    var more = bar.querySelector('[data-cookie-more]');
    if (more) more.addEventListener('click', function (e) {
      e.preventDefault();
      var o = document.querySelector('[data-open-pdpa]');
      if (o) o.click();
    });
  }

  /* ---- events ---- */
  function wire() {
    // add_line: every link to the LINE OA, with where on the page it sits (data-line-place)
    document.querySelectorAll('a[href*="line.me/R/ti/p/@ppen"]').forEach(function (a) {
      a.addEventListener('click', function () {
        track('add_line', { place: a.getAttribute('data-line-place') || 'other' });
      });
    });

    // section_view: once per section per visit, when 40% of it is on screen
    var ids = ['hero-section', 'food-loop', 'proof-band', 'backstory', 'how-to-start', 'faq', 'final-cta'];
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || seen[en.target.id]) return;
          seen[en.target.id] = true;
          io.unobserve(en.target);
          track('section_view', { section: en.target.id });
        });
      }, { threshold: 0.4 });
      ids.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    }

    // footer link: change the choice later
    document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
      b.addEventListener('click', function () { showBar(); });
    });
  }

  function start() {
    wire();
    var c = stored();
    if (c === 'granted') loadGA();
    else if (c !== 'denied') showBar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
