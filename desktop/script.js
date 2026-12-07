// Desktop portfolio: draggable windows over a sheet of grid paper.
{
  // Each app's content is in index.html, in <template id="app-...">.
  // x and y are the starting position as a share of the screen.
  const APPS = [
    { id: 'about', title: 'About me', color: '#FFD84D', width: 310, x: 0.03, y: 0.1, open: true,
      icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21q1-7 8-7t8 7' },
    { id: 'scanner', title: 'Scanner', color: '#FF8A6B', width: 350, x: 0.725, y: 0.1, open: true,
      icon: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7' },
    { id: 'research', title: 'Research', color: '#9DBDFF', width: 560, x: 0.29, y: 0.05, open: true,
      icon: 'M4 5q5-2 8 1 3-3 8-1v14q-5-2-8 1-3-3-8-1zM12 6v14' },
    { id: 'lab', title: 'Loss lab', color: '#FFB3D1', width: 470, x: 0.34, y: 0.12,
      icon: 'M9 3h6M10 3v6L4 20h16L14 9V3M7 15h10' },
    { id: 'nirbhor', title: 'Nirbhor', color: '#8BE8C0', width: 430, x: 0.36, y: 0.09,
      icon: 'M4 5h16v11H10l-5 4v-4H4z' },
    { id: 'projects', title: 'Projects', color: '#FFD84D', width: 470, x: 0.32, y: 0.1,
      icon: 'M3 6h7l2 3h9v11H3z' },
    { id: 'mail', title: 'Email me', color: '#8BE8C0', width: 390, x: 0.37, y: 0.3,
      icon: 'M3 6h18v13H3zM3 7l9 7 9-7' },
  ];

  const desk = document.getElementById('desk');
  const dock = document.getElementById('dock');
  const isPhone = () => innerWidth <= 760; // phones show one window at a time
  const windows = [];
  let top = 10;

  const bringToFront = (win) => {
    win.style.zIndex = ++top;
  };

  function makeDraggable(win, handle) {
    let grab = null;
    handle.onpointerdown = (e) => {
      if (isPhone() || e.target.closest('button')) return;
      grab = [e.clientX - win.offsetLeft, e.clientY - win.offsetTop];
      handle.setPointerCapture(e.pointerId);
    };
    handle.onpointermove = (e) => {
      if (!grab) return;
      const left = Math.max(80 - win.offsetWidth, Math.min(innerWidth - 80, e.clientX - grab[0]));
      const y = Math.max(38, Math.min(innerHeight - 60, e.clientY - grab[1]));
      win.style.left = `${left}px`;
      win.style.top = `${y}px`;
    };
    handle.onpointerup = handle.onpointercancel = () => {
      grab = null;
    };
  }

  for (const app of APPS) {
    const win = document.createElement('section');
    win.className = 'win';
    win.setAttribute('aria-label', app.title);
    win.innerHTML =
      `<header><h2>${app.title}</h2><button type="button" aria-label="Close ${app.title}">×</button></header>` +
      '<div class="body"></div>';
    win.querySelector('.body').append(document.getElementById(`app-${app.id}`).content.cloneNode(true));
    win.style.setProperty('--c', app.color);
    win.style.width = `${app.width}px`;
    win.style.left = `${Math.max(12, Math.min(innerWidth - app.width - 20, app.x * innerWidth))}px`;
    win.style.top = `${Math.max(44, app.y * innerHeight)}px`;
    win.hidden = !(app.id === 'about' || (app.open && innerWidth > 1050));
    bringToFront(win);
    desk.append(win);
    windows.push(win);

    const header = win.querySelector('header');
    win.addEventListener('pointerdown', () => bringToFront(win));
    header.querySelector('button').onclick = () => {
      win.hidden = true;
    };
    makeDraggable(win, header);

    const icon = document.createElement('button');
    icon.type = 'button';
    icon.style.setProperty('--c', app.color);
    icon.innerHTML = `<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${app.icon}"/></svg></i>${app.title}`;
    icon.onclick = () => {
      if (isPhone()) windows.forEach((other) => (other.hidden = other !== win));
      win.hidden = false;
      bringToFront(win);
      // Keep the whole window above the dock.
      win.style.top = `${Math.max(44, Math.min(win.offsetTop, innerHeight - win.offsetHeight - 118))}px`;
    };
    dock.append(icon);
  }

  /* ---------- Scanner: switch between the two pages ---------- */
  document.querySelector('.pick').onclick = (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    [...button.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', b === button));
    setupFlatten(button.parentNode.nextElementSibling, button.dataset.image);
  };

  /* ---------- Clock ---------- */
  const clock = document.getElementById('clock');
  const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit' });
  const tick = () => {
    clock.textContent = format.format(new Date());
  };
  tick();
  setInterval(tick, 5000);

  /* ---------- Wallpaper: grid paper that bulges under the pointer ---------- */
  const paper = document.getElementById('paper');
  const ctx = paper.getContext('2d');
  let W, H, request;
  let x, y, targetX, targetY;
  let bulge = 0;
  let targetBulge = 0;

  function lineTo(a, b) {
    const dx = a - x;
    const dy = b - y;
    const force = bulge * 46 * Math.exp(-(dx * dx + dy * dy) / 42000);
    const length = Math.hypot(dx, dy) + 40;
    ctx.lineTo(a + (dx / length) * force, b + (dy / length) * force - force * 0.5);
  }

  function paint() {
    x += (targetX - x) * 0.16;
    y += (targetY - y) * 0.16;
    bulge += (targetBulge - bulge) * 0.08;
    ctx.fillStyle = '#3E7BFA';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#6C9BFF';
    ctx.lineWidth = 1.5;
    for (let b = 20; b < H + 40; b += 40) {
      ctx.beginPath();
      for (let a = -20; a <= W + 20; a += 14) lineTo(a, b);
      ctx.stroke();
    }
    for (let a = 20; a < W + 40; a += 40) {
      ctx.beginPath();
      for (let b = -20; b <= H + 20; b += 14) lineTo(a, b);
      ctx.stroke();
    }
    const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.3 && Math.abs(targetBulge - bulge) < 0.004;
    request = settled ? 0 : requestAnimationFrame(paint);
  }

  function resizePaper() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    paper.width = W * d;
    paper.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (x === undefined) {
      x = targetX = W / 2;
      y = targetY = H * 0.9;
    }
    cancelAnimationFrame(request);
    paint();
  }
  addEventListener('resize', resizePaper);
  resizePaper();

  function wakePaper() {
    if (!request) request = requestAnimationFrame(paint);
  }
  if (!reducedMotion) {
    addEventListener(
      'pointermove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        targetBulge = 1;
        wakePaper();
      },
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => {
      targetBulge = 0;
      wakePaper();
    });
  }
}
