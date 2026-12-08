// 3D Room: built from simple shapes with three.js.
{
  const buttons = {};
  for (const id of Object.keys(PANELS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span>${PANELS[id][0]}</span>`;
    b.onclick = () => openPanel(id);
    document.getElementById('list').append(b);
    buttons[id] = b;
  }
  // Without WebGL the room can't be drawn, but the buttons above still open everything.
  const T = THREE,
    canvas = document.getElementById('c'),
    gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100),
    room = new T.Group();
  scene.add(room);
  const mat = (c, o = {}) =>
    new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: 0.78, ...o });
  const put = (geo, m, x, y, z, p = room, cast = true) => {
    const b = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m);
    b.position.set(x, y, z);
    b.castShadow = cast;
    b.receiveShadow = true;
    p.add(b);
    return b;
  };
  const box = (w, h, d, c, x, y, z, p, cast) => put(new T.BoxGeometry(w, h, d), c, x, y, z, p, cast);
  const cyl = (a, b, h, c, x, y, z, p, n = 28) => put(new T.CylinderGeometry(a, b, h, n), c, x, y, z, p);
  const tex = (src) => {
    const t = new T.TextureLoader().load(src);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  };
  const drawn = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    f(c.getContext('2d'));
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  };
  // Pictures keep their own colours instead of being bleached by the room's lights.
  const photos = [];
  const photo = (map) => {
    const m = new T.MeshBasicMaterial({ map });
    photos.push(m);
    return m;
  };
  const things = [],
    thing = (id, label, x, y, z) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      g.userData = { id, label, home: y, lift: 0 };
      room.add(g);
      things.push(g);
      return g;
    };
  // shell
  box(8.3, 0.35, 8.3, '#8C5230', 0, -0.18, 0);
  for (let i = 0; i < 8; i++) box(0.97, 0.04, 8, i % 2 ? '#D08B52' : '#C67F47', -3.5 + i, 0.02, 0, room, false);
  box(8.3, 5.4, 0.3, '#2F8285', 0, 2.5, -4.15);
  box(8, 0.28, 0.08, '#F8EBD3', 0, 0.16, -3.97, room, false);
  const side = new T.Group();
  room.add(side);
  box(0.3, 5.4, 2.5, '#276F73', -4.15, 2.5, -2.75, side);
  box(0.3, 5.4, 2.6, '#276F73', -4.15, 2.5, 2.85, side);
  box(0.3, 1.6, 3.1, '#276F73', -4.15, 0.6, 0, side);
  box(0.3, 1.3, 3.1, '#276F73', -4.15, 4.55, 0, side);
  box(0.08, 0.28, 8, '#F8EBD3', -3.97, 0.16, 0, side, false);
  for (const [y, z, h, d] of [
    [1.4, 0, 0.12, 3.2],
    [3.9, 0, 0.12, 3.2],
    [2.65, -1.5, 2.5, 0.12],
    [2.65, 1.5, 2.5, 0.12],
    [2.65, 0, 2.5, 0.07],
    [2.65, 0, 0.07, 3],
  ])
    box(0.34, h, d, '#F8EBD3', -4.15, y, z, side);
  box(0.6, 0.1, 3.5, '#F8EBD3', -3.95, 1.33, 0, side);
  // rug, bed, pillow
  cyl(1.75, 1.75, 0.05, '#F2643D', 0.5, 0.07, 1.3, room, 48);
  cyl(1.4, 1.4, 0.06, '#FFE2B0', 0.5, 0.075, 1.3, room, 48);
  cyl(1.02, 1.02, 0.07, '#1F6F72', 0.5, 0.08, 1.3, room, 48);
  box(2.1, 0.45, 4, '#8C5230', 2.85, 0.32, 1.8);
  box(2, 0.4, 3.85, '#FFF4DF', 2.85, 0.7, 1.8);
  box(2.06, 0.3, 2.5, '#E9A23B', 2.85, 0.84, 2.45);
  for (let i = 0; i < 5; i++)
    box(2.08, 0.04, 0.12, i % 2 ? '#F2643D' : '#1F6F72', 2.85, 0.99, 1.5 + i * 0.46, room, false);
  box(1.4, 0.3, 0.7, '#FFFFFF', 2.85, 1.02, 0.35);
  box(2.1, 1.3, 0.16, '#8C5230', 2.85, 0.75, -0.2);
  // desk
  box(3.9, 0.14, 1.5, '#F0C88C', -1.3, 1.6, -3.1);
  for (const x of [-3.1, 0.5]) for (const z of [-3.7, -2.5]) box(0.14, 1.55, 0.14, '#B97A42', x, 0.78, z);
  box(1, 1, 1.2, '#E8B877', -0.05, 1.02, -3.15);
  for (let i = 0; i < 3; i++) {
    box(0.9, 0.28, 0.04, '#F6D7A3', -0.05, 1.33 - i * 0.32, -2.54);
    box(0.2, 0.05, 0.05, '#8C5230', -0.05, 1.33 - i * 0.32, -2.5);
  }
  // chair
  const chair = new T.Group();
  chair.position.set(-1.7, 0, -1.55);
  chair.rotation.y = 0.5;
  room.add(chair);
  cyl(0.55, 0.55, 0.14, '#F2643D', 0, 0.95, 0, chair);
  box(0.95, 1, 0.12, '#F2643D', 0, 1.62, 0.5, chair);
  cyl(0.06, 0.06, 0.8, '#3B3347', 0, 0.5, 0, chair);
  for (let i = 0; i < 5; i++) {
    const l = box(0.6, 0.07, 0.1, '#3B3347', Math.cos(i * 1.257) * 0.28, 0.12, Math.sin(i * 1.257) * 0.28, chair);
    l.rotation.y = -i * 1.257;
  }
  // monitor: Nirbhor
  const mon = thing('nirbhor', 'Nirbhor, my offline assistant', -1.75, 1.67, -3.35);
  box(1.85, 1.15, 0.1, '#2B2233', 0, 0.98, 0, mon);
  box(0.16, 0.4, 0.1, '#3B3347', 0, 0.28, -0.04, mon);
  box(0.7, 0.06, 0.4, '#3B3347', 0, 0.04, 0, mon);
  const screen = new T.MeshBasicMaterial({
    map: drawn(640, 390, (c) => {
      const bub = (t, x, y, w, col, ink) => {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(x + 22, y);
        c.arcTo(x + w, y, x + w, y + 62, 22);
        c.arcTo(x + w, y + 62, x, y + 62, 22);
        c.arcTo(x, y + 62, x, y, 22);
        c.arcTo(x, y, x + w, y, 22);
        c.fill();
        c.fillStyle = ink;
        c.fillText(t, x + 24, y + 42);
      };
      c.fillStyle = '#0F3D44';
      c.fillRect(0, 0, 640, 390);
      c.fillStyle = '#1F6F72';
      c.fillRect(0, 0, 640, 66);
      c.font = '600 34px Fredoka, sans-serif';
      c.fillStyle = '#fff';
      c.fillText('Nirbhor', 26, 45);
      c.font = '500 28px Fredoka, sans-serif';
      bub('Debit card er annual fee koto?', 190, 96, 426, '#F2643D', '#22100A');
      bub('Prothom bochor free.', 24, 190, 318, '#FFF4DF', '#2B2233');
      bub('40 / 40', 24, 290, 150, '#FFD166', '#2B2233');
    }),
  });
  put(new T.PlaneGeometry(1.73, 1.04), screen, 0, 0.98, 0.056, mon, false);
  box(0.95, 0.05, 0.32, '#FFF4DF', -1.75, 1.7, -2.72);
  box(0.17, 0.06, 0.25, '#FFF4DF', -1.05, 1.7, -2.72);
  // paper that curls and flattens: research
  const desk = thing('research', 'My dewarping research', 0.05, 1.69, -3.02),
    sheet = new T.PlaneGeometry(0.82, 1.06, 24, 24);
  sheet.rotateX(-Math.PI / 2);
  const rest = sheet.attributes.position.array.slice(),
    leaf = put(sheet, mat('#ffffff', { map: tex(TEX.paper), side: T.DoubleSide }), 0, 0.02, 0, desk);
  leaf.rotation.y = 0.28;
  box(0.9, 0.05, 1.14, '#1F6F72', 0, -0.005, 0, desk).rotation.y = 0.28;
  // lamp and tea
  const lamp = new T.Group();
  lamp.position.set(-2.95, 1.67, -3.25);
  room.add(lamp);
  cyl(0.22, 0.25, 0.07, '#FFD166', 0, 0.04, 0, lamp);
  const arm = cyl(0.035, 0.035, 0.85, '#FFD166', 0.06, 0.46, 0, lamp);
  arm.rotation.z = -0.16;
  const shade = cyl(0.1, 0.27, 0.3, '#FFD166', 0.2, 0.92, 0.06, lamp);
  shade.rotation.z = 0.5;
  const bulb = put(
    new T.SphereGeometry(0.09, 16, 12),
    new T.MeshBasicMaterial({ color: '#FFF3C4' }),
    0.27,
    0.8,
    0.06,
    lamp,
    false,
  );
  cyl(0.1, 0.08, 0.17, '#FFFFFF', -2.6, 1.76, -2.68);
  cyl(0.085, 0.085, 0.01, '#B5651D', -2.6, 1.845, -2.68);
  // portrait: about
  const pic = thing('about', 'About me', 0.15, 3.35, -3.95);
  box(1.16, 1.42, 0.09, '#FFD166', 0, 0, 0, pic);
  put(new T.PlaneGeometry(1, 1.25), photo(tex(TEX.face)), 0, 0, 0.05, pic, false);
  // git poster: open source
  const git = thing('open', 'Open source', -1.75, 3.75, -3.97);
  box(1.5, 1, 0.05, '#FFF4DF', 0, 0, 0, git);
  put(
    new T.PlaneGeometry(1.4, 0.9),
    photo(
      drawn(560, 360, (c) => {
        c.fillStyle = '#FFF4DF';
        c.fillRect(0, 0, 560, 360);
        c.lineWidth = 16;
        c.strokeStyle = '#1F6F72';
        c.beginPath();
        c.moveTo(60, 180);
        c.lineTo(500, 180);
        c.stroke();
        c.strokeStyle = '#F2643D';
        c.beginPath();
        c.moveTo(130, 180);
        c.bezierCurveTo(190, 180, 170, 80, 230, 80);
        c.lineTo(330, 80);
        c.bezierCurveTo(390, 80, 370, 180, 430, 180);
        c.stroke();
        for (const [x, y, f] of [
          [60, 180, '#1F6F72'],
          [130, 180, '#1F6F72'],
          [240, 80, '#F2643D'],
          [325, 80, '#F2643D'],
          [430, 180, '#FFD166'],
          [500, 180, '#1F6F72'],
        ]) {
          c.fillStyle = f;
          c.beginPath();
          c.arc(x, y, 25, 0, 7);
          c.fill();
        }
        c.fillStyle = '#2B2233';
        c.font = '600 52px Fredoka, sans-serif';
        c.textAlign = 'center';
        c.fillText('3 merged', 280, 300);
      }),
    ),
    0,
    0,
    0.03,
    git,
    false,
  );
  // low table with kacchi: food
  cyl(0.95, 0.95, 0.12, '#F0C88C', 0.5, 0.62, 1.3, room, 40);
  for (let i = 0; i < 3; i++)
    cyl(0.07, 0.05, 0.56, '#B97A42', 0.5 + Math.cos(i * 2.09) * 0.62, 0.3, 1.3 + Math.sin(i * 2.09) * 0.62);
  const dish = thing('food', 'Food detection', 0.5, 0.69, 1.3);
  cyl(0.62, 0.42, 0.09, '#FFFFFF', 0, 0.05, 0, dish, 40);
  cyl(0.64, 0.64, 0.02, '#F2643D', 0, 0.1, 0, dish, 40);
  cyl(0.56, 0.56, 0.03, '#FFFFFF', 0, 0.11, 0, dish, 40);
  const rice = new T.InstancedMesh(new T.BoxGeometry(0.03, 0.03, 0.11), mat('#ffffff'), 520),
    o = new T.Object3D(),
    shades = ['#F4B445', '#F7CF7C', '#E8872E', '#FFE9B8'].map((c) => new T.Color(c).convertSRGBToLinear());
  for (let i = 0; i < 520; i++) {
    const a = Math.random() * 6.28,
      d = Math.sqrt(Math.random()) * 0.46,
      h = (1 - (d / 0.48) ** 2) * 0.2;
    o.position.set(Math.cos(a) * d, 0.13 + h * (0.75 + Math.random() * 0.3), Math.sin(a) * d);
    o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    o.updateMatrix();
    rice.setMatrixAt(i, o.matrix);
    rice.setColorAt(i, shades[i % 4]);
  }
  rice.castShadow = true;
  dish.add(rice);
  box(0.24, 0.14, 0.18, '#6B3518', 0.06, 0.35, -0.04, dish).rotation.set(0.2, 0.6, 0.1);
  box(0.17, 0.12, 0.15, '#7C3F1D', -0.15, 0.31, 0.13, dish).rotation.set(0.1, 1.2, 0.2);
  put(new T.SphereGeometry(0.1, 18, 14), '#FFFBEF', 0.2, 0.28, 0.2, dish).scale.set(1, 0.8, 1.25);
  const frame = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(1.4, 0.62, 1.4)),
    new T.LineBasicMaterial({ color: '#FFD166' }),
  );
  frame.position.y = 0.3;
  dish.add(frame);
  // shelf with books, plant and toy rickshaw
  box(2.2, 0.1, 0.55, '#F0C88C', 2.6, 3.1, -3.75);
  let bx = 1.65;
  ['#F2643D', '#FFD166', '#1F6F72', '#FFF4DF', '#3B3347', '#E9A23B', '#F2643D'].forEach((c, i) => {
    const w = 0.1 + (i % 3) * 0.035,
      h = 0.55 + ((i * 7) % 4) * 0.07;
    box(w, h, 0.38, c, bx + w / 2, 3.15 + h / 2, -3.78);
    bx += w + 0.015;
  });
  const toy = new T.Group();
  toy.position.set(3.15, 3.15, -3.72);
  toy.scale.setScalar(0.85);
  room.add(toy);
  for (const [x, z] of [
    [-0.2, -0.16],
    [-0.2, 0.16],
    [0.32, 0],
  ]) {
    const w = put(new T.TorusGeometry(0.13, 0.022, 8, 22), '#2B2233', x, 0.14, z, toy);
  }
  box(0.34, 0.16, 0.3, '#D7263D', -0.2, 0.28, 0, toy);
  const hood = put(new T.CylinderGeometry(0.2, 0.2, 0.32, 20, 1, false, 0, Math.PI), '#1F9E7A', -0.24, 0.42, 0, toy);
  hood.rotation.set(Math.PI / 2, 0, 0);
  box(0.4, 0.03, 0.04, '#FFD166', 0.12, 0.22, 0, toy);
  box(0.03, 0.26, 0.04, '#FFD166', 0.3, 0.3, 0, toy);
  box(0.04, 0.03, 0.24, '#2B2233', 0.28, 0.43, 0, toy);
  cyl(0.34, 0.25, 0.5, '#F2643D', 3.4, 0.3, -3.2);
  for (let i = 0; i < 9; i++) {
    const l = put(
      new T.SphereGeometry(0.2, 12, 10),
      i % 2 ? '#2FA36B' : '#23875A',
      3.4 + Math.cos(i * 2.4) * 0.26,
      1 + i * 0.11,
      -3.2 + Math.sin(i * 2.4) * 0.26,
    );
    l.scale.set(0.55, 1.7, 0.3);
    l.rotation.set(0.5 * Math.sin(i), i * 2.4, 0.6);
  }
  // letterbox: contact
  const post = thing('contact', 'Email me', -3.1, 0, 2.6);
  // Flat bottom, straight sides, round top.
  const arch = (w, h) => {
    const a = new T.Shape();
    a.moveTo(-w, 0);
    a.lineTo(w, 0);
    a.lineTo(w, h);
    a.absarc(0, h, w, 0, Math.PI, false);
    a.lineTo(-w, 0);
    return a;
  };
  const solid = (shape, depth) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 28 });
  box(0.16, 1.15, 0.16, '#8C5230', 0, 0.57, 0, post);
  box(0.5, 0.08, 0.7, '#8C5230', 0, 1.14, 0, post);
  put(solid(arch(0.33, 0.32), 1.05), '#D7263D', 0, 1.18, -0.52, post);
  put(solid(arch(0.27, 0.32), 0.01), '#4A0E1B', 0, 1.23, 0.525, post);
  // the door hangs open at the front
  const door = put(solid(arch(0.33, 0.32), 0.05), '#B51C31', 0, 1.18, 0.53, post);
  door.rotation.x = 1.95;
  // letters slide out when you point at the box
  const mail = new T.Group();
  mail.position.set(0, 1.4, 0.45);
  post.add(mail);
  const letter = drawn(256, 168, (c) => {
    c.fillStyle = '#FFF4DF';
    c.fillRect(0, 0, 256, 168);
    c.strokeStyle = '#D9B98C';
    c.lineWidth = 7;
    c.strokeRect(3, 3, 250, 162);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(128, 98);
    c.lineTo(256, 0);
    c.stroke();
    c.fillStyle = '#F2643D';
    c.beginPath();
    c.arc(128, 94, 24, 0, 7);
    c.fill();
  });
  [
    [-0.03, 0.05, 0.12],
    [0.03, -0.02, -0.08],
  ].forEach(([x, y, tilt], i) => {
    const e = put(new T.BoxGeometry(0.44, 0.3, 0.025), mat('#ffffff', { map: letter }), x, y, 0.06 + i * 0.07, mail);
    e.rotation.set(-0.25, 0, tilt);
  });
  // flag
  box(0.05, 0.75, 0.07, '#FFD166', 0.36, 1.8, -0.25, post);
  box(0.05, 0.26, 0.36, '#FFD166', 0.36, 2.05, -0.1, post);
  // standing fan
  cyl(0.34, 0.38, 0.07, '#FFF4DF', 3.35, 0.07, -1.55);
  cyl(0.04, 0.04, 1.9, '#FFF4DF', 3.35, 1, -1.55);
  const head = new T.Group();
  head.position.set(3.3, 2.05, -1.5);
  head.rotation.y = -0.9;
  room.add(head);
  put(new T.TorusGeometry(0.5, 0.03, 10, 36), '#FFF4DF', 0, 0, 0, head);
  put(new T.TorusGeometry(0.27, 0.015, 8, 28), '#FFF4DF', 0, 0, 0.05, head);
  const fan = new T.Group();
  head.add(fan);
  for (let i = 0; i < 4; i++) {
    const b = new T.Group();
    b.rotation.z = i * 1.571;
    fan.add(b);
    box(0.4, 0.2, 0.02, '#2FA3A7', 0.24, 0, 0, b).rotation.x = 0.4;
  }
  cyl(0.09, 0.09, 0.2, '#F2643D', 0, 0, 0, head).rotation.x = Math.PI / 2;
  // light
  const sky = new T.HemisphereLight('#FFF6E6', '#C98A5E', 0.62),
    sun = new T.DirectionalLight('#FFE9C4', 0.62),
    glow = new T.PointLight('#FFC56B', 0, 9, 1.6),
    blue = new T.PointLight('#6FD3D8', 0, 6, 1.8);
  sun.position.set(7, 11, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 40 });
  glow.position.set(-2.6, 2.75, -2.7);
  glow.castShadow = true;
  glow.shadow.bias = -0.004;
  blue.position.set(-1.7, 2.6, -2.2);
  scene.add(sky, sun);
  room.add(glow, blue);
  let night = false,
    mix = 0,
    yaw = Math.PI / 4,
    pitch = 0.56,
    ty = yaw,
    tp = pitch,
    hot = null,
    drag = null,
    zoom = 1,
    aim = new T.Vector3(0, 2, 0);
  const day = new T.Color('#FFF1D6'),
    dark = new T.Color('#5A6BB0'),
    sunDay = new T.Color('#FFE0A8'),
    moon = new T.Color('#7F9BFF');
  const size = () => {
    gl.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    gl.setSize(innerWidth, innerHeight);
  };
  addEventListener('resize', size);
  size();
  const ray = new T.Raycaster(),
    pt = new T.Vector2(),
    tag = document.getElementById('tag'),
    pick = (e) => {
      pt.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      ray.setFromCamera(pt, cam);
      let h = ray.intersectObjects(room.children, true)[0]?.object;
      while (h && !h.userData.id) h = h.parent;
      return h || null;
    };
  const setHot = (h) => {
    hot = h;
    canvas.classList.toggle('hot', !!h);
  };
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, ty, tp, 0];
    canvas.setPointerCapture(e.pointerId);
    setHot(pick(e));
  };
  canvas.onpointermove = (e) => {
    if (!drag) return setHot(pick(e));
    const dx = e.clientX - drag[0],
      dy = e.clientY - drag[1];
    drag[4] = Math.max(drag[4], Math.hypot(dx, dy));
    ty = Math.max(0.08, Math.min(1.49, drag[2] - dx * 0.006));
    tp = Math.max(0.2, Math.min(1.1, drag[3] + dy * 0.004));
  };
  canvas.onpointerup = (e) => {
    const still = drag && drag[4] < 7;
    drag = null;
    const h = pick(e);
    if (still && h) openPanel(h.userData.id);
    if (e.pointerType === 'touch') setHot(null);
  };
  canvas.onpointercancel = () => {
    drag = null;
  };
  canvas.onpointerleave = () => setHot(null);
  for (const h of things) {
    const b = buttons[h.userData.id];
    b.onpointerenter = b.onfocus = () => {
      hot = h;
    };
    b.onpointerleave = b.onblur = () => {
      hot = null;
    };
  }
  const sw = document.getElementById('sw');
  sw.onclick = () => {
    night = !night;
    document.body.classList.toggle('night', night);
    sw.firstChild.textContent = night ? 'Turn on the sun' : 'Turn off the sun';
  };
  const v = new T.Vector3(),
    start = performance.now();
  const tick = (now) => {
    const t = now / 1000,
      intro = reducedMotion ? 1 : 1 - Math.pow(1 - Math.min(1, (now - start) / 1700), 4);
    mix += ((night ? 1 : 0) - mix) * 0.05;
    yaw += (ty + (drag || reducedMotion ? 0 : Math.sin(t * 0.35) * 0.07) - yaw) * 0.08;
    pitch += (tp - pitch) * 0.08;
    sky.color.copy(day).lerp(dark, mix);
    sky.intensity = 0.62 - mix * 0.34;
    sun.color.copy(sunDay).lerp(moon, mix);
    sun.intensity = 0.62 - mix * 0.46;
    glow.intensity = mix * 1.6;
    blue.intensity = mix * 0.5;
    photos.forEach((m) => m.color.setScalar(1 - mix * 0.45));
    bulb.material.color.set(mix > 0.5 ? '#FFF3C4' : '#FFE9B0');
    const a = innerWidth / innerHeight,
      wide = innerWidth > 1000,
      half = Math.max(5.6, 6 / a) * zoom,
      cy = innerWidth < 760 ? 2.1 : 1.6,
      sh = wide ? half * a * 0.13 : 0;
    Object.assign(cam, { left: -half * a - sh, right: half * a - sh, top: half, bottom: -half });
    cam.updateProjectionMatrix();
    cam.position.set(
      Math.sin(yaw) * Math.cos(pitch) * 30,
      Math.sin(pitch) * 30 + cy,
      Math.cos(yaw) * Math.cos(pitch) * 30,
    );
    cam.lookAt(0, cy, 0);
    room.scale.setScalar(0.6 + 0.4 * intro);
    room.rotation.y = (1 - intro) * -1.6;
    if (!reducedMotion) {
      fan.rotation.z = t * 14;
      head.rotation.y = -0.9 + Math.sin(t * 0.6) * 0.45;
    }
    for (const h of things) {
      const u = h.userData;
      u.lift += ((h === hot ? 1 : 0) - u.lift) * 0.14;
      const idle = reducedMotion ? 0 : Math.max(0, Math.sin(t * 1.1 + things.indexOf(h) * 1.05)) ** 12 * 0.05;
      if (u.id === 'contact') mail.position.z = 0.45 + u.lift * 0.28 + idle * 2;
      else if (u.id === 'about' || u.id === 'open') h.rotation.z = (u.lift * 0.07 + idle) * Math.sin(t * 7);
      else h.position.y = u.home + u.lift * 0.16 + idle;
      h.scale.setScalar(1 + u.lift * 0.08);
    }
    const curl = 1 - desk.userData.lift,
      p = sheet.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = rest[i * 3],
        z = rest[i * 3 + 2];
      p.array[i * 3 + 1] =
        curl * (0.1 + Math.sin(x * 6.5 + z * 1.6 + t * 0.6) * 0.085 + Math.sin(z * 4.5 - x * 2) * 0.05);
    }
    p.needsUpdate = true;
    sheet.computeVertexNormals();
    frame.rotation.y = Math.sin(t) * 0.04;
    frame.material.color.set(Math.sin(t * 4) > -0.7 ? '#FFD166' : '#F2643D');
    if (hot && !drag) {
      hot.getWorldPosition(v);
      v.y += hot.userData.id === 'contact' ? 2.3 : hot.userData.id === 'nirbhor' ? 1.9 : 1;
      v.project(cam);
      tag.textContent = hot.userData.label;
      tag.style.transform = `translate(calc(${((v.x + 1) / 2) * innerWidth}px - 50%),${((1 - v.y) / 2) * innerHeight}px)`;
      tag.style.opacity = 1;
    } else tag.style.opacity = 0;
    gl.render(scene, cam);
    requestAnimationFrame(tick);
  };
  document.fonts
    .load('600 30px Fredoka')
    .catch(() => {})
    .then(() => requestAnimationFrame(tick));
}
