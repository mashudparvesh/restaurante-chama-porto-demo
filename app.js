(function () {
  const CFG_KEY = 'agency_site_data_v7';
  const LEADS_KEY = 'agency_site_leads_v7';
  const LANG_KEY = 'agency_site_lang_v7';

  function getDefaultConfig() {
    const el = document.getElementById('default-config');
    return el ? JSON.parse(el.textContent) : {};
  }
  function getConfig() {
    try {
      const saved = localStorage.getItem(CFG_KEY);
      return saved ? { ...getDefaultConfig(), ...JSON.parse(saved) } : getDefaultConfig();
    } catch { return getDefaultConfig(); }
  }
  function getLeads() {
    try {
      const saved = localStorage.getItem(LEADS_KEY);
      return saved ? JSON.parse(saved) : [{ date: 'Sample', type: 'Inquiry', name: 'Alex Morgan', contact: 'Sample Lead', details: 'Interested in your services' }];
    } catch { return []; }
  }
  function saveLead(entry) {
    const list = getLeads();
    list.unshift({ date: new Date().toLocaleDateString(), ...entry });
    localStorage.setItem(LEADS_KEY, JSON.stringify(list));
  }
  function openModal(html) {
    const ov = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    if (!ov || !body) return;
    body.innerHTML = html;
    ov.classList.remove('hidden'); ov.classList.add('flex');
  }
  function closeModal() {
    const ov = document.getElementById('modal-overlay');
    if (ov) { ov.classList.add('hidden'); ov.classList.remove('flex'); }
  }

  function applyLanguage(cfg, useAlt) {
    const tr = cfg.translations_alt || {};
    const altMeta = cfg.lang_alt || {};
    document.documentElement.dir = (useAlt && altMeta.rtl) ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-field]').forEach(el => {
      const key = el.getAttribute('data-field');
      if (useAlt && tr[key]) el.textContent = tr[key];
      else if (cfg[key] !== undefined) el.textContent = cfg[key];
    });
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (!el.getAttribute('data-orig-text')) el.setAttribute('data-orig-text', el.textContent);
      el.textContent = (useAlt && tr[key]) ? tr[key] : el.getAttribute('data-orig-text');
    });
    const toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn && altMeta.code) {
      toggleBtn.textContent = useAlt ? `${altMeta.code} | EN` : `EN | ${altMeta.code}`;
    }
  }

  function initPublicSite() {
    try { if (typeof AOS !== 'undefined') AOS.init({ duration: 600, once: true, disable: 'mobile' }); } catch {}
    const cfg = getConfig();

    try {
      const savedLang = localStorage.getItem(LANG_KEY) === 'alt';
      applyLanguage(cfg, savedLang);
      const toggleBtn = document.getElementById('lang-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          const nextAlt = localStorage.getItem(LANG_KEY) !== 'alt';
          localStorage.setItem(LANG_KEY, nextAlt ? 'alt' : 'en');
          applyLanguage(cfg, nextAlt);
        });
      }
    } catch {}

    const heroImg = document.getElementById('hero-img');
    if (heroImg && cfg.hero_image) heroImg.src = cfg.hero_image;
    const aboutImg = document.getElementById('about-img');
    if (aboutImg && cfg.about_image) aboutImg.src = cfg.about_image;

    const statsRow = document.getElementById('stats-row');
    if (statsRow && cfg.stats) {
      statsRow.innerHTML = cfg.stats.map(s => `<div class="text-inherit"><p class="text-2xl font-extrabold">${s.value}</p><p class="text-xs opacity-75">${s.label}</p></div>`).join('');
    }

    function cloneTpl(tplId) {
      const tpl = document.getElementById(tplId);
      return tpl && tpl.content ? tpl.content.cloneNode(true) : null;
    }
    function setTpl(frag, field, val, attr) {
      const el = frag.querySelector(`[data-tpl="${field}"]`);
      if (!el) return;
      if (attr === 'src') el.src = val || '';
      else el.textContent = val || '';
    }

    const filtersEl = document.getElementById('offering-filters');
    const offeringsGrid = document.getElementById('offerings-grid');
    function renderOfferings(cat = 'All') {
      if (!offeringsGrid || !cfg.offerings) return;
      const items = cat === 'All' ? cfg.offerings : cfg.offerings.filter(s => s.category === cat);
      if (document.getElementById('tpl-offering')) {
        offeringsGrid.innerHTML = '';
        items.forEach(s => {
          const frag = cloneTpl('tpl-offering');
          setTpl(frag, 'category', s.category);
          setTpl(frag, 'title', s.title);
          setTpl(frag, 'description', s.description);
          setTpl(frag, 'price', s.price);
          const btn = frag.querySelector('[data-book-service]');
          if (btn) btn.setAttribute('data-book-service', s.title);
          offeringsGrid.appendChild(frag);
        });
      } else {
        offeringsGrid.innerHTML = items.map(s => `
          <div class="bg-white/95 text-slate-900 p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div><span class="text-xs font-bold bg-slate-100 px-2.5 py-1 rounded-full">${s.category}</span><h3 class="font-bold text-lg mt-3">${s.title}</h3><p class="text-sm text-slate-600 mt-2">${s.description}</p></div>
            <div class="mt-5 pt-4 border-t flex items-center justify-between"><span class="font-bold">${s.price}</span><a href="#booking" data-book-service="${s.title}" class="text-xs font-bold underline">Select &rarr;</a></div>
          </div>
        `).join('');
      }
      offeringsGrid.querySelectorAll('[data-book-service]').forEach(btn => btn.addEventListener('click', () => {
        const inp = document.getElementById('lead-service');
        if (inp) inp.value = btn.getAttribute('data-book-service');
      }));
    }
    if (filtersEl && cfg.offerings) {
      const cats = ['All', ...new Set(cfg.offerings.map(s => s.category))];
      filtersEl.innerHTML = cats.map((c, i) => `<button data-cat="${c}" class="px-4 py-1.5 rounded-full text-xs font-semibold ${i===0 ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-800'}">${c}</button>`).join('');
      filtersEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        filtersEl.querySelectorAll('button').forEach(x => { x.className = 'px-4 py-1.5 rounded-full text-xs font-semibold bg-slate-200 text-slate-800'; });
        b.className = 'px-4 py-1.5 rounded-full text-xs font-semibold bg-amber-600 text-white';
        renderOfferings(b.getAttribute('data-cat'));
      }));
      renderOfferings();
    }

    const showGrid = document.getElementById('showcase-grid');
    if (showGrid && cfg.showcase) {
      if (document.getElementById('tpl-showcase')) {
        showGrid.innerHTML = '';
        cfg.showcase.forEach((p, i) => {
          const frag = cloneTpl('tpl-showcase');
          setTpl(frag, 'image', p.image, 'src');
          setTpl(frag, 'tag', p.tag);
          setTpl(frag, 'title', p.title);
          setTpl(frag, 'subtitle', p.subtitle);
          const root = frag.firstElementChild;
          if (root) { root.setAttribute('data-show-idx', i); root.style.cursor = 'pointer'; }
          showGrid.appendChild(frag);
        });
      } else {
        showGrid.innerHTML = cfg.showcase.map((p, i) => `<div class="group rounded-2xl overflow-hidden shadow-md cursor-pointer bg-white text-slate-900" data-show-idx="${i}"><div class="aspect-[4/3] overflow-hidden"><img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover" /></div><div class="p-4"><span class="text-xs font-bold uppercase opacity-70">${p.tag}</span><h4 class="font-bold text-sm">${p.title}</h4><p class="text-xs text-slate-600 mt-1">${p.subtitle}</p></div></div>`).join('');
      }
      showGrid.querySelectorAll('[data-show-idx]').forEach(card => card.addEventListener('click', () => {
        const p = cfg.showcase[Number(card.getAttribute('data-show-idx'))];
        openModal(`<img src="${p.image}" class="w-full rounded-2xl mb-4" /><span class="text-xs font-bold text-slate-500 uppercase">${p.tag}</span><h3 class="text-2xl font-bold mt-1 text-slate-900">${p.title}</h3><p class="text-sm text-slate-600 mt-2">${p.subtitle}</p>`);
      }));
    }

    const testGrid = document.getElementById('testimonials-grid');
    if (testGrid && cfg.testimonials) {
      if (document.getElementById('tpl-testimonial')) {
        testGrid.innerHTML = '';
        cfg.testimonials.forEach(t => {
          const frag = cloneTpl('tpl-testimonial');
          setTpl(frag, 'quote', `"${t.quote}"`);
          setTpl(frag, 'author', t.author);
          setTpl(frag, 'role', t.role);
          testGrid.appendChild(frag);
        });
      } else {
        testGrid.innerHTML = cfg.testimonials.map(t => `<div class="bg-white/95 text-slate-900 p-6 rounded-2xl border space-y-3"><div class="text-amber-500 text-sm">★★★★★</div><p class="text-sm">"${t.quote}"</p><div><p class="font-bold text-sm">${t.author}</p><p class="text-xs text-slate-500">${t.role}</p></div></div>`).join('');
      }
    }

    const faqList = document.getElementById('faq-list');
    if (faqList && cfg.faqs) {
      if (document.getElementById('tpl-faq')) {
        faqList.innerHTML = '';
        cfg.faqs.forEach(f => {
          const frag = cloneTpl('tpl-faq');
          setTpl(frag, 'q', f.q);
          setTpl(frag, 'a', f.a);
          faqList.appendChild(frag);
        });
      } else {
        faqList.innerHTML = cfg.faqs.map(f => `<details class="bg-black/15 border border-current/15 rounded-xl p-4 cursor-pointer"><summary class="font-semibold text-sm">${f.q}</summary><p class="text-xs opacity-80 mt-2">${f.a}</p></details>`).join('');
      }
    }

    const leadForm = document.getElementById('lead-form');
    if (leadForm) leadForm.addEventListener('submit', e => {
      e.preventDefault();
      const g = id => (document.getElementById(id) ? document.getElementById(id).value : '');
      saveLead({ type: 'Inquiry', name: g('lead-name'), contact: `${g('lead-phone')} | ${g('lead-email')}`, details: `${g('lead-service')} — ${g('lead-details')}` });
      leadForm.reset();
      const ok = document.getElementById('lead-success');
      if (ok) ok.classList.remove('hidden');
    });

    const closeBtn = document.getElementById('modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
  }

  function initAdminPanel() {
    const loginBox = document.getElementById('admin-login');
    const panel = document.getElementById('admin-panel');
    if (!loginBox || !panel) return;
    const loginBtn = document.getElementById('login-btn');
    const passInp = document.getElementById('admin-pass');
    const errEl = document.getElementById('login-err');
    let workingCfg = null;

    function bindUploads() {
      panel.querySelectorAll('[data-upload-target]').forEach(fileInp => {
        fileInp.onchange = e => {
          const file = e.target.files[0]; if (!file) return;
          const reader = new FileReader();
          reader.onload = () => { document.getElementById(fileInp.getAttribute('data-upload-target')).value = reader.result; };
          reader.readAsDataURL(file);
        };
      });
    }

    function renderOfferingsEditor() {
      const box = document.getElementById('ed-offerings-list');
      box.innerHTML = (workingCfg.offerings || []).map((s, i) => `
        <div class="p-3 border rounded-xl bg-slate-50 grid sm:grid-cols-12 gap-2 items-center">
          <input data-off-cat="${i}" value="${s.category || ''}" placeholder="Category" class="sm:col-span-2 px-2 py-1.5 border rounded text-xs font-semibold bg-white" />
          <input data-off-title="${i}" value="${s.title || ''}" placeholder="Title" class="sm:col-span-3 px-2 py-1.5 border rounded text-sm bg-white" />
          <input data-off-price="${i}" value="${s.price || ''}" placeholder="Price" class="sm:col-span-2 px-2 py-1.5 border rounded text-sm bg-white" />
          <input data-off-desc="${i}" value="${s.description || ''}" placeholder="Description" class="sm:col-span-4 px-2 py-1.5 border rounded text-sm bg-white" />
          <button type="button" data-del-off="${i}" class="sm:col-span-1 text-xs font-bold text-red-600 hover:underline">Remove</button>
        </div>
      `).join('');
      box.querySelectorAll('[data-del-off]').forEach(btn => btn.onclick = () => {
        syncWorkingFromDOM();
        workingCfg.offerings.splice(Number(btn.getAttribute('data-del-off')), 1);
        renderOfferingsEditor();
      });
    }

    function renderShowcaseEditor() {
      const box = document.getElementById('ed-showcase-list');
      box.innerHTML = (workingCfg.showcase || []).map((p, i) => `
        <div class="p-3 border rounded-xl bg-slate-50 space-y-2">
          <div class="flex justify-between items-center">
            <span class="text-xs font-bold text-slate-500">Item #${i+1}</span>
            <button type="button" data-del-show="${i}" class="text-xs font-bold text-red-600 hover:underline">Remove</button>
          </div>
          <input data-show-tag="${i}" value="${p.tag || ''}" placeholder="Badge/Tag" class="w-full px-2 py-1 border rounded text-xs bg-white" />
          <input data-show-title="${i}" value="${p.title || ''}" placeholder="Title" class="w-full px-2 py-1 border rounded text-xs font-semibold bg-white" />
          <input data-show-sub="${i}" value="${p.subtitle || ''}" placeholder="Subtitle" class="w-full px-2 py-1 border rounded text-xs bg-white" />
          <input id="show-img-${i}" data-show-img="${i}" value="${p.image || ''}" placeholder="Image URL" class="w-full px-2 py-1 border rounded text-xs bg-white" />
          <input type="file" accept="image/*" data-upload-target="show-img-${i}" class="text-xs" />
        </div>
      `).join('');
      box.querySelectorAll('[data-del-show]').forEach(btn => btn.onclick = () => {
        syncWorkingFromDOM();
        workingCfg.showcase.splice(Number(btn.getAttribute('data-del-show')), 1);
        renderShowcaseEditor();
      });
      bindUploads();
    }

    function renderFaqEditor() {
      const box = document.getElementById('ed-faq-list');
      box.innerHTML = (workingCfg.faqs || []).map((f, i) => `
        <div class="p-3 border rounded-xl bg-slate-50 grid sm:grid-cols-12 gap-2 items-center">
          <input data-faq-q="${i}" value="${f.q || ''}" placeholder="Question" class="sm:col-span-5 px-2 py-1.5 border rounded text-xs font-semibold bg-white" />
          <input data-faq-a="${i}" value="${f.a || ''}" placeholder="Answer" class="sm:col-span-6 px-2 py-1.5 border rounded text-xs bg-white" />
          <button type="button" data-del-faq="${i}" class="sm:col-span-1 text-xs font-bold text-red-600 hover:underline">Remove</button>
        </div>
      `).join('');
      box.querySelectorAll('[data-del-faq]').forEach(btn => btn.onclick = () => {
        syncWorkingFromDOM();
        workingCfg.faqs.splice(Number(btn.getAttribute('data-del-faq')), 1);
        renderFaqEditor();
      });
    }

    function syncWorkingFromDOM() {
      if (!workingCfg) return;
      workingCfg.business_name = document.getElementById('ed-name').value;
      workingCfg.tagline = document.getElementById('ed-tagline').value;
      workingCfg.phone = document.getElementById('ed-phone').value;
      workingCfg.address = document.getElementById('ed-address').value;
      workingCfg.hero_headline = document.getElementById('ed-hero-h').value;
      workingCfg.hero_subtext = document.getElementById('ed-hero-p').value;
      workingCfg.hero_image = document.getElementById('ed-hero-img').value;
      workingCfg.about_image = document.getElementById('ed-about-img').value;
      workingCfg.about_headline = document.getElementById('ed-about-h').value;
      workingCfg.about_text = document.getElementById('ed-about-p').value;
      (workingCfg.offerings || []).forEach((s, i) => {
        const c = document.querySelector(`[data-off-cat="${i}"]`);
        if (c) {
          s.category = c.value;
          s.title = document.querySelector(`[data-off-title="${i}"]`).value;
          s.price = document.querySelector(`[data-off-price="${i}"]`).value;
          s.description = document.querySelector(`[data-off-desc="${i}"]`).value;
        }
      });
      (workingCfg.showcase || []).forEach((p, i) => {
        const t = document.querySelector(`[data-show-title="${i}"]`);
        if (t) {
          p.tag = document.querySelector(`[data-show-tag="${i}"]`).value;
          p.title = t.value;
          p.subtitle = document.querySelector(`[data-show-sub="${i}"]`).value;
          p.image = document.querySelector(`[data-show-img="${i}"]`).value;
        }
      });
      (workingCfg.faqs || []).forEach((f, i) => {
        const q = document.querySelector(`[data-faq-q="${i}"]`);
        if (q) {
          f.q = q.value;
          f.a = document.querySelector(`[data-faq-a="${i}"]`).value;
        }
      });
    }

    function renderLeads() {
      const leads = getLeads();
      document.getElementById('leads-tbody').innerHTML = leads.map((l, idx) => `
        <tr>
          <td class="p-3 text-xs">${l.date}</td>
          <td class="p-3 font-semibold text-xs">${l.type}</td>
          <td class="p-3">${l.name}</td>
          <td class="p-3 text-xs">${l.contact}</td>
          <td class="p-3 text-xs">${l.details}</td>
          <td class="p-3"><button type="button" data-del-lead="${idx}" class="text-xs text-red-600 font-semibold hover:underline">Delete</button></td>
        </tr>
      `).join('');
      document.querySelectorAll('[data-del-lead]').forEach(b => b.onclick = () => {
        const list = getLeads();
        list.splice(Number(b.getAttribute('data-del-lead')), 1);
        localStorage.setItem(LEADS_KEY, JSON.stringify(list));
        renderLeads();
      });
    }

    function showDashboard() {
      loginBox.classList.add('hidden'); panel.classList.remove('hidden');
      workingCfg = JSON.parse(JSON.stringify(getConfig()));
      document.getElementById('ed-name').value = workingCfg.business_name || '';
      document.getElementById('ed-tagline').value = workingCfg.tagline || '';
      document.getElementById('ed-phone').value = workingCfg.phone || '';
      document.getElementById('ed-address').value = workingCfg.address || '';
      document.getElementById('ed-hero-h').value = workingCfg.hero_headline || '';
      document.getElementById('ed-hero-p').value = workingCfg.hero_subtext || '';
      document.getElementById('ed-hero-img').value = workingCfg.hero_image || '';
      document.getElementById('ed-about-img').value = workingCfg.about_image || '';
      document.getElementById('ed-about-h').value = workingCfg.about_headline || '';
      document.getElementById('ed-about-p').value = workingCfg.about_text || '';
      renderOfferingsEditor();
      renderShowcaseEditor();
      renderFaqEditor();
      renderLeads();
      bindUploads();
    }

    document.getElementById('add-off-btn').addEventListener('click', () => {
      syncWorkingFromDOM();
      workingCfg.offerings = workingCfg.offerings || [];
      workingCfg.offerings.push({ category: 'New', title: 'New Package', price: '$199', description: 'Describe your new service or package.' });
      renderOfferingsEditor();
    });
    document.getElementById('add-show-btn').addEventListener('click', () => {
      syncWorkingFromDOM();
      workingCfg.showcase = workingCfg.showcase || [];
      workingCfg.showcase.push({ tag: 'Featured', title: 'New Highlight', subtitle: 'Brief description', image: workingCfg.hero_image || '' });
      renderShowcaseEditor();
    });
    document.getElementById('add-faq-btn').addEventListener('click', () => {
      syncWorkingFromDOM();
      workingCfg.faqs = workingCfg.faqs || [];
      workingCfg.faqs.push({ q: 'New Question?', a: 'Clear answer here.' });
      renderFaqEditor();
    });

    loginBtn.addEventListener('click', () => {
      if (passInp.value === 'demo1234') showDashboard();
      else errEl.classList.remove('hidden');
    });

    document.getElementById('save-cfg-btn').addEventListener('click', () => {
      syncWorkingFromDOM();
      localStorage.setItem(CFG_KEY, JSON.stringify(workingCfg));
      const toast = document.getElementById('save-toast');
      toast.classList.remove('hidden');
      setTimeout(() => toast.classList.add('hidden'), 3000);
    });
    document.getElementById('reset-cfg-btn').addEventListener('click', () => { localStorage.removeItem(CFG_KEY); showDashboard(); });
    document.getElementById('clear-leads-btn').addEventListener('click', () => { localStorage.removeItem(LEADS_KEY); renderLeads(); });
  }

  document.addEventListener('DOMContentLoaded', () => { initPublicSite(); initAdminPanel(); });
})();
