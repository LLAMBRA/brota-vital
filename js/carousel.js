// BROTA VITAL V2 · Carrusel independiente (no modifica catálogo ni carrito).
const carousel = document.getElementById('hero-carousel');
if (carousel) {
  const track = carousel.querySelector('.hero-carousel-track');
  const slides = [...carousel.querySelectorAll('.hero-carousel-slide')];
  const dots = [...carousel.querySelectorAll('.hero-carousel-dot')];
  const prev = carousel.querySelector('.hero-carousel-prev');
  const next = carousel.querySelector('.hero-carousel-next');
  const pauseButton = carousel.querySelector('.hero-carousel-pause');
  const controls = carousel.querySelector('.hero-carousel-controls');
  const frame = carousel.querySelector('.hero-carousel-frame');
  const link = carousel.querySelector('#hero-link');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const period = 3000; // Cada banner permanece 3 segundos antes de avanzar.
  let index = 0, direction = 1, timer, paused = reduced.matches;
  let hovering = false, focused = false, touchStart = null, suppressClickUntil = 0;

  const stop = () => { clearTimeout(timer); timer = null; };
  const schedule = () => {
    stop();
    if (paused || hovering || focused || document.hidden) return;
    timer = setTimeout(() => {
      if (index === slides.length - 1) direction = -1;
      else if (index === 0) direction = 1;
      show(index + direction);
      schedule();
    }, period);
  };
  function show(target) {
    index = Math.max(0, Math.min(slides.length - 1, target));
    if (index === 0) direction = 1;
    if (index === slides.length - 1) direction = -1;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((slide, i) => {
      if (i === index) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    link.setAttribute('aria-label', slides[index].querySelector('img').alt);
  }
  function go(target, newDirection) {
    direction = newDirection;
    show(target);
    schedule();
  }
  function updatePause() {
    pauseButton.setAttribute('aria-label', paused ? 'Reanudar reproducción automática' : 'Pausar reproducción automática');
    pauseButton.querySelector('span').textContent = paused ? '▶' : 'Ⅱ';
  }
  prev.addEventListener('click', () => go((index - 1 + slides.length) % slides.length, -1));
  next.addEventListener('click', () => go((index + 1) % slides.length, 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i, i >= index ? 1 : -1)));
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    updatePause();
    schedule();
  });

  carousel.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovering = true; stop(); }
  });
  carousel.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') { hovering = false; schedule(); }
  });
  carousel.addEventListener('focusin', () => { focused = true; stop(); });
  carousel.addEventListener('focusout', event => {
    if (!carousel.contains(event.relatedTarget)) { focused = false; schedule(); }
  });
  carousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const delta = event.key === 'ArrowLeft' ? -1 : 1;
    go((index + delta + slides.length) % slides.length, delta);
  });
  // Deslizamiento táctil: conserva el desplazamiento vertical normal de la página.
  frame.addEventListener('touchstart', event => {
    if (event.touches.length === 1) {
      touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      stop();
    }
  }, { passive: true });
  frame.addEventListener('touchend', event => {
    if (!touchStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      suppressClickUntil = Date.now() + 500;
      const delta = dx < 0 ? 1 : -1;
      go((index + delta + slides.length) % slides.length, delta);
    } else schedule();
  }, { passive: true });
  frame.addEventListener('touchcancel', () => { touchStart = null; schedule(); });
  link.addEventListener('click', event => {
    if (Date.now() < suppressClickUntil) event.preventDefault();
  });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', event => {
    if (event.matches) paused = true;
    updatePause();
    schedule();
  });

  show(0);
  updatePause();
  prev.hidden = next.hidden = controls.hidden = false;
  schedule();
}
