(function () {
  'use strict';

  const STORAGE_KEY = 'urbio_studio_draft_v1';
  const T = window.UrbioTemplate;
  const Z = window.UrbioZip;

  let state = null;
  let currentStep = 'identity';
  let previewViewport = 'mobile';
  let previewTimer = null;
  let deferredInstallPrompt = null;
  let toastTimer = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  function escapeAttr(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Generate clean JPEG avatar on canvas (no external assets required)
  function generateAvatarDataUri(name, accentKey = 'gold') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const accent = (T.ACCENTS[accentKey] && T.ACCENTS[accentKey].gold) || '#d6b26e';

    const bgGrad = ctx.createLinearGradient(0, 0, 512, 512);
    bgGrad.addColorStop(0, '#141926');
    bgGrad.addColorStop(0.6, '#0c0f18');
    bgGrad.addColorStop(1, '#1d1812');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 512);

    const glow = ctx.createRadialGradient(170, 150, 20, 256, 256, 260);
    glow.addColorStop(0, accent + '55');
    glow.addColorStop(0.55, 'rgba(125, 201, 230, 0.14)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = accent + '88';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 210, 0, Math.PI * 2);
    ctx.stroke();

    const words = String(name || 'UR').trim().split(/\s+/).filter(Boolean);
    const initials = words.length >= 2
      ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
      : (words[0] ? words[0].slice(0, 2).toUpperCase() : 'UR');

    ctx.fillStyle = '#f5f2ea';
    ctx.font = '700 156px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, 256, 264);

    return canvas.toDataURL('image/jpeg', 0.88);
  }

  // Generate clean JPEG cosmic backdrop presets on canvas
  function generateBackdropDataUri(preset = 'obsidian') {
    const palettes = {
      obsidian: { c0: '#070910', c1: '#141a2b', orbA: 'rgba(214, 178, 110, 0.45)', orbB: 'rgba(125, 201, 230, 0.35)' },
      amber: { c0: '#0d0907', c1: '#23160d', orbA: 'rgba(232, 169, 86, 0.52)', orbB: 'rgba(199, 118, 72, 0.34)' },
      emerald: { c0: '#060c0b', c1: '#0f2320', orbA: 'rgba(86, 211, 154, 0.44)', orbB: 'rgba(100, 200, 232, 0.34)' },
      midnight: { c0: '#060a12', c1: '#101d32', orbA: 'rgba(100, 200, 232, 0.48)', orbB: 'rgba(165, 215, 255, 0.28)' }
    };
    const p = palettes[preset] || palettes.obsidian;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    const base = ctx.createLinearGradient(0, 0, 1080, 1350);
    base.addColorStop(0, p.c0);
    base.addColorStop(0.55, p.c1);
    base.addColorStop(1, p.c0);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 1080, 1350);

    const g1 = ctx.createRadialGradient(280, 320, 40, 280, 320, 560);
    g1.addColorStop(0, p.orbA);
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, 1080, 1350);

    const g2 = ctx.createRadialGradient(840, 960, 40, 840, 960, 620);
    g2.addColorStop(0, p.orbB);
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(540, 650, 190 + i * 115, 0, Math.PI * 2);
      ctx.stroke();
    }

    return canvas.toDataURL('image/jpeg', 0.85);
  }

  function resizeImageFileToJpeg(file, mode) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Unsupported image format'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (mode === 'avatar') {
            const size = 512;
            canvas.width = size;
            canvas.height = size;
            const scale = Math.max(size / img.width, size / img.height);
            const w = img.width * scale;
            const h = img.height * scale;
            ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
            resolve(canvas.toDataURL('image/jpeg', 0.86));
          } else {
            const maxSide = 1080;
            const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.84));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function createBlankState() {
    const name = 'Alex Rivera';
    return {
      slug: 'alex-rivera',
      name,
      roles: 'Creative Director · Brand Strategist',
      location: 'Dubai, UAE',
      timezone: 'Asia/Dubai',
      bioLines: [
        'Handling creative direction & digital campaigns.',
        'Crafting films, brand visuals, and interactive experiences.'
      ],
      avatarDataUri: generateAvatarDataUri(name, 'gold'),
      backdropDataUri: generateBackdropDataUri('obsidian'),
      bgBlur: 18,
      bgOpacity: 0.48,
      defaultTheme: 'dark',
      accent: 'gold',
      stats: [
        { value: '45+', label: 'Campaigns', detail: 'Brand films & launch systems' },
        { value: '6+', label: 'Years', detail: 'Creative & marketing direction' },
        { value: '12M+', label: 'Reach', detail: 'Organic & paid media views' }
      ],
      links: [
        { title: 'Portfolio Website', subtitle: 'Selected case studies & reels', url: 'https://ibafilms.com', category: 'creative', icon: 'globe' },
        { title: 'Instagram', subtitle: '@alexrivera', url: 'https://instagram.com', category: 'social', icon: 'instagram' },
        { title: 'LinkedIn', subtitle: 'Work & collaborations', url: 'https://linkedin.com', category: 'work', icon: 'linkedin' },
        { title: 'WhatsApp Direct', subtitle: 'Fast project inquiries', url: 'https://wa.me/', category: 'work', icon: 'whatsapp' }
      ],
      showCraft: true,
      craftHeading: 'What I Craft',
      crafts: [
        {
          tab: 'Film & Visuals',
          summary: 'Directing commercial campaigns, story-driven brand reels, and editorial cinematography.',
          skills: [
            { name: 'Creative Direction', pct: 95 },
            { name: 'Brand Storytelling', pct: 92 },
            { name: 'Production & Post', pct: 88 }
          ]
        },
        {
          tab: 'Brand Growth',
          summary: 'Positioning visual identities and performance campaigns that scale attention.',
          skills: [
            { name: 'Campaign Strategy', pct: 90 },
            { name: 'Social Distribution', pct: 86 }
          ]
        }
      ],
      showVideos: true,
      videoHeading: 'Brand Content',
      videos: [
        { title: 'Showreel Spotlight', tag: 'Campaign Film', urlOrId: 'https://youtu.be/cPk-bwJLiRE' },
        { title: 'Commercial Cut', tag: 'Brand Story', urlOrId: 'https://youtu.be/u1qZCzQsKUw' }
      ],
      showMilestones: true,
      milestonesHeading: 'Career & Milestones',
      milestones: [
        { role: 'Creative Lead — Studio House', date: '2023 – Present', desc: 'Directing multi-market brand campaigns and film production.' },
        { role: 'Visual Producer', date: '2020 – 2023', desc: 'Produced digital launch visuals and creator-led brand films.' }
      ],
      contact: {
        phone1Label: 'Direct',
        phone1: '+971 50 000 0000',
        phone2Label: 'Studio',
        phone2: '',
        email: 'hello@ibafilms.com'
      }
    };
  }

  function createExampleState() {
    const name = 'Harisanth Binu';
    return {
      slug: 'harisanth',
      name,
      roles: 'Creative Technologist · Filmmaker · Growth Strategist',
      location: 'Kochi / Dubai',
      timezone: 'Asia/Kolkata',
      bioLines: [
        'Handling creative technology & digital production.',
        'Crafting films, brand visuals, and marketing at IBA Films.'
      ],
      avatarDataUri: generateAvatarDataUri(name, 'gold'),
      backdropDataUri: generateBackdropDataUri('amber'),
      bgBlur: 20,
      bgOpacity: 0.45,
      defaultTheme: 'dark',
      accent: 'gold',
      stats: [
        { value: '60+', label: 'Productions', detail: 'Brand films, reels & digital launches' },
        { value: '7+', label: 'Years', detail: 'Media tech & creative marketing' },
        { value: 'IBA', label: 'IBA Films', detail: 'Films, brand visuals & marketing' }
      ],
      links: [
        { title: 'IBA Films Portfolio', subtitle: 'ibafilms.com/harisanthportfolio', url: 'https://ibafilms.com/harisanthportfolio', category: 'creative', icon: 'video' },
        { title: 'Instagram', subtitle: '@harisanthbinu', url: 'https://instagram.com/harisanthbinu', category: 'social', icon: 'instagram' },
        { title: 'LinkedIn', subtitle: '/in/harisanthbinu', url: 'https://www.linkedin.com/in/harisanthbinu/', category: 'work', icon: 'linkedin' },
        { title: 'URBIO Studio', subtitle: 'Build your own bio folder', url: 'https://ibafilms.com/urbio/', category: 'work', icon: 'sparkles' }
      ],
      showCraft: true,
      craftHeading: 'What I Craft',
      crafts: [
        {
          tab: 'IBA Films & Visuals',
          summary: 'Crafting films, brand visuals, and handling creative marketing at IBA Films.',
          skills: [
            { name: 'Brand Films & Direction', pct: 96 },
            { name: 'Marketing & Growth', pct: 92 },
            { name: 'Visual Systems', pct: 90 }
          ]
        },
        {
          tab: 'Tech & Interactive',
          summary: 'Building web experiences, interactive portfolios, and high-craft digital touchpoints.',
          skills: [
            { name: 'Interactive Web UI', pct: 91 },
            { name: 'Production Workflows', pct: 88 }
          ]
        }
      ],
      showVideos: true,
      videoHeading: 'Brand Content',
      videos: [
        { title: 'Brand Film I', tag: 'IBA Films', urlOrId: 'https://youtu.be/cPk-bwJLiRE' },
        { title: 'Brand Film II', tag: 'Commercial', urlOrId: 'https://youtu.be/u1qZCzQsKUw' },
        { title: 'Brand Film III', tag: 'Visual Story', urlOrId: 'https://youtu.be/OEj85oxwHB0' },
        { title: 'Brand Film IV', tag: 'Campaign', urlOrId: 'https://youtu.be/u4SClaEtaa0' }
      ],
      showMilestones: true,
      milestonesHeading: 'Career & Milestones',
      milestones: [
        { role: 'IBA Films — Films, Brand Visuals & Marketing', date: 'Present', desc: 'Crafting brand films, visual campaigns, and marketing growth.' },
        { role: 'Creative Technology & Interactive Media', date: 'Ongoing', desc: 'Handling multidisciplinary design, motion, and digital experiences.' }
      ],
      contact: {
        phone1Label: 'Direct',
        phone1: '+91 90000 00000',
        phone2Label: 'UAE',
        phone2: '+971 50 000 0000',
        email: 'ibafilms75@gmail.com'
      }
    };
  }

  function normalizeState(raw) {
    const base = createBlankState();
    if (!raw || typeof raw !== 'object') return base;
    const merged = Object.assign({}, base, raw);
    merged.slug = T.sanitizeSlug(merged.slug || merged.name || 'my-bio');
    merged.bioLines = Array.isArray(merged.bioLines) ? merged.bioLines : base.bioLines;
    merged.stats = Array.isArray(merged.stats) ? merged.stats : base.stats;
    merged.links = Array.isArray(merged.links) ? merged.links : base.links;
    merged.crafts = Array.isArray(merged.crafts) ? merged.crafts : base.crafts;
    merged.videos = Array.isArray(merged.videos) ? merged.videos : base.videos;
    merged.milestones = Array.isArray(merged.milestones) ? merged.milestones : base.milestones;
    merged.contact = Object.assign({}, base.contact, raw.contact || {});
    if (!merged.avatarDataUri || !merged.avatarDataUri.startsWith('data:image/')) {
      merged.avatarDataUri = generateAvatarDataUri(merged.name, merged.accent);
    }
    if (!merged.backdropDataUri || !merged.backdropDataUri.startsWith('data:image/')) {
      merged.backdropDataUri = generateBackdropDataUri('obsidian');
    }
    return merged;
  }

  function loadDraft() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeState(JSON.parse(saved));
    } catch (_) {}
    return createBlankState();
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function updateSlugDisplays() {
    const slug = T.sanitizeSlug(state.slug);
    const url = `https://ibafilms.com/urbio/${slug}/`;
    $('#topSlugBadge').textContent = slug;
    $('#slugUrlPreview').textContent = url;
    $('#exportUrlBadge').textContent = `ibafilms.com/urbio/${slug}/`;
    $('#guideZipName').textContent = `${slug}.zip`;
    $('#guideFolderName').textContent = slug;
    $('#guideLiveSlug').textContent = slug;
    $('#modalTargetUrl').textContent = url;
  }

  function schedulePreview() {
    saveDraft();
    updateSlugDisplays();
    renderReviewChecklist();
    const status = $('#previewStatus');
    if (status) status.textContent = 'Updating...';
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => {
      renderPreviewNow();
    }, 180);
  }

  function renderPreviewNow() {
    const frame = $('#previewFrame');
    if (!frame) return;
    frame.srcdoc = T.buildPreviewHtml(state);
    const status = $('#previewStatus');
    if (status) status.textContent = 'Live Synced';
    scaleDesktopShell();
  }

  function scaleDesktopShell() {
    const stage = $('#previewStage');
    const shell = $('#deviceShell');
    if (!stage || !shell) return;
    if (previewViewport === 'desktop') {
      const availW = Math.max(320, stage.clientWidth - 36);
      const scale = Math.min(1, availW / 1180);
      shell.style.transform = `scale(${scale.toFixed(3)})`;
      shell.style.marginBottom = `${Math.round(760 * (scale - 1))}px`;
    } else {
      shell.style.transform = '';
      shell.style.marginBottom = '';
    }
  }

  function renderReviewChecklist() {
    const slug = T.sanitizeSlug(state.slug);
    const validVideos = state.videos.filter(v => !!T.parseYouTubeId(v.urlOrId)).length;
    const rows = [
      { label: 'Target Subfolder URL', value: `/urbio/${slug}/`, ok: true },
      { label: 'Display Name & Headline', value: state.name ? `${state.name}` : 'Missing name', ok: !!state.name.trim() },
      { label: 'Interactive Links', value: `${state.links.length} link(s)`, ok: state.links.length > 0 },
      { label: 'Headline Stats', value: `${state.stats.length} card(s)`, ok: true },
      { label: 'Craft Explorer', value: state.showCraft ? `${state.crafts.length} tab(s)` : 'Hidden', ok: true },
      { label: 'Brand Videos', value: state.showVideos ? `${validVideos}/${state.videos.length} valid YouTube` : 'Hidden', ok: !state.showVideos || validVideos === state.videos.length },
      { label: 'Contact & vCard (.vcf)', value: (state.contact.email || state.contact.phone1) ? 'Ready with photo' : 'Optional contact empty', ok: true }
    ];
    const html = rows.map(r => `
      <div class="check-row">
        <span>${escapeAttr(r.label)}</span>
        <span class="check-val ${r.ok ? '' : 'is-warn'}">${escapeAttr(r.value)}</span>
      </div>
    `).join('');
    const c1 = $('#reviewChecklist');
    const c2 = $('#modalChecklist');
    if (c1) c1.innerHTML = html;
    if (c2) c2.innerHTML = html;
  }

  function setActiveStep(stepName) {
    currentStep = stepName;
    $$('.step-pill').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.step === stepName);
    });
    $$('.step-panel').forEach(panel => {
      panel.classList.toggle('is-active', panel.dataset.stepPanel === stepName);
    });
    if (window.innerWidth < 1024 && stepName === 'export') {
      setMobilePane('export');
    }
  }

  function setMobilePane(pane) {
    $$('.mobile-tab').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.pane === pane);
    });
    if (pane === 'preview') {
      document.body.setAttribute('data-mobile-pane', 'preview');
      scaleDesktopShell();
    } else if (pane === 'export') {
      document.body.setAttribute('data-mobile-pane', 'edit');
      setActiveStep('export');
    } else {
      document.body.setAttribute('data-mobile-pane', 'edit');
      if (currentStep === 'export') setActiveStep('identity');
    }
  }

  function moveItem(arr, idx, delta) {
    const target = idx + delta;
    if (target < 0 || target >= arr.length) return false;
    const tmp = arr[idx];
    arr[idx] = arr[target];
    arr[target] = tmp;
    return true;
  }

  function renderLinks() {
    const root = $('#linksList');
    const iconKeys = Object.keys(T.ICONS || {});
    root.innerHTML = state.links.map((item, idx) => `
      <div class="repeat-item" data-idx="${idx}">
        <div class="repeat-head">
          <span class="repeat-title">Link #${idx + 1}</span>
          <div class="repeat-controls">
            <button type="button" class="btn btn-sm" data-act="up" ${idx === 0 ? 'disabled' : ''}>Up</button>
            <button type="button" class="btn btn-sm" data-act="down" ${idx === state.links.length - 1 ? 'disabled' : ''}>Down</button>
            <button type="button" class="btn btn-sm btn-danger" data-act="del">Remove</button>
          </div>
        </div>
        <div class="field-grid field-grid-2">
          <div class="field">
            <label>Title</label>
            <input type="text" data-k="title" value="${escapeAttr(item.title)}" />
          </div>
          <div class="field">
            <label>Subtitle</label>
            <input type="text" data-k="subtitle" value="${escapeAttr(item.subtitle)}" />
          </div>
          <div class="field">
            <label>Destination URL</label>
            <input type="url" data-k="url" value="${escapeAttr(item.url)}" placeholder="https://..." />
          </div>
          <div class="field-grid field-grid-2">
            <div class="field">
              <label>Category</label>
              <select data-k="category">
                <option value="social" ${item.category === 'social' ? 'selected' : ''}>Social</option>
                <option value="creative" ${item.category === 'creative' ? 'selected' : ''}>Creative</option>
                <option value="work" ${item.category === 'work' ? 'selected' : ''}>Work</option>
              </select>
            </div>
            <div class="field">
              <label>Icon</label>
              <select data-k="icon">
                ${iconKeys.map(k => `<option value="${k}" ${item.icon === k ? 'selected' : ''}>${k}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  function renderStats() {
    const root = $('#statsList');
    root.innerHTML = state.stats.map((st, idx) => `
      <div class="repeat-item" data-idx="${idx}">
        <div class="repeat-head">
          <span class="repeat-title">Stat #${idx + 1}</span>
          <button type="button" class="btn btn-sm btn-danger" data-act="del">Remove</button>
        </div>
        <div class="field-grid field-grid-2">
          <div class="field">
            <label>Big Value</label>
            <input type="text" data-k="value" value="${escapeAttr(st.value)}" placeholder="45+" />
          </div>
          <div class="field">
            <label>Label</label>
            <input type="text" data-k="label" value="${escapeAttr(st.label)}" placeholder="Projects" />
          </div>
        </div>
        <div class="field">
          <label>Short Detail</label>
          <input type="text" data-k="detail" value="${escapeAttr(st.detail)}" placeholder="Shown beneath the label" />
        </div>
      </div>
    `).join('');
  }

  function renderCrafts() {
    const root = $('#craftsList');
    root.innerHTML = state.crafts.map((c, idx) => `
      <div class="repeat-item" data-idx="${idx}">
        <div class="repeat-head">
          <span class="repeat-title">Craft Tab #${idx + 1}</span>
          <button type="button" class="btn btn-sm btn-danger" data-act="del-craft">Remove Tab</button>
        </div>
        <div class="field">
          <label>Tab Label</label>
          <input type="text" data-k="tab" value="${escapeAttr(c.tab)}" />
        </div>
        <div class="field">
          <label>Summary</label>
          <textarea rows="2" data-k="summary">${escapeAttr(c.summary)}</textarea>
        </div>
        <div class="skill-sublist">
          <div class="field-row">
            <span class="field-label">Skill Bars (%)</span>
            <button type="button" class="btn btn-sm" data-act="add-skill">+ Skill</button>
          </div>
          ${(c.skills || []).map((sk, sIdx) => `
            <div class="skill-subrow" data-sidx="${sIdx}">
              <input type="text" data-sk="name" value="${escapeAttr(sk.name)}" placeholder="Skill name" />
              <input type="number" min="10" max="100" data-sk="pct" value="${Number(sk.pct) || 85}" />
              <button type="button" class="btn btn-sm btn-danger" data-act="del-skill">X</button>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function renderVideos() {
    const root = $('#videosList');
    root.innerHTML = state.videos.map((v, idx) => {
      const parsed = T.parseYouTubeId(v.urlOrId);
      return `
        <div class="repeat-item" data-idx="${idx}">
          <div class="repeat-head">
            <span class="repeat-title">Video #${idx + 1}</span>
            <div class="repeat-controls">
              <span class="yt-badge ${parsed ? 'is-ok' : 'is-bad'}" data-yt-badge>${parsed ? 'ID: ' + parsed : 'Invalid YouTube URL'}</span>
              <button type="button" class="btn btn-sm" data-act="up" ${idx === 0 ? 'disabled' : ''}>Up</button>
              <button type="button" class="btn btn-sm" data-act="down" ${idx === state.videos.length - 1 ? 'disabled' : ''}>Down</button>
              <button type="button" class="btn btn-sm btn-danger" data-act="del">Remove</button>
            </div>
          </div>
          <div class="field-grid field-grid-2">
            <div class="field">
              <label>Video Title</label>
              <input type="text" data-k="title" value="${escapeAttr(v.title)}" />
            </div>
            <div class="field">
              <label>Tag / Role</label>
              <input type="text" data-k="tag" value="${escapeAttr(v.tag)}" placeholder="Campaign Film" />
            </div>
          </div>
          <div class="field">
            <label>YouTube URL or Video ID</label>
            <input type="text" data-k="urlOrId" value="${escapeAttr(v.urlOrId)}" placeholder="https://youtu.be/..." />
          </div>
        </div>
      `;
    }).join('');
  }

  function renderMilestones() {
    const root = $('#milestonesList');
    root.innerHTML = state.milestones.map((m, idx) => `
      <div class="repeat-item" data-idx="${idx}">
        <div class="repeat-head">
          <span class="repeat-title">Milestone #${idx + 1}</span>
          <button type="button" class="btn btn-sm btn-danger" data-act="del">Remove</button>
        </div>
        <div class="field-grid field-grid-2">
          <div class="field">
            <label>Role / Studio</label>
            <input type="text" data-k="role" value="${escapeAttr(m.role)}" />
          </div>
          <div class="field">
            <label>Date / Period</label>
            <input type="text" data-k="date" value="${escapeAttr(m.date)}" />
          </div>
        </div>
        <div class="field">
          <label>Description</label>
          <textarea rows="2" data-k="desc">${escapeAttr(m.desc)}</textarea>
        </div>
      </div>
    `).join('');
  }

  function syncFormFromState() {
    $('#fSlug').value = state.slug;
    $('#fName').value = state.name;
    $('#fLocation').value = state.location;
    $('#fRoles').value = state.roles;
    $('#fTimezone').value = state.timezone;
    $('#fBioLines').value = (state.bioLines || []).join('\n');
    $('#avatarThumb').src = state.avatarDataUri;
    $('#backdropThumb').src = state.backdropDataUri;

    $('#fBgBlur').value = state.bgBlur;
    $('#vBgBlur').textContent = `${state.bgBlur}px`;
    $('#fBgOpacity').value = state.bgOpacity;
    $('#vBgOpacity').textContent = Number(state.bgOpacity).toFixed(2);
    $('#fDefaultTheme').value = state.defaultTheme;

    $$('#accentPicker .swatch-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.accent === state.accent);
    });

    $('#fShowCraft').checked = !!state.showCraft;
    $('#fCraftHeading').value = state.craftHeading;
    $('#fShowVideos').checked = !!state.showVideos;
    $('#fVideoHeading').value = state.videoHeading;
    $('#fShowMilestones').checked = !!state.showMilestones;
    $('#fMilestonesHeading').value = state.milestonesHeading;

    $('#fPhone1Label').value = state.contact.phone1Label || '';
    $('#fPhone1').value = state.contact.phone1 || '';
    $('#fPhone2Label').value = state.contact.phone2Label || '';
    $('#fPhone2').value = state.contact.phone2 || '';
    $('#fEmail').value = state.contact.email || '';

    renderLinks();
    renderStats();
    renderCrafts();
    renderVideos();
    renderMilestones();
    updateSlugDisplays();
    renderReviewChecklist();
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function handleDownloadZip() {
    const bundle = T.buildBundleFiles(state);
    const zipBlob = Z.buildZip(bundle.files);
    triggerDownload(zipBlob, `${bundle.slug}.zip`);
    showToast(`Downloaded ${bundle.slug}.zip ready for /urbio/${bundle.slug}/`);
  }

  function handleDownloadHtml() {
    const bundle = T.buildBundleFiles(state);
    const blob = new Blob([bundle.standaloneHtml], { type: 'text/html;charset=utf-8' });
    triggerDownload(blob, 'index.html');
    showToast(`Downloaded standalone index.html (${bundle.slug})`);
  }

  function handleExportJson() {
    const slug = T.sanitizeSlug(state.slug);
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    triggerDownload(blob, `${slug}.urbio.json`);
    showToast(`Saved draft ${slug}.urbio.json`);
  }

  function bindEvents() {
    // Navigation & mobile panes
    $$('.step-pill').forEach(btn => {
      btn.addEventListener('click', () => setActiveStep(btn.dataset.step));
    });
    $$('[data-goto-step]').forEach(btn => {
      btn.addEventListener('click', () => setActiveStep(btn.dataset.gotoStep));
    });
    $$('.mobile-tab').forEach(btn => {
      btn.addEventListener('click', () => setMobilePane(btn.dataset.pane));
    });

    // Topbar actions
    $('#btnLoadExample').addEventListener('click', () => {
      state = createExampleState();
      syncFormFromState();
      schedulePreview();
      showToast('Loaded Harisanth example profile');
    });
    $('#btnResetBlank').addEventListener('click', () => {
      state = createBlankState();
      syncFormFromState();
      schedulePreview();
      showToast('Started a fresh bio draft');
    });

    const modal = $('#reviewModal');
    $('#btnOpenReviewTop').addEventListener('click', () => {
      renderReviewChecklist();
      modal.classList.remove('hidden');
    });
    $('#btnCloseReviewModal').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });

    // Simple scalar bindings
    $('#fSlug').addEventListener('input', (e) => {
      state.slug = T.sanitizeSlug(e.target.value);
      schedulePreview();
    });
    $('#fSlug').addEventListener('blur', (e) => {
      e.target.value = T.sanitizeSlug(e.target.value);
      state.slug = e.target.value;
      schedulePreview();
    });
    $('#fName').addEventListener('input', (e) => { state.name = e.target.value; schedulePreview(); });
    $('#fLocation').addEventListener('input', (e) => { state.location = e.target.value; schedulePreview(); });
    $('#fRoles').addEventListener('input', (e) => { state.roles = e.target.value; schedulePreview(); });
    $('#fTimezone').addEventListener('change', (e) => { state.timezone = e.target.value; schedulePreview(); });
    $('#fBioLines').addEventListener('input', (e) => {
      state.bioLines = e.target.value.split('\n').map(s => s.trim()).filter(Boolean);
      schedulePreview();
    });

    // Media uploads & presets
    $('#fAvatarInput').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        state.avatarDataUri = await resizeImageFileToJpeg(file, 'avatar');
        $('#avatarThumb').src = state.avatarDataUri;
        schedulePreview();
        showToast('Portrait optimized & applied');
      } catch (err) {
        showToast(err.message || 'Image upload failed');
      }
      e.target.value = '';
    });

    $('#btnAvatarReset').addEventListener('click', () => {
      state.avatarDataUri = generateAvatarDataUri(state.name, state.accent);
      $('#avatarThumb').src = state.avatarDataUri;
      schedulePreview();
      showToast('Generated monogram avatar');
    });

    $('#fBackdropInput').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        state.backdropDataUri = await resizeImageFileToJpeg(file, 'backdrop');
        $('#backdropThumb').src = state.backdropDataUri;
        schedulePreview();
        showToast('Backdrop image applied');
      } catch (err) {
        showToast(err.message || 'Backdrop upload failed');
      }
      e.target.value = '';
    });

    $$('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.backdropDataUri = generateBackdropDataUri(btn.dataset.preset);
        $('#backdropThumb').src = state.backdropDataUri;
        schedulePreview();
        showToast(`Applied ${btn.textContent.trim()} backdrop`);
      });
    });

    // Look sliders & accents
    $('#fBgBlur').addEventListener('input', (e) => {
      state.bgBlur = Number(e.target.value);
      $('#vBgBlur').textContent = `${state.bgBlur}px`;
      schedulePreview();
    });
    $('#fBgOpacity').addEventListener('input', (e) => {
      state.bgOpacity = Number(e.target.value);
      $('#vBgOpacity').textContent = state.bgOpacity.toFixed(2);
      schedulePreview();
    });
    $('#fDefaultTheme').addEventListener('change', (e) => {
      state.defaultTheme = e.target.value;
      schedulePreview();
    });
    $$('#accentPicker .swatch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.accent = btn.dataset.accent;
        $$('#accentPicker .swatch-btn').forEach(b => b.classList.toggle('is-active', b === btn));
        schedulePreview();
      });
    });

    // Links CRUD
    $('#btnAddLink').addEventListener('click', () => {
      state.links.push({ title: 'New Link', subtitle: 'Tap to open', url: 'https://', category: 'creative', icon: 'globe' });
      renderLinks();
      schedulePreview();
    });
    $('#linksList').addEventListener('input', (e) => {
      const card = e.target.closest('.repeat-item');
      const k = e.target.dataset.k;
      if (!card || !k) return;
      state.links[Number(card.dataset.idx)][k] = e.target.value;
      schedulePreview();
    });
    $('#linksList').addEventListener('change', (e) => {
      const card = e.target.closest('.repeat-item');
      const k = e.target.dataset.k;
      if (!card || !k) return;
      state.links[Number(card.dataset.idx)][k] = e.target.value;
      schedulePreview();
    });
    $('#linksList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      const card = e.target.closest('.repeat-item');
      if (!btn || !card) return;
      const idx = Number(card.dataset.idx);
      const act = btn.dataset.act;
      if (act === 'del') state.links.splice(idx, 1);
      else if (act === 'up') moveItem(state.links, idx, -1);
      else if (act === 'down') moveItem(state.links, idx, 1);
      renderLinks();
      schedulePreview();
    });

    // Stats CRUD
    $('#btnAddStat').addEventListener('click', () => {
      state.stats.push({ value: '10+', label: 'Clients', detail: 'Global collaborations' });
      renderStats();
      schedulePreview();
    });
    $('#statsList').addEventListener('input', (e) => {
      const card = e.target.closest('.repeat-item');
      const k = e.target.dataset.k;
      if (!card || !k) return;
      state.stats[Number(card.dataset.idx)][k] = e.target.value;
      schedulePreview();
    });
    $('#statsList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act="del"]');
      const card = e.target.closest('.repeat-item');
      if (!btn || !card) return;
      state.stats.splice(Number(card.dataset.idx), 1);
      renderStats();
      schedulePreview();
    });

    // Craft CRUD
    $('#fShowCraft').addEventListener('change', (e) => { state.showCraft = e.target.checked; schedulePreview(); });
    $('#fCraftHeading').addEventListener('input', (e) => { state.craftHeading = e.target.value; schedulePreview(); });
    $('#btnAddCraft').addEventListener('click', () => {
      state.crafts.push({ tab: 'New Craft', summary: 'Describe what you handle here.', skills: [{ name: 'Core Skill', pct: 90 }] });
      renderCrafts();
      schedulePreview();
    });
    $('#craftsList').addEventListener('input', (e) => {
      const card = e.target.closest('.repeat-item');
      if (!card) return;
      const idx = Number(card.dataset.idx);
      const k = e.target.dataset.k;
      if (k) {
        state.crafts[idx][k] = e.target.value;
        schedulePreview();
        return;
      }
      const srow = e.target.closest('.skill-subrow');
      const sk = e.target.dataset.sk;
      if (srow && sk) {
        const sIdx = Number(srow.dataset.sidx);
        state.crafts[idx].skills[sIdx][sk] = sk === 'pct' ? Math.max(10, Math.min(100, Number(e.target.value) || 80)) : e.target.value;
        schedulePreview();
      }
    });
    $('#craftsList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      const card = e.target.closest('.repeat-item');
      if (!btn || !card) return;
      const idx = Number(card.dataset.idx);
      const act = btn.dataset.act;
      if (act === 'del-craft') state.crafts.splice(idx, 1);
      else if (act === 'add-skill') state.crafts[idx].skills.push({ name: 'New Skill', pct: 85 });
      else if (act === 'del-skill') {
        const srow = e.target.closest('.skill-subrow');
        if (srow) state.crafts[idx].skills.splice(Number(srow.dataset.sidx), 1);
      }
      renderCrafts();
      schedulePreview();
    });

    // Videos CRUD
    $('#fShowVideos').addEventListener('change', (e) => { state.showVideos = e.target.checked; schedulePreview(); });
    $('#fVideoHeading').addEventListener('input', (e) => { state.videoHeading = e.target.value; schedulePreview(); });
    $('#btnAddVideo').addEventListener('click', () => {
      state.videos.push({ title: 'New Brand Film', tag: 'Campaign', urlOrId: '' });
      renderVideos();
      schedulePreview();
    });
    $('#videosList').addEventListener('input', (e) => {
      const card = e.target.closest('.repeat-item');
      const k = e.target.dataset.k;
      if (!card || !k) return;
      const idx = Number(card.dataset.idx);
      state.videos[idx][k] = e.target.value;
      if (k === 'urlOrId') {
        const badge = $('[data-yt-badge]', card);
        const parsed = T.parseYouTubeId(e.target.value);
        if (badge) {
          badge.className = `yt-badge ${parsed ? 'is-ok' : 'is-bad'}`;
          badge.textContent = parsed ? `ID: ${parsed}` : 'Invalid YouTube URL';
        }
      }
      schedulePreview();
    });
    $('#videosList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      const card = e.target.closest('.repeat-item');
      if (!btn || !card) return;
      const idx = Number(card.dataset.idx);
      const act = btn.dataset.act;
      if (act === 'del') state.videos.splice(idx, 1);
      else if (act === 'up') moveItem(state.videos, idx, -1);
      else if (act === 'down') moveItem(state.videos, idx, 1);
      renderVideos();
      schedulePreview();
    });

    // Milestones & Contact
    $('#fShowMilestones').addEventListener('change', (e) => { state.showMilestones = e.target.checked; schedulePreview(); });
    $('#fMilestonesHeading').addEventListener('input', (e) => { state.milestonesHeading = e.target.value; schedulePreview(); });
    $('#btnAddMilestone').addEventListener('click', () => {
      state.milestones.push({ role: 'New Role', date: '2026', desc: 'Impact & creative focus.' });
      renderMilestones();
      schedulePreview();
    });
    $('#milestonesList').addEventListener('input', (e) => {
      const card = e.target.closest('.repeat-item');
      const k = e.target.dataset.k;
      if (!card || !k) return;
      state.milestones[Number(card.dataset.idx)][k] = e.target.value;
      schedulePreview();
    });
    $('#milestonesList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act="del"]');
      const card = e.target.closest('.repeat-item');
      if (!btn || !card) return;
      state.milestones.splice(Number(card.dataset.idx), 1);
      renderMilestones();
      schedulePreview();
    });

    $('#fPhone1Label').addEventListener('input', (e) => { state.contact.phone1Label = e.target.value; schedulePreview(); });
    $('#fPhone1').addEventListener('input', (e) => { state.contact.phone1 = e.target.value; schedulePreview(); });
    $('#fPhone2Label').addEventListener('input', (e) => { state.contact.phone2Label = e.target.value; schedulePreview(); });
    $('#fPhone2').addEventListener('input', (e) => { state.contact.phone2 = e.target.value; schedulePreview(); });
    $('#fEmail').addEventListener('input', (e) => { state.contact.email = e.target.value; schedulePreview(); });

    // Export actions
    $('#btnDownloadZip').addEventListener('click', handleDownloadZip);
    $('#btnModalDownloadZip').addEventListener('click', handleDownloadZip);
    $('#btnDownloadHtml').addEventListener('click', handleDownloadHtml);
    $('#btnModalDownloadHtml').addEventListener('click', handleDownloadHtml);
    $('#btnExportJson').addEventListener('click', handleExportJson);

    $('#fImportJson').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          state = normalizeState(JSON.parse(reader.result));
          syncFormFromState();
          schedulePreview();
          showToast('Draft JSON loaded');
        } catch (_) {
          showToast('Invalid URBIO JSON file');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Preview toolbar
    $('#btnViewMobile').addEventListener('click', () => {
      previewViewport = 'mobile';
      $('#previewStage').setAttribute('data-viewport', 'mobile');
      $('#btnViewMobile').classList.add('is-active');
      $('#btnViewDesktop').classList.remove('is-active');
      scaleDesktopShell();
    });
    $('#btnViewDesktop').addEventListener('click', () => {
      previewViewport = 'desktop';
      $('#previewStage').setAttribute('data-viewport', 'desktop');
      $('#btnViewDesktop').classList.add('is-active');
      $('#btnViewMobile').classList.remove('is-active');
      scaleDesktopShell();
    });
    $('#btnRefreshPreview').addEventListener('click', renderPreviewNow);
    $('#btnOpenNewTab').addEventListener('click', () => {
      const html = T.buildPreviewHtml(state);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    });

    window.addEventListener('resize', scaleDesktopShell);

    // PWA install & Service Worker
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      $('#btnInstallPwa').classList.remove('hidden');
    });
    $('#btnInstallPwa').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      $('#btnInstallPwa').classList.add('hidden');
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }
  }

  function init() {
    state = loadDraft();
    syncFormFromState();
    bindEvents();
    renderPreviewNow();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
