const body = document.body;
const toggle = document.querySelector('#toggle');
const sidebar = document.querySelector('#sidebar');
const main = document.querySelector('main');
const skipLink = document.querySelector('.skip');
const links = [...document.querySelectorAll('nav a')];
const mobileQuery = matchMedia('(max-width: 760px)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => mobileQuery.matches;
const menuIsOpen = () => mobile() ? body.classList.contains('menu-open') : !body.classList.contains('collapsed');

const syncMenu = () => {
  const open = menuIsOpen();
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Recolher menu' : 'Expandir menu');
  sidebar.inert = !open;
  main.inert = mobile() && open;
  skipLink.inert = mobile() && open;
};

const closeMobileMenu = () => {
  if (!mobile() || !body.classList.contains('menu-open')) return;
  body.classList.remove('menu-open');
  syncMenu();
  toggle.focus();
};

body.classList.remove('menu-open');
syncMenu();

toggle.addEventListener('click', () => {
  body.classList.toggle(mobile() ? 'menu-open' : 'collapsed');
  syncMenu();
  if (mobile() && menuIsOpen()) sidebar.querySelector('a')?.focus();
});

links.forEach((link) => link.addEventListener('click', closeMobileMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeMobileMenu();
    return;
  }
  if (event.key !== 'Tab' || !mobile() || !menuIsOpen()) return;
  const focusable = [...sidebar.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'), toggle];
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!focusable.includes(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
document.addEventListener('pointerdown', (event) => {
  if (mobile() && menuIsOpen() && !sidebar.contains(event.target) && !toggle.contains(event.target)) closeMobileMenu();
});

const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((link) => {
      const active = link.hash === `#${entry.target.id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-30% 0px -60%' });
document.querySelectorAll('main section[id]').forEach((section) => activeObserver.observe(section));

if (reduceMotion) {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('visible'));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: .1 });
  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
}

document.querySelector('#year').textContent = new Date().getFullYear();
mobileQuery.addEventListener('change', () => {
  const focusWasInSidebar = sidebar.contains(document.activeElement);
  body.classList.remove('menu-open');
  syncMenu();
  if (sidebar.inert && focusWasInSidebar) toggle.focus();
});

/* Imersão: vídeo que se expande conforme o scroll (só transform/opacity, 1 leitura de layout por quadro).
   O <head> marca html.immersive (sem reduced-motion/save-data); sem isso a seção fica estática, com controles nativos e sem autoplay. */
const immersion = document.querySelector('.immersion');
if (immersion) {
  const video = immersion.querySelector('.immersion-video');
  const tools = immersion.querySelector('.immersion-tools');
  const playButton = immersion.querySelector('.immersion-play');

  if (document.documentElement.classList.contains('immersive')) {
    const stage = immersion.querySelector('.immersion-stage');
    const frame = immersion.querySelector('.immersion-frame');
    const scrim = immersion.querySelector('.immersion-scrim');
    const corners = immersion.querySelector('.immersion-corners');
    const head = immersion.querySelector('.immersion-head');
    const caption = immersion.querySelector('.immersion-caption');
    const fade = immersion.querySelector('.immersion-fade');
    const bar = immersion.querySelector('.immersion-progress i');
    const clamp = (value) => Math.min(1, Math.max(0, value));
    const easeInOut = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    let travel = 1;
    let near = false;
    let inView = false;
    let queued = false;
    let last = -1;
    let idle = false;
    let userPaused = false;
    let failed = false;

    video.controls = false;
    tools.hidden = false;

    const measure = () => { travel = Math.max(1, immersion.offsetHeight - stage.offsetHeight); };

    const render = () => {
      queued = false;
      const p = clamp(-immersion.getBoundingClientRect().top / travel);
      if (Math.abs(p - last) < .0004) return;
      last = p;

      // Fases: 0–.5 expande · .42–.9 legenda · .8–1 escurece enquanto a seção sai de cena.
      const small = mobile();
      const startScale = small ? .74 : .6;
      const startShift = small ? -3 : -5;
      const startTilt = small ? 6 : 10;
      const e = easeInOut(clamp(p / .5));
      frame.style.transform = `translate3d(0,${startShift * (1 - e)}%,0) rotateX(${startTilt * (1 - e)}deg) scale(${startScale + (1 - startScale) * e})`;
      corners.style.opacity = 1 - e;

      const headOut = clamp((p - .03) / .15);
      head.style.opacity = 1 - headOut;
      head.style.transform = `translate3d(0,${-24 * headOut}px,0)`;

      const capIn = clamp((p - .42) / .12);
      const capOut = clamp((p - .84) / .08);
      caption.style.opacity = capIn * (1 - capOut);
      caption.style.transform = `translate3d(0,${24 * (1 - capIn) - 16 * capOut}px,0)`;
      scrim.style.opacity = clamp((p - .3) / .2);

      fade.style.opacity = clamp((p - .8) / .2) * .6;
      bar.style.transform = `scaleX(${p})`;
      const nowIdle = p > .93;
      if (nowIdle !== idle) {
        idle = nowIdle;
        stage.classList.toggle('is-idle', idle);
      }
    };

    const queue = () => {
      if (queued || !near) return;
      queued = true;
      requestAnimationFrame(render);
    };

    // Um único caminho de carga: play() já dispara o carregamento (preload="metadata" no HTML) e nunca concorre
    // com load(). load() só é chamado pelo watchdog, logo seguido de play(), no máx. 2 vezes.
    let attempts = 0;
    let watchdog = 0;
    const clearWatchdog = () => { clearTimeout(watchdog); watchdog = 0; };

    // iOS/Android exigem a propriedade (não só o atributo) para liberar autoplay mudo.
    video.muted = true;
    video.defaultMuted = true;

    const playLabel = playButton.querySelector('span');
    const setPaused = (paused) => {
      userPaused = paused;
      playButton.setAttribute('aria-pressed', String(paused));
      playButton.setAttribute('aria-label', paused ? 'Reproduzir vídeo' : 'Pausar vídeo');
      if (playLabel) playLabel.textContent = paused ? 'Tocar' : 'Pausa';
    };

    // Autoplay bloqueado (economia de energia, economia de dados): o botão vira "Tocar" e o primeiro toque
    // do usuário na página (gesto válido) tenta de novo.
    let blocked = false;
    let unblockedAt = -Infinity;
    const unblock = () => {
      if (!blocked) return;
      blocked = false;
      unblockedAt = performance.now();
      removeEventListener('touchend', unblock, true);
      removeEventListener('click', unblock, true);
      setPaused(false);
      if (inView) start();
    };
    const onBlocked = () => {
      if (blocked) return;
      blocked = true;
      clearWatchdog();
      setPaused(true);
      addEventListener('touchend', unblock, true);
      addEventListener('click', unblock, true);
    };

    const play = () => {
      if (failed || userPaused) return;
      const attempt = video.play();
      if (!attempt) return;
      // AbortError = play() interrompido por pause()/load(); não é falha real.
      attempt.catch((error) => {
        if (error && error.name === 'AbortError') return;
        if (error && error.name === 'NotAllowedError') onBlocked();
        else video.controls = true;
      });
    };

    // Se o arquivo não carregar, restam só o poster e os controles nativos.
    const fail = () => {
      failed = true;
      clearWatchdog();
      tools.hidden = true;
      video.controls = true;
    };

    // Travado = em vista, sem pausa do usuário, e sem dados ou parado mesmo com dados.
    const stalled = () => !(failed || userPaused || !inView || document.hidden || (video.readyState >= 2 && !video.paused));
    const armWatchdog = () => {
      clearWatchdog();
      if (!stalled()) return;
      watchdog = setTimeout(() => {
        watchdog = 0;
        if (!stalled()) return;
        if (video.readyState >= 2) { play(); armWatchdog(); return; }
        if (attempts >= 2) return;
        attempts += 1;
        video.preload = 'auto';
        video.load();
        play();
        armWatchdog();
      }, 2500);
    };
    const start = () => { attempts = 0; play(); armWatchdog(); };
    const stop = () => { video.pause(); clearWatchdog(); };

    video.addEventListener('error', fail);
    video.querySelector('source')?.addEventListener('error', fail);

    let loaded = false;
    new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (!near) return;
      measure();
      queue();
      if (!loaded) {
        loaded = true;
        video.preload = 'auto';
      }
    }, { rootMargin: '100% 0px' }).observe(immersion);

    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !document.hidden) start();
      else stop();
    }).observe(immersion);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (inView) start();
    });
    playButton.addEventListener('click', (event) => {
      // O mesmo toque que liberou o autoplay (touchend/click de captura) não deve pausar de novo.
      if (blocked || performance.now() - unblockedAt < 800) return;
      event.stopPropagation();
      setPaused(!userPaused);
      if (userPaused) stop();
      else if (inView) start();
    });
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', () => { measure(); last = -1; queue(); });
    mobileQuery.addEventListener('change', () => { last = -1; queue(); });

    measure();
    near = true;
    render();
    near = false;
  }
}
