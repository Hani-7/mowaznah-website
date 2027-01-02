// موازنة المحاسبي — تفاعلات الصفحة (بدون مكتبات)
(() => {
  const WHATSAPP = '966544234284';
  const EN = document.documentElement.lang === 'en';
  // نصوص الواجهة حسب لغة الصفحة
  const T = EN
    ? {
        screen: 'Screen: ',
        needName: 'Please enter your name',
        needPhone: 'Please enter a valid mobile number (05xxxxxxxx)',
        sep: ', ',
        intro: 'Hello, I would like a demo of Mowaznah.',
        name: 'Name', phone: 'Mobile', business: 'Business', city: 'City', type: 'Business type', plan: 'Plan', notes: 'Notes',
        addrEmpty: 'Type your shop address', addrBad: 'Lowercase English letters, numbers and hyphens only (3 to 30)'
      }
    : {
        screen: 'شاشة ',
        needName: 'اكتب اسمك',
        needPhone: 'اكتب رقم جوال صحيح (05xxxxxxxx)',
        sep: '، ',
        intro: 'السلام عليكم، أرغب في عرض لنظام موازنة.',
        name: 'الاسم', phone: 'الجوال', business: 'المنشأة', city: 'المدينة', type: 'النشاط', plan: 'الخطة', notes: 'ملاحظات',
        addrEmpty: 'اكتب عنوان محلك', addrBad: 'العنوان حروف إنجليزية صغيرة وأرقام وشرطة فقط (من 3 إلى 30)'
      };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // الترويسة: خلفية أوضح بعد التمرير
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // قائمة الجوال
  // صفحات الأدلة لا تحوي الجولة ولا النموذج، فكل جزء يعمل فقط إن وُجدت عناصره
  const menuBtn = $('#menuBtn');
  const links = $('#links');
  if (menuBtn && links) {
  const setMenu = (open) => {
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = `<svg class="ic"><use href="#i-${open ? 'x' : 'menu'}"/></svg>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('a', links).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));
  }

  // الظهور عند التمرير + عدّاد الأرقام
  const counted = new WeakSet();
  const countUp = (el) => {
    if (counted.has(el)) return;
    counted.add(el);
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion || target === 0) { el.textContent = target + suffix; return; }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 1200);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      $$('[data-count]', entry.target).forEach(countUp);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });

  // جولة الشاشات (تبويبات بلوحة مفاتيح كاملة)
  const tabs = $$('.tabs [role="tab"]');
  const img = $('#tourImg');
  if (img) {
  const title = $('#tourTitle');
  const text = $('#tourText');
  // مجلد الصور نفسه الذي تستخدمه الصورة الحالية، فيعمل من الصفحة العربية ومن /en/
  const imgBase = img.getAttribute('src').replace(/[^/]+$/, '');
  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    title.textContent = tab.dataset.title;
    text.textContent = tab.dataset.text;
    const src = `${imgBase}${tab.dataset.img}.webp`;
    if (img.getAttribute('src') === src) return;
    img.classList.add('fading');
    const next = new Image();
    next.onload = () => { img.src = src; img.alt = `${T.screen}${tab.textContent.trim()}`; img.classList.remove('fading'); };
    next.src = src;
  };
  tabs.forEach((tab, i) => {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      // في العربية (من اليمين لليسار) السهم الأيسر = التالي، وفي الإنجليزية العكس
      const next = EN ? 'ArrowRight' : 'ArrowLeft';
      const prev = EN ? 'ArrowLeft' : 'ArrowRight';
      const dir = { [next]: 1, [prev]: -1, Home: -Infinity, End: Infinity }[e.key];
      if (dir === undefined) return;
      e.preventDefault();
      const idx = Number.isFinite(dir) ? (i + dir + tabs.length) % tabs.length : dir > 0 ? tabs.length - 1 : 0;
      select(tabs[idx], true);
    });
  });
  // تحميل مسبق لصور الجولة بعد تحميل الصفحة
  window.addEventListener('load', () => tabs.forEach((t) => { new Image().src = `${imgBase}${t.dataset.img}.webp`; }));
  }

  // نموذج الطلب: يفتح واتساب برسالة جاهزة
  const form = $('#leadForm');
  const error = $('#formError');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const phone = String(data.phone || '').replace(/[\s-]/g, '');
    const problems = [];
    // form.elements لأن form.name هو اسم النموذج نفسه لا حقل الاسم
    form.elements.name.setAttribute('aria-invalid', String(!data.name.trim()));
    form.elements.phone.setAttribute('aria-invalid', String(!/^(\+?966|0)?5\d{8}$/.test(phone)));
    if (!data.name.trim()) problems.push(T.needName);
    if (!/^(\+?966|0)?5\d{8}$/.test(phone)) problems.push(T.needPhone);
    if (problems.length) {
      error.textContent = problems.join(T.sep);
      error.hidden = false;
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }
    error.hidden = true;
    const lines = [
      T.intro,
      `${T.name}: ${data.name.trim()}`,
      `${T.phone}: ${phone}`,
      data.business.trim() && `${T.business}: ${data.business.trim()}`,
      data.city.trim() && `${T.city}: ${data.city.trim()}`,
      `${T.type}: ${data.type}`,
      `${T.plan}: ${data.plan}`,
      data.notes.trim() && `${T.notes}: ${data.notes.trim()}`
    ].filter(Boolean);
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });

  // الأسعار: شهري أو سنوي — يغيّر الأرقام ورابط التسجيل
  const cycles = $$('.billing [data-cycle]');
  const setCycle = (cycle) => {
    cycles.forEach((b) => {
      const on = b.dataset.cycle === cycle;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $$('.plans [data-monthly]').forEach((el) => { el.textContent = el.dataset[cycle]; });
    $$('.plans a[data-plan]').forEach((a) => {
      const url = new URL(a.href);
      url.searchParams.set('cycle', cycle);
      a.href = url.toString();
    });
  };
  cycles.forEach((b) => {
    b.addEventListener('click', () => setCycle(b.dataset.cycle));
    b.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const other = cycles.find((c) => c !== b);
      setCycle(other.dataset.cycle);
      other.focus();
    });
  });
  if (cycles.length) setCycle('yearly');

  // نافذة الدخول: عنوان المحل (<اسم>.mowaznah.com) أو البريد، وآخر عنوان على هذا الجهاز بضغطة.
  // الروابط نفسها تفتح صفحة الدخول لو المتصفح بدون <dialog>.
  const dlg = $('#loginDlg');
  if (dlg && typeof dlg.showModal === 'function') {
    const LAST = 'mowaznah_shop';
    const shopUrl = (name) => `https://${name}.mowaznah.com/login`;
    const readLast = () => { try { return localStorage.getItem(LAST) || ''; } catch { return ''; } };
    const form = $('#shopForm'), input = $('#shopAddr'), err = $('#shopErr'), last = $('#lastShop');
    const showErr = (msg) => { err.textContent = msg; err.hidden = !msg; input.closest('.addr').classList.toggle('bad', !!msg); };
    const open = (e) => {
      e.preventDefault();
      const name = readLast();
      last.hidden = !name;
      if (name) { last.href = shopUrl(name); $('#lastShopName').textContent = `${name}.mowaznah.com`; input.value = name; }
      showErr('');
      dlg.showModal();
      (name ? last : input).focus();
    };
    $$('[data-login]').forEach((a) => a.addEventListener('click', open));
    // الضغط خارج النافذة يغلقها
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    input.addEventListener('input', () => {
      const v = input.value.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 30);
      if (v !== input.value) input.value = v;
      showErr('');
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = input.value.trim().toLowerCase();
      if (!name) return showErr(T.addrEmpty);
      if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(name) || name.includes('--')) return showErr(T.addrBad);
      try { localStorage.setItem(LAST, name); } catch { /* المتصفح يمنع التخزين */ }
      window.location.href = shopUrl(name);
    });
  }

  // مزايا الباقات: مفتوحة دائماً على الشاشات الكبيرة، ومطوية على الجوال
  const planMore = $$('.plan-more');
  if (planMore.length) {
    const wide = window.matchMedia('(min-width: 1081px)');
    const sync = () => planMore.forEach((d) => { d.open = wide.matches; d.classList.toggle('always-open', wide.matches); });
    wide.addEventListener('change', sync);
    sync();
  }
  // روابط «خدماتنا» تفتح قسم الإضافات والخدمات المطوي
  const extras = $('.extras-wrap');
  if (extras) $$('a[href$="#services"]').forEach((a) => a.addEventListener('click', () => { extras.open = true; }));
  if (extras && location.hash === '#services') extras.open = true;

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
