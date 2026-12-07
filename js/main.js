/* ===================================================
   ISPOVA — main.js
   Navegación, carrusel, tabs, acordeón, utilidades
=================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initCarousel();
  initTabs();
  initAccordion();
  initCopyButtons();
  initReadMore();
  markActiveNav();
   initScrollReveal();
  initBackToTop();
  initMvvCarousel();
  initEdFilter();
  initModal();
  initScrollProgress();
  initSliders();
  initLightbox();
  initVideoBlur();
  initAccordionAnchors();
  initGroupFilter();
  initVideoAutoPause();
});

/* ---------- Navegación (mobile + dropdown) ---------- */
function initNav() {
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.querySelector('.nav__menu');

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Tapping/clicking the parent link opens the submenu instead of navigating
  document.querySelectorAll('.nav__item.has-dropdown > .nav__link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const item = link.closest('.nav__item');
      const willOpen = !item.classList.contains('is-open');

      document.querySelectorAll('.nav__item.has-dropdown.is-open').forEach(openItem => {
        if (openItem !== item) openItem.classList.remove('is-open');
      });

      item.classList.toggle('is-open', willOpen);
    });
  });

  // Close an open submenu when clicking anywhere outside of it
  document.addEventListener('click', (e) => {
    document.querySelectorAll('.nav__item.has-dropdown.is-open').forEach(item => {
      if (!item.contains(e.target)) item.classList.remove('is-open');
    });
  });

  // Close the dropdown (and, on mobile, the whole menu) when a leaf link is clicked
  document.querySelectorAll('.nav__link:not(.has-dropdown > .nav__link), .nav__dropdown-link').forEach(link => {
    link.addEventListener('click', () => {
      link.closest('.nav__item.has-dropdown')?.classList.remove('is-open');

      if (window.innerWidth < 1100 && menu) {
        menu.classList.remove('is-open');
        toggle?.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

function markActiveNav() {
  function update() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    const hash = window.location.hash;

    document.querySelectorAll('.nav__link, .nav__dropdown-link').forEach(link => {
      link.classList.remove('is-active');
    });

    document.querySelectorAll('.nav__link, .nav__dropdown-link').forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;

      const [hrefPath, hrefHash] = href.split('#');
      if (hrefPath !== path) return;

      // Los links con #hash (ej. propuesta-educativa.html#tab-secundario) sólo se
      // marcan activos cuando ese es el hash actual; los links sin hash, cuando no hay hash.
      const matches = hrefHash ? '#' + hrefHash === hash : !hash;
      if (!matches) return;

      link.classList.add('is-active');
      const parentItem = link.closest('.nav__item.has-dropdown');
      if (parentItem) parentItem.querySelector('.nav__link').classList.add('is-active');
    });
  }

  update();
  window.addEventListener('hashchange', update);
}

/* ---------- Carrusel del hero (Inicio) ---------- */
function initCarousel() {
  const carousel = document.querySelector('.hero-carousel');
  if (!carousel) return;

  const track = carousel.querySelector('.hero-carousel__track');
  const slides = Array.from(carousel.querySelectorAll('.hero-carousel__slide'));
  const dotsWrap = carousel.querySelector('.hero-carousel__dots');
  const prevBtn = carousel.querySelector('.hero-carousel__nav--prev');
  const nextBtn = carousel.querySelector('.hero-carousel__nav--next');
  let index = 0;
  let timer;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'hero-carousel__dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `Ir a la imagen ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.querySelectorAll('.hero-carousel__dot'));

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('is-active', di === index));
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  nextBtn?.addEventListener('click', () => { next(); resetTimer(); });
  prevBtn?.addEventListener('click', () => { prev(); resetTimer(); });

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(next, 3000);
  }

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    resetTimer();
  }
}

/* ---------- Tabs (Propuesta Educativa / Institución) ---------- */
function initTabs() {
  document.querySelectorAll('.tabs').forEach(tabGroup => {
    const buttons = Array.from(tabGroup.querySelectorAll('.tab-btn'));
    const panelWrapId = tabGroup.dataset.panels;
    const panels = panelWrapId
      ? Array.from(document.getElementById(panelWrapId).querySelectorAll('.tab-panel'))
      : [];

    function activate(btn) {
      buttons.forEach(b => b.classList.remove('is-active'));
      panels.forEach(p => p.classList.remove('is-active'));
      btn.classList.add('is-active');
      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add('is-active');
    }

    // Si la URL trae un link de submenú (ej. #tab-secundario), activa esa pestaña.
    function syncFromHash() {
      const hash = window.location.hash.slice(1);
      const match = buttons.find(b => b.dataset.tab === hash);
      if (!match) return;

      activate(match);
      // .tabs está oculta (display:none): hacer scrollIntoView sobre ella
      // dejaba la página en una posición fantasma. Scrolleamos al panel real.
      const target = document.getElementById(match.dataset.tab);
      if (!target) return;

      const scrollToTarget = () => target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      requestAnimationFrame(scrollToTarget);

      // Las imágenes del panel (el logo, sobre todo) recién están empezando a
      // cargar en este momento: al terminar cambian el alto de la página y
      // desacomodan el scroll que acabamos de hacer. Reintentamos cuando ya cargaron.
      const pendingImages = Array.from(target.querySelectorAll('img')).filter(img => !img.complete);
      let remaining = pendingImages.length;
      pendingImages.forEach(img => {
        img.addEventListener('load', () => {
          remaining--;
          if (remaining === 0) scrollToTarget();
        }, { once: true });
      });
    }

    buttons.forEach(btn => {
      btn.addEventListener('click', () => activate(btn));
    });

    syncFromHash();
    // Sin esto, clickear un link de submenú estando ya en la página sólo cambiaba
    // el hash de la URL sin reload — y la pestaña nunca se activaba.
    window.addEventListener('hashchange', syncFromHash);
  });
}

/* ---------- Botones "+ Leer más" ---------- */
function initReadMore() {
  document.querySelectorAll('[data-readmore-target]').forEach(btn => {
    const target = document.getElementById(btn.dataset.readmoreTarget);
    if (!target) return;

    btn.addEventListener('click', () => {
      const isHidden = target.style.display === 'none' || !target.style.display;
      target.style.display = isHidden ? 'block' : 'none';
      btn.textContent = isHidden ? '– Leer menos' : '+ Leer más';
    });
  });
}

/* ---------- Acordeón (Historia / Becas) ---------- */
function initAccordion() {
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    const panel = trigger.nextElementSibling;

    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = isOpen ? '0px' : panel.scrollHeight + 'px';
    });
  });
}

/* ---------- Botones "copiar" (contacto) ---------- */
function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        const original = btn.innerHTML;
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M4 12l5 5L20 6"/></svg>';
        setTimeout(() => { btn.innerHTML = original; }, 1500);
      } catch (err) {
        console.warn('No se pudo copiar automáticamente:', err);
      }
    });
  });
}

/* ---------- Scroll reveal (aparecer al hacer scroll) ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // ya apareció, no hace falta seguir observando
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  items.forEach(el => observer.observe(el));
}

/* ---------- Carrusel Misión / Valores / Visión (Nivel Secundario) ---------- */
function initMvvCarousel() {
  document.querySelectorAll('.ns-mvv-scroll').forEach(container => {
    if (container.querySelectorAll('.ns-mvv-card').length < 3) return;

    const LIFT = 34;          // px que sube la card del medio
    const SIDE_SCALE = 0.85;  // tamaño de las cards de los costados
    const DURACION = 900;     // ms que dura el movimiento
    const CADA = 3000;        // ms entre un movimiento y el siguiente
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animando = false;
    let botones = []; // botones de abajo (Misión · Valores · Visión)

    const cards = () => Array.from(container.querySelectorAll('.ns-mvv-card'));

    // Estado final de cada card según su lugar: la del medio grande y
    // levantada, las de los costados más chicas. (Siempre las mismas 3
    // funciones de transform, así se pueden animar de un estado al otro.)
    function transformDe(esCentro) {
      return esCentro
        ? `translateX(0px) translateY(${-LIFT}px) scale(1)`
        : `translateX(0px) translateY(0px) scale(${SIDE_SCALE})`;
    }

    function pintar() {
      const lista = cards();
      const medio = Math.floor(lista.length / 2);
      lista.forEach((card, i) => {
        card.style.transform = transformDe(i === medio);
        card.classList.toggle('is-centered', i === medio);
      });
      // El botón de la card que quedó en el medio se marca como activo.
      botones.forEach(b => b.classList.toggle('is-active', b.dataset.mvv === lista[medio].dataset.mvv));
    }

    // dir = 1  → la primera card pasa al final (todo corre hacia la izquierda)
    // dir = -1 → la última pasa al principio (todo corre hacia la derecha)
    function rotar(dir) {
      if (animando) return;
      const lista = cards();
      const xAntes = new Map(lista.map(c => [c, c.offsetLeft]));
      const transAntes = new Map(lista.map(c => [c, c.style.transform]));
      const salida = dir > 0 ? lista[0] : lista[lista.length - 1];

      if (dir > 0) container.appendChild(salida);
      else container.insertBefore(salida, container.firstChild);
      pintar();

      if (reducir) return;

      animando = true;
      const anims = cards().map(card => {
        const dx = xAntes.get(card) - card.offsetLeft;
        const desde = transAntes.get(card).replace('translateX(0px)', `translateX(${dx}px)`);
        const hasta = card.style.transform;

        if (card === salida) {
          // La que cambia de punta: se desvanece donde estaba y reaparece
          // en la otra punta (sin cruzar volando por encima de las demás).
          return card.animate([
            { transform: desde, opacity: 1, offset: 0 },
            { transform: desde, opacity: 0, offset: 0.4 },
            { transform: hasta, opacity: 0, offset: 0.6 },
            { transform: hasta, opacity: 1, offset: 1 }
          ], { duration: DURACION, easing: 'ease-in-out' });
        }
        return card.animate(
          [{ transform: desde }, { transform: hasta }],
          { duration: DURACION, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      });
      Promise.all(anims.map(a => a.finished)).then(() => { animando = false; });
    }

    // Botones de abajo (sólo se ven en celu, donde se ve una card por vez):
    // dejan claro que son 3 cards y llevan directo a cada una.
    const nav = document.createElement('div');
    nav.className = 'ns-mvv-nav';
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', 'Misión, valores y visión');
    botones = cards().map((card, i) => {
      card.dataset.mvv = i;
      const t = card.querySelector('h3');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ns-mvv-nav__btn';
      b.dataset.mvv = i;
      b.textContent = (t ? t.textContent : 'Card ' + (i + 1)).trim().replace(/^Nuestr[oa]s?\s+/i, '');
      b.addEventListener('click', () => {
        const lista = cards();
        const medio = Math.floor(lista.length / 2);
        const pos = lista.findIndex(c => c.dataset.mvv === String(i));
        if (pos === medio) return;
        rotar(pos < medio ? -1 : 1);
        reproducir();
      });
      nav.appendChild(b);
      return b;
    });
    container.insertAdjacentElement('afterend', nav);

    pintar();

    // Click en una card de costado: pasa a ser la del medio.
    container.addEventListener('click', e => {
      const card = e.target.closest('.ns-mvv-card');
      if (!card || card.classList.contains('is-centered')) return;
      const lista = cards();
      rotar(lista.indexOf(card) < Math.floor(lista.length / 2) ? -1 : 1);
      reproducir();
    });

    // En el celu: deslizar el dedo a un lado u otro.
    let x0 = null;
    container.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; pausar(); }, { passive: true });
    container.addEventListener('touchend', e => {
      if (x0 !== null) {
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) rotar(dx < 0 ? 1 : -1);
      }
      x0 = null;
      setTimeout(reproducir, 3000);
    }, { passive: true });

    // Rotan solas; se frenan con el mouse encima o el dedo apoyado.
    let timer;
    function reproducir() {
      clearInterval(timer);
      if (reducir) return;
      timer = setInterval(() => rotar(1), CADA);
    }
    function pausar() { clearInterval(timer); }
    container.addEventListener('mouseenter', pausar);
    container.addEventListener('mouseleave', reproducir);
    reproducir();
  });
}

/* ---------- Filtro de nivel (Equipo Directivo) ---------- */
function initEdFilter() {
  const filter = document.querySelector('.ed-filter');
  if (!filter) return;

  const buttons = Array.from(filter.querySelectorAll('.ed-filter-btn'));
  const groups = Array.from(document.querySelectorAll('[data-level-group]'));

  function activate(level) {
    buttons.forEach(b => b.classList.toggle('is-active', b.dataset.level === level));
    groups.forEach(g => { g.hidden = g.dataset.levelGroup !== level; });
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => activate(btn.dataset.level));
  });
}

/* ---------- Modal genérico (ej. "Leer más" con el texto completo) ---------- */
function initModal() {
  const openers = document.querySelectorAll('[data-modal-target]');
  if (!openers.length) return;

  function open(modal) {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function close(modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openers.forEach(btn => {
    const modal = document.getElementById(btn.dataset.modalTarget);
    if (!modal) return;

    btn.addEventListener('click', () => open(modal));

    modal.querySelectorAll('[data-modal-close]').forEach(closer => {
      closer.addEventListener('click', () => close(modal));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close(modal);
    });
  });
}

/* ---------- Botón "volver arriba" ---------- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('is-visible', window.scrollY > 500);
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------- Barra de progreso de carruseles horizontales ----------
   El scrollbar nativo del navegador no se ve confiable en celu (en iOS
   directamente no se puede estilar y se auto-oculta), así que esta barra
   se dibuja a mano con un div y se mueve según el scroll real. Cada
   .scroll-progress apunta, con data-scroll-for, al id del contenedor
   que scrollea. ---------- */
function initScrollProgress() {
  document.querySelectorAll('.scroll-progress[data-scroll-for]').forEach(bar => {
    const container = document.getElementById(bar.dataset.scrollFor);
    const thumb = bar.querySelector('.scroll-progress__thumb');
    if (!container || !thumb) return;

    function update() {
      const max = container.scrollWidth - container.clientWidth;
      const thumbRatio = max > 0 ? Math.min(container.clientWidth / container.scrollWidth, 1) : 1;
      const widthPct = Math.max(thumbRatio * 100, 15);
      const progress = max > 0 ? container.scrollLeft / max : 0;

      thumb.style.width = widthPct + '%';
      thumb.style.left = progress * (100 - widthPct) + '%';
    }

    container.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // Si adentro hay imágenes, el ancho total recién se conoce cuando cargan.
    container.querySelectorAll('img').forEach(img => img.addEventListener('load', update));
    window.addEventListener('load', update);
    update();

    // La barra también sirve para moverse: click o arrastrando con el mouse.
    let arrastrando = false;
    function irA(e) {
      const r = bar.getBoundingClientRect();
      const libre = r.width - thumb.offsetWidth;
      if (libre <= 0) return;
      const p = Math.min(1, Math.max(0, (e.clientX - r.left - thumb.offsetWidth / 2) / libre));
      container.scrollLeft = p * (container.scrollWidth - container.clientWidth);
    }
    bar.addEventListener('pointerdown', e => { arrastrando = true; bar.setPointerCapture(e.pointerId); irA(e); });
    bar.addEventListener('pointermove', e => { if (arrastrando) irA(e); });
    bar.addEventListener('pointerup', () => { arrastrando = false; });
    bar.addEventListener('pointercancel', () => { arrastrando = false; });
  });
}
/* ---------- Carruseles de fotos con flechas ----------
   Genérico: cada [data-slider] tiene un [data-slider-track] (las fotos,
   una al lado de otra, con scroll-snap) y botones [data-slider-prev] /
   [data-slider-next]. Las flechas mueven una foto por vez y, al llegar
   al final (o al principio), dan la vuelta. En el celu también se pasa
   deslizando con el dedo. ---------- */
function initSliders() {
  document.querySelectorAll('[data-slider]').forEach(slider => {
    const track = slider.querySelector('[data-slider-track]');
    const prev = slider.querySelector('[data-slider-prev]');
    const next = slider.querySelector('[data-slider-next]');
    if (!track) return;

    function mover(dir) {
      const max = track.scrollWidth - track.clientWidth;
      if (dir > 0 && track.scrollLeft >= max - 2) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else if (dir < 0 && track.scrollLeft <= 2) {
        track.scrollTo({ left: max, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: dir * track.clientWidth, behavior: 'smooth' });
      }
    }

    // Autoplay opcional: data-slider-autoplay="4000" (milisegundos).
    const ms = parseInt(slider.dataset.sliderAutoplay, 10);
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = null;
    function detener() { clearInterval(timer); timer = null; }
    function arrancar() {
      if (!ms || reducir) return;
      detener();
      timer = setInterval(() => mover(1), ms);
    }

    prev?.addEventListener('click', () => { mover(-1); arrancar(); });
    next?.addEventListener('click', () => { mover(1); arrancar(); });

    if (ms && !reducir) {
      slider.addEventListener('mouseenter', detener);
      slider.addEventListener('mouseleave', arrancar);
      slider.addEventListener('touchstart', detener, { passive: true });
      slider.addEventListener('touchend', arrancar, { passive: true });
      arrancar();
    }
  });
}

/* ---------- Videos que se pausan al salir de la pantalla ----------
   Si un video se está reproduciendo y deja de verse (porque se bajó o subió
   la página, o porque se corrió el carrusel), se pausa solo. No se pausa si
   está en pantalla completa o en imagen flotante (picture-in-picture).
   Los videos decorativos de fondo (data-video-bg) no se tocan: siguen al
   video principal. ---------- */
function initVideoAutoPause() {
  if (!('IntersectionObserver' in window)) return;
  const videos = [...document.querySelectorAll('video:not([data-video-bg])')];
  if (!videos.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, intersectionRatio }) => {
      if (intersectionRatio >= 0.25 || target.paused) return;
      const agrandado = document.fullscreenElement || document.webkitFullscreenElement ||
        target.webkitDisplayingFullscreen || document.pictureInPictureElement === target;
      if (!agrandado) target.pause();
    });
  }, { threshold: [0, 0.25] });

  videos.forEach(v => observer.observe(v));
}

/* ---------- Filtro por grupo ----------
   Un contenedor con botones [data-filter="algo"] (y uno con data-filter="todos")
   muestra sólo los bloques [data-group="algo"]; "todos" los muestra a todos.
   Se usa en la página de Espacios. ---------- */
function initGroupFilter() {
  document.querySelectorAll('.es-filter').forEach(bar => {
    const botones = [...bar.querySelectorAll('[data-filter]')];
    const grupos = [...document.querySelectorAll('[data-group]')];
    if (!botones.length || !grupos.length) return;

    function activar(valor) {
      botones.forEach(b => {
        const on = b.dataset.filter === valor;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      grupos.forEach(g => { g.hidden = valor !== 'todos' && g.dataset.group !== valor; });
    }

    botones.forEach(b => b.addEventListener('click', () => activar(b.dataset.filter)));
    // Si la URL trae #grupo (ej. espacios.html#patios), arranca filtrado en ese grupo.
    const h = decodeURIComponent((location.hash || '').slice(1));
    activar(botones.some(b => b.dataset.filter === h) ? h : 'todos');
  });
}

/* ---------- Desplegables <details> con ancla ----------
   Si la URL termina en #algo y ese elemento es un <details> (o está dentro de
   uno), se abre solo y se baja hasta él. Sirve para los links desde otras
   páginas, ej. inscripciones.html#mesa-examen. ---------- */
function initAccordionAnchors() {
  function abrirDesdeHash() {
    if (!location.hash || location.hash.length < 2) return;
    let destino = null;
    try { destino = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    const det = destino && destino.closest('details');
    if (!det) return;
    det.open = true;
    // sin la animación de aparición: si no, el bloque sube un poco después de
    // haber hecho el scroll y queda tapado por el encabezado
    det.classList.remove("reveal");
    // esperar un cuadro: al abrirse cambia el alto de la página
    requestAnimationFrame(() => destino.scrollIntoView({ block: 'start' }));
  }
  abrirDesdeHash();
  window.addEventListener('hashchange', abrirDesdeHash);
}

/* ---------- Visor de fotos (lightbox) ----------
   Un contenedor con [data-lightbox] hace que al hacer click en cualquiera de
   sus <img> (con src cargado) se abra la foto grande, en la misma pestaña,
   con una cruz para cerrar y flechas para ir a la anterior / siguiente.
   También: Esc cierra, ← → cambian de foto, click afuera cierra y en el
   celu se desliza con el dedo. ---------- */
function initLightbox() {
  document.querySelectorAll('[data-lightbox]').forEach(grupo => {
    const fotos = () => [...grupo.querySelectorAll('img')].filter(i => i.getAttribute('src'));
    let actual = 0;
    let visor = null;
    let imgGrande = null;
    let contador = null;
    let foco = null;

    function mostrar(i) {
      const lista = fotos();
      if (!lista.length) return;
      actual = (i + lista.length) % lista.length;      // da la vuelta al llegar al final
      imgGrande.src = lista[actual].currentSrc || lista[actual].src;
      imgGrande.alt = lista[actual].alt;
      contador.textContent = (actual + 1) + ' / ' + lista.length;
    }

    function teclas(e) {
      if (e.key === 'Escape') cerrar();
      else if (e.key === 'ArrowLeft') mostrar(actual - 1);
      else if (e.key === 'ArrowRight') mostrar(actual + 1);
    }

    function cerrar() {
      if (!visor) return;
      document.removeEventListener('keydown', teclas);
      visor.remove();
      visor = null;
      document.body.style.overflow = '';
      foco?.focus();
    }

    function abrir(i) {
      foco = document.activeElement;
      visor = document.createElement('div');
      visor.className = 'lightbox';
      visor.setAttribute('role', 'dialog');
      visor.setAttribute('aria-modal', 'true');
      visor.setAttribute('aria-label', 'Visor de fotos');
      visor.innerHTML =
        '<button class="lightbox__close" aria-label="Cerrar">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>' +
        '<button class="lightbox__arrow lightbox__arrow--prev" aria-label="Foto anterior">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>' +
        '<img class="lightbox__img" alt="">' +
        '<button class="lightbox__arrow lightbox__arrow--next" aria-label="Foto siguiente">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>' +
        '<span class="lightbox__count"></span>';
      document.body.appendChild(visor);
      document.body.style.overflow = 'hidden';
      imgGrande = visor.querySelector('.lightbox__img');
      contador = visor.querySelector('.lightbox__count');

      visor.querySelector('.lightbox__close').addEventListener('click', cerrar);
      visor.querySelector('.lightbox__arrow--prev').addEventListener('click', e => { e.stopPropagation(); mostrar(actual - 1); });
      visor.querySelector('.lightbox__arrow--next').addEventListener('click', e => { e.stopPropagation(); mostrar(actual + 1); });
      // Click en el fondo oscuro (no en la foto ni en los botones) = cerrar.
      visor.addEventListener('click', e => { if (e.target === visor) cerrar(); });

      // Deslizar con el dedo.
      let x0 = null;
      visor.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
      visor.addEventListener('touchend', e => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
        x0 = null;
      }, { passive: true });

      document.addEventListener('keydown', teclas);
      mostrar(i);
      visor.querySelector('.lightbox__close').focus();
    }

    grupo.addEventListener('click', e => {
      const img = e.target.closest('img');
      if (!img || !img.getAttribute('src')) return;
      abrir(fotos().indexOf(img));
    });
  });
}

/* ---------- Video con fondo borroso ----------
   [data-video-stage] tiene un <video data-video-main> (el que se ve y tiene
   controles) y un <video data-video-bg> (decorativo, borroso, sin sonido) que
   se reproduce y pausa junto con el principal, para que los costados se
   muevan igual que el video. ---------- */
function initVideoBlur() {
  document.querySelectorAll('[data-video-stage]').forEach(stage => {
    const main = stage.querySelector('[data-video-main]');
    const bg = stage.querySelector('[data-video-bg]');
    if (!main || !bg) return;

    const sync = () => {
      if (Math.abs(bg.currentTime - main.currentTime) > 0.3) bg.currentTime = main.currentTime;
    };

    main.addEventListener('play', () => { sync(); bg.play().catch(() => {}); });
    main.addEventListener('pause', () => bg.pause());
    main.addEventListener('ended', () => bg.pause());
    main.addEventListener('seeked', sync);
    main.addEventListener('timeupdate', sync);
    main.addEventListener('ratechange', () => { bg.playbackRate = main.playbackRate; });
  });
}
