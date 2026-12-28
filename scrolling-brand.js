// Public site headers only. Keep existing links, wordmarks and menus intact.
(() => {
  const path = location.pathname;
  if (/^\/(admin|auth|portal)(\/|$)/.test(path) || /\/(portal|login)(\/|$)/.test(path)) return;
  // Leave parked projects and restricted previews as they are.
  if (/^\/concepts?\/(big-dog-electric|norcal-rolling|sasquawash-properties|sandia-integrated-construction|custom-pool-services|hpm-pool-services)(\/|$)/.test(path)) return;
  const css = document.createElement('style');
  css.textContent = `
    @media screen {
      [data-brand-bar="pin"] { position:sticky!important; top:0!important; z-index:42!important }
      html body [data-brand-bar="overlay"][data-brand-bar] { position:fixed!important; z-index:42!important }
      [data-brand-bar="overlay"][data-small], [data-brand-bar="pin"][data-small] {
        background-color:var(--brand-surface)!important;
      }
      html:has([data-brand-tall]) {overflow-anchor:none}
      .tlc-estimate-nav[data-brand-bar] {grid-template-columns:1fr auto auto; gap:16px}
      .tlc-estimate-nav[data-brand-bar] .tlc-wordmark {order:-1; justify-self:start}

      @media(max-width:820px) {
        .he-header[data-brand-bar] .he-header__primary {grid-template-columns:1fr 44px auto}
        .he-header[data-brand-bar] .he-logo {grid-column:1; grid-row:1; justify-self:start}
      }
      [data-brand-bar="dock"][data-small] {
        position:fixed!important; inset:0 0 auto!important; width:100%!important;
        background-color:var(--brand-surface)!important; z-index:50!important;
      }
      [data-brand-mark] {
        transform-origin:left center!important;
        scale:var(--brand-large,1)!important;
      }
      [data-small] [data-brand-mark] { scale:var(--brand-small,1)!important }
      [data-brand-bar] :is(.mm-brand img,.vt-brand-mark,.ev-brand,.bob-brand,.bob-brand img,.qga-brand img,.happy-logo,.delta-header-logo,.nlc-brand img,.mh-logo,.jit-brand img,.mm-header-inner),
      [data-brand-bar], [data-brand-mark] {
        transition:scale .26s ease,width .26s ease,height .26s ease,min-height .26s ease,max-height .26s ease,background-color .2s ease,box-shadow .2s ease!important;
      }
      /* Tall artwork has its own space. Shrink that row as well as the mark. */
      .mm-header[data-small] .mm-brand img { width:70px!important; height:70px!important }
      .mm-header[data-small] .mm-header-inner { min-height:92px!important }
      .vt-header[data-small] .vt-brand-mark {width:108px!important}
      .ev-header[data-small] .ev-brand {width:110px!important}
      .bob-header[data-small] .bob-brand {width:119px!important}
      .bob-header[data-small] .bob-brand img {height:65px!important}
      @media(min-width:761px) { .bob-header[data-small] { height:82px!important } }
      .qga-smoot .qga-header[data-small] {min-height:84px!important}
      .qga-smoot .qga-header[data-small] .qga-brand img {width:100px!important;height:75px!important}
      .sample-navigation[data-small]:has(.happy-logo,.delta-header-logo) {min-height:78px!important}
      .sample-navigation[data-small] .happy-logo {width:134px!important;max-height:68px!important}
      .sample-navigation[data-small] .delta-header-logo {width:70px!important;height:70px!important}
      .nlc-header .nlc-brand img {width:clamp(152px,18vw,222px);height:auto;object-fit:contain}
      .nlc-header[data-small] .nlc-brand img {width:100px!important; height:auto!important}
      .mh-header[data-small] .mh-logo {width:102px!important; height:74px!important}
      @media(prefers-reduced-motion:reduce) {
        [data-brand-bar], [data-brand-bar] * {transition:none!important}
      }
    }`;
  document.head.appendChild(css);
  const brandSelector = [
    'a[class*="brand"]','a[class*="wordmark"]','a[class$="-mark"]','a[class*="-mark "]',
    'a[class*="logo"]','.mr-nav > a:first-child,.tlc-estimate-nav .tlc-wordmark,.ev-header > a:first-child','.fch-header a:has(.fch-brand)',
    'a:has(.adr-brand,.mh-logo)'
  ].join(',');
  let header, mark, resize, queued = false;
  function compact() {
    if (!header) return;
    const small = window.scrollY > 24;
    if (small === header.hasAttribute('data-small')) return;
    if (header.dataset.brandBar === 'dock') {
      const gap = header.previousElementSibling;
      if (gap?.hasAttribute('data-brand-space')) gap.style.height = small ? header.offsetHeight+'px' : '0px';
    }
    header.toggleAttribute('data-small', small);
  }
  function measure() {
    queued = false;
    if (!mark?.isConnected || !mark.offsetWidth) return;
    const h = header.getBoundingClientRect();
    const m = mark.getBoundingClientRect();
    // The scale is visual only. Base the available space on unscaled layout sizes.
    let right = Math.min(h.right,document.documentElement.clientWidth) - 10;
    let room = Math.min(m.top + m.height/2 - h.top, h.bottom - (m.top + m.height/2));
    for (const item of header.querySelectorAll('a,button,summary,[role="button"]')) {
      if (mark.contains(item) || item.contains(mark) || !item.offsetWidth) continue;
      const b = item.getBoundingClientRect();
      if (b.left > m.left && b.bottom > m.top + 2 && b.top < m.bottom - 2)
        right = Math.min(right,b.left - 12);
    }
    const limit = Math.min((right-m.left)/mark.offsetWidth, (room*2-8)/mark.offsetHeight);
    const large = Math.max(1,Math.min(1.62,limit));
    // Preserve legibility on narrow screens, even for two-line wordmarks.
    const small = Math.max(.78,Math.min(1,large*.71));
    mark.style.setProperty('--brand-large',large.toFixed(3));
    mark.style.setProperty('--brand-small',small.toFixed(3));
  }
  function schedule() {
    if (!queued) {queued=true;requestAnimationFrame(measure)}
  }
  function bind() {
    if (mark?.isConnected) return;
    resize?.disconnect();
    header = mark = null;
    if (/^\/admin(\/|$)/.test(location.pathname)) return;
    for (const bar of document.querySelectorAll('header,nav')) {
      if (bar.matches('.fpr-hero') || bar.closest('footer,.hl-header,[data-compact]')) continue;
      const link = bar.querySelector(brandSelector);
      if (!link || !link.offsetWidth || !bar.offsetWidth) continue;
      header = bar;
      const tall = link.querySelector('.happy-logo,.delta-header-logo,.mh-logo,.vt-brand-mark,.mm-brand img,.nlc-brand img,.ev-brand img,.bob-brand img,.qga-smoot .qga-brand img');
      mark = tall || link;
      const style = getComputedStyle(bar);
      const fixed = style.position==='absolute';
      const pin = !fixed && !['sticky','fixed'].includes(style.position) && !bar.closest('.ve-sticky-navigation');
      const rgb = getComputedStyle(link).color.match(/[\d.]+/g)?.map(Number) || [255,255,255];
      const dark = rgb[0]*.3+rgb[1]*.59+rgb[2]*.11>145;
      const bg = style.backgroundColor;
      bar.style.setProperty('--brand-surface',bg.startsWith('rgb(')?bg:dark?'#121921':'#f6f2ea');
      bar.dataset.brandBar = fixed?'overlay':pin?'pin':'native';
      if (tall) bar.dataset.brandTall = '';
      if (bar.matches('.bc-header,.lca-header,.og-header,.br-header,.rrb-header,.tool-header') || link.matches('a.brand')) {
        bar.dataset.brandBar = 'dock';
        const space = document.createElement('div');
        space.dataset.brandSpace = '';
        space.setAttribute('aria-hidden','true');
        bar.before(space);
      }
      mark.dataset.brandMark = '';
      compact();
      if (!tall) {
        resize = new ResizeObserver(schedule);
        resize.observe(header);
        resize.observe(mark);
        measure();
        document.fonts.ready.then(schedule);
      }
      break;
    }
  }
  window.addEventListener('scroll',compact,{passive:true});
  window.addEventListener('pageshow',compact);
  new MutationObserver(bind).observe(document.body,{childList:true,subtree:true});
  bind();
})();
