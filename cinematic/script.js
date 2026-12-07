// Cinematic portfolio: everything is drawn with points of light.
{
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const pixelRatio = () => Math.min(2, devicePixelRatio || 1);
  // Blue at 0, orange at 1.
  const tint = (u) => `rgb(${Math.round(92 + 163 * u)},${Math.round(141 + 13 * u)},${Math.round(255 - 163 * u)})`;

  /* ---------- Research scene: scroll to flatten the page ---------- */
  const film = document.querySelector('.film');
  const page = film.querySelector('.page');
  const acts = [...film.querySelectorAll('.act')];
  const meshCanvas = document.getElementById('mesh');
  const mesh = meshCanvas.getContext('2d');

  function drawMesh(flat, reveal, opacity) {
    const { cols, rows, bent } = MESH;
    const w = meshCanvas.clientWidth;
    const h = meshCanvas.clientHeight;
    const d = pixelRatio();
    if (meshCanvas.width !== Math.round(w * d)) {
      meshCanvas.width = Math.round(w * d);
      meshCanvas.height = Math.round(h * d);
    }
    mesh.setTransform(d, 0, 0, d, 0, 0);
    mesh.clearRect(0, 0, w, h);
    if (!reveal || !opacity) return;

    const visibleRows = Math.ceil(reveal * rows);
    // Each point slides from where the model found it to where it belongs.
    const point = (i, j) => {
      const n = (j * cols + i) * 2;
      const x = 0.06 + (0.88 * i) / (cols - 1);
      const y = 0.035 + (0.85 * j) / (rows - 1);
      return [
        ((bent[n] / 1000) * (1 - flat) + x * flat) * w,
        ((bent[n + 1] / 1000) * (1 - flat) + y * flat) * h,
      ];
    };

    mesh.lineWidth = 1.2;
    mesh.globalAlpha = opacity;
    for (let j = 0; j < visibleRows; j++) {
      mesh.strokeStyle = tint(j / rows);
      mesh.beginPath();
      for (let i = 0; i < cols; i++) mesh.lineTo(...point(i, j));
      mesh.stroke();
    }
    mesh.globalAlpha = opacity * 0.45;
    mesh.strokeStyle = '#8FA6D8';
    for (let i = 0; i < cols; i++) {
      mesh.beginPath();
      for (let j = 0; j < visibleRows; j++) mesh.lineTo(...point(i, j));
      mesh.stroke();
    }
    mesh.globalAlpha = opacity;
    mesh.fillStyle = '#fff';
    for (let j = 0; j < visibleRows; j++) {
      for (let i = 0; i < cols; i++) {
        mesh.beginPath();
        mesh.arc(...point(i, j), w > 400 ? 2 : 1.3, 0, 7);
        mesh.fill();
      }
    }
  }

  function onScroll() {
    const box = film.getBoundingClientRect();
    const progress = clamp(-box.top / (box.height - innerHeight));
    const t = clamp((progress - 0.52) / 0.3);
    const frame = Math.round(t * t * (3 - 2 * t) * LAST_FRAME);
    const act = progress < 0.24 ? 0 : progress < 0.56 ? 1 : 2;
    const reveal = clamp((progress - 0.2) / 0.14);
    const opacity = 1 - clamp((progress - 0.84) / 0.1);

    acts.forEach((el, i) => el.classList.toggle('on', i === act));
    showFrame(page, frame);
    page.style.filter = `brightness(${1 - 0.62 * reveal * opacity})`;
    drawMesh(frame / LAST_FRAME, reveal, opacity);
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Still pictures made of dots that scatter under the pointer ---------- */
  const AWAY = -999;

  function setupLights(canvas, makeDots) {
    const ctx = canvas.getContext('2d');
    let dots = [];
    let w, h, request;
    let px = AWAY;
    let py = AWAY;

    let dirty = null; // area touched in the last frame

    function drawDot(dot) {
      ctx.fillStyle = dot.color;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r, 0, 7);
      ctx.fill();
    }

    function drawAll() {
      ctx.clearRect(0, 0, w, h);
      dots.forEach(drawDot);
    }

    // Only the area with moving dots is redrawn, which keeps slow phones smooth.
    function paint() {
      const reach = (w > 400 ? 70 : 52) ** 2; // how far the pointer pushes, squared
      let area = null;
      const include = (x, y) => {
        if (!area) area = [x, y, x, y];
        if (x < area[0]) area[0] = x;
        if (y < area[1]) area[1] = y;
        if (x > area[2]) area[2] = x;
        if (y > area[3]) area[3] = y;
      };

      for (const dot of dots) {
        const dx = dot.x - px;
        const dy = dot.y - py;
        const distance = dx * dx + dy * dy;
        const near = distance < reach;
        if (!near && !dot.moving) continue;
        include(dot.x, dot.y);
        if (near) {
          const push = ((1 - distance / reach) * 3) / Math.sqrt(distance + 1);
          dot.vx += dx * push;
          dot.vy += dy * push;
        }
        dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.05) * 0.82;
        dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.05) * 0.82;
        dot.x += dot.vx;
        dot.y += dot.vy;
        const offset = Math.abs(dot.homeX - dot.x) + Math.abs(dot.homeY - dot.y);
        dot.moving = near || offset + Math.abs(dot.vx) + Math.abs(dot.vy) > 0.06;
        if (!dot.moving) {
          dot.x = dot.homeX;
          dot.y = dot.homeY;
          dot.vx = dot.vy = 0;
        }
        include(dot.x, dot.y);
      }

      const now = area;
      if (dirty) {
        include(dirty[0], dirty[1]);
        include(dirty[2], dirty[3]);
      }
      dirty = now;
      if (area) {
        const d = pixelRatio();
        const pad = 6; // wider than any dot
        const [left, top] = [area[0] - pad, area[1] - pad];
        const [right, bottom] = [area[2] + pad, area[3] + pad];
        // Cut along whole device pixels, otherwise faint lines stay behind.
        const x = Math.floor(left * d);
        const y = Math.floor(top * d);
        const box = [x, y, Math.ceil(right * d) - x, Math.ceil(bottom * d) - y];
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.beginPath();
        ctx.rect(...box);
        ctx.clip();
        ctx.clearRect(...box);
        ctx.setTransform(d, 0, 0, d, 0, 0);
        for (const dot of dots) {
          if (dot.x > left - pad && dot.x < right + pad && dot.y > top - pad && dot.y < bottom + pad) drawDot(dot);
        }
        ctx.restore();
      } else if (px === AWAY) {
        drawAll(); // everything is back in place
      }
      request = area || px !== AWAY ? requestAnimationFrame(paint) : 0;
    }

    const resize = new ResizeObserver(() => {
      const d = pixelRatio();
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * d;
      canvas.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      dots = makeDots(w, h).map((dot) => ({ ...dot, homeX: dot.x, homeY: dot.y, vx: 0, vy: 0 }));
      dirty = null;
      drawAll();
    });
    resize.observe(canvas);

    if (reducedMotion) return;

    function pushAt(point) {
      const box = canvas.getBoundingClientRect();
      px = point.clientX - box.left;
      py = point.clientY - box.top;
      if (!request) paint();
    }
    function release() {
      px = py = AWAY;
    }
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch') pushAt(e);
    });
    canvas.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'touch') release();
    });
    setupTouch(canvas, pushAt, release);
  }

  // These pictures fill most of a phone's width, so a touch has to mean two things:
  // a quick swipe up or down scrolls the page, while dragging sideways or pressing
  // for a moment plays with the dots.
  function setupTouch(canvas, pushAt, release) {
    const HOLD = 160; // milliseconds
    let mode = 'idle'; // idle, waiting, playing or scrolling
    let first, timer;

    function play(touch) {
      clearTimeout(timer);
      mode = 'playing';
      pushAt(touch);
    }
    function stop() {
      clearTimeout(timer);
      mode = 'idle';
      release();
    }
    canvas.addEventListener(
      'touchstart',
      (e) => {
        stop();
        if (e.touches.length > 1) return;
        first = e.touches[0];
        mode = 'waiting';
        timer = setTimeout(() => play(first), HOLD);
      },
      { passive: true },
    );
    canvas.addEventListener(
      'touchmove',
      (e) => {
        const touch = e.touches[0];
        if (mode === 'waiting') {
          const sideways = Math.abs(touch.clientX - first.clientX) > Math.abs(touch.clientY - first.clientY);
          if (sideways) play(touch);
          else {
            clearTimeout(timer);
            mode = 'scrolling';
          }
        }
        if (mode !== 'playing' || !e.cancelable) return;
        e.preventDefault(); // keep the page still while playing
        pushAt(touch);
      },
      { passive: false },
    );
    canvas.addEventListener('touchend', stop);
    canvas.addEventListener('touchcancel', stop);
  }

  const LEVELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  function faceDots(w, h) {
    const map = FACE.map((row) => Array.from(row, (letter) => LEVELS.indexOf(letter) / 63));
    // Brightness at a point between 0 and 1, blended from the four nearest values.
    const lightAt = (u, v) => {
      const x = Math.max(0, Math.min(map[0].length - 1.001, u * map[0].length - 0.5));
      const y = Math.max(0, Math.min(map.length - 1.001, v * map.length - 0.5));
      const i = Math.floor(x);
      const j = Math.floor(y);
      const top = map[j][i] + (map[j][i + 1] - map[j][i]) * (x - i);
      const bottom = map[j + 1][i] + (map[j + 1][i + 1] - map[j + 1][i]) * (x - i);
      return top + (bottom - top) * (y - j);
    };

    // Whole device pixels between dots, otherwise the grid shows uneven bands.
    const d = pixelRatio();
    const gap = Math.round(Math.max(2.5, w / 170) * d) / d;
    // Phones show the portrait on its own, so frame it around the head instead of the shoulders.
    const HEAD = 0.327; // centre of the head in the map, left to right
    const zoom = matchMedia('(max-width: 760px)').matches ? 0.86 : 1;
    const left = zoom < 1 ? HEAD - zoom / 2 : 0;
    const dots = [];
    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        const light = lightAt(left + (x / w) * zoom, (y / h) * zoom);
        if (light < 0.012) continue;
        const u = clamp((x / w - (zoom < 1 ? 0.42 : 0.18)) * (zoom < 1 ? 1.9 : 1.55)); // blue to orange, left to right
        const white = 0.5 * light * light; // highlights turn white
        const channel = (from, to) => Math.round((from + (to - from) * u) * (1 - white) + 255 * white);
        const alpha = Math.min(1, 0.16 + light * 1.15).toFixed(2);
        dots.push({
          x,
          y,
          r: gap * (0.24 + 0.3 * light),
          color: `rgba(${channel(92, 255)},${channel(141, 154)},${channel(255, 92)},${alpha})`,
        });
      }
    }
    return dots;
  }
  setupLights(document.getElementById('face'), faceDots);

  // Draws text off screen and returns a test for "is this pixel part of a letter?"
  function letterTest({ text, font, w, h, size, x, y, align, maxWidth }) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.font = `800 ${size}px ${font}`;
    const fitted = size * Math.min(1, maxWidth / ctx.measureText(text).width);
    ctx.font = `800 ${fitted}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    return (i, j) => pixels[(j * w + i) * 4 + 3] > 128;
  }

  function wordDots(text, w, h) {
    const isLetter = letterTest({
      text, font: "'Noto Sans Bengali'", w, h, size: h * 0.8, x: 2, y: h * 0.54, align: 'left', maxWidth: w * 0.94,
    });
    const gap = w > 400 ? 8 : 6;
    const dots = [];
    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        if (isLetter(x, y)) dots.push({ x, y, r: gap * 0.34, color: tint(clamp((x / w) * 1.2 - 0.1)) });
      }
    }
    return dots;
  }

  /* ---------- Opening: lights that gather into the name ---------- */
  const sky = document.getElementById('sky');
  const ctx = sky.getContext('2d');
  let W = 0;
  let H = 0;
  let particles = [];
  let names = [];
  let mouseX = AWAY;
  let mouseY = AWAY;
  let visible = true;
  let start = 0;
  let nameBox = null; // area covered by the letters

  // Random points inside the letters, one per particle.
  function nameTargets(text, font, count) {
    const isLetter = letterTest({
      text, font, w: W, h: H, size: H * 0.5, x: W / 2, y: H * 0.44, align: 'center', maxWidth: W * 0.84,
    });
    const gap = W > 800 ? 3 : 1;
    const points = [];
    for (let y = 0; y < H; y += gap) {
      for (let x = 0; x < W; x += gap) if (isLetter(x, y)) points.push([x, y]);
    }
    for (let i = points.length - 1; i > 0; i--) {
      const r = Math.floor(Math.random() * (i + 1));
      [points[i], points[r]] = [points[r], points[i]];
    }
    return Array.from({ length: count }, (_, i) => (points.length ? points[i % points.length] : [W / 2, H / 2]));
  }

  function resizeSky() {
    const d = pixelRatio();
    W = sky.clientWidth;
    H = sky.clientHeight;
    sky.width = W * d;
    sky.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const count = W > 800 ? 9100 : 3900;
    names = [nameTargets('হাসনাত', "'Noto Sans Bengali'", count), nameTargets('Hasnat', "'Space Grotesk'", count)];
    const xs = names.flat().map(([x]) => x);
    const ys = names.flat().map(([, y]) => y);
    const range = (list) => list.reduce(([min, max], v) => [Math.min(min, v), Math.max(max, v)], [Infinity, -Infinity]);
    const [left, right] = range(xs);
    const [top, bottom] = range(ys);
    nameBox = { left, right, top, bottom };
    if (particles.length !== count) {
      particles = names[0].map(([x, y], i) => ({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: 0,
        vy: 0,
        seed: Math.random(),
        u: (i % 130) / 129, // place in the wave between names
        v: Math.floor(i / 130) / (count / 130),
      }));
    }
    if (reducedMotion) drawSky(0);
  }

  function drawSky(now) {
    const time = reducedMotion ? 0 : Math.max(0, now - start);
    const cycle = time % 14000; // Bangla name, wave, English name, wave
    const wave = cycle > 12400 || (cycle > 5400 && cycle < 7000);
    const targets = names[cycle > 6200 ? 1 : 0];
    const k = time / 1500;
    const reach = (W > 800 ? 95 : 56) ** 2; // how far the pointer pushes, squared
    ctx.clearRect(0, 0, W, H);
    if (!targets) return;

    particles.forEach((p, i) => {
      let tx, ty;
      if (wave) {
        const depth = 0.4 + p.v * 1.3;
        const height =
          Math.sin((p.u - 0.5) * 9 + k + p.v * 3) * 0.5 + Math.cos(p.v * 8 - k * 0.8 + p.u * 4) * 0.5;
        tx = W / 2 + (p.u - 0.5) * W * 1.5 * depth;
        ty = H * (0.24 + p.v * 0.4) - height * H * 0.06 * depth;
      } else {
        tx = targets[i][0] + Math.sin(k * 2 + p.seed * 40) * 1.2;
        ty = targets[i][1] + Math.cos(k * 2 + p.seed * 31) * 1.2;
      }

      if (reducedMotion) {
        p.x = tx;
        p.y = ty;
      } else {
        const pull = 0.006 + p.seed * 0.012;
        p.vx = (p.vx + (tx - p.x) * pull) * 0.87;
        p.vy = (p.vy + (ty - p.y) * pull) * 0.87;
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const distance = dx * dx + dy * dy;
        if (distance < reach) {
          const push = ((1 - distance / reach) * 2.6) / Math.sqrt(distance + 1);
          p.vx += dx * push;
          p.vy += dy * push;
        }
        p.x += p.vx;
        p.y += p.vy;
      }

      const size = W > 800 ? 1.4 + p.seed * 1.6 : 0.8 + p.seed * 0.9;
      const orange = p.x / W + (p.seed - 0.5) * 0.5 > 0.52;
      ctx.fillStyle = p.seed > 0.9 ? '#fff' : orange ? '#FF9A5C' : '#5C8DFF';
      ctx.fillRect(p.x, p.y, size, size);
    });
  }

  function loop(now) {
    if (visible) drawSky(now);
    requestAnimationFrame(loop);
  }

  function followPointer(e) {
    const box = sky.getBoundingClientRect();
    mouseX = e.clientX - box.left;
    mouseY = e.clientY - box.top;
  }
  sky.addEventListener('pointerdown', followPointer);
  sky.addEventListener('pointermove', followPointer);
  sky.addEventListener('pointerleave', () => {
    mouseX = mouseY = AWAY;
  });

  // On phones the browser treats a drag as scrolling and cancels it after a moment.
  // A touch that starts on the name plays with the lights; anywhere else still scrolls.
  sky.addEventListener(
    'touchstart',
    (e) => {
      if (reducedMotion || !nameBox || e.touches.length > 1) return;
      const box = sky.getBoundingClientRect();
      const x = e.touches[0].clientX - box.left;
      const y = e.touches[0].clientY - box.top;
      const margin = 14;
      const onName =
        x > nameBox.left - margin && x < nameBox.right + margin && y > nameBox.top - margin && y < nameBox.bottom + margin;
      if (onName) e.preventDefault();
    },
    { passive: false },
  );
  const skyVisibility = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  });
  skyVisibility.observe(sky);
  const skyResize = new ResizeObserver(resizeSky);

  // The letters are read from real fonts, so wait for them to load.
  Promise.all([
    document.fonts.load("800 80px 'Noto Sans Bengali'", 'হাসনাত'),
    document.fonts.load("700 80px 'Space Grotesk'"),
  ])
    .catch(() => {})
    .then(() => {
      start = performance.now();
      skyResize.observe(sky);
      document.querySelectorAll('[data-word]').forEach((canvas) => {
        setupLights(canvas, (w, h) => wordDots(canvas.dataset.word, w, h));
      });
      if (!reducedMotion) requestAnimationFrame(loop);
    });
}
