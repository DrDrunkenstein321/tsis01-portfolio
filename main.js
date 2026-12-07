'use strict';

function updateLanguageLinks() {
  const links = [...document.querySelectorAll('[data-language]')];
  const sections = ['education', 'work', 'about', 'contact'].map((id) => document.getElementById(id));
  let settleTimer = 0;

  function updateLinks(hash) {
    for (const link of links) {
      link.hash = hash;
    }
  }

  function syncSection() {
    const readingLine = Math.min(innerHeight * 0.35, 180);
    const visible = sections.findLast((section) => section.getBoundingClientRect().top <= readingLine);
    const nearBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
    updateLinks(nearBottom ? '#contact' : (visible ? '#' + visible.id : ''));
  }

  function onScroll() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(syncSection, 120);
  }

  function onAnchorChange() {
    const target = location.hash.slice(1);
    updateLinks(sections.some((section) => section.id === target) ? location.hash : '');
  }

  onAnchorChange();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  addEventListener('hashchange', onAnchorChange);
  addEventListener('pageshow', onAnchorChange);
}

function makeSpherePoints(count) {
  const points = new Float32Array(count * 4);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const ring = Math.sqrt(1 - y * y);
    const x = Math.cos(i * goldenAngle) * ring;
    const z = Math.sin(i * goldenAngle) * ring;
    const ridge = Math.sin(5 * x + 4 * y + 2 * Math.sin(6 * z - 3 * x));
    const grain = Math.sin(16 * y + 11 * z) * Math.sin(13 * x - 9 * z);
    const swell = 1 + 0.039 * ridge + 0.02 * grain;
    const offset = i * 4;
    points[offset] = x * swell;
    points[offset + 1] = y * swell;
    points[offset + 2] = z * swell;
    points[offset + 3] = ridge * 0.16 + grain * 0.11;
  }

  return points;
}

function setupSphere() {
  const canvas = document.getElementById('sphere');
  const visual = canvas.closest('.visual');
  const control = document.getElementById('orbit-control');
  const button = document.getElementById('motion');
  const label = button.querySelector('.motion-label');
  const context = canvas.getContext('2d');
  if (!context) return;

  canvas.hidden = false;
  control.hidden = false;
  canvas.tabIndex = 0;
  document.documentElement.classList.add('canvas-ready');

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = [
    '#27193d', '#372554', '#4b3268', '#69468e', '#815ab0', '#a57cdd',
    '#c39afa', '#e0baff', '#f5d0f4', '#ffe0da',
  ];
  const pointBuckets = palette.map(() => []);
  const points = makeSpherePoints(11200);
  let paused = motionPreference.matches;
  let yaw = 0.58;
  let pitch = -0.29;
  let pointer = null;
  let inView = true;
  let size = 0;
  let glow;
  let surface;
  let frame = 0;
  let previousTime = 0;

  function draw() {
    if (!size) return;
    const center = size / 2;
    const radius = size * 0.347;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    context.clearRect(0, 0, size, size);
    context.fillStyle = glow;
    context.fillRect(0, 0, size, size);
    context.beginPath();
    context.arc(center, center, radius * 1.04, 0, Math.PI * 2);
    context.fillStyle = surface;
    context.fill();

    for (const bucket of pointBuckets) bucket.length = 0;

    for (let i = 0; i < points.length; i += 4) {
      const x = points[i] * cy - points[i + 2] * sy;
      const intermediateZ = points[i] * sy + points[i + 2] * cy;
      const y = points[i + 1] * cp - intermediateZ * sp;
      const z = points[i + 1] * sp + intermediateZ * cp;
      if (z < -0.13) continue;

      const perspective = 1 / (1 + (1 - z) * 0.19);
      const lamp = Math.max(0, -0.45 * x + 0.62 * y + 0.65 * z);
      const rim = Math.max(0, 1 - Math.abs(z) * 2.8);
      const intensity = lamp * 0.64 + rim * 0.33 + points[i + 3] + 0.14;
      const shade = Math.max(0, Math.min(palette.length - 1, Math.floor(intensity * palette.length)));
      const dot = (0.64 + lamp * 0.72 + rim * 0.49) * size / 485;
      pointBuckets[shade].push(
        center + x * radius * perspective,
        center - y * radius * perspective,
        dot,
      );
    }

    pointBuckets.forEach((bucket, index) => {
      context.fillStyle = palette[index];
      context.beginPath();
      for (let i = 0; i < bucket.length; i += 3) {
        const x = bucket[i];
        const y = bucket[i + 1];
        const dot = bucket[i + 2];
        context.rect(x - dot / 2, y - dot / 2, dot, dot);
      }
      context.fill();
    });
  }

  function resize() {
    size = canvas.getBoundingClientRect().width;
    if (!size) return;
    const density = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(size * density);
    canvas.height = canvas.width;
    context.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0);

    const center = size / 2;
    const radius = size * 0.347;
    glow = context.createRadialGradient(center, center, radius * .42, center, center, radius * 1.41);
    glow.addColorStop(0, '#6834bc56');
    glow.addColorStop(.66, '#52248246');
    glow.addColorStop(1, '#48217500');
    surface = context.createRadialGradient(size * .394, size * .37, 0, center, center, radius * 1.08);
    surface.addColorStop(0, '#8e65c460');
    surface.addColorStop(.37, '#3a245d');
    surface.addColorStop(.77, '#1b122a');
    surface.addColorStop(1, '#140d2200');
    draw();
  }

  function tick(time) {
    frame = 0;
    if (previousTime && !pointer) yaw += Math.min(50, time - previousTime) * 0.00027;
    previousTime = time;
    draw();
    syncFrame();
  }

  function syncFrame() {
    if (!paused && inView && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function syncMotion() {
    visual.classList.toggle('is-rotating', !paused && inView && !document.hidden);
    syncFrame();
  }

  function setPaused(next) {
    paused = next;
    button.classList.toggle('is-paused', paused);
    label.textContent = paused ? button.dataset.resume : button.dataset.pause;
    syncMotion();
  }

  function turn(horizontal, vertical) {
    yaw += horizontal;
    pitch = Math.max(-1.35, Math.min(1.35, pitch + vertical));
    if (!frame) draw();
  }

  const directions = {
    ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0],
    ArrowUp: [0, -0.16], ArrowDown: [0, 0.16],
  };

  canvas.addEventListener('keydown', (event) => {
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    turn(...direction);
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('is-dragging');
  });

  canvas.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    turn((event.clientX - pointer.x) * .011, (event.clientY - pointer.y) * .011);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });

  canvas.addEventListener('lostpointercapture', (event) => {
    if (pointer?.id !== event.pointerId) return;
    pointer = null;
    canvas.classList.remove('is-dragging');
  });

  button.addEventListener('click', () => setPaused(!paused));
  motionPreference.addEventListener('change', (event) => setPaused(event.matches));
  document.addEventListener('visibilitychange', syncMotion);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  }).observe(canvas);
  resize();
  setPaused(paused);
}

updateLanguageLinks();
setupSphere();
