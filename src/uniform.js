(() => {
  'use strict';
  const phone = '996551005454';
  const waURL = message => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  document.querySelectorAll('[data-uniform-message]').forEach(link => {
    link.href = waURL(link.dataset.uniformMessage);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
  const form = document.querySelector('#uniformForm');
  document.querySelectorAll('[data-uniform-sector]').forEach(link => {
    link.addEventListener('click', () => { form.elements.sector.value = link.dataset.uniformSector; });
  });
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const field = name => String(data.get(name) || '').trim() || 'уточним';
    const message = `Здравствуйте, By_R.Lab! Хочу обсудить униформу для команды.\n\nКомпания: ${field('company')}\nНаправление: ${field('sector')}\nСтрана: ${field('country')}\nСотрудников: ${field('count')}\nДиапазон размеров: ${field('sizeMin')} — ${field('sizeMax')}\nКомплект и пожелания: ${field('garments')}\n\nХочу согласовать пробный образец, размерную линейку для примерки сотрудников и условия пошива партии.`;
    window.open(waURL(message+'\n\nИсточник: САЙТ By_R_Lab\nСтраница: '+location.pathname), '_blank', 'noopener,noreferrer');
  });
  const header = document.querySelector('#header');
  const toggle = document.querySelector('#menuToggle');
  const menu = document.querySelector('#mobileMenu');
  const background = [...document.querySelectorAll('main,footer,.u-credits,.sticky-wa')];
  function setMenu(open, returnFocus = false) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    toggle.textContent = open ? '×' : '☰';
    document.body.style.overflow = open ? 'hidden' : '';
    background.forEach(element => { element.inert = open; });
    if (open) menu.querySelector('a')?.focus();
    else if (returnFocus) toggle.focus();
  }
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (toggle?.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') { setMenu(false, true); return; }
    if (event.key !== 'Tab') return;
    const elements = [toggle, ...menu.querySelectorAll('a')];
    const first = elements[0], last = elements.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  matchMedia('(min-width:801px)').addEventListener('change', event => { if (event.matches) setMenu(false); });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rulers = [...document.querySelectorAll('.measure-ruler')];
  let frame = 0;
  function paint() {
    frame = 0;
    header?.classList.toggle('scrolled', scrollY > 24);
    if (reduced.matches) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    const progress = max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0;
    rulers.forEach(element => element.style.setProperty('--ruler-progress', (progress * 100).toFixed(3) + '%'));
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  paint();
  // Asman portrait carousel: keyboard, buttons, swipe and accessible auto rotation.
  const asman = document.querySelector('[data-asman-slider]');
  if (asman) {
    const slides = [...asman.querySelectorAll('[data-asman-slide]')];
    const dots = [...asman.querySelectorAll('[data-asman-dot]')];
    const currentLabel = asman.querySelector('[data-asman-current]');
    let current = 0, timer = null, pointerStart = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const show = (next) => {
      current = (next + slides.length) % slides.length;
      slides.forEach((slide, index) => {
        const active = index === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
        slide.inert = !active;
      });
      dots.forEach((dot, index) => {
        const active = index === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-current', String(active));
      });
      if (currentLabel) currentLabel.textContent = String(current + 1).padStart(2, '0');
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const start = () => {
      stop();
      if (prefersReducedMotion.matches || document.hidden || slides.length < 2) return;
      timer = setInterval(() => show(current + 1), 1500);
    };
    const change = (next) => { show(next); start(); };
    asman.querySelector('[data-asman-prev]')?.addEventListener('click', () => change(current - 1));
    asman.querySelector('[data-asman-next]')?.addEventListener('click', () => change(current + 1));
    dots.forEach((dot, index) => dot.addEventListener('click', () => change(index)));
    asman.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); change(current - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); change(current + 1); }
    });
    asman.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch' || event.pointerType === 'pen') pointerStart = {x:event.clientX,y:event.clientY};
    }, {passive:true});
    asman.addEventListener('pointerup', (event) => {
      if (!pointerStart) return;
      const dx = event.clientX - pointerStart.x;
      const dy = event.clientY - pointerStart.y;
      pointerStart = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) change(current + (dx < 0 ? 1 : -1));
    }, {passive:true});
    asman.addEventListener('pointercancel', () => {pointerStart = null;});
    asman.addEventListener('mouseenter', stop);
    asman.addEventListener('mouseleave', start);
    asman.addEventListener('focusin', stop);
    asman.addEventListener('focusout', (event) => { if (!asman.contains(event.relatedTarget)) start(); });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    prefersReducedMotion.addEventListener?.('change', start);
    show(0);
    start();
  }
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Helios two-color studio lookbook gallery: horizontal snap swipe, color filter, arrows, dots, keyboard.
  const helios = document.querySelector('[data-helios-gallery]');
  if (helios) {
    const section = helios.closest('.u-case-study') || document;
    const track = helios.querySelector('[data-helios-track]');
    const allCards = [...helios.querySelectorAll('[data-helios-card]')];
    const dots = [...helios.querySelectorAll('[data-helios-dot]')];
    const filterBtns = [...section.querySelectorAll('[data-helios-filter]')];
    const currentEl = section.querySelector('[data-helios-current]');
    const totalEl = section.querySelector('[data-helios-total]');
    const prevBtn = section.querySelector('[data-helios-prev]');
    const nextBtn = section.querySelector('[data-helios-next]');
    let activeIdx = 0;

    const visibleCards = () => allCards.filter(c => !c.classList.contains('is-hidden'));
    const syncIndicators = () => {
      const cards = visibleCards();
      if (!cards.length) return;
      const trackLeft = track.getBoundingClientRect().left;
      let best = 0, bestDist = Infinity;
      cards.forEach((card, i) => {
        const d = Math.abs(card.getBoundingClientRect().left - trackLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      activeIdx = best;
      if (currentEl) currentEl.textContent = String(best + 1).padStart(2, '0');
      if (totalEl) totalEl.textContent = String(cards.length).padStart(2, '0');
      const activeCard = cards[best];
      const origIndex = allCards.indexOf(activeCard);
      dots.forEach((dot, i) => {
        const hidden = allCards[i].classList.contains('is-hidden');
        dot.classList.toggle('is-hidden', hidden);
        const on = i === origIndex;
        dot.classList.toggle('is-active', on);
        dot.setAttribute('aria-current', String(on));
      });
    };
    const scrollToVisible = (idx) => {
      const cards = visibleCards();
      if (!cards.length) return;
      const target = cards[(idx + cards.length) % cards.length];
      track.scrollTo({ left: target.offsetLeft - track.offsetLeft, behavior: reduced.matches ? 'auto' : 'smooth' });
      activeIdx = (idx + cards.length) % cards.length;
      if (currentEl) currentEl.textContent = String(activeIdx + 1).padStart(2, '0');
    };
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const color = btn.dataset.heliosFilter;
        filterBtns.forEach(b => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', String(on));
        });
        allCards.forEach(card => {
          const hide = color !== 'all' && card.dataset.color !== color;
          card.classList.toggle('is-hidden', hide);
        });
        track.scrollTo({ left: 0, behavior: 'auto' });
        syncIndicators();
      });
    });
    prevBtn?.addEventListener('click', () => scrollToVisible(activeIdx - 1));
    nextBtn?.addEventListener('click', () => scrollToVisible(activeIdx + 1));
    dots.forEach((dot, origIdx) => {
      dot.addEventListener('click', () => {
        const cards = visibleCards();
        const pos = cards.indexOf(allCards[origIdx]);
        if (pos !== -1) scrollToVisible(pos);
      });
    });
    helios.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToVisible(activeIdx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); scrollToVisible(activeIdx + 1); }
    });
    let scrollRaf = 0;
    track?.addEventListener('scroll', () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; syncIndicators(); });
    }, { passive: true });
    syncIndicators();
  }

  // Editorial audio review player (Helios Duty Free)
  document.querySelectorAll('[data-audio-player]').forEach(card => {
    const audio = card.querySelector('audio');
    const toggleBtn = card.querySelector('[data-audio-toggle]');
    const wave = card.querySelector('[data-audio-wave]');
    const bars = wave ? [...wave.querySelectorAll('span')] : [];
    const curEl = card.querySelector('[data-audio-current]');
    const durEl = card.querySelector('[data-audio-duration]');
    const statusEl = card.querySelector('[data-audio-status]');
    if (!audio || !toggleBtn) return;

    const fmt = (sec) => {
      if (!Number.isFinite(sec) || sec < 0) return '0:00';
      const s = Math.floor(sec);
      return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    };
    const renderProgress = () => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 23.3;
      const ratio = Math.max(0, Math.min(1, (audio.currentTime || 0) / dur));
      const lit = Math.round(ratio * bars.length);
      bars.forEach((bar, i) => bar.classList.toggle('is-played', i < lit));
      if (curEl) curEl.textContent = fmt(audio.currentTime);
      if (durEl && Number.isFinite(audio.duration) && audio.duration > 0) durEl.textContent = fmt(audio.duration);
      wave?.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    };
    const setPlayingUI = (playing) => {
      card.classList.toggle('is-playing', playing);
      toggleBtn.setAttribute('aria-pressed', String(playing));
      toggleBtn.setAttribute('aria-label', playing ? 'Поставить аудиоотзыв на паузу' : 'Прослушать аудиоотзыв Helios Duty Free');
      if (statusEl) statusEl.textContent = playing ? 'Воспроизводится… нажмите для паузы' : 'Нажмите, чтобы прослушать голосовой отзыв клиента';
    };
    toggleBtn.addEventListener('click', () => {
      if (audio.paused) {
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(() => setPlayingUI(false));
      } else {
        audio.pause();
      }
    });
    const seekByClientX = (clientX) => {
      if (!wave) return;
      const r = wave.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 23.3;
      audio.currentTime = ratio * dur;
      renderProgress();
    };
    wave?.addEventListener('click', (e) => {
      seekByClientX(e.clientX);
      if (audio.paused) {
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(() => setPlayingUI(false));
      }
    });
    wave?.addEventListener('keydown', (e) => {
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 23.3;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleBtn.click(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); audio.currentTime = Math.min(dur, audio.currentTime + 3); renderProgress(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); audio.currentTime = Math.max(0, audio.currentTime - 3); renderProgress(); }
    });
    audio.addEventListener('loadedmetadata', renderProgress);
    audio.addEventListener('timeupdate', renderProgress);
    audio.addEventListener('play', () => setPlayingUI(true));
    audio.addEventListener('pause', () => setPlayingUI(false));
    audio.addEventListener('ended', () => { audio.currentTime = 0; setPlayingUI(false); renderProgress(); });
    renderProgress();
  });

  // Infinite mobile partner carousel (<= 800px): seamless loop, pause/play, prev/next, drag & dots
  const partnerCarousel = document.querySelector('[data-partner-carousel]');
  if (partnerCarousel) {
    const viewport = partnerCarousel.querySelector('[data-partner-viewport]');
    const track = partnerCarousel.querySelector('[data-partner-track]');
    const pauseBtn = partnerCarousel.querySelector('[data-partner-pause]');
    const prevBtn = partnerCarousel.querySelector('[data-partner-prev]');
    const nextBtn = partnerCarousel.querySelector('[data-partner-next]');
    const counterEl = partnerCarousel.querySelector('[data-partner-counter]');
    const stateEl = partnerCarousel.querySelector('[data-partner-state]');
    const dots = [...partnerCarousel.querySelectorAll('[data-partner-dot]')];
    const originals = track ? [...track.querySelectorAll('.u-partner-card:not(.is-clone)')] : [];
    const count = originals.length;
    const mqMob = matchMedia('(max-width: 800px)');

    if (viewport && track && count > 1) {
      // Append one cloned cycle for seamless infinite looping on mobile (hidden on desktop via CSS)
      originals.forEach(card => {
        const clone = card.cloneNode(true);
        clone.classList.add('is-clone');
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('tabindex', '-1');
        track.appendChild(clone);
      });

      let offset = 0;
      let stride = 280;
      let loopWidth = stride * count;
      let userPaused = reduced.matches;
      let holdPaused = false;
      let isDragging = false;
      let draggedPx = 0;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragOriginOffset = 0;
      let dragAxis = null;
      let tween = null; // { startVal, delta, startTs, dur }
      let lastTs = 0;
      let rafId = 0;
      const SPEED_PX_PER_SEC = 36;

      const wrap = (val) => loopWidth > 0 ? ((val % loopWidth) + loopWidth) % loopWidth : 0;

      const measure = () => {
        if (!mqMob.matches) {
          track.style.transform = '';
          return;
        }
        const first = originals[0];
        const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 14;
        const w = first.getBoundingClientRect().width;
        if (w > 20) {
          stride = w + gap;
          loopWidth = stride * count;
          offset = wrap(offset);
          render();
        }
      };

      const syncUI = () => {
        const idx = stride > 0 ? Math.round(wrap(offset) / stride) % count : 0;
        if (counterEl) counterEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
        dots.forEach((d, i) => {
          const on = i === idx;
          d.classList.toggle('is-active', on);
          d.setAttribute('aria-current', String(on));
        });
        const pausedNow = userPaused;
        partnerCarousel.classList.toggle('is-paused', pausedNow);
        if (pauseBtn) {
          pauseBtn.setAttribute('aria-pressed', String(pausedNow));
          pauseBtn.textContent = pausedNow ? '▶' : '⏸';
          pauseBtn.setAttribute('aria-label', pausedNow ? 'Возобновить прокрутку партнёров' : 'Остановить прокрутку партнёров');
        }
        if (stateEl) stateEl.textContent = pausedNow ? 'Пауза' : 'Автопрокрутка';
      };

      const render = () => {
        if (!mqMob.matches) return;
        track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
        syncUI();
      };

      const animateBy = (delta) => {
        if (!mqMob.matches) return;
        measure();
        tween = { startVal: offset, delta, startTs: performance.now(), dur: reduced.matches ? 0 : 420 };
      };

      const stepDir = (dir) => {
        if (!mqMob.matches) return;
        measure();
        const curSlot = dir > 0 ? Math.floor((offset + 4) / stride) : Math.ceil((offset - 4) / stride);
        const target = (curSlot + dir) * stride;
        animateBy(target - offset);
      };

      const jumpToIndex = (targetIdx) => {
        if (!mqMob.matches) return;
        measure();
        const targetPos = targetIdx * stride;
        let diff = targetPos - offset;
        if (diff > loopWidth / 2) diff -= loopWidth;
        if (diff < -loopWidth / 2) diff += loopWidth;
        animateBy(diff);
      };

      const tick = (ts) => {
        rafId = 0;
        if (!mqMob.matches) return;
        if (!lastTs) lastTs = ts;
        const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
        lastTs = ts;

        if (tween) {
          const p = tween.dur > 0 ? Math.min(1, (ts - tween.startTs) / tween.dur) : 1;
          const eased = 1 - Math.pow(1 - p, 3);
          offset = wrap(tween.startVal + tween.delta * eased);
          render();
          if (p >= 1) tween = null;
        } else if (!userPaused && !holdPaused && !isDragging && !document.hidden) {
          offset = wrap(offset + SPEED_PX_PER_SEC * dt);
          render();
        }
        rafId = requestAnimationFrame(tick);
      };

      const ensureLoop = () => {
        measure();
        if (mqMob.matches) {
          lastTs = 0;
          if (!rafId) rafId = requestAnimationFrame(tick);
          syncUI();
        } else {
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          track.style.transform = '';
        }
      };

      pauseBtn?.addEventListener('click', () => {
        userPaused = !userPaused;
        tween = null;
        syncUI();
      });
      prevBtn?.addEventListener('click', () => stepDir(-1));
      nextBtn?.addEventListener('click', () => stepDir(1));
      dots.forEach((dot, i) => dot.addEventListener('click', () => jumpToIndex(i)));

      // Touch / pointer swipe with click-vs-drag guard
      viewport.addEventListener('pointerdown', (e) => {
        if (!mqMob.matches) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        measure();
        isDragging = true;
        dragAxis = null;
        draggedPx = 0;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragOriginOffset = offset;
        tween = null;
      });
      viewport.addEventListener('pointermove', (e) => {
        if (!isDragging || !mqMob.matches) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (!dragAxis) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          dragAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
          if (dragAxis === 'y') { isDragging = false; return; }
          viewport.classList.add('is-dragging');
        }
        draggedPx = Math.abs(dx);
        offset = wrap(dragOriginOffset - dx);
        render();
      });
      const endDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        viewport.classList.remove('is-dragging');
      };
      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);
      viewport.addEventListener('pointerleave', endDrag);
      viewport.addEventListener('click', (e) => {
        if (draggedPx > 10) { e.preventDefault(); draggedPx = 0; }
      }, true);

      // Pause gently while inspecting with hover or keyboard focus
      viewport.addEventListener('mouseenter', () => { holdPaused = true; });
      viewport.addEventListener('mouseleave', () => { holdPaused = false; });
      partnerCarousel.addEventListener('focusin', () => { holdPaused = true; });
      partnerCarousel.addEventListener('focusout', (e) => { if (!partnerCarousel.contains(e.relatedTarget)) holdPaused = false; });
      mqMob.addEventListener('change', ensureLoop);
      addEventListener('resize', () => { if (mqMob.matches) measure(); }, { passive: true });
      document.addEventListener('visibilitychange', () => { lastTs = 0; });
      ensureLoop();
    }
  }

  // =========================================================================
  // Editorial Atelier Motion Suite (scroll choreography, loupe, size line,
  // living fitting sheet, magnetic buttons, stitch progress, smooth FAQ)
  // =========================================================================
  const finePointer = matchMedia('(pointer: fine)').matches;

  // 1. Editorial scroll reveals, chalk hairlines & subtle desktop parallax
  const parallaxHosts = [];
  if (!reduced.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('u-motion-on');

    const markUp = (selector, staggerMs = 0) => {
      document.querySelectorAll(selector).forEach((el, i) => {
        if (el.hasAttribute('data-u-reveal')) return;
        el.setAttribute('data-u-reveal', 'up');
        if (staggerMs) el.style.setProperty('--u-delay', `${Math.min(i, 5) * staggerMs}ms`);
      });
    };
    const markCurtain = (selector, withParallax = false) => {
      document.querySelectorAll(selector).forEach((el, i) => {
        if (el.hasAttribute('data-u-reveal')) return;
        el.setAttribute('data-u-reveal', 'curtain');
        el.style.setProperty('--u-delay', `${(i % 3) * 70}ms`);
        if (withParallax && finePointer && innerWidth > 900) {
          el.setAttribute('data-u-parallax', '');
          parallaxHosts.push(el);
        }
      });
    };

    // Hero proof stagger
    document.querySelectorAll('.u-proof > div').forEach((el, i) => {
      el.style.setProperty('--u-delay', `${120 + i * 70}ms`);
    });

    markUp('.u-hero-copy .eyebrow, .u-hero-copy h1, .u-hero-copy > p, .u-hero-copy .button-row', 75);
    markUp('section h2, .u-case-model-title h3, .u-case-quote, .u-case-review', 0);
    if (innerWidth > 800) markUp('.u-partner-card:not(.is-clone)', 85);
    else markUp('.u-partner-carousel', 0);
    markUp('.u-industry-copy', 60);
    markUp('.u-fit-method article', 70);
    markUp('.u-process-grid li', 60);
    markUp('.u-material-points article', 75);

    markCurtain('.u-hero-image, .u-case-real, .u-case-detail, .museum-case-hero-media, .u-materials figure', true);
    markCurtain('.asman-case .pair figure, .asman-case .blue-grid figure, .museum-case-grid figure, .u-industry-image', false);

    document.querySelectorAll('.u-case-topline, .u-fit-method article, .u-material-points article').forEach((el, i) => {
      el.setAttribute('data-u-line', '');
      if (!el.style.getPropertyValue('--u-delay')) {
        el.style.setProperty('--u-delay', `${(i % 4) * 65}ms`);
      }
    });

    const targets = [...document.querySelectorAll('[data-u-reveal], [data-u-line], .u-proof, .u-sheet-preview')];
    const pending = new Set(targets);
    const revealEl = (el) => {
      if (el.classList.contains('is-inview')) return;
      el.classList.add('is-inview');
      pending.delete(el);
      if (el.classList.contains('u-sheet-preview')) {
        setTimeout(() => el.classList.add('is-signed'), 1150);
      }
    };

    const sweepAboveFold = () => {
      const limit = (innerHeight || 900) * 1.02;
      pending.forEach(el => {
        if (el.getBoundingClientRect().top <= limit) {
          revealEl(el);
          io.unobserve(el);
        }
      });
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        revealEl(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -3% 0px' });

    targets.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top <= innerHeight * 0.98) revealEl(el);
      else io.observe(el);
    });

    let sweepRaf = 0;
    const reqSweep = () => { if (!sweepRaf && pending.size) sweepRaf = requestAnimationFrame(() => { sweepRaf = 0; sweepAboveFold(); }); };
    addEventListener('scroll', reqSweep, { passive: true });
    addEventListener('hashchange', reqSweep);
    addEventListener('resize', reqSweep, { passive: true });

    // Subtle desktop parallax on tall editorial images
    if (parallaxHosts.length) {
      let pRaf = 0;
      const updateParallax = () => {
        pRaf = 0;
        const vh = innerHeight || 900;
        parallaxHosts.forEach(host => {
          const r = host.getBoundingClientRect();
          if (r.bottom < -60 || r.top > vh + 60) return;
          const t = ((r.top + r.height * 0.5) / vh - 0.5) * 2; // -1..1
          const shift = Math.max(-14, Math.min(14, t * -13));
          host.style.setProperty('--u-py', shift.toFixed(2) + 'px');
        });
      };
      const reqParallax = () => { if (!pRaf) pRaf = requestAnimationFrame(updateParallax); };
      addEventListener('scroll', reqParallax, { passive: true });
      addEventListener('resize', reqParallax, { passive: true });
      updateParallax();
    }
  } else {
    document.querySelector('.u-sheet-preview')?.classList.add('is-signed');
  }

  // 2. Tailor's Loupe (2.2x desktop magnifier) + Editorial Lightbox (click & mobile tap)
  const loupeSelectors = [
    '.u-case-detail',
    '.u-case-real',
    '.asman-case .pair figure:first-child',
    '.asman-case .blue-grid figure:first-child',
    '.museum-case-grid figure:nth-child(1)',
    '.museum-case-grid figure:nth-child(2)'
  ];
  const loupeHosts = [];
  loupeSelectors.forEach(sel => {
    const fig = document.querySelector(sel);
    const img = fig?.querySelector('img');
    if (!fig || !img) return;
    fig.classList.add('u-loupe-host');
    const badge = document.createElement('span');
    badge.className = 'u-loupe-badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.innerHTML = '<span class="u-loupe-label-desk">Лупа 2.2×</span><span class="u-loupe-label-mob">Увеличить ↗</span>';
    fig.appendChild(badge);
    loupeHosts.push({ fig, img });
  });

  if (loupeHosts.length) {
    // Fullscreen Lightbox for click / mobile tap
    const lb = document.createElement('div');
    lb.className = 'u-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Просмотр детали изделия крупным планом');
    lb.innerHTML = '<button type="button" class="u-lightbox-close" aria-label="Закрыть просмотр">×</button><div class="u-lightbox-frame"><img alt=""/><p class="u-lightbox-cap"></p></div>';
    document.body.appendChild(lb);
    const lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('.u-lightbox-cap');
    const lbClose = lb.querySelector('.u-lightbox-close');
    let lastFocus = null;

    const closeLb = () => {
      if (!lb.classList.contains('is-open')) return;
      lb.classList.remove('is-open');
      document.body.style.overflow = '';
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    };
    const openLb = (img, caption) => {
      lastFocus = document.activeElement;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      lbCap.textContent = caption || img.alt || '';
      lb.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    };
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLb(); });

    // Desktop 2.2x circular tailor's loupe
    let lens = null;
    if (finePointer && !reduced.matches) {
      lens = document.createElement('div');
      lens.className = 'u-loupe-lens';
      lens.setAttribute('aria-hidden', 'true');
      // Build subtle millimeter ruler ticks along circular bezel
      let ticks = '';
      for (let deg = 0; deg < 360; deg += 10) {
        const rad = (deg * Math.PI) / 180;
        const major = deg % 90 === 0;
        const mid = deg % 30 === 0;
        const r1 = 91;
        const r2 = major ? 81 : mid ? 85 : 88;
        const x1 = (92 + r1 * Math.cos(rad)).toFixed(1);
        const y1 = (92 + r1 * Math.sin(rad)).toFixed(1);
        const x2 = (92 + r2 * Math.cos(rad)).toFixed(1);
        const y2 = (92 + r2 * Math.sin(rad)).toFixed(1);
        const col = major ? '#DF481C' : 'rgba(36,37,34,0.42)';
        const sw = major ? '1.6' : '0.9';
        ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}"/>`;
      }
      lens.innerHTML = `<svg viewBox="0 0 184 184" fill="none"><circle cx="92" cy="92" r="90.5" stroke="rgba(255,255,255,0.75)" stroke-width="1"/>${ticks}<line x1="87" y1="92" x2="97" y2="92" stroke="rgba(223,72,28,0.55)" stroke-width="1"/><line x1="92" y1="87" x2="92" y2="97" stroke="rgba(223,72,28,0.55)" stroke-width="1"/></svg><span class="u-loupe-zoom-tag">2.2×</span>`;
      document.body.appendChild(lens);
    }

    const ZOOM = 2.2;
    const LENS_R = 92;
    let activeHost = null;
    let targetX = 0, targetY = 0, curX = 0, curY = 0, lRaf = 0;

    const parseObjPos = (str, fallback) => {
      if (!str) return fallback;
      if (str === 'left' || str === 'top') return 0;
      if (str === 'right' || str === 'bottom') return 1;
      if (str === 'center') return 0.5;
      if (str.endsWith('%')) return parseFloat(str) / 100;
      return fallback;
    };

    const getRenderedBox = (img) => {
      const rect = img.getBoundingClientRect();
      const nw = img.naturalWidth || rect.width;
      const nh = img.naturalHeight || rect.height;
      const cs = getComputedStyle(img);
      const fit = cs.objectFit || 'cover';
      const posParts = (cs.objectPosition || '50% 50%').trim().split(/\s+/);
      const px = parseObjPos(posParts[0], 0.5);
      const py = parseObjPos(posParts[1] || posParts[0], 0.5);
      const boxRatio = rect.width / rect.height;
      const imgRatio = nw / nh;
      let rw = rect.width, rh = rect.height;
      if (fit === 'cover') {
        if (imgRatio > boxRatio) { rh = rect.height; rw = rh * imgRatio; }
        else { rw = rect.width; rh = rw / imgRatio; }
      } else if (fit === 'contain') {
        if (imgRatio > boxRatio) { rw = rect.width; rh = rw / imgRatio; }
        else { rh = rect.height; rw = rh * imgRatio; }
      }
      const ox = (rect.width - rw) * px;
      const oy = (rect.height - rh) * py;
      return { rect, rw, rh, ox, oy };
    };

    const tickLoupe = () => {
      lRaf = 0;
      if (!activeHost || !lens) return;
      curX += (targetX - curX) * 0.28;
      curY += (targetY - curY) * 0.28;
      const { rect, rw, rh, ox, oy } = getRenderedBox(activeHost.img);
      const rx = curX - rect.left;
      const ry = curY - rect.top;
      lens.style.transform = `translate3d(${(curX - LENS_R).toFixed(1)}px, ${(curY - LENS_R).toFixed(1)}px, 0) scale(1)`;
      lens.style.backgroundSize = `${(rw * ZOOM).toFixed(1)}px ${(rh * ZOOM).toFixed(1)}px`;
      lens.style.backgroundPosition = `${(LENS_R - (rx - ox) * ZOOM).toFixed(1)}px ${(LENS_R - (ry - oy) * ZOOM).toFixed(1)}px`;
      if (Math.abs(targetX - curX) > 0.3 || Math.abs(targetY - curY) > 0.3) {
        lRaf = requestAnimationFrame(tickLoupe);
      }
    };

    loupeHosts.forEach(host => {
      const { fig, img } = host;
      const capEl = fig.querySelector('figcaption');
      const capText = capEl ? capEl.textContent.trim().replace(/\s+/g, ' ') : img.alt;
      fig.addEventListener('click', () => {
        if (lens) {
          lens.classList.remove('is-visible');
          fig.classList.remove('is-loupe-active');
          activeHost = null;
        }
        openLb(img, capText);
      });
      if (!lens) return;
      fig.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || innerWidth <= 800) return;
        activeHost = host;
        targetX = curX = e.clientX;
        targetY = curY = e.clientY;
        lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
        fig.classList.add('is-loupe-active');
        lens.classList.add('is-visible');
        tickLoupe();
      });
      fig.addEventListener('pointermove', (e) => {
        if (activeHost !== host || e.pointerType !== 'mouse' || innerWidth <= 800) return;
        const r = img.getBoundingClientRect();
        if (e.clientY > r.bottom || e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) {
          lens.classList.remove('is-visible');
          fig.classList.remove('is-loupe-active');
          return;
        }
        if (!lens.classList.contains('is-visible')) {
          lens.classList.add('is-visible');
          fig.classList.add('is-loupe-active');
        }
        targetX = e.clientX;
        targetY = e.clientY;
        if (!lRaf) lRaf = requestAnimationFrame(tickLoupe);
      });
      fig.addEventListener('pointerleave', () => {
        if (activeHost === host) activeHost = null;
        fig.classList.remove('is-loupe-active');
        lens.classList.remove('is-visible');
      });
    });
    addEventListener('scroll', () => {
      if (!activeHost || !lens) return;
      activeHost.fig.classList.remove('is-loupe-active');
      lens.classList.remove('is-visible');
      activeHost = null;
    }, { passive: true });
  }

  // 3. Interactive Size Line Range Picker (XS -> 5XL) + entrance wave
  const sizeChips = [...document.querySelectorAll('[data-size-chip]')];
  const sizeSummary = document.querySelector('[data-size-summary]');
  const sizeApply = document.querySelector('[data-size-apply]');
  const minInput = document.querySelector('#u-min');
  const maxInput = document.querySelector('#u-max');
  if (sizeChips.length) {
    let pickA = null, pickB = null;
    const renderRange = () => {
      sizeChips.forEach((btn, i) => {
        btn.classList.remove('is-edge', 'is-in-range');
        btn.setAttribute('aria-pressed', 'false');
        if (pickA !== null && pickB === null) {
          if (i === pickA) { btn.classList.add('is-edge'); btn.setAttribute('aria-pressed', 'true'); }
        } else if (pickA !== null && pickB !== null) {
          const lo = Math.min(pickA, pickB), hi = Math.max(pickA, pickB);
          if (i === lo || i === hi) { btn.classList.add('is-edge'); btn.setAttribute('aria-pressed', 'true'); }
          else if (i > lo && i < hi) { btn.classList.add('is-in-range'); btn.setAttribute('aria-pressed', 'true'); }
        }
      });
      if (!sizeSummary) return;
      if (pickA === null) {
        sizeSummary.innerHTML = 'Нажмите два размера — зададим диапазон';
      } else if (pickB === null) {
        const s = sizeChips[pickA].dataset.sizeChip;
        sizeSummary.innerHTML = `От <b>${s}</b> — выберите второй размер`;
      } else {
        const lo = Math.min(pickA, pickB), hi = Math.max(pickA, pickB);
        const sMin = sizeChips[lo].dataset.sizeChip;
        const sMax = sizeChips[hi].dataset.sizeChip;
        const count = hi - lo + 1;
        sizeSummary.innerHTML = `Диапазон: <b>${sMin} — ${sMax}</b> · ${count} разм.`;
        if (minInput) minInput.value = sMin;
        if (maxInput) maxInput.value = sMax;
      }
    };
    sizeChips.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        if (pickA === null || pickB !== null) {
          pickA = idx;
          pickB = null;
        } else {
          pickB = idx;
        }
        renderRange();
      });
    });
    sizeApply?.addEventListener('click', () => {
      if (pickA !== null && pickB === null) {
        const s = sizeChips[pickA].dataset.sizeChip;
        if (minInput) minInput.value = s;
        if (maxInput) maxInput.value = s;
      } else if (pickA === null) {
        if (minInput && !minInput.value) minInput.value = 'XS';
        if (maxInput && !maxInput.value) maxInput.value = '5XL';
      }
    });

    // Sequential stitch wave across XS..5XL when section enters viewport
    const sizeSection = document.querySelector('#size-line .u-size-set');
    if (sizeSection && !reduced.matches && 'IntersectionObserver' in window) {
      const waveIo = new IntersectionObserver((entries) => {
        if (!entries.some(e => e.isIntersecting)) return;
        waveIo.disconnect();
        sizeChips.forEach((btn, i) => {
          setTimeout(() => {
            if (pickA !== null) return;
            btn.classList.add('is-wave');
            setTimeout(() => btn.classList.remove('is-wave'), 380);
          }, i * 65);
        });
      }, { threshold: 0.35 });
      waveIo.observe(sizeSection);
    }
  }

  // 4. Magnetic CTA buttons, kinetic double-fly arrow & Live Stitch Progress (01 -> 06)
  document.querySelectorAll('.uniform-page .cta .arr').forEach(arr => {
    const svg = arr.querySelector('svg');
    if (!svg || arr.querySelector('.u-arr-clone')) return;
    const clone = svg.cloneNode(true);
    clone.classList.add('u-arr-clone');
    arr.appendChild(clone);
  });
  document.querySelectorAll('.uniform-page .u-case-link').forEach(link => {
    const sp = link.querySelector('span');
    if (!sp || link.querySelector('.u-fly-wrap')) return;
    const wrap = document.createElement('span');
    wrap.className = 'u-fly-wrap';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<span class="u-fly-arrow">↗</span><span class="u-fly-arrow u-fly-clone">↗</span>';
    sp.replaceWith(wrap);
  });
  if (finePointer && !reduced.matches) {
    document.querySelectorAll('.uniform-page .cta, .uniform-page .u-case-link').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 9;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // Live stitch progress in 05 / Как проходит проект
  const processSec = document.querySelector('#uniform-process');
  const processMeter = processSec?.querySelector('[data-process-meter]');
  const processLabel = processSec?.querySelector('[data-process-label]');
  const processSteps = processSec ? [...processSec.querySelectorAll('.u-process-grid li')] : [];
  if (processSec && processMeter && processSteps.length) {
    let lockedStep = -1;
    const setProcessStep = (idx) => {
      const clamped = Math.max(0, Math.min(processSteps.length - 1, idx));
      const p = (clamped + 1) / processSteps.length;
      processMeter.style.setProperty('--stitch-p', p.toFixed(3));
      if (processLabel) processLabel.textContent = `ЭТАП ${String(clamped + 1).padStart(2, '0')} / ${String(processSteps.length).padStart(2, '0')}`;
      processSteps.forEach((li, i) => li.classList.toggle('is-step-active', i === clamped));
    };
    processSteps.forEach((li, i) => {
      li.addEventListener('pointerenter', () => { lockedStep = i; setProcessStep(i); });
      li.addEventListener('pointerleave', () => { lockedStep = -1; syncProcessScroll(); });
    });
    let stRaf = 0;
    const syncProcessScroll = () => {
      stRaf = 0;
      if (lockedStep !== -1) return;
      const r = processSec.getBoundingClientRect();
      const vh = innerHeight || 900;
      const raw = (vh * 0.62 - r.top) / Math.max(1, r.height * 0.72);
      const t = Math.max(0, Math.min(1, raw));
      const idx = Math.min(processSteps.length - 1, Math.floor(t * processSteps.length));
      setProcessStep(idx);
    };
    const reqProcess = () => { if (!stRaf) stRaf = requestAnimationFrame(syncProcessScroll); };
    addEventListener('scroll', reqProcess, { passive: true });
    addEventListener('resize', reqProcess, { passive: true });
    syncProcessScroll();
  }

  // Smooth editorial FAQ accordion
  document.querySelectorAll('#uniform-faq details').forEach(det => {
    const sum = det.querySelector('summary');
    const p = det.querySelector('p');
    if (!sum || !p) return;
    const body = document.createElement('div');
    body.className = 'u-faq-body';
    p.parentNode.insertBefore(body, p);
    body.appendChild(p);
    let anim = null;
    sum.addEventListener('click', (e) => {
      if (reduced.matches || typeof body.animate !== 'function') return;
      e.preventDefault();
      if (anim) { anim.cancel(); anim = null; }
      if (!det.open) {
        det.open = true;
        const h = body.scrollHeight;
        anim = body.animate(
          [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }],
          { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        anim.onfinish = () => { body.style.height = ''; anim = null; };
      } else {
        const h = body.scrollHeight;
        anim = body.animate(
          [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        anim.onfinish = () => { det.open = false; body.style.height = ''; anim = null; };
      }
    });
  });
})();
