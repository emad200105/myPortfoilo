// Dhaka Street: a small side-scrolling game drawn at low resolution, with sharp text on top.
{
  const SHOPS = [
    {
      id: 'about',
      bn: 'চায়ের দোকান',
      en: 'Tea with Hasnat',
      wall: '#5B3A2E',
      trim: '#F6C667',
      a: '#C8452F',
      b: '#F3E3C3',
      glow: '#FFC15A',
    },
    {
      id: 'research',
      bn: 'গবেষণাগার',
      en: 'Paper Lab',
      wall: '#234A58',
      trim: '#7FE3C0',
      a: '#1E7F74',
      b: '#E6F4EC',
      glow: '#7FF0D0',
    },
    {
      id: 'nirbhor',
      bn: 'নির্ভর ব্যাংক',
      en: 'Nirbhor Bank',
      wall: '#3B3F63',
      trim: '#9DB8FF',
      a: '#3558B8',
      b: '#E7ECFF',
      glow: '#9FC0FF',
    },
    {
      id: 'food',
      bn: 'কাচ্চি ঘর',
      en: 'Kacchi House',
      wall: '#6A2F2F',
      trim: '#FF9A5C',
      a: '#E0632F',
      b: '#FFE9C9',
      glow: '#FF9A5C',
    },
    {
      id: 'open',
      bn: 'ওপেন গ্যারেজ',
      en: 'Open Source Garage',
      wall: '#3A4A3A',
      trim: '#B8E36B',
      a: '#4E7A35',
      b: '#EEF6DC',
      glow: '#C6F07A',
    },
    {
      id: 'contact',
      bn: 'ডাকঘর',
      en: 'Post Office',
      wall: '#6B2238',
      trim: '#FF8FB0',
      a: '#B3243F',
      b: '#FFE3EA',
      glow: '#FF8FB0',
    },
  ];
  const H = 180,
    G = 134,
    FIRST = 250,
    GAP = 150,
    WIDE = 112; // low-resolution pixels
  SHOPS.forEach((s, i) => {
    s.x = FIRST + i * GAP;
    s.mid = s.x + WIDE / 2;
  });
  const END = FIRST + SHOPS.length * GAP + 60;
  const view = document.getElementById('c'),
    v = view.getContext('2d'),
    low = document.createElement('canvas'),
    g = low.getContext('2d');
  const go = document.getElementById('go'),
    tip = document.getElementById('tip'),
    nav = document.getElementById('nav');
  const me = { x: 120, face: 1, step: 0, goal: null, open: null },
    keys = new Set();
  let W = 320,
    k = 4,
    cam = 0,
    near = null,
    hold = 0,
    moved = false,
    last = 0,
    nameX = 105;
  const r = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const rnd = (n) => {
    const s = Math.sin(n * 127.1) * 43758.5;
    return s - Math.floor(s);
  };

  function sky(t) {
    ['#071A24', '#0A222D', '#0E2C37', '#143841', '#1F464A', '#355650', '#5C6650', '#8A7148'].forEach((c, i) =>
      r(0, i * 15, W, 16, c),
    );
    r(0, 120, W, 20, '#8A7148');
    for (let i = 0; i < 40; i++)
      if (rnd(i) > 0.3 || Math.sin(t / 600 + i) > 0) r(rnd(i + 9) * W, rnd(i + 40) * 52, 1, 1, '#C9DAD2');
    const mx = W * 0.74 - cam * 0.03;
    g.fillStyle = '#F4E6BE';
    g.beginPath();
    g.arc(mx, 34, 12, 0, 7);
    g.fill();
    r(mx - 5, 30, 4, 3, '#DCCB9C');
    r(mx + 3, 37, 3, 2, '#DCCB9C');
  }
  function skyline(speed, base, hi, body, lit, seed) {
    const off = cam * speed;
    let x = -(off % 34) - 34,
      i = Math.floor(off / 34);
    for (; x < W + 34; x += 34, i++) {
      const h = base + rnd(i + seed) * hi,
        w = 26 + rnd(i + seed + 5) * 12;
      r(x, G - h, w, h, body);
      if (rnd(i + seed + 2) > 0.5) {
        r(x + 5, G - h - 6, 9, 6, body);
        r(x + 8, G - h - 11, 1, 6, body);
      }
      for (let a = 3; a < w - 4; a += 6)
        for (let b = 6; b < h - 4; b += 8) if (rnd(i * 31 + a * 7 + b + seed) > 0.52) r(x + a, G - h + b, 3, 4, lit);
    }
  }
  function wires() {
    for (let n = 0; n < 9; n++) {
      const px = FIRST - 21 + (n - 2) * GAP - cam;
      if (px < -150 || px > W + 20) continue;
      r(px, 38, 3, G - 38, '#0B1B20');
      r(px - 9, 44, 21, 2, '#0B1B20');
      r(px - 7, 51, 17, 2, '#0B1B20');
      r(px - 4, 58, 9, 8, '#0B1B20');
      g.strokeStyle = '#0B1B20';
      g.lineWidth = 1;
      for (let q = 0; q < 8; q++) {
        g.beginPath();
        g.moveTo(px - 8 + q * 2.4, 45 + (q % 3) * 4);
        g.quadraticCurveTo(px + GAP / 2, 60 + q * 2.6 + rnd(n * 9 + q) * 8, px + GAP - 8 + q * 2.4, 45 + (q % 3) * 4);
        g.stroke();
      }
    }
  }
  const inside = {
    about(x, y, t) {
      r(x + 6, y + 22, 34, 4, '#8A5A33');
      r(x + 12, y + 12, 12, 10, '#C9CDD0');
      r(x + 10, y + 14, 2, 4, '#C9CDD0');
      r(x + 24, y + 13, 3, 2, '#C9CDD0');
      r(x + 16, y + 10, 4, 2, '#8D9599');
      for (let i = 0; i < 3; i++) r(x + 29 + i * 4, y + 18, 3, 4, '#E08A3C');
      for (let i = 0; i < 4; i++) r(x + 17 + Math.sin(t / 300 + i) * 2, y + 8 - i * 3, 2, 2, '#FFFFFF66');
    },
    research(x, y, t) {
      const b = Math.sin(t / 900) * 0.5 + 0.5;
      r(x + 9, y + 4, 28, 22, '#173640');
      for (let i = 0; i < 24; i++) {
        const o = Math.sin(i / 4) * 3 * b;
        r(x + 11 + i, y + 7 + o, 1, 16, '#F4F0E4');
        for (let l = 0; l < 4; l++) if (i > 2 && i < 21) r(x + 11 + i, y + 10 + o + l * 3, 1, 1, '#5C6A70');
      }
    },
    nirbhor(x, y, t) {
      r(x + 8, y + 5, 30, 18, '#101631');
      r(x + 10, y + 7, 26, 14, '#22306B');
      r(x + 20, y + 9, 14, 4, '#9FC0FF');
      if (t % 2400 > 900) r(x + 12, y + 15, 17, 4, '#F3EBDD');
      else for (let i = 0; i < 3; i++) if (((t / 200) | 0) % 4 > i) r(x + 12 + i * 3, y + 17, 2, 2, '#F3EBDD');
      r(x + 20, y + 23, 6, 4, '#101631');
    },
    food(x, y, t) {
      r(x + 10, y + 12, 26, 13, '#9AA3A6');
      r(x + 8, y + 12, 30, 3, '#C9CDD0');
      r(x + 12, y + 8, 22, 4, '#E5A13A');
      for (let i = 0; i < 9; i++) r(x + 13 + i * 2.3, y + 7 + (i % 2), 2, 2, i % 3 ? '#F7D27A' : '#7A3B1C');
      for (let i = 0; i < 5; i++)
        r(x + 15 + i * 4 + Math.sin(t / 260 + i * 2) * 2, y + 4 - ((t / 90 + i * 5) % 11), 2, 2, '#FFFFFF55');
    },
    open(x, y) {
      r(x + 8, y + 4, 30, 22, '#18241A');
      r(x + 15, y + 8, 2, 14, '#C6F07A');
      r(x + 13, y + 6, 6, 5, '#C6F07A');
      r(x + 13, y + 19, 6, 5, '#C6F07A');
      r(x + 28, y + 9, 6, 5, '#FF9A5C');
      r(x + 30, y + 14, 2, 4, '#FF9A5C');
      r(x + 18, y + 17, 13, 2, '#FF9A5C');
    },
    contact(x, y, t) {
      r(x + 10, y + 6, 26, 17, '#FFF1DA');
      g.strokeStyle = '#B3243F';
      g.beginPath();
      g.moveTo(x + 10, y + 6);
      g.lineTo(x + 23, y + 16 + Math.sin(t / 500));
      g.lineTo(x + 36, y + 6);
      g.stroke();
      r(x + 30, y + 8, 4, 4, '#1E7F74');
    },
  };
  function shop(s, t) {
    const x = s.x - cam;
    if (x < -WIDE - 20 || x > W + 20) return;
    const top = G - 84,
      flick = rnd(Math.floor(t / 90) + s.x) > 0.04;
    r(x, top, WIDE, 84, s.wall);
    for (let b = 0; b < 84; b += 6) r(x, top + b, WIDE, 1, '#00000026');
    r(x - 2, top - 3, WIDE + 4, 4, '#0B1B20');
    r(x + 4, top + 5, WIDE - 8, 25, '#0A1418');
    r(x + 4, top + 5, WIDE - 8, 1, flick ? s.trim : '#33444A');
    r(x + 4, top + 29, WIDE - 8, 1, flick ? s.trim : '#33444A');
    r(x + 4, top + 5, 1, 25, flick ? s.trim : '#33444A');
    r(x + WIDE - 5, top + 5, 1, 25, flick ? s.trim : '#33444A');
    for (let i = 0; i < 14; i++) {
      r(x + i * 8, top + 34, 8, 8, i % 2 ? s.a : s.b);
      r(x + i * 8 + 1, top + 42, 6, 2, i % 2 ? s.a : s.b);
    }
    r(x + 8, top + 48, 48, 29, s.glow + '55');
    r(x + 8, top + 48, 48, 1, '#0B1B20');
    inside[s.id](x + 9, top + 49, t);
    r(x + 7, top + 77, 50, 3, '#0B1B20');
    r(x + 68, top + 48, 26, 36, '#0B1B20');
    r(x + 70, top + 50, 22, 34, near === s ? s.glow : s.glow + '99');
    r(x + 74, top + 54, 14, 12, '#FFFFFF44');
    r(x + 87, top + 68, 2, 3, '#0B1B20');
    g.fillStyle = s.glow + '1C';
    g.beginPath();
    g.moveTo(x + 4, G);
    g.lineTo(x - 8, G + 14);
    g.lineTo(x + WIDE + 8, G + 14);
    g.lineTo(x + WIDE - 4, G);
    g.fill();
  }
  function rickshaw(x, t, flip) {
    g.save();
    g.translate(Math.round(x), G + 2);
    if (flip) g.scale(-1, 1);
    const wheel = (cx) => {
      g.strokeStyle = '#C9CDD0';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(cx, -7, 7, 0, 7);
      g.stroke();
      for (let i = 0; i < 3; i++) {
        const a = t / 130 + i * 1.05;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * 6, -7 + Math.sin(a) * 6);
        g.lineTo(cx - Math.cos(a) * 6, -7 - Math.sin(a) * 6);
        g.stroke();
      }
    };
    r(-22, -20, 20, 10, '#B3243F');
    r(-22, -14, 20, 2, '#F6C667');
    r(-20, -18, 3, 3, '#7FE3C0');
    r(-14, -18, 3, 3, '#FF8FB0');
    r(-8, -18, 3, 3, '#7FE3C0');
    g.fillStyle = '#1E7F74';
    g.beginPath();
    g.moveTo(-24, -20);
    g.quadraticCurveTo(-25, -38, -9, -37);
    g.lineTo(-2, -30);
    g.lineTo(-7, -28);
    g.lineTo(-11, -20);
    g.fill();
    r(-21, -29, 12, 1, '#F6C667');
    r(-19, -33, 10, 1, '#FF8FB0');
    r(-2, -14, 20, 2, '#C9CDD0');
    r(17, -22, 2, 14, '#C9CDD0');
    r(14, -23, 6, 2, '#C9CDD0');
    r(6, -18, 5, 2, '#3A2A22');
    wheel(-13);
    wheel(18);
    r(5, -31, 6, 12, '#E7ECFF');
    r(5, -37, 6, 6, '#7A4A2E');
    r(5, -38, 6, 2, '#15100E');
    r(10, -28, 6, 2, '#7A4A2E');
    const p = Math.sin(t / 130) * 3;
    r(7, -19, 3, 7 + p / 2, '#3558B8');
    r(6 + p, -10 + p / 2, 4, 2, '#7A4A2E');
    r(20, -20, 3, 3, '#FFE08A');
    g.restore();
  }
  function hero(t) {
    const walk = me.step ? Math.sin(t / 75) : 0,
      bob = me.step ? Math.abs(walk) : Math.sin(t / 500) * 0.4;
    g.save();
    g.translate(Math.round(me.x - cam), Math.round(G + 5 - bob));
    g.scale(me.face, 1);
    r(-4 - walk * 3, -10, 4, 10, '#1B2430');
    r(0 + walk * 3, -10, 4, 10, '#1B2430');
    r(-4 - walk * 3, -1, 6, 2, '#E7ECEF');
    r(0 + walk * 3, -1, 6, 2, '#E7ECEF');
    r(-6, -24, 12, 15, '#8E1F3A');
    r(-1, -24, 3, 15, '#15181F');
    r(-6, -24, 12, 2, '#A92C4A');
    r(2, -23, 1, 13, '#C9CDD0');
    r(-7 + walk * 2, -22, 3, 11, '#741830');
    r(-7 + walk * 2, -12, 3, 2, '#B9794E');
    r(-5, -35, 10, 11, '#B9794E');
    r(5, -30, 1, 2, '#B9794E');
    r(-6, -38, 11, 5, '#15100E');
    r(-6, -35, 3, 6, '#15100E');
    r(3, -39, 3, 3, '#15100E');
    r(0, -32, 5, 3, '#0B0B0D');
    r(1, -31, 3, 1, '#9FC0FF');
    r(-5, -31, 5, 1, '#0B0B0D');
    r(1, -26, 3, 1, '#7A4630');
    g.restore();
  }
  function ground(t) {
    r(0, G, W, 6, '#4A5A5C');
    r(0, G + 6, W, 2, '#23343A');
    r(0, G + 8, W, H, '#0D1D23');
    for (let x = -(cam % 14); x < W; x += 14) r(x, G, 1, 6, '#3A494B');
    // wet road: the street mirrored, with ripples
    g.globalAlpha = 0.42;
    for (let y = 0; y < H - G - 9; y++) {
      const sway = Math.sin(y * 0.55 + t / 320) * (1 + y * 0.06);
      g.drawImage(low, 0, G - 1 - y * 1.7, W, 1, sway, G + 9 + y, W, 1);
    }
    g.globalAlpha = 1;
    for (let x = -(cam % 60) - 10; x < W; x += 60) r(x, H - 14, 26, 2, '#C9CDD044');
  }
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    const modal = document.querySelector('dialog[open]');
    let dir = modal ? 0 : (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) || hold;
    if (dir) me.goal = null;
    else if (me.goal !== null && !modal) {
      const d = me.goal - me.x;
      if (Math.abs(d) < 2) {
        me.goal = null;
        if (me.open) {
          openPanel(me.open);
          me.open = null;
        }
      } else dir = Math.sign(d) * Math.min(2.6, 1 + Math.abs(d) / 160);
    }
    me.step = dir;
    if (dir) {
      me.face = Math.sign(dir);
      me.x = Math.max(24, Math.min(END - 24, me.x + dir * 74 * dt));
      moved = true;
    }
    cam += (Math.max(0, Math.min(END - W, me.x - W * 0.42)) - cam) * Math.min(1, dt * 5);
    if (W > END) cam = 0;
    const n = SHOPS.find((s) => Math.abs(s.mid + 25 - me.x) < 42) || null;
    if (n !== near) {
      near = n;
      go.hidden = !n;
      if (n) go.textContent = 'Enter ' + n.en;
      [...nav.children].forEach((b, i) =>
        SHOPS[i] === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'),
      );
    }
    tip.hidden = moved || !!near;
    g.imageSmoothingEnabled = false;
    sky(t);
    skyline(0.12, 34, 34, '#12303A', '#3F6A62', 3);
    skyline(0.35, 44, 34, '#0E252D', '#E0A34E', 70);
    r(20 - cam, G - 60, 170, 60, '#1A343C');
    r(20 - cam, G - 62, 170, 3, '#0B1B20');
    for (let a = 0; a < 7; a++)
      for (let b = 0; b < 2; b++)
        r(30 + a * 22 - cam, G - 50 + b * 22, 12, 12, rnd(a * 3 + b) > 0.4 ? '#E0A34E' : '#0E252D');
    r(40 - cam, G - 78, 2, 18, '#0B1B20');
    r(168 - cam, G - 78, 2, 18, '#0B1B20');
    wires();
    SHOPS.forEach((s) => shop(s, t));
    rickshaw(((t / 22) % (END + 200)) - 100 - cam, t, false);
    const foreground = () => {
      hero(t);
      rickshaw(END + 100 - ((t / 15 + 500) % (END + 500)) - cam, t, true);
    };
    foreground(); // drawn once so the wet road can mirror it, then again on top of the road
    ground(t);
    foreground();
    if (!reducedMotion)
      for (let i = 0; i < 70; i++) {
        const x = (rnd(i) * W * 1.3 - (t / 14) * (1 + rnd(i + 3)) * 0.3 - cam * 0.6) % W,
          y = (rnd(i + 80) * H + (t / 4.6) * (1 + rnd(i + 5))) % H;
        r((x + W) % W, y, 1, 5, '#CFE6EA38');
      }
    v.imageSmoothingEnabled = false;
    v.drawImage(low, 0, 0, W * k, H * k);
    v.textAlign = 'center';
    v.textBaseline = 'middle';
    const sign = (txt, x, y, size, color, font, max) => {
      v.font = `700 ${size * k}px ${font}`;
      v.fillStyle = color;
      v.shadowColor = color;
      v.shadowBlur = 5 * k;
      v.fillText(txt, (x - cam) * k, y * k, max * k);
      v.shadowBlur = 0;
    };
    sign('হাসনাত', nameX, G - 92, Math.min(34, W * 0.31), '#FF7A59', "'Baloo Da 2'", 160);
    for (const s of SHOPS)
      if (s.mid - cam > -80 && s.mid - cam < W + 80) {
        sign(s.bn, s.mid, G - 70, 13, s.trim, "'Baloo Da 2'", 98);
        v.font = `${7.5 * k}px 'Pixelify Sans'`;
        v.fillStyle = '#F3EBDD';
        v.fillText(s.en, (s.mid - cam) * k, (G - 59.5) * k, 98 * k);
      }
    requestAnimationFrame(frame);
  }
  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    view.width = innerWidth * d;
    view.height = innerHeight * d;
    k = view.height / H;
    W = Math.ceil(view.width / k);
    low.width = W;
    low.height = H;
    cam = Math.max(0, Math.min(END - W, me.x - W * 0.42));
    if (!moved) nameX = W < 160 ? cam + W / 2 : 105;
  };
  addEventListener('resize', size);
  size();
  const visit = (s, open) => {
    me.goal = s.mid + 25;
    me.open = open ? s.id : null;
    moved = true;
  };
  SHOPS.forEach((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = PANELS[s.id][0];
    b.onclick = () => visit(s, true);
    nav.append(b);
  });
  go.onclick = () => near && openPanel(near.id);
  const K = { ArrowRight: 'r', d: 'r', D: 'r', ArrowLeft: 'l', a: 'l', A: 'l' };
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return;
    if (K[e.key]) {
      keys.add(K[e.key]);
      e.preventDefault();
    }
    if (
      (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') &&
      near &&
      document.activeElement === document.body
    ) {
      e.preventDefault();
      openPanel(near.id);
    }
  });
  addEventListener('keyup', (e) => keys.delete(K[e.key]));
  addEventListener('blur', () => {
    keys.clear();
    hold = 0;
  });
  let press = 0;
  const world = (e) => [(e.clientX / innerWidth) * W + cam, (e.clientY / innerHeight) * H];
  view.onpointerdown = (e) => {
    press = performance.now();
    view.setPointerCapture(e.pointerId);
    hold = Math.sign(world(e)[0] - me.x);
  };
  view.onpointermove = (e) => {
    if (hold) {
      const d = world(e)[0] - me.x;
      hold = Math.abs(d) < 8 ? 0.001 : Math.sign(d);
    }
  };
  view.onpointerup = view.onpointercancel = (e) => {
    hold = 0;
    if (performance.now() - press < 250) {
      const [x, y] = world(e),
        s = SHOPS.find((q) => x > q.x && x < q.x + WIDE && y > G - 90 && y < G + 10);
      if (s) visit(s, true);
      else me.goal = x;
    }
  };
  tip.textContent = matchMedia('(pointer: coarse)').matches
    ? 'Hold the screen to walk, or tap a shop'
    : 'Walk with the arrow keys, or click a shop';
  requestAnimationFrame(frame);
}
