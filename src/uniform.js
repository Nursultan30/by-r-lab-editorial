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
})();
