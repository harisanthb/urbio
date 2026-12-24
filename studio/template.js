// Generates the responsive 3D glassmorphic link-in-bio bundle & live preview HTML
(function (global) {
  const ACCENTS = {
    gold: {
      label: 'Champagne Gold',
      gold: '#e4ba7a',
      goldLight: '#9e6a1d',
      ice: '#8ec3dc',
      iceLight: '#226b8c',
      orb1: 'rgba(222, 168, 92, 0.28)',
      orb2: 'rgba(74, 152, 188, 0.24)',
      orb3: 'rgba(188, 126, 70, 0.18)'
    },
    cyan: {
      label: 'Titanium Cyan',
      gold: '#7ec8e3',
      goldLight: '#1c6d8f',
      ice: '#c2d8e8',
      iceLight: '#3f6880',
      orb1: 'rgba(92, 184, 224, 0.28)',
      orb2: 'rgba(148, 198, 222, 0.22)',
      orb3: 'rgba(56, 124, 164, 0.20)'
    },
    emerald: {
      label: 'Emerald Mist',
      gold: '#7cd4b0',
      goldLight: '#1d7a58',
      ice: '#d6c198',
      iceLight: '#7d683d',
      orb1: 'rgba(92, 198, 154, 0.26)',
      orb2: 'rgba(198, 174, 124, 0.22)',
      orb3: 'rgba(64, 146, 118, 0.18)'
    },
    copper: {
      label: 'Warm Copper',
      gold: '#e39d78',
      goldLight: '#9e532b',
      ice: '#d9c098',
      iceLight: '#7d663e',
      orb1: 'rgba(222, 138, 98, 0.28)',
      orb2: 'rgba(198, 156, 108, 0.22)',
      orb3: 'rgba(164, 88, 66, 0.20)'
    }
  };

  const ICONS = {
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3V9z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/></svg>'
  };

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '#';
    if (/^(https?:|mailto:|tel:)/i.test(raw)) return raw;
    return 'https://' + raw.replace(/^\/+/, '');
  }

  function sanitizeSlug(raw) {
    return String(raw || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'my-bio';
  }

  function parseYouTubeId(input) {
    const val = String(input || '').trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(val)) return val;
    const match = val.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/))([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : '';
  }

  function dataUriToUint8Array(dataUri) {
    const parts = String(dataUri || '').split(',');
    if (parts.length < 2) return new Uint8Array(0);
    const bin = atob(parts[1]);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function generateCss(state, backdropRef) {
    const acc = ACCENTS[state.accent] || ACCENTS.gold;
    const blurPx = Math.max(0, Math.min(48, Number(state.bgBlur ?? 18)));
    const darkOpacity = Math.max(0.08, Math.min(0.85, Number(state.bgOpacity ?? 0.44)));
    const lightOpacity = Math.max(0.08, Math.min(0.65, Number((darkOpacity * 0.62).toFixed(2))));

    return `:root {
  --bg-base: #06080c;
  --bg-elevated: #0c1018;
  --text-primary: #f5f7fb;
  --text-secondary: rgba(235, 240, 248, 0.76);
  --text-muted: rgba(210, 220, 236, 0.52);

  --glass-hero: rgba(16, 20, 28, 0.34);
  --glass-card: rgba(255, 255, 255, 0.045);
  --glass-card-hover: rgba(255, 255, 255, 0.095);
  --glass-pill: rgba(255, 255, 255, 0.065);
  --glass-modal: rgba(12, 16, 24, 0.76);

  --border-specular: rgba(255, 255, 255, 0.20);
  --border-subtle: rgba(255, 255, 255, 0.085);
  --rim-highlight: rgba(255, 255, 255, 0.22);

  --accent-gold: ${acc.gold};
  --accent-gold-soft: rgba(228, 186, 122, 0.16);
  --accent-ice: ${acc.ice};

  --photo-bg-opacity: ${darkOpacity};
  --photo-blur: ${blurPx}px;
  --orb-1: ${acc.orb1};
  --orb-2: ${acc.orb2};
  --orb-3: ${acc.orb3};

  --shadow-3d: 0 28px 65px -18px rgba(0, 0, 0, 0.72), 0 8px 24px -8px rgba(0, 0, 0, 0.48);
  --shadow-card: 0 14px 36px -12px rgba(0, 0, 0, 0.50);
}

html[data-theme="light"] {
  --bg-base: #e8edf3;
  --bg-elevated: #f4f7fb;
  --text-primary: #111824;
  --text-secondary: rgba(22, 31, 46, 0.78);
  --text-muted: rgba(28, 40, 58, 0.56);

  --glass-hero: rgba(255, 255, 255, 0.46);
  --glass-card: rgba(255, 255, 255, 0.40);
  --glass-card-hover: rgba(255, 255, 255, 0.68);
  --glass-pill: rgba(255, 255, 255, 0.48);
  --glass-modal: rgba(246, 249, 253, 0.82);

  --border-specular: rgba(255, 255, 255, 0.88);
  --border-subtle: rgba(18, 28, 45, 0.10);
  --rim-highlight: rgba(255, 255, 255, 0.96);

  --accent-gold: ${acc.goldLight};
  --accent-gold-soft: rgba(185, 130, 48, 0.15);
  --accent-ice: ${acc.iceLight};

  --photo-bg-opacity: ${lightOpacity};

  --shadow-3d: 0 26px 56px -18px rgba(24, 38, 60, 0.18), 0 8px 20px -8px rgba(24, 38, 60, 0.10);
  --shadow-card: 0 12px 28px -10px rgba(24, 38, 60, 0.12);
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; -webkit-tap-highlight-color: transparent; }

body {
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background-color: var(--bg-base);
  color: var(--text-primary);
  line-height: 1.5;
  overflow-x: hidden;
  transition: background-color 0.55s cubic-bezier(0.22, 1, 0.36, 1), color 0.45s ease;
  position: relative;
}

.scroll-progress {
  position: fixed; top: 0; left: 0; height: 2.5px; width: 100%;
  transform-origin: left center; transform: scaleX(0);
  background: linear-gradient(90deg, var(--accent-gold), var(--accent-ice));
  z-index: 80; opacity: 0.88; pointer-events: none;
}

.atmosphere {
  position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none;
  background: radial-gradient(120% 90% at 50% 0%, var(--bg-elevated) 0%, var(--bg-base) 80%);
}

.photo-backdrop {
  position: absolute; inset: -12%;
  background-image: url("${backdropRef}");
  background-size: cover; background-position: center 26%;
  filter: blur(var(--photo-blur)) saturate(124%) contrast(1.06);
  opacity: var(--photo-bg-opacity);
  transform: translate3d(0, 0, 0) scale(1.08);
  will-change: transform;
  transition: opacity 0.6s ease;
  -webkit-mask-image: radial-gradient(circle at 50% 38%, rgba(0, 0, 0, 0.96) 20%, rgba(0, 0, 0, 0.56) 72%, rgba(0, 0, 0, 0.18) 100%);
  mask-image: radial-gradient(circle at 50% 38%, rgba(0, 0, 0, 0.96) 20%, rgba(0, 0, 0, 0.56) 72%, rgba(0, 0, 0, 0.18) 100%);
}

.orb { position: absolute; border-radius: 50%; filter: blur(76px); will-change: transform; opacity: 0.85; }
.orb-1 { width: 410px; height: 410px; top: -100px; left: -90px; background: radial-gradient(circle at 35% 35%, var(--orb-1), transparent 70%); animation: floatOrb1 19s ease-in-out infinite alternate; }
.orb-2 { width: 450px; height: 450px; top: 22%; right: -140px; background: radial-gradient(circle at 50% 50%, var(--orb-2), transparent 70%); animation: floatOrb2 23s ease-in-out infinite alternate; }
.orb-3 { width: 350px; height: 350px; bottom: -80px; left: 10%; background: radial-gradient(circle at 50% 50%, var(--orb-3), transparent 72%); animation: floatOrb3 21s ease-in-out infinite alternate; }

.grain-layer {
  position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: 0.035;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

@keyframes floatOrb1 { 0% { transform: translate3d(0,0,0) scale(1); } 100% { transform: translate3d(65px,60px,0) scale(1.12); } }
@keyframes floatOrb2 { 0% { transform: translate3d(0,0,0) scale(1.04); } 100% { transform: translate3d(-80px,-50px,0) scale(0.92); } }
@keyframes floatOrb3 { 0% { transform: translate3d(0,0,0) scale(1); } 100% { transform: translate3d(50px,-60px,0) scale(1.10); } }

.stage {
  position: relative; z-index: 2; width: 100%; max-width: 540px;
  margin: 0 auto; padding: 20px 16px 52px; display: flex; flex-direction: column; gap: 16px;
}

.stage-grid { display: flex; flex-direction: column; gap: 16px; }
.rail-left, .rail-right { display: contents; }
.hero-perspective { order: 1; }
.filter-bar { order: 2; }
.links-grid { order: 3; }
.section-craft-head { order: 4; }
.craft-card { order: 5; }
.section-reel-head { order: 6; }
.reel-grid { order: 7; }
.section-milestones-head { order: 8; }
.milestones-grid { order: 9; display: flex; flex-direction: column; gap: 11px; }
.dock { order: 10; }

.topbar {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 2px; animation: revealUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.coord-tag {
  display: inline-flex; align-items: center; gap: 7px; padding: 7px 13px; border-radius: 999px;
  background: var(--glass-pill); border: 1px solid var(--border-subtle);
  backdrop-filter: blur(22px) saturate(160%); -webkit-backdrop-filter: blur(22px) saturate(160%);
  font-size: 12px; font-weight: 500; color: var(--text-secondary);
  box-shadow: inset 0 1px 0 var(--rim-highlight);
}
.coord-tag svg { width: 13px; height: 13px; color: var(--accent-gold); flex-shrink: 0; }
.coord-time { color: var(--text-muted); font-variant-numeric: tabular-nums; }
.topbar-actions { display: flex; align-items: center; gap: 8px; }

.icon-btn {
  width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--border-subtle);
  background: var(--glass-pill); color: var(--text-secondary);
  backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%);
  box-shadow: inset 0 1px 0 var(--rim-highlight);
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}
.icon-btn:hover { background: var(--glass-card-hover); color: var(--text-primary); border-color: var(--border-specular); transform: translateY(-2px) scale(1.05); }
.icon-btn:active { transform: scale(0.94); }
.icon-btn svg { width: 16px; height: 16px; }

.hero-perspective { perspective: 1200px; animation: revealUp 0.75s 0.05s cubic-bezier(0.22, 1, 0.36, 1) both; }
.hero-card {
  position: relative; border-radius: 28px; padding: 28px 22px 22px;
  background: var(--glass-hero); border: 1px solid var(--border-subtle);
  border-top-color: var(--border-specular); border-left-color: var(--border-specular);
  backdrop-filter: blur(32px) saturate(175%); -webkit-backdrop-filter: blur(32px) saturate(175%);
  box-shadow: var(--shadow-3d), inset 0 1px 0 var(--rim-highlight);
  transform-style: preserve-3d; will-change: transform; overflow: hidden;
}
.hero-sheen {
  position: absolute; inset: -1px; border-radius: inherit; pointer-events: none;
  background: radial-gradient(380px circle at var(--mx, 50%) var(--my, 20%), rgba(255,255,255,0.16), transparent 60%);
  opacity: 0.75; transform: translateZ(2px);
}
.hero-inner { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; transform-style: preserve-3d; }

.avatar-stage { position: relative; width: 104px; height: 104px; margin-bottom: 16px; transform: translateZ(44px); transform-style: preserve-3d; }
.avatar-halo {
  position: absolute; inset: -6px; border-radius: 50%;
  background: conic-gradient(from 0deg, transparent 0deg, var(--accent-gold) 75deg, transparent 165deg, var(--accent-ice) 250deg, transparent 360deg);
  opacity: 0.78; animation: spinHalo 11s linear infinite;
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px));
}
.avatar-ring {
  position: relative; width: 100%; height: 100%; border-radius: 50%; padding: 4px;
  background: rgba(255,255,255,0.10); border: 1px solid var(--border-specular);
  backdrop-filter: blur(12px); box-shadow: 0 18px 34px -10px rgba(0,0,0,0.55); overflow: hidden;
}
.avatar-img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; object-position: center 20%; display: block; }
@keyframes spinHalo { to { transform: rotate(360deg); } }

.hero-name { font-size: 27px; font-weight: 700; letter-spacing: -0.025em; line-height: 1.15; color: var(--text-primary); transform: translateZ(36px); }
.hero-roles { margin-top: 6px; font-size: 13px; font-weight: 500; letter-spacing: 0.015em; color: var(--accent-gold); transform: translateZ(30px); }
.hero-bio-stack { margin-top: 12px; max-width: 420px; display: flex; flex-direction: column; gap: 6px; transform: translateZ(24px); }
.hero-bio-line { font-size: 13.5px; line-height: 1.5; color: var(--text-secondary); }

.stats-strip {
  width: 100%; margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border-subtle);
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; transform: translateZ(28px);
}
.stat-btn {
  font-family: inherit; color: inherit; cursor: pointer; padding: 10px 6px; border-radius: 16px;
  background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.06);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.28s ease, border-color 0.28s ease;
  text-align: center;
}
html[data-theme="light"] .stat-btn { background: rgba(255,255,255,0.36); border-color: rgba(255,255,255,0.65); }
.stat-btn:hover, .stat-btn.is-selected { transform: translateY(-2px); background: var(--glass-card-hover); border-color: var(--border-specular); }
.stat-btn.is-selected .stat-value { color: var(--accent-gold); }
.stat-value { font-size: 17px; font-weight: 700; letter-spacing: -0.02em; color: var(--text-primary); font-variant-numeric: tabular-nums; transition: color 0.25s ease; }
.stat-label { margin-top: 2px; font-size: 11px; font-weight: 500; color: var(--text-muted); }

.stat-detail {
  width: 100%; margin-top: 10px; padding: 10px 13px; border-radius: 14px;
  background: rgba(255,255,255,0.04); border: 1px solid var(--border-subtle);
  font-size: 12px; line-height: 1.45; color: var(--text-secondary); transform: translateZ(22px);
}
html[data-theme="light"] .stat-detail { background: rgba(255,255,255,0.45); }

.filter-bar {
  display: flex; align-items: center; gap: 6px; padding: 5px; border-radius: 16px;
  background: var(--glass-card); border: 1px solid var(--border-subtle);
  backdrop-filter: blur(24px) saturate(160%); -webkit-backdrop-filter: blur(24px) saturate(160%);
  box-shadow: inset 0 1px 0 var(--rim-highlight); overflow-x: auto; scrollbar-width: none;
}
.filter-bar::-webkit-scrollbar { display: none; }
.filter-chip {
  flex: 1 0 auto; border: 1px solid transparent; background: transparent; color: var(--text-muted);
  font-family: inherit; font-size: 12.5px; font-weight: 600; padding: 8px 12px; border-radius: 12px;
  cursor: pointer; white-space: nowrap; transition: color 0.25s ease, background-color 0.25s ease, border-color 0.25s ease;
}
.filter-chip:hover { color: var(--text-primary); }
.filter-chip.is-active {
  color: var(--text-primary); background: var(--glass-card-hover);
  border-color: var(--border-specular); box-shadow: 0 4px 14px -4px rgba(0,0,0,0.28), inset 0 1px 0 var(--rim-highlight);
}

.links-stack { display: flex; flex-direction: column; gap: 11px; }
.tilt-card {
  position: relative; display: flex; align-items: center; gap: 14px; padding: 15px 16px; border-radius: 20px;
  text-decoration: none; color: inherit; background: var(--glass-card);
  border: 1px solid var(--border-subtle); border-top-color: rgba(255,255,255,0.14);
  backdrop-filter: blur(24px) saturate(165%); -webkit-backdrop-filter: blur(24px) saturate(165%);
  box-shadow: var(--shadow-card), inset 0 1px 0 var(--rim-highlight);
  transform-style: preserve-3d; will-change: transform; overflow: hidden; cursor: pointer;
  transition: background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}
.tilt-card.is-hidden { display: none; }
.tilt-card::before {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.14) 50%, transparent 80%);
  transform: translateX(-130%); transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1); pointer-events: none;
}
.tilt-card:hover::before { transform: translateX(130%); }
.tilt-card:hover { background: var(--glass-card-hover); border-color: var(--border-specular); }
.tilt-card:active { transform: scale(0.985) !important; }

.icon-chip {
  width: 44px; height: 44px; border-radius: 14px; background: var(--glass-pill);
  border: 1px solid var(--border-subtle); display: inline-flex; align-items: center; justify-content: center;
  flex-shrink: 0; color: var(--text-primary); box-shadow: inset 0 1px 0 var(--rim-highlight);
  transform: translateZ(26px); transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), color 0.3s ease;
}
.tilt-card:hover .icon-chip { color: var(--accent-gold); transform: translateZ(34px) scale(1.06); }
.icon-chip svg { width: 20px; height: 20px; }
.card-body { flex: 1; min-width: 0; transform: translateZ(20px); }
.card-title { font-size: 15px; font-weight: 600; letter-spacing: -0.01em; color: var(--text-primary); }
.card-sub { margin-top: 2px; font-size: 12.5px; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-arrow {
  width: 30px; height: 30px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
  color: var(--text-muted); background: rgba(255,255,255,0.04); flex-shrink: 0; transform: translateZ(22px);
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), color 0.3s ease, background-color 0.3s ease;
}
.tilt-card:hover .card-arrow { color: var(--text-primary); background: rgba(255,255,255,0.12); transform: translateZ(30px) translateX(3px); }
.card-arrow svg { width: 15px; height: 15px; }

.section-head { display: flex; align-items: center; justify-content: space-between; padding: 6px 4px 0; }
.section-label { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-muted); }
.section-hint { font-size: 11.5px; color: var(--text-muted); }

.craft-card {
  border-radius: 22px; padding: 16px; background: var(--glass-card);
  border: 1px solid var(--border-subtle); border-top-color: var(--border-specular);
  backdrop-filter: blur(26px) saturate(165%); -webkit-backdrop-filter: blur(26px) saturate(165%);
  box-shadow: var(--shadow-card), inset 0 1px 0 var(--rim-highlight);
  display: flex; flex-direction: column; gap: 14px;
}
.craft-tabs { display: grid; grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); gap: 6px; padding: 4px; border-radius: 13px; background: rgba(255,255,255,0.035); border: 1px solid var(--border-subtle); }
.craft-tab {
  border: none; background: transparent; color: var(--text-muted); font-family: inherit;
  font-size: 12px; font-weight: 600; padding: 8px 6px; border-radius: 9px; cursor: pointer;
  transition: background-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;
}
.craft-tab.is-active { background: var(--glass-card-hover); color: var(--text-primary); box-shadow: 0 4px 12px -4px rgba(0,0,0,0.25), inset 0 1px 0 var(--rim-highlight); }
.craft-panel { display: none; flex-direction: column; gap: 10px; animation: panelFade 0.35s cubic-bezier(0.22, 1, 0.36, 1) both; }
.craft-panel.is-active { display: flex; }
@keyframes panelFade { from { opacity: 0; transform: translateY(6px); filter: blur(4px); } to { opacity: 1; transform: translateY(0); filter: blur(0); } }
.craft-summary { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
.meter-list { display: flex; flex-direction: column; gap: 9px; }
.meter-row { display: flex; flex-direction: column; gap: 4px; }
.meter-meta { display: flex; justify-content: space-between; font-size: 12px; font-weight: 500; color: var(--text-primary); }
.meter-meta span:last-child { color: var(--accent-gold); font-variant-numeric: tabular-nums; }
.meter-track { height: 6px; border-radius: 999px; background: rgba(255,255,255,0.08); overflow: hidden; }
html[data-theme="light"] .meter-track { background: rgba(18, 28, 45, 0.10); }
.meter-fill { height: 100%; width: 0; border-radius: inherit; background: linear-gradient(90deg, var(--accent-gold), var(--accent-ice)); transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1); }

.reel-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
@media (max-width: 410px) { .reel-grid { grid-template-columns: 1fr; } }
.reel-card {
  position: relative; border-radius: 18px; padding: 11px; background: var(--glass-card);
  border: 1px solid var(--border-subtle); backdrop-filter: blur(22px) saturate(160%); -webkit-backdrop-filter: blur(22px) saturate(160%);
  box-shadow: var(--shadow-card), inset 0 1px 0 var(--rim-highlight); cursor: pointer; text-align: left;
  color: inherit; font-family: inherit; display: flex; flex-direction: column; gap: 9px; transform-style: preserve-3d;
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.3s ease, border-color 0.3s ease, opacity 0.32s ease, filter 0.32s ease, box-shadow 0.36s ease;
}
.reel-grid:has(.reel-card.is-hovering) .reel-card:not(.is-hovering) { opacity: 0.56; transform: scale(0.975); filter: blur(1px); }
.reel-card:hover, .reel-card.is-hovering {
  transform: perspective(900px) translateY(-6px) scale(1.035) translateZ(14px); z-index: 4;
  background: var(--glass-card-hover); border-color: var(--border-specular);
  box-shadow: 0 26px 52px -14px rgba(0,0,0,0.70), 0 0 28px -8px rgba(228,186,122,0.28), inset 0 1px 0 var(--rim-highlight);
}
.reel-thumb {
  position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden;
  background: linear-gradient(135deg, rgba(228,186,122,0.22), rgba(74,152,188,0.24));
  border: 1px solid rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center;
}
.reel-thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 4.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease; }
.reel-card.is-hovering .reel-thumb img { transform: scale(1.09); }
.reel-preview-iframe { position: absolute; inset: -2px; width: calc(100% + 4px); height: calc(100% + 4px); border: 0; pointer-events: none; z-index: 1; opacity: 0; transition: opacity 0.45s ease; }
.reel-preview-iframe.is-loaded { opacity: 1; }
.reel-live-badge {
  position: absolute; top: 7px; left: 7px; z-index: 3; padding: 3px 8px; border-radius: 999px;
  background: rgba(8,11,16,0.68); border: 1px solid rgba(255,255,255,0.24);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); color: #f4f6fa;
  font-size: 10px; font-weight: 600; opacity: 0; transform: translateY(-4px); pointer-events: none;
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.reel-card.is-hovering .reel-live-badge { opacity: 1; transform: translateY(0); }
.reel-play {
  position: relative; z-index: 2; width: 34px; height: 34px; border-radius: 50%;
  background: rgba(10,14,20,0.65); border: 1px solid rgba(255,255,255,0.34);
  backdrop-filter: blur(10px); color: #fff; display: inline-flex; align-items: center; justify-content: center;
  transition: transform 0.25s ease, background-color 0.25s ease, color 0.25s ease, opacity 0.28s ease;
}
.reel-card:hover .reel-play { transform: scale(1.12); background: rgba(228,186,122,0.90); color: #0b0e14; }
.reel-thumb.is-playing-preview .reel-play { opacity: 0; transform: scale(0.8); }
.reel-title { font-size: 13px; font-weight: 600; line-height: 1.3; color: var(--text-primary); }
.reel-tag { font-size: 11px; color: var(--text-muted); }

.exp-card {
  padding: 15px 16px; border-radius: 18px; background: var(--glass-card);
  border: 1px solid var(--border-subtle); backdrop-filter: blur(22px) saturate(155%); -webkit-backdrop-filter: blur(22px) saturate(155%);
  box-shadow: inset 0 1px 0 var(--rim-highlight); display: flex; flex-direction: column; gap: 4px;
}
.exp-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.exp-role { font-size: 14px; font-weight: 600; color: var(--text-primary); }
.exp-date { font-size: 11.5px; font-weight: 500; color: var(--accent-gold); }
.exp-desc { font-size: 12.5px; color: var(--text-secondary); line-height: 1.48; }

.dock { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 2px; }
.dock-btn {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  padding: 13px 10px; border-radius: 18px; border: 1px solid var(--border-subtle);
  background: var(--glass-card); color: var(--text-secondary); font-family: inherit;
  font-size: 12px; font-weight: 600; cursor: pointer;
  backdrop-filter: blur(24px) saturate(160%); -webkit-backdrop-filter: blur(24px) saturate(160%);
  box-shadow: var(--shadow-card), inset 0 1px 0 var(--rim-highlight);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}
.dock-btn:hover { transform: translateY(-3px); background: var(--glass-card-hover); color: var(--text-primary); border-color: var(--border-specular); }
.dock-btn:active { transform: scale(0.96); }
.dock-btn svg { width: 18px; height: 18px; color: var(--accent-gold); }

.footer-note { text-align: center; margin-top: 6px; font-size: 11.5px; color: var(--text-muted); letter-spacing: 0.02em; }

.scroll-reveal {
  opacity: 0; transform: perspective(900px) translateY(26px) rotateX(7deg) scale(0.96); filter: blur(8px);
  transition: opacity 0.68s cubic-bezier(0.22, 1, 0.36, 1), transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), filter 0.68s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform, filter;
}
.scroll-reveal.is-inview { opacity: 1; transform: perspective(900px) translateY(0) rotateX(0deg) scale(1); filter: blur(0); }

.modal-backdrop {
  position: fixed; inset: 0; z-index: 50; background: rgba(4,6,10,0.56);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  display: flex; align-items: center; justify-content: center; padding: 16px;
  opacity: 0; pointer-events: none; transition: opacity 0.28s ease;
}
.modal-backdrop.is-open { opacity: 1; pointer-events: auto; }
.modal-glass {
  width: 100%; max-width: 440px; border-radius: 26px; padding: 22px; background: var(--glass-modal);
  border: 1px solid var(--border-specular); backdrop-filter: blur(36px) saturate(180%); -webkit-backdrop-filter: blur(36px) saturate(180%);
  box-shadow: var(--shadow-3d), inset 0 1px 0 var(--rim-highlight);
  transform: translateY(16px) scale(0.96); transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
.modal-backdrop.is-open .modal-glass { transform: translateY(0) scale(1); }
.modal-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.modal-title { font-size: 16px; font-weight: 700; }
.contact-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-radius: 15px; background: var(--glass-card); border: 1px solid var(--border-subtle); margin-bottom: 10px; }
.contact-meta-label { font-size: 11px; color: var(--text-muted); }
.contact-meta-val { font-size: 13.5px; font-weight: 600; color: var(--text-primary); word-break: break-all; }
.mini-action-group { display: flex; gap: 6px; flex-shrink: 0; }
.mini-pill {
  padding: 6px 11px; border-radius: 10px; border: 1px solid var(--border-subtle); background: var(--glass-pill);
  color: var(--text-primary); font-family: inherit; font-size: 11.5px; font-weight: 600; text-decoration: none; cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}
.mini-pill:hover { background: var(--glass-card-hover); border-color: var(--border-specular); }
.video-frame-wrap { width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden; background: #000; border: 1px solid var(--border-subtle); margin-bottom: 12px; }
.video-frame-wrap iframe { width: 100%; height: 100%; border: 0; }

.toast {
  position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%) translateY(20px); z-index: 60;
  padding: 10px 18px; border-radius: 999px; background: var(--glass-modal); border: 1px solid var(--border-specular);
  backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); color: var(--text-primary);
  font-size: 12.5px; font-weight: 600; box-shadow: var(--shadow-card); opacity: 0; pointer-events: none;
  transition: opacity 0.25s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.toast.is-visible { opacity: 1; transform: translateX(-50%) translateY(0); }

@keyframes revealUp { from { opacity: 0; transform: translateY(18px) scale(0.97); filter: blur(10px); } to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); } }

@media (min-width: 640px) {
  .stage { max-width: 680px; padding: 24px 24px 56px; }
  .links-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .links-grid .tilt-card.is-span-2 { grid-column: 1 / -1; }
  #videoModal .modal-glass { max-width: 780px; }
}

@media (min-width: 900px) {
  .stage { max-width: 1140px; padding: 28px 32px 64px; gap: 20px; }
  .stage-grid { display: grid; grid-template-columns: minmax(330px, 385px) minmax(0, 1fr); gap: 28px; align-items: start; }
  .rail-left { display: flex; flex-direction: column; gap: 14px; position: sticky; top: 24px; }
  .rail-right { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
  .hero-perspective, .filter-bar, .links-grid, .section-craft-head, .craft-card, .section-reel-head, .reel-grid, .section-milestones-head, .milestones-grid, .dock { order: initial; }
  .hero-card { padding: 30px 24px 24px; }
  .craft-card { padding: 18px 20px; }
  .craft-card .meter-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .reel-grid { gap: 14px; }
  .reel-card { padding: 13px; border-radius: 20px; }
  .footer-note { margin-top: 10px; }
}

@media (min-width: 1100px) {
  .milestones-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .exp-card { height: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  .scroll-reveal { opacity: 1 !important; transform: none !important; filter: none !important; }
}
`;
  }

  function generateAppJs(state, vcfHrefExpr) {
    const statMap = {};
    (state.stats || []).forEach((s, i) => {
      statMap['stat_' + i] = s.detail || '';
    });
    const tz = state.timezone || 'UTC';
    const copyEmail = state.contact?.email || '';

    return `(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  let canHover = hoverQuery.matches;

  function syncPlatform() {
    canHover = hoverQuery.matches;
    const w = window.innerWidth;
    const platform = (w >= 900 && canHover) ? 'desktop' : (w >= 600 ? 'tablet' : 'mobile');
    document.documentElement.dataset.platform = platform;
    const craftHint = document.getElementById('craftHint');
    const reelHint = document.getElementById('reelHint');
    if (craftHint) craftHint.textContent = canHover ? 'Click to inspect' : 'Tap to inspect';
    if (reelHint) reelHint.textContent = canHover ? 'Hover to preview · Click for sound' : 'Tap to watch';
  }
  syncPlatform();
  window.addEventListener('resize', syncPlatform, { passive: true });
  if (hoverQuery.addEventListener) hoverQuery.addEventListener('change', syncPlatform);

  const timeEl = document.getElementById('localTime');
  const tz = ${JSON.stringify(tz)};
  function updateClock() {
    if (!timeEl) return;
    try {
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: tz === 'local' ? undefined : tz,
        hour: '2-digit', minute: '2-digit', hour12: true
      });
      timeEl.textContent = '· ' + fmt.format(new Date());
    } catch (_) {}
  }
  updateClock();
  setInterval(updateClock, 30000);

  const heroCard = document.getElementById('heroCard');
  if (heroCard && !prefersReducedMotion) {
    let targetRx = 0, targetRy = 0, currentRx = 0, currentRy = 0, hovering = false;
    heroCard.addEventListener('pointermove', (e) => {
      if (!canHover) return;
      hovering = true;
      const rect = heroCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      targetRy = (x - 0.5) * 11;
      targetRx = (0.5 - y) * 9;
      heroCard.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      heroCard.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    heroCard.addEventListener('pointerleave', () => { hovering = false; targetRx = 0; targetRy = 0; });
    const animateHero = (t) => {
      const idleRx = hovering ? 0 : Math.sin(t * 0.0011) * 1.4;
      const idleRy = hovering ? 0 : Math.cos(t * 0.00085) * 1.8;
      currentRx += ((targetRx + idleRx) - currentRx) * 0.09;
      currentRy += ((targetRy + idleRy) - currentRy) * 0.09;
      heroCard.style.transform = \`rotateX(\${currentRx.toFixed(2)}deg) rotateY(\${currentRy.toFixed(2)}deg)\`;
      requestAnimationFrame(animateHero);
    };
    requestAnimationFrame(animateHero);
  }

  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (!canHover) return;
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = \`perspective(850px) rotateX(\${(-ny * 7).toFixed(2)}deg) rotateY(\${(nx * 8).toFixed(2)}deg) translateY(-3px) translateZ(6px)\`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  const scrollProgress = document.getElementById('scrollProgress');
  const photoBackdrop = document.getElementById('photoBackdrop');
  const orb1 = document.getElementById('orb1');
  const orb2 = document.getElementById('orb2');
  let pointerShiftX = 0, pointerShiftY = 0;
  if (!prefersReducedMotion) {
    window.addEventListener('pointermove', (e) => {
      if (!canHover || window.innerWidth < 900) { pointerShiftX = 0; pointerShiftY = 0; return; }
      pointerShiftX = ((e.clientX / window.innerWidth) - 0.5) * -22;
      pointerShiftY = ((e.clientY / window.innerHeight) - 0.5) * -16;
      onScroll();
    }, { passive: true });
  }

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const sy = window.scrollY || window.pageYOffset || 0;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, sy / docH));
      if (scrollProgress) scrollProgress.style.transform = \`scaleX(\${ratio.toFixed(4)})\`;
      if (!prefersReducedMotion && photoBackdrop) {
        const bgShift = ratio * 115;
        const bgScale = 1.08 + ratio * 0.10;
        photoBackdrop.style.transform = \`translate3d(\${pointerShiftX.toFixed(1)}px, \${(-bgShift + pointerShiftY).toFixed(1)}px, 0) scale(\${bgScale.toFixed(3)})\`;
        if (orb1) orb1.style.marginTop = \`\${(-sy * 0.08 + pointerShiftY * 1.2).toFixed(1)}px\`;
        if (orb2) orb2.style.marginTop = \`\${(-sy * 0.14 - pointerShiftY * 1.2).toFixed(1)}px\`;
      }
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealNodes = document.querySelectorAll('.scroll-reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          if (entry.target.classList.contains('craft-card')) animateCraftMeters();
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    revealNodes.forEach((el, idx) => { el.style.transitionDelay = \`\${Math.min(idx * 35, 180)}ms\`; io.observe(el); });
  } else {
    revealNodes.forEach((el) => el.classList.add('is-inview'));
  }

  const statDetails = ${JSON.stringify(statMap)};
  const statDetailEl = document.getElementById('statDetail');
  document.querySelectorAll('.stat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.stat-btn').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      if (statDetailEl) {
        const txt = statDetails[btn.dataset.stat] || '';
        statDetailEl.textContent = txt;
        statDetailEl.style.display = txt ? '' : 'none';
      }
    });
  });

  const filterChips = document.querySelectorAll('.filter-chip');
  const linkCards = document.querySelectorAll('.links-stack .tilt-card[data-category]');
  function updateLinkGridSpan() {
    const visible = Array.from(linkCards).filter((c) => !c.classList.contains('is-hidden'));
    linkCards.forEach((c) => c.classList.remove('is-span-2'));
    if (visible.length % 2 === 1 && visible.length > 0) visible[visible.length - 1].classList.add('is-span-2');
  }
  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      filterChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      linkCards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        const show = filter === 'all' || cats.includes(filter);
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('is-inview');
      });
      updateLinkGridSpan();
    });
  });
  updateLinkGridSpan();

  function animateCraftMeters() {
    document.querySelectorAll('.craft-panel.is-active .meter-fill').forEach((bar) => {
      bar.style.width = bar.dataset.width || '0%';
    });
  }
  document.querySelectorAll('.craft-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.craft;
      document.querySelectorAll('.craft-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.craft-panel').forEach((p) => p.classList.toggle('is-active', p.dataset.craftPanel === target));
      document.querySelectorAll('.meter-fill').forEach((b) => { b.style.width = '0%'; });
      requestAnimationFrame(() => requestAnimationFrame(animateCraftMeters));
    });
  });
  setTimeout(animateCraftMeters, 350);

  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (!themeIcon) return;
    themeIcon.innerHTML = theme === 'dark'
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'
      : '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>';
  }
  if (themeToggle) {
    applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
    themeToggle.addEventListener('click', () => {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  const toast = document.getElementById('toast');
  let toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => showToast(text));
    } else {
      showToast(text);
    }
  }

  const shareBtn = document.getElementById('shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = window.location.href.startsWith('http') ? window.location.href : ${JSON.stringify('https://ibafilms.com/urbio/' + sanitizeSlug(state.slug) + '/')};
      if (navigator.share) {
        try { await navigator.share({ title: ${JSON.stringify(state.name || 'Bio')}, url }); return; } catch (_) {}
      }
      copyText(url, 'Profile link copied');
    });
  }

  const emailCopyBtn = document.getElementById('emailCopyBtn');
  if (emailCopyBtn) {
    emailCopyBtn.addEventListener('click', () => copyText(${JSON.stringify(copyEmail)}, 'Copied ' + ${JSON.stringify(copyEmail)}));
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy, 'Copied to clipboard'));
  });

  const vcardBtn = document.getElementById('vcardBtn');
  if (vcardBtn) {
    vcardBtn.addEventListener('click', () => {
      ${vcfHrefExpr}
      showToast('Contact card downloaded');
    });
  }

  const contactModal = document.getElementById('contactModal');
  const videoModal = document.getElementById('videoModal');
  const ytFrame = document.getElementById('ytFrame');
  const videoModalTitle = document.getElementById('videoModalTitle');
  const ytExternalLink = document.getElementById('ytExternalLink');

  function openModal(modal) { if (!modal) return; modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); }
  function closeAllModals() {
    [contactModal, videoModal].forEach((m) => { if (!m) return; m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); });
    if (ytFrame) ytFrame.src = '';
  }

  const contactBtn = document.getElementById('contactBtn');
  if (contactBtn) contactBtn.addEventListener('click', () => openModal(contactModal));

  function stopHoverPreview(card) {
    if (!card) return;
    if (card._hoverTimer) { clearTimeout(card._hoverTimer); card._hoverTimer = null; }
    card.classList.remove('is-hovering');
    const thumb = card.querySelector('.reel-thumb');
    if (thumb) {
      thumb.classList.remove('is-playing-preview');
      const oldIframe = thumb.querySelector('.reel-preview-iframe');
      if (oldIframe) { oldIframe.src = ''; oldIframe.remove(); }
    }
  }

  document.querySelectorAll('.reel-card').forEach((card) => {
    const startHoverPreview = () => {
      if (prefersReducedMotion || !canHover) return;
      document.querySelectorAll('.reel-card.is-hovering').forEach((other) => { if (other !== card) stopHoverPreview(other); });
      card.classList.add('is-hovering');
      const thumb = card.querySelector('.reel-thumb');
      const vid = card.dataset.video;
      if (!thumb || !vid || thumb.querySelector('.reel-preview-iframe')) return;
      card._hoverTimer = setTimeout(() => {
        if (!card.classList.contains('is-hovering')) return;
        const iframe = document.createElement('iframe');
        iframe.className = 'reel-preview-iframe';
        iframe.title = (card.dataset.title || 'Video') + ' preview';
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.src = \`https://www.youtube.com/embed/\${vid}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&playsinline=1&loop=1&playlist=\${vid}\`;
        iframe.addEventListener('load', () => {
          if (card.classList.contains('is-hovering')) { iframe.classList.add('is-loaded'); thumb.classList.add('is-playing-preview'); }
        });
        thumb.appendChild(iframe);
        setTimeout(() => {
          if (card.classList.contains('is-hovering') && iframe.isConnected) { iframe.classList.add('is-loaded'); thumb.classList.add('is-playing-preview'); }
        }, 650);
      }, 160);
    };

    card.addEventListener('pointerenter', startHoverPreview);
    card.addEventListener('pointerleave', () => stopHoverPreview(card));
    card.addEventListener('focusin', startHoverPreview);
    card.addEventListener('focusout', () => stopHoverPreview(card));
    card.addEventListener('click', () => {
      stopHoverPreview(card);
      const vid = card.dataset.video;
      if (videoModalTitle) videoModalTitle.textContent = card.dataset.title || 'Featured Video';
      if (ytFrame) ytFrame.src = \`https://www.youtube.com/embed/\${vid}?autoplay=1&rel=0\`;
      if (ytExternalLink) ytExternalLink.href = \`https://www.youtube.com/watch?v=\${vid}\`;
      openModal(videoModal);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeAllModals));
  [contactModal, videoModal].forEach((bd) => { if (bd) bd.addEventListener('click', (e) => { if (e.target === bd) closeAllModals(); }); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllModals(); });
})();
`;
  }

  function generateVcf(state) {
    const slug = sanitizeSlug(state.slug);
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${state.name || 'URBIO Creator'}`,
      state.roles ? `TITLE:${state.roles}` : '',
      state.contact?.phone1 ? `TEL;TYPE=CELL:${state.contact.phone1}` : '',
      state.contact?.phone2 ? `TEL;TYPE=CELL:${state.contact.phone2}` : '',
      state.contact?.email ? `EMAIL;TYPE=INTERNET:${state.contact.email}` : '',
      `URL:https://ibafilms.com/urbio/${slug}/`,
      state.location ? `ADR;TYPE=WORK:;;${state.location}` : ''
    ].filter(Boolean);

    if (state.avatarDataUri && state.avatarDataUri.startsWith('data:image/jpeg;base64,')) {
      const b64 = state.avatarDataUri.split(',')[1];
      const wrapped = (b64.match(/.{1,72}/g) || []).join('\r\n ');
      lines.push('PHOTO;ENCODING=b;TYPE=JPEG:' + wrapped);
    }
    lines.push('END:VCARD', '');
    return lines.join('\r\n');
  }

  function generateBodyHtml(state, avatarSrc) {
    const stats = (state.stats || []).filter((s) => s.value || s.label);
    const links = (state.links || []).filter((l) => l.title && l.url);
    const categories = Array.from(new Set(links.map((l) => l.category || 'work')));
    const crafts = (state.crafts || []).filter((c) => c.tab && c.summary);
    const videos = (state.videos || []).map((v) => ({ ...v, id: parseYouTubeId(v.urlOrId) })).filter((v) => v.id);
    const milestones = (state.milestones || []).filter((m) => m.role || m.desc);

    const bioLinesHtml = (state.bioLines || [])
      .filter((line) => String(line).trim())
      .map((line) => `                <p class="hero-bio-line">${escHtml(line)}</p>`)
      .join('\n');

    const statsHtml = stats.length ? `
              <div class="stats-strip" role="group" aria-label="Interactive highlights">
                ${stats.map((s, idx) => `
                <button type="button" class="stat-btn${idx === 0 ? ' is-selected' : ''}" data-stat="stat_${idx}">
                  <div class="stat-value">${escHtml(s.value)}</div>
                  <div class="stat-label">${escHtml(s.label)}</div>
                </button>`).join('')}
              </div>
              <div id="statDetail" class="stat-detail" style="${stats[0]?.detail ? '' : 'display:none;'}">${escHtml(stats[0]?.detail || '')}</div>` : '';

    const catLabels = { social: 'Social', creative: 'Creative & Brand', work: 'Projects & Work' };
    const filterHtml = links.length > 2 && categories.length > 1 ? `
        <div class="filter-bar scroll-reveal" role="group" aria-label="Filter links">
          <button type="button" class="filter-chip is-active" data-filter="all">All Links</button>
          ${categories.map((cat) => `<button type="button" class="filter-chip" data-filter="${escHtml(cat)}">${escHtml(catLabels[cat] || cat)}</button>`).join('')}
        </div>` : '';

    const linksHtml = links.length ? `
        <section class="links-stack links-grid" aria-label="Official links">
          ${links.map((l) => `
          <a href="${escHtml(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer" class="tilt-card scroll-reveal" data-tilt data-category="${escHtml(l.category || 'work')}">
            <span class="icon-chip" aria-hidden="true">${ICONS[l.icon] || ICONS.globe}</span>
            <div class="card-body">
              <div class="card-title">${escHtml(l.title)}</div>
              <div class="card-sub">${escHtml(l.subtitle || l.url)}</div>
            </div>
            <span class="card-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </span>
          </a>`).join('')}
        </section>` : '';

    const craftHtml = state.showCraft !== false && crafts.length ? `
        <div class="section-head section-craft-head scroll-reveal">
          <span class="section-label">${escHtml(state.craftHeading || 'Interactive Craft Explorer')}</span>
          <span class="section-hint" id="craftHint">Tap to inspect</span>
        </div>
        <section class="craft-card scroll-reveal" aria-label="Interactive discipline explorer">
          <div class="craft-tabs" role="tablist">
            ${crafts.map((c, idx) => `<button type="button" class="craft-tab${idx === 0 ? ' is-active' : ''}" data-craft="craft_${idx}" role="tab" aria-selected="${idx === 0}">${escHtml(c.tab)}</button>`).join('')}
          </div>
          ${crafts.map((c, idx) => `
          <div class="craft-panel${idx === 0 ? ' is-active' : ''}" data-craft-panel="craft_${idx}">
            <p class="craft-summary">${escHtml(c.summary)}</p>
            <div class="meter-list">
              ${(c.skills || []).filter((sk) => sk.name).map((sk) => {
                const pct = Math.max(10, Math.min(100, Number(sk.pct || 85)));
                return `
              <div class="meter-row">
                <div class="meter-meta"><span>${escHtml(sk.name)}</span><span>${pct}%</span></div>
                <div class="meter-track"><div class="meter-fill" data-width="${pct}%"></div></div>
              </div>`;
              }).join('')}
            </div>
          </div>`).join('')}
        </section>` : '';

    const videosHtml = state.showVideos !== false && videos.length ? `
        <div class="section-head section-reel-head scroll-reveal">
          <span class="section-label">${escHtml(state.videoHeading || 'Brand Content')}</span>
          <span class="section-hint" id="reelHint">Hover to preview · Tap for sound</span>
        </div>
        <section class="reel-grid" aria-label="Featured video reel">
          ${videos.map((v) => `
          <button type="button" class="reel-card scroll-reveal" data-video="${escHtml(v.id)}" data-title="${escHtml(v.title || 'Featured Video')}">
            <div class="reel-thumb">
              <img src="https://img.youtube.com/vi/${escHtml(v.id)}/hqdefault.jpg" alt="${escHtml(v.title || 'Video thumbnail')}" loading="lazy" onerror="this.style.display='none'" />
              <span class="reel-live-badge" aria-hidden="true">Preview · Click for sound</span>
              <span class="reel-play" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
              </span>
            </div>
            <div class="reel-title">${escHtml(v.title || 'Video Showcase')}</div>
            <div class="reel-tag">${escHtml(v.tag || 'Featured Reel')}</div>
          </button>`).join('')}
        </section>` : '';

    const milestonesHtml = state.showMilestones !== false && milestones.length ? `
        <div class="section-head section-milestones-head scroll-reveal">
          <span class="section-label">${escHtml(state.milestonesHeading || 'Key Milestones')}</span>
        </div>
        <section class="milestones-grid" aria-label="Career milestones">
          ${milestones.map((m) => `
          <div class="exp-card scroll-reveal">
            <div class="exp-head">
              <span class="exp-role">${escHtml(m.role)}</span>
              ${m.date ? `<span class="exp-date">${escHtml(m.date)}</span>` : ''}
            </div>
            <p class="exp-desc">${escHtml(m.desc)}</p>
          </div>`).join('')}
        </section>` : '';

    const phone1 = (state.contact?.phone1 || '').trim();
    const phone2 = (state.contact?.phone2 || '').trim();
    const email = (state.contact?.email || '').trim();
    const tel1 = phone1.replace(/[^+\d]/g, '');
    const wa1 = phone1.replace(/[^\d]/g, '');
    const tel2 = phone2.replace(/[^+\d]/g, '');
    const wa2 = phone2.replace(/[^\d]/g, '');

    const hasContact = phone1 || phone2 || email;
    const dockHtml = hasContact ? `
        <section class="dock scroll-reveal" aria-label="Quick contact actions">
          <button id="contactBtn" class="dock-btn" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>Direct Contact</span>
          </button>
          ${email ? `<button id="emailCopyBtn" class="dock-btn" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            <span>Copy Email</span>
          </button>` : ''}
          <button id="vcardBtn" class="dock-btn" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/></svg>
            <span>Save Contact</span>
          </button>
        </section>` : '';

    return `<body>
  <div id="scrollProgress" class="scroll-progress" aria-hidden="true"></div>
  <div class="atmosphere" aria-hidden="true">
    <div id="photoBackdrop" class="photo-backdrop"></div>
    <div id="orb1" class="orb orb-1"></div>
    <div id="orb2" class="orb orb-2"></div>
    <div id="orb3" class="orb orb-3"></div>
  </div>
  <div class="grain-layer" aria-hidden="true"></div>

  <main class="stage">
    <header class="topbar">
      <div class="coord-tag">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        <span>${escHtml(state.location || 'Worldwide')}</span>
        <span class="coord-time" id="localTime"></span>
      </div>
      <div class="topbar-actions">
        <button id="themeToggle" class="icon-btn" type="button" aria-label="Toggle glass theme" title="Switch glass theme">
          <svg id="themeIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
        </button>
        <button id="shareBtn" class="icon-btn" type="button" aria-label="Share bio link" title="Share link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
        </button>
      </div>
    </header>

    <div class="stage-grid">
      <aside class="rail-left">
        <section class="hero-perspective" aria-label="Profile overview">
          <div id="heroCard" class="hero-card">
            <div class="hero-sheen" aria-hidden="true"></div>
            <div class="hero-inner">
              <div class="avatar-stage">
                <div class="avatar-halo" aria-hidden="true"></div>
                <div class="avatar-ring">
                  <img class="avatar-img" src="${avatarSrc}" alt="${escHtml(state.name || 'Profile')} portrait" />
                </div>
              </div>
              <h1 class="hero-name">${escHtml(state.name || 'Your Name')}</h1>
              <p class="hero-roles">${escHtml(state.roles || 'Role · Craft · Vision')}</p>
              <div class="hero-bio-stack">
${bioLinesHtml}
              </div>
${statsHtml}
            </div>
          </div>
        </section>
${dockHtml}
      </aside>

      <div class="rail-right">
${filterHtml}
${linksHtml}
${craftHtml}
${videosHtml}
${milestonesHtml}
      </div>
    </div>

    <footer class="footer-note scroll-reveal">${escHtml(state.name || 'URBIO')}${state.location ? ' · ' + escHtml(state.location) : ''}</footer>
  </main>

  <div id="contactModal" class="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="contactModalTitle">
    <div class="modal-glass">
      <div class="modal-head">
        <h2 id="contactModalTitle" class="modal-title">Direct Contact</h2>
        <button class="icon-btn" type="button" data-close-modal aria-label="Close modal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      ${phone1 ? `<div class="contact-row">
        <div><div class="contact-meta-label">${escHtml(state.contact?.phone1Label || 'Primary')}</div><div class="contact-meta-val">${escHtml(phone1)}</div></div>
        <div class="mini-action-group"><a class="mini-pill" href="tel:${escHtml(tel1)}">Call</a><a class="mini-pill" href="https://wa.me/${escHtml(wa1)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
      </div>` : ''}
      ${phone2 ? `<div class="contact-row">
        <div><div class="contact-meta-label">${escHtml(state.contact?.phone2Label || 'Secondary')}</div><div class="contact-meta-val">${escHtml(phone2)}</div></div>
        <div class="mini-action-group"><a class="mini-pill" href="tel:${escHtml(tel2)}">Call</a><a class="mini-pill" href="https://wa.me/${escHtml(wa2)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
      </div>` : ''}
      ${email ? `<div class="contact-row" style="margin-bottom:0;">
        <div><div class="contact-meta-label">Email</div><div class="contact-meta-val">${escHtml(email)}</div></div>
        <div class="mini-action-group"><a class="mini-pill" href="mailto:${escHtml(email)}">Mail</a><button class="mini-pill" type="button" data-copy="${escHtml(email)}">Copy</button></div>
      </div>` : ''}
    </div>
  </div>

  <div id="videoModal" class="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="videoModalTitle">
    <div class="modal-glass">
      <div class="modal-head">
        <h2 id="videoModalTitle" class="modal-title">Video Showcase</h2>
        <button class="icon-btn" type="button" data-close-modal aria-label="Close video">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="video-frame-wrap">
        <iframe id="ytFrame" title="Video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <a id="ytExternalLink" class="mini-pill" href="#" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>
      </div>
    </div>
  </div>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>`;
  }

  function buildPreviewHtml(state) {
    const theme = state.defaultTheme === 'light' ? 'light' : 'dark';
    const css = generateCss(state, state.backdropDataUri || '');
    const vcfText = generateVcf(state);
    const js = generateAppJs(
      state,
      `const blob = new Blob([${JSON.stringify(vcfText)}], { type: 'text/vcard;charset=utf-8' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = '${sanitizeSlug(state.slug)}.vcf'; document.body.appendChild(link); link.click(); link.remove();`
    );
    const body = generateBodyHtml(state, state.avatarDataUri || '');
    return `<!DOCTYPE html>
<html lang="en" data-theme="${theme}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(state.name || 'URBIO')} — ${escHtml(state.roles || 'Link in Bio')}</title>
  <style>${css}</style>
</head>
${body}
  <script>${js}<\/script>
</body>
</html>`;
  }

  function buildBundleFiles(state) {
    const slug = sanitizeSlug(state.slug);
    const theme = state.defaultTheme === 'light' ? 'light' : 'dark';
    const vcfName = `${slug}.vcf`;
    const css = generateCss(state, '../img/backdrop.jpg');
    const js = generateAppJs(
      state,
      `const link = document.createElement('a'); link.href = './assets/${vcfName}'; link.download = '${vcfName}'; document.body.appendChild(link); link.click(); link.remove();`
    );
    const body = generateBodyHtml(state, './assets/img/avatar.jpg');
    const indexHtml = `<!DOCTYPE html>
<html lang="en" data-theme="${theme}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(state.name || 'URBIO')} — ${escHtml(state.roles || 'Link in Bio')}</title>
  <meta name="description" content="${escHtml((state.bioLines || []).join(' '))}" />
  <meta name="theme-color" content="${theme === 'light' ? '#e8edf3' : '#06080c'}" />
  <meta property="og:type" content="profile" />
  <meta property="og:title" content="${escHtml(state.name || 'URBIO')}" />
  <meta property="og:description" content="${escHtml(state.roles || '')}" />
  <meta property="og:image" content="assets/img/avatar.jpg" />
  <link rel="icon" type="image/jpeg" href="./assets/img/avatar.jpg" />
  <link rel="stylesheet" href="./assets/css/style.css" />
</head>
${body}
  <script src="./assets/js/app.js" defer><\/script>
</body>
</html>
`;

    const htaccess = `DirectoryIndex index.html

<IfModule mod_headers.c>
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Content-Type-Options "nosniff"
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript text/vcard
</IfModule>
`;

    const readme = `URBIO Export for "${slug}"\r\n` +
      `Target URL: https://ibafilms.com/urbio/${slug}/\r\n\r\n` +
      `How to host:\r\n` +
      `1. Create folder: public_html/urbio/${slug}/\r\n` +
      `2. Upload and extract this ZIP directly inside that folder.\r\n` +
      `3. Visit https://ibafilms.com/urbio/${slug}/\r\n`;

    return {
      slug,
      standaloneHtml: buildPreviewHtml(state),
      files: [
        { name: 'index.html', data: indexHtml },
        { name: '.htaccess', data: htaccess },
        { name: '.nojekyll', data: '' },
        { name: 'README.txt', data: readme },
        { name: 'assets/css/style.css', data: css },
        { name: 'assets/js/app.js', data: js },
        { name: `assets/${vcfName}`, data: generateVcf(state) },
        { name: 'assets/img/avatar.jpg', data: dataUriToUint8Array(state.avatarDataUri) },
        { name: 'assets/img/backdrop.jpg', data: dataUriToUint8Array(state.backdropDataUri) }
      ]
    };
  }

  global.UrbioTemplate = {
    ACCENTS,
    ICONS,
    sanitizeSlug,
    parseYouTubeId,
    buildPreviewHtml,
    buildBundleFiles
  };
})(window);
