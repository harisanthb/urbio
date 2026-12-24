(function () {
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
    if (craftHint) {
      craftHint.textContent = canHover ? 'Click to inspect' : 'Tap to inspect';
    }
    if (reelHint) {
      reelHint.textContent = canHover ? 'Hover to preview · Click for sound' : 'Tap to watch';
    }
  }
  syncPlatform();
  window.addEventListener('resize', syncPlatform, { passive: true });
  if (hoverQuery.addEventListener) hoverQuery.addEventListener('change', syncPlatform);

  const dubaiTimeEl = document.getElementById('dubaiTime');
  function updateDubaiClock() {
    try {
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dubai',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      dubaiTimeEl.textContent = '· ' + fmt.format(new Date());
    } catch (_) {}
  }
  updateDubaiClock();
  setInterval(updateDubaiClock, 30000);

  const heroCard = document.getElementById('heroCard');
  if (heroCard && !prefersReducedMotion) {
    let targetRx = 0, targetRy = 0;
    let currentRx = 0, currentRy = 0;
    let hovering = false;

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

    heroCard.addEventListener('pointerleave', () => {
      hovering = false;
      targetRx = 0;
      targetRy = 0;
    });

    const animateHero = (t) => {
      const idleRx = hovering ? 0 : Math.sin(t * 0.0011) * 1.4;
      const idleRy = hovering ? 0 : Math.cos(t * 0.00085) * 1.8;
      currentRx += ((targetRx + idleRx) - currentRx) * 0.09;
      currentRy += ((targetRy + idleRy) - currentRy) * 0.09;
      heroCard.style.transform = `rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg)`;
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
        card.style.transform = `perspective(850px) rotateX(${(-ny * 7).toFixed(2)}deg) rotateY(${(nx * 8).toFixed(2)}deg) translateY(-3px) translateZ(6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  const scrollProgress = document.getElementById('scrollProgress');
  const photoBackdrop = document.getElementById('photoBackdrop');
  const orb1 = document.getElementById('orb1');
  const orb2 = document.getElementById('orb2');

  let pointerShiftX = 0;
  let pointerShiftY = 0;
  if (!prefersReducedMotion) {
    window.addEventListener('pointermove', (e) => {
      if (!canHover || window.innerWidth < 900) {
        pointerShiftX = 0;
        pointerShiftY = 0;
        return;
      }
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
      if (scrollProgress) {
        scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (!prefersReducedMotion && photoBackdrop) {
        const bgShift = ratio * 115;
        const bgScale = 1.08 + ratio * 0.10;
        const tx = pointerShiftX.toFixed(1);
        const ty = (-bgShift + pointerShiftY).toFixed(1);
        photoBackdrop.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${bgScale.toFixed(3)})`;
        if (orb1) orb1.style.marginTop = `${(-sy * 0.08 + pointerShiftY * 1.2).toFixed(1)}px`;
        if (orb2) orb2.style.marginTop = `${(-sy * 0.14 - pointerShiftY * 1.2).toFixed(1)}px`;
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
          if (entry.target.classList.contains('craft-card')) {
            animateCraftMeters();
          }
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

    revealNodes.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 35, 180)}ms`;
      io.observe(el);
    });
  } else {
    revealNodes.forEach((el) => el.classList.add('is-inview'));
  }

  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1050;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString('en-US') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  const statDetails = {
    fleet: 'Overseeing fleet maintenance, vehicle delivery, service advising, parts procurement & accident claims at STS Group, Dubai.',
    team: 'Directing daily operations, diagnostics, quality standards, and scheduling for a workshop team of 24+ mechanics.',
    media: 'Crafting films, brand visuals, social media growth, client relations, and custom web tools at IBA Films since 2019.'
  };
  const statDetailEl = document.getElementById('statDetail');
  document.querySelectorAll('.stat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.stat-btn').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      statDetailEl.textContent = statDetails[btn.dataset.stat] || '';
    });
  });

  const filterChips = document.querySelectorAll('.filter-chip');
  const linkCards = document.querySelectorAll('.links-stack .tilt-card[data-category]');
  function updateLinkGridSpan() {
    const visible = Array.from(linkCards).filter((c) => !c.classList.contains('is-hidden'));
    linkCards.forEach((c) => c.classList.remove('is-span-2'));
    if (visible.length % 2 === 1 && visible.length > 0) {
      visible[visible.length - 1].classList.add('is-span-2');
    }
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
      document.querySelectorAll('.craft-panel').forEach((panel) => {
        const active = panel.dataset.craftPanel === target;
        panel.classList.toggle('is-active', active);
      });
      document.querySelectorAll('.meter-fill').forEach((bar) => { bar.style.width = '0%'; });
      requestAnimationFrame(() => requestAnimationFrame(animateCraftMeters));
    });
  });
  setTimeout(animateCraftMeters, 350);

  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeIcon.innerHTML = theme === 'dark'
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'
      : '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>';
  }

  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  const toast = document.getElementById('toast');
  let toastTimer;
  function showToast(msg) {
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

  document.getElementById('shareBtn').addEventListener('click', async () => {
    const url = window.location.href.startsWith('http') ? window.location.href : 'https://ibafilms.com/harisanthportfolio';
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Harisanth Binu', text: 'Connect with Harisanth Binu', url });
        return;
      } catch (_) {}
    }
    copyText(url, 'Profile link copied');
  });

  document.getElementById('emailCopyBtn').addEventListener('click', () => {
    copyText('harisanthofficial@gmail.com', 'Copied harisanthofficial@gmail.com');
  });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy, 'Copied to clipboard'));
  });

  document.getElementById('vcardBtn').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = './assets/Harisanth_Binu.vcf';
    link.download = 'Harisanth_Binu.vcf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Contact card downloaded');
  });

  const contactModal = document.getElementById('contactModal');
  const videoModal = document.getElementById('videoModal');
  const ytFrame = document.getElementById('ytFrame');
  const videoModalTitle = document.getElementById('videoModalTitle');
  const ytExternalLink = document.getElementById('ytExternalLink');

  function openModal(modal) {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeAllModals() {
    [contactModal, videoModal].forEach((m) => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    ytFrame.src = '';
  }

  document.getElementById('contactBtn').addEventListener('click', () => openModal(contactModal));

  function stopHoverPreview(card) {
    if (!card) return;
    if (card._hoverTimer) {
      clearTimeout(card._hoverTimer);
      card._hoverTimer = null;
    }
    card.classList.remove('is-hovering');
    const thumb = card.querySelector('.reel-thumb');
    if (thumb) {
      thumb.classList.remove('is-playing-preview');
      const oldIframe = thumb.querySelector('.reel-preview-iframe');
      if (oldIframe) {
        oldIframe.src = '';
        oldIframe.remove();
      }
    }
  }

  document.querySelectorAll('.reel-card').forEach((card) => {
    const startHoverPreview = () => {
      if (prefersReducedMotion || !canHover) return;
      document.querySelectorAll('.reel-card.is-hovering').forEach((other) => {
        if (other !== card) stopHoverPreview(other);
      });
      card.classList.add('is-hovering');
      const thumb = card.querySelector('.reel-thumb');
      const vid = card.dataset.video;
      if (!thumb || !vid || thumb.querySelector('.reel-preview-iframe')) return;

      card._hoverTimer = setTimeout(() => {
        if (!card.classList.contains('is-hovering')) return;
        const iframe = document.createElement('iframe');
        iframe.className = 'reel-preview-iframe';
        iframe.title = (card.dataset.title || 'Brand Content') + ' preview';
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.src = `https://www.youtube.com/embed/${vid}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&playsinline=1&loop=1&playlist=${vid}`;
        iframe.addEventListener('load', () => {
          if (card.classList.contains('is-hovering')) {
            iframe.classList.add('is-loaded');
            thumb.classList.add('is-playing-preview');
          }
        });
        thumb.appendChild(iframe);
        setTimeout(() => {
          if (card.classList.contains('is-hovering') && iframe.isConnected) {
            iframe.classList.add('is-loaded');
            thumb.classList.add('is-playing-preview');
          }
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
      videoModalTitle.textContent = card.dataset.title || 'Brand Content';
      ytFrame.src = `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`;
      ytExternalLink.href = `https://www.youtube.com/watch?v=${vid}`;
      openModal(videoModal);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  [contactModal, videoModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });
})();
