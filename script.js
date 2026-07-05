/* ==================================================================
   script.js
   Proyecto: Eduardo ❤️ Claritza — Nuestra historia
   Organizado por módulos independientes, cada uno en un IIFE.
   Sin librerías externas. JavaScript vanilla.
   ================================================================== */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================================================================
     MÓDULO: Background
     Dibuja en <canvas> un cielo nocturno vivo: estrellas, neblina,
     luna y brillo. Todo con requestAnimationFrame, muy sutil.
     ================================================================ */
  const Background = (function () {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let w, h, stars = [], lines = [], dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = canvas.width = window.innerWidth * dpr;
      h = canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      buildStars();
      buildLines();
    }

    function buildStars() {
      const count = Math.floor((window.innerWidth * window.innerHeight) / 9000);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.85,
        r: (Math.random() * 1.4 + 0.3) * dpr,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.6
      }));
    }

    // Calcula UNA sola vez qué estrellas están lo bastante cerca como
    // para dibujar una línea entre ellas (evita recalcular por frame).
    function buildLines() {
      const maxDist = 90 * dpr;
      lines = [];
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x, dy = stars[i].y - stars[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) lines.push([stars[i], stars[j], 1 - dist / maxDist]);
        }
      }
    }

    function drawMoon() {
      const mx = w * 0.82, my = h * 0.16, mr = 46 * dpr;
      const glow = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 4);
      glow.addColorStop(0, 'rgba(240,220,174,0.25)');
      glow.addColorStop(1, 'rgba(240,220,174,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(mx, my, mr * 4, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#f4e6bd';
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    }

    function drawConstellations() {
      ctx.lineWidth = 1;
      lines.forEach(([a, b, strength]) => {
        ctx.strokeStyle = `rgba(217,181,107,${0.08 * strength})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });
    }

    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      drawMoon();
      drawConstellations();
      stars.forEach(s => {
        const twinkle = 0.5 + 0.5 * Math.sin(t * 0.0007 * s.speed + s.phase);
        ctx.globalAlpha = 0.25 + twinkle * 0.6;
        ctx.fillStyle = '#f8f6f1';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (!reduceMotion) requestAnimationFrame(frame);
    }

    function init() {
      window.addEventListener('resize', resize);
      resize();
      requestAnimationFrame(frame);
      if (reduceMotion) frame(0); // dibuja una sola vez, estático
    }

    return { init };
  })();

  /* ================================================================
     MÓDULO: FX
     Genera pétalos y corazones flotando suavemente, con CSS.
     ================================================================ */
  const FX = (function () {
    const layer = document.getElementById('fx-layer');
    const symbols = ['❤️', '🌸', '✨'];

    function spawn() {
      if (reduceMotion) return;
      const el = document.createElement('span');
      el.className = 'fx-item';
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      const left = Math.random() * 100;
      const duration = 10 + Math.random() * 10;
      const size = 0.7 + Math.random() * 0.9;
      const drift = (Math.random() - 0.5) * 120;

      el.style.left = left + 'vw';
      el.style.fontSize = size + 'rem';
      el.style.setProperty('--drift', drift + 'px');
      el.style.animation = `fxFall ${duration}s linear forwards`;

      layer.appendChild(el);
      setTimeout(() => el.remove(), duration * 1000);
    }

    // Se inyecta la keyframe de caída una sola vez
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fxFall {
        0%   { transform: translate(0,-10vh) rotate(0deg); opacity:0; }
        10%  { opacity:0.85; }
        90%  { opacity:0.6; }
        100% { transform: translate(var(--drift), 110vh) rotate(200deg); opacity:0; }
      }`;
    document.head.appendChild(style);

    function init() {
      if (reduceMotion) return;
      setInterval(spawn, 900);
    }

    return { init };
  })();

  /* ================================================================
     MÓDULO: Intro
     Escribe las frases de apertura una por una (efecto máquina de
     escribir), luego revela el botón "Entrar".
     ================================================================ */
  const Intro = (function () {
    const lineEl = document.getElementById('intro-line');
    const enterBtn = document.getElementById('enter-btn');
    const introScreen = document.getElementById('intro');
    const mainContent = document.getElementById('main-content');

    const frases = [
      'Hay historias que parecen escritas por el destino...',
      'La nuestra comenzó una noche cualquiera...',
      'Una fiesta de XV años...',
      'Donde ninguno de los dos pensaba ir...',
      'Y aun así...',
      'La vida decidió que nos encontráramos.'
    ];

    function typeLine(text) {
      return new Promise(resolve => {
        if (reduceMotion) { lineEl.textContent = text; return setTimeout(resolve, 700); }
        let i = 0;
        lineEl.textContent = '';
        const typer = setInterval(() => {
          lineEl.textContent += text[i];
          i++;
          if (i >= text.length) {
            clearInterval(typer);
            setTimeout(resolve, 900);
          }
        }, 42);
      });
    }

    async function eraseLine() {
      if (reduceMotion) { lineEl.textContent = ''; return; }
      while (lineEl.textContent.length > 0) {
        lineEl.textContent = lineEl.textContent.slice(0, -1);
        await new Promise(r => setTimeout(r, 16));
      }
    }

    async function playSequence() {
      for (const frase of frases) {
        await typeLine(frase);
        await eraseLine();
      }
      enterBtn.classList.add('show');
    }

    function goToMain() {
      introScreen.classList.add('fade-out');
      setTimeout(() => {
        introScreen.hidden = true;
        mainContent.hidden = false;
        FX.init();
        Reveal.init();
        Typewriter.init();
        HeroParallax.init();
        CardTilt.init();
        TitleReveal.init();
        MobileProgressDots.init();
      }, 1300);
    }

    function init() {
      playSequence();
      enterBtn.addEventListener('click', () => {
        HeroParallax.requestGyroPermission(); // debe pedirse dentro del gesto de clic
        goToMain();
      });
    }

    return { init };
  })();

  /* ================================================================
     MÓDULO: Reveal
     Revela cada sección al hacer scroll (fade + translate + blur).
     ================================================================ */
  const Reveal = (function () {
    function init() {
      const targets = document.querySelectorAll('.reveal, .letter, .tl-item');
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.18 });
      targets.forEach(t => io.observe(t));

      // Secciones creadas dinámicamente (tarjetas, timeline) se observan
      // por separado tras insertarse en el DOM — ver Cards.init/Timeline.init
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: Typewriter
     Anima la sección "Cómo empezó todo" línea por línea al entrar
     en el viewport.
     ================================================================ */
  const Typewriter = (function () {
    function animateBlock(block) {
      const lines = Array.from(block.querySelectorAll('[data-line]'));
      let idx = 0;

      function next() {
        if (idx >= lines.length) return;
        const line = lines[idx];
        const text = line.textContent;
        line.textContent = '';
        line.classList.add('tw-active');

        if (reduceMotion) {
          line.textContent = text;
          line.classList.add('tw-done');
          idx++;
          return next();
        }

        let i = 0;
        const typer = setInterval(() => {
          line.textContent += text[i];
          i++;
          if (i >= text.length) {
            clearInterval(typer);
            line.classList.remove('tw-active');
            line.classList.add('tw-done');
            idx++;
            setTimeout(next, 260);
          }
        }, 32);
      }
      next();
    }

    function init() {
      const blocks = document.querySelectorAll('[data-typewriter]');
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateBlock(entry.target);
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      blocks.forEach(b => io.observe(b));
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: HeroParallax
     Ligero efecto 3D en la foto del hero, siguiendo el mouse.
     ================================================================ */
  const HeroParallax = (function () {
    let gyroEnabled = false;

    function initMouse(frame, wrap) {
      wrap.addEventListener('mousemove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        frame.style.transform = `rotateY(${px * 14}deg) rotateX(${-py * 14}deg)`;
      });
      wrap.addEventListener('mouseleave', () => {
        frame.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }

    function onOrientation(e) {
      const frame = document.querySelector('.hero-photo-frame');
      if (!frame || e.beta === null || e.gamma === null) return;
      const px = Math.max(-1, Math.min(1, e.gamma / 30));
      const py = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      frame.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 10}deg)`;
    }

    function startGyro() {
      if (gyroEnabled) return;
      gyroEnabled = true;
      window.addEventListener('deviceorientation', onOrientation);
    }

    // iOS 13+ exige que el permiso se pida de forma síncrona dentro de un
    // gesto del usuario, así que esta función se llama directamente en el
    // manejador de clic del botón "Entrar" (ver módulo Intro).
    function requestGyroPermission() {
      if (reduceMotion) return;
      if (!window.matchMedia('(pointer: coarse)').matches) return;
      if (typeof DeviceOrientationEvent !== 'undefined' &&
          typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
          .then(state => { if (state === 'granted') startGyro(); })
          .catch(() => {});
      } else {
        startGyro();
      }
    }

    function init() {
      const frame = document.querySelector('.hero-photo-frame');
      const wrap = document.getElementById('hero-photo-wrap');
      if (!frame || !wrap || reduceMotion) return;

      const isCoarse = window.matchMedia('(pointer: coarse)').matches;
      if (!isCoarse) initMouse(frame, wrap);
      // en coarse (táctil), el giroscopio ya fue solicitado/activado
      // desde requestGyroPermission() en el clic de "Entrar"
    }
    return { init, requestGyroPermission };
  })();

  /* ================================================================
     MÓDULO: Cards
     Genera las tarjetas de "10 razones" y "Promesas".
     ================================================================ */
  const Cards = (function () {
    const razones = [
      { icon: '🌙', title: 'Tu calma', text: 'Encuentras paz incluso en los días difíciles, y me la contagias.' },
      { icon: '💛', title: 'Tu fuerza', text: 'La manera en que llevas este embarazo me deja sin palabras.' },
      { icon: '🌸', title: 'Tu risa', text: 'Cambia por completo cualquier día pesado.' },
      { icon: '✨', title: 'Tu manera de amar', text: 'Sin condiciones, sin medias tintas.' },
      { icon: '🤍', title: 'Tu paciencia', text: 'Conmigo, con la vida, con todo.' },
      { icon: '🌊', title: 'Tu mirada', text: 'La misma que me atrapó aquella noche.' },
      { icon: '🕊️', title: 'Tu honestidad', text: 'Siempre sé exactamente en qué pienso, y eso es un regalo.' },
      { icon: '🌷', title: 'Tu instinto', text: 'Ya proteges a Eduardo antes de conocerlo.' },
      { icon: '🔥', title: 'Tu determinación', text: 'Nunca te rindes, ni cuando todo se pone cuesta arriba.' },
      { icon: '❤️', title: 'Simplemente, tú', text: 'No necesito más razones que esa.' }
    ];

    const promesas = [
      { icon: '🤝', title: 'Prometo respetarte', text: 'Siempre, en cada palabra y en cada decisión.' },
      { icon: '👂', title: 'Prometo escucharte', text: 'De verdad, sin apurar tus palabras.' },
      { icon: '🛡️', title: 'Prometo apoyarte', text: 'En todo lo que decidas construir.' },
      { icon: '👶', title: 'Prometo cuidar de Eduardo', text: 'Con toda la paciencia y el amor que merece.' },
      { icon: '💪', title: 'Prometo nunca rendirme', text: 'Aunque el camino se ponga difícil.' },
      { icon: '🏡', title: 'Prometo luchar por nosotros', text: 'Por la familia que estamos construyendo.' }
    ];

    function renderGrid(containerId, data) {
      const container = document.getElementById(containerId);
      if (!container) return;
      container.innerHTML = data.map(item => `
        <div class="card">
          <span class="card-icon">${item.icon}</span>
          <h3 class="card-title">${item.title}</h3>
          <p class="card-text">${item.text}</p>
        </div>
      `).join('');
    }

    function init() {
      renderGrid('razones-grid', razones);
      renderGrid('promesas-grid', promesas);
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: Timeline
     Genera la línea del tiempo de la relación.
     ================================================================ */
  const Timeline = (function () {
    const hitos = [
      { year: 'El inicio', title: 'La fiesta de XV años', text: 'Donde ninguno de los dos pensaba estar.' },
      { year: 'Dos semanas después', title: 'El primer mensaje', text: 'Esa decisión cambió nuestras vidas.' },
      { year: 'Nuestro primer año', title: 'Un año juntos', text: 'Aprendiendo, riendo, eligiéndonos cada día.' },
      { year: 'Hoy', title: 'Esperando a Eduardo', text: '37 semanas de la espera más bonita.' },
      { year: 'Pronto', title: 'Nuestra boda', text: 'Después de que nazca nuestro bebé.' },
      { year: 'Después', title: 'Mi graduación', text: 'Terminar la universidad, para darles una gran vida.' },
      { year: 'El siguiente paso', title: 'Nuestra casa', text: 'Un hogar construido para los tres.' },
      { year: 'Siempre', title: 'Envejecer juntos', text: 'Eligiéndonos, una y otra vez.' }
    ];

    function init() {
      const container = document.getElementById('timeline-list');
      if (!container) return;
      container.innerHTML = hitos.map(h => `
        <div class="tl-item">
          <p class="tl-year">${h.year}</p>
          <h3 class="tl-title">${h.title}</h3>
          <p class="tl-text">${h.text}</p>
        </div>
      `).join('');

      // Observa las tarjetas de la timeline recién creadas
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      container.querySelectorAll('.tl-item').forEach(el => io.observe(el));
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: SongPlayer
     Controla el botón "Nuestra canción". Si no hay archivo de audio
     colocado por el usuario, falla de forma silenciosa y elegante.
     ================================================================ */
  const SongPlayer = (function () {
    function formatTime(sec) {
      if (!isFinite(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
    }

    function init() {
      const btn = document.getElementById('song-btn');
      const icon = document.getElementById('song-icon');
      const backBtn = document.getElementById('song-back');
      const fwdBtn = document.getElementById('song-forward');
      const audio = document.getElementById('song-audio');
      const label = document.getElementById('song-label');
      const hint = document.getElementById('cancion-hint');
      const seek = document.getElementById('song-seek');
      const currentEl = document.getElementById('song-current');
      const durationEl = document.getElementById('song-duration');
      if (!btn || !audio) return;

      let seeking = false;

      function setPlayingUI(isPlaying) {
        btn.classList.toggle('playing', isPlaying);
        icon.textContent = isPlaying ? '⏸️' : '▶️';
        label.textContent = isPlaying ? 'Reproduciendo...' : 'Nuestra canción';
      }

      btn.addEventListener('click', () => {
        if (audio.paused) {
          audio.play().then(() => {
            setPlayingUI(true);
            hint.classList.add('hidden');
          }).catch(() => {
            label.textContent = 'Agrega el mp3 en /audio';
          });
        } else {
          audio.pause();
          setPlayingUI(false);
        }
      });

      backBtn.addEventListener('click', () => {
        audio.currentTime = Math.max(0, audio.currentTime - 10);
      });
      fwdBtn.addEventListener('click', () => {
        audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
      });

      audio.addEventListener('loadedmetadata', () => {
        seek.max = audio.duration;
        durationEl.textContent = formatTime(audio.duration);
      });

      audio.addEventListener('timeupdate', () => {
        if (seeking) return;
        seek.value = audio.currentTime;
        currentEl.textContent = formatTime(audio.currentTime);
      });

      audio.addEventListener('ended', () => setPlayingUI(false));

      seek.addEventListener('input', () => {
        seeking = true;
        currentEl.textContent = formatTime(Number(seek.value));
      });
      seek.addEventListener('change', () => {
        audio.currentTime = Number(seek.value);
        seeking = false;
      });
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: Final
     Revela las últimas frases de agradecimiento, en secuencia.
     ================================================================ */
  const Final = (function () {
    const frases = [
      'Gracias por aquella fiesta.',
      'Gracias por preguntar quién era yo.',
      'Gracias por dejarme escribirte.',
      'Gracias por cambiar mi vida.',
      'Gracias por regalarme una familia.',
      'Siempre te elegiría.'
    ];

    function build() {
      const container = document.getElementById('final-lines');
      container.innerHTML = frases.map(f => `<p>${f}</p>`).join('');
    }

    function reveal() {
      const paras = document.querySelectorAll('#final-lines p');
      paras.forEach((p, i) => setTimeout(() => p.classList.add('show'), i * 650));
      setTimeout(() => document.querySelector('.final-heart').classList.add('show'), paras.length * 650 + 300);
      setTimeout(() => document.querySelector('.final-sign').classList.add('show'), paras.length * 650 + 900);
    }

    function init() {
      build();
      const target = document.getElementById('final');
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            reveal();
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      io.observe(target);
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: ScrollProgress
     Barra fina arriba que crece según el avance del scroll.
     ================================================================ */
  const ScrollProgress = (function () {
    function init() {
      const bar = document.getElementById('scroll-progress');
      if (!bar) return;
      function update() {
        const h = document.documentElement;
        const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
        bar.style.transform = `scaleX(${scrolled})`;
      }
      window.addEventListener('scroll', update, { passive: true });
      update();
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: SectionNav
     Dots a la derecha que indican la sección activa y permiten
     saltar directamente a ella.
     ================================================================ */
  const SectionNav = (function () {
    function init() {
      const nav = document.getElementById('section-nav');
      if (!nav) return;
      nav.hidden = false;
      const buttons = Array.from(nav.querySelectorAll('button'));
      const sections = buttons
        .map(b => document.getElementById(b.dataset.target))
        .filter(Boolean);

      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const target = document.getElementById(btn.dataset.target);
          if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
        });
      });

      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = sections.indexOf(entry.target);
            buttons.forEach(b => b.classList.remove('active'));
            if (buttons[idx]) buttons[idx].classList.add('active');
          }
        });
      }, { threshold: 0.5 });
      sections.forEach(s => io.observe(s));
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: CursorGlow
     Brillo dorado suave que sigue al cursor (solo en escritorio,
     dispositivos con mouse fino).
     ================================================================ */
  const CursorGlow = (function () {
    function init() {
      const glow = document.getElementById('cursor-glow');
      if (!glow || reduceMotion) return;
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

      window.addEventListener('mousemove', (e) => {
        glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
        glow.classList.add('active');
      });
      window.addEventListener('mouseleave', () => glow.classList.remove('active'));
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: CardTilt
     Ligera inclinación 3D en las tarjetas al pasar el mouse.
     ================================================================ */
  const CardTilt = (function () {
    function init() {
      if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(600px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: TitleReveal
     Divide cada título de sección en palabras y las revela una por
     una a medida que entra en el viewport.
     ================================================================ */
  const TitleReveal = (function () {
    function wrap(title) {
      const words = title.textContent.trim().split(/\s+/);
      title.innerHTML = words.map(w => `<span class="word">${w}</span>`).join(' ');
    }
    function init() {
      const titles = document.querySelectorAll('.section-title');
      titles.forEach(wrap);
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('.word').forEach((w, i) => {
              setTimeout(() => w.classList.add('in'), i * 90);
            });
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      titles.forEach(t => io.observe(t));
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: MobileProgressDots
     Versión compacta de la navegación por secciones, pensada para
     pantallas táctiles: puntitos abajo que indican el avance.
     ================================================================ */
  const MobileProgressDots = (function () {
    function init() {
      const container = document.getElementById('mobile-progress-dots');
      const navButtons = document.querySelectorAll('#section-nav button');
      if (!container || !navButtons.length) return;

      const targets = Array.from(navButtons).map(b => b.dataset.target);
      container.innerHTML = targets.map(() => '<span></span>').join('');
      const dots = Array.from(container.children);
      const sections = targets.map(id => document.getElementById(id)).filter(Boolean);

      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = sections.indexOf(entry.target);
            dots.forEach(d => d.classList.remove('active'));
            if (dots[idx]) dots[idx].classList.add('active');
          }
        });
      }, { threshold: 0.5 });
      sections.forEach(s => io.observe(s));
    }
    return { init };
  })();

  /* ================================================================
     MÓDULO: TapHeart
     Doble toque sobre la foto principal → estalla un corazón,
     como el "me gusta" de una red social. Detalle juguetón para
     celular (también funciona con doble clic en escritorio).
     ================================================================ */
  const TapHeart = (function () {
    function spawnHeart(target, x, y) {
      if (reduceMotion) return;
      const heart = document.createElement('span');
      heart.className = 'tap-heart';
      heart.textContent = '❤️';
      heart.style.left = x + 'px';
      heart.style.top = y + 'px';
      target.appendChild(heart);
      heart.addEventListener('animationend', () => heart.remove());
    }

    function init() {
      const target = document.querySelector('[data-tap-heart]');
      if (!target) return;
      let lastTap = 0;

      target.addEventListener('click', (e) => {
        const now = Date.now();
        if (now - lastTap < 350) {
          const rect = target.getBoundingClientRect();
          spawnHeart(target, e.clientX - rect.left, e.clientY - rect.top);
        }
        lastTap = now;
      });
    }
    return { init };
  })();

  /* ================================================================
     ARRANQUE
     ================================================================ */
  document.addEventListener('DOMContentLoaded', () => {
    Background.init();
    Cards.init();
    Timeline.init();
    SongPlayer.init();
    Final.init();
    Intro.init();
    ScrollProgress.init();
    SectionNav.init();
    CursorGlow.init();
    TapHeart.init();
  });

})();