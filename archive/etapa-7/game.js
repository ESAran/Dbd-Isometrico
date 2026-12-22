
'use strict';

const server = typeof document === 'undefined';
const network = !server && location.pathname === '/sala';
const humans = new Set();
const controlled = actor => server ? humans.has(actor) : actor === player;
const canvas = !server && document.querySelector('#game');
const ctx = canvas && canvas.getContext('2d', { alpha: false });
const scene = { width: 1120, height: 560, originX: 560, originY: 312, tileX: 42, tileY: 21 };
const sector = { width: 12, depth: 9, columns: 4, rows: 4 };
const yard = { width: sector.width * sector.columns, depth: sector.depth * sector.rows };
function createCharacter(role, name, spawn, look) {
  return { role, name, spawn, initialLook: look, ...spawn, look: { ...look }, radius: 0.22,
    stride: 0, moving: false, lift: 0, vault: null, state: 'free', waypoint: null, nextPlan: 0, safeFor: 0,
    intent: null, repairing: null, vaultCooldown: 0 };
}

const survivors = [
  createCharacter('survivor', 'S1', { x: 9.05, y: 24.84 }, { x: -0.36, y: 0.93 }),
  createCharacter('survivor', 'S2', { x: 38.73, y: 29.30 }, { x: 1, y: 0 }),
  createCharacter('survivor', 'S3', { x: 6.40, y: 6.37 }, { x: 1, y: 0 }),
  createCharacter('survivor', 'S4', { x: 39.64, y: 5.94 }, { x: -0.80, y: 0.6 }),
];
const killer = createCharacter('killer', 'Assassino', { x: 24.52, y: 23.32 }, { x: -0.9, y: 0.44 });
const characters = [killer, ...survivors];
let player = survivors[0];
const camera = { x: player.x, y: player.y };
const round = { active: false, winner: '', mode: 'survivor', carrying: null,
  pause: 0, nextOrders: 0, nextHunt: 0, quarry: null, time: 0, captures: 0, rescues: 0 };
const pointer = { active: false, x: 0, y: 0 };
const keys = new Set();
const movementKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);

function horizontalWall(x, end, y, kind = 'wall') {
  return { x, y, w: end - x, d: 0.24, kind };
}

function verticalWall(x, y, end, kind = 'wall') {
  return { x, y, w: 0.24, d: end - y, kind };
}

const h = horizontalWall;
const v = verticalWall;
const buildings = [
  { name: 'Galpão', x: 17.8, y: 11.4, w: 11.6, d: 9.4, floor: 'concrete' },
  { name: 'Cabana', x: 6.7, y: 26.4, w: 6.55, d: 5.6, floor: 'wood' },
];
const wallRuns = [
  h(0, 48, 0, 'fence'), h(0, 48, 35.76, 'fence'),
  v(0, 0, 13, 'fence'), v(0, 15.4, 36, 'fence'), v(47.76, 0, 22.1, 'fence'), v(47.76, 24.5, 36, 'fence'),
  // Galpão de um piso com entradas desencontradas e um corredor interno aberto.
  h(17.8, 21.8, 11.4), h(23.8, 29.4, 11.4), v(17.8, 11.4, 14.2), v(17.8, 16.25, 20.8),
  v(29.16, 11.4, 13.65), v(29.16, 13.65, 15.25, 'window'), v(29.16, 15.25, 20.8),
  h(17.8, 19.1, 20.56), h(19.1, 20.7, 20.56, 'window'), h(20.7, 24, 20.56), h(26.12, 29.4, 20.56),
  h(21.4, 25.6, 14.65), v(25.36, 14.65, 16.3),
  // Cabana comprida com janela lateral e duas saídas em pontas diferentes.
  h(6.7, 7.65, 26.4, 'shed'), h(9.65, 13.25, 26.4, 'shed'),
  v(6.7, 26.4, 28.15, 'shed'), v(6.7, 28.15, 29.72, 'window'), v(6.7, 29.72, 32, 'shed'),
  v(13.01, 26.4, 32, 'shed'), h(6.7, 11.15, 31.76, 'shed'), h(8.45, 10.4, 29.95, 'shed'),
  // Coberturas baixas em pares, com saídas por volta das pontas.
  h(3.2, 7.42, 3.33), v(3.2, 3.33, 5.72), v(8.7, 5.0, 7.1),
  h(13.9, 18.6, 5.25), v(17.55, 2.75, 5.25), h(25.75, 30.8, 6.65),
  // Máquinas: o pallet fecha o corredor sul. A janela corta a volta pelo lado oeste.
  v(36.9, 3.2, 5.0), v(36.9, 5.0, 6.8, 'window'), v(36.9, 6.8, 10.15),
  h(37.14, 39.1, 9.91), h(41.1, 43.4, 9.91), v(43.16, 9.91, 12.3), h(41.2, 46.2, 4.6),
  h(2.9, 7.8, 11.18), v(7.57, 11.42, 14.25), h(9.15, 13.85, 16.1),
  v(33.3, 10.9, 15.1), h(34.9, 40.08, 14.86), v(39.84, 14.86, 18.3),
  // Ruínas: a passagem do pallet é leste-oeste, com a janela no braço sul.
  h(4.5, 9.1, 20.18), v(4.5, 20.42, 21.42), v(4.5, 23.32, 25.4),
  h(4.74, 5.52, 25.16), h(5.52, 7.27, 25.16, 'window'), h(7.27, 8.38, 25.16), h(11.6, 15.95, 23.25),
  h(29.7, 34.2, 23.7), v(34.2, 23.7, 26.45), v(42.65, 18.6, 22.48), h(42.89, 45.8, 18.6),
  v(15.8, 27.05, 31.1), h(16.04, 19.95, 30.86), h(22.25, 27.45, 29.08),
  h(33.8, 37.7, 31.94), v(37.46, 31.94, 34.5),
  v(42.6, 28.48, 29.38), v(42.6, 29.38, 31.0, 'window'), v(42.6, 31.0, 32.6), h(42.84, 45.35, 32.36),
];
const windows = wallRuns.filter(wall => wall.kind === 'window');
windows.forEach((window, index) => { window.number = index + 1; });
const pallets = [
  { area: 'Galpão', standing: { x: 24.05, y: 20.78, w: 0.22, d: 0.60 }, fallen: h(24, 26.12, 20.56) },
  { area: 'Cabana', standing: { x: 11.23, y: 31.95, w: 0.22, d: 0.56 }, fallen: h(11.15, 13.01, 31.76) },
  { area: 'Máquinas', standing: { x: 39.17, y: 10.10, w: 0.22, d: 0.58 }, fallen: h(39.1, 41.1, 9.91) },
  { area: 'Ruínas', standing: { x: 4.72, y: 21.48, w: 0.58, d: 0.22 }, fallen: v(4.5, 21.42, 23.32) },
].map(({ area, standing, fallen }, index) => ({ ...standing, area, standing, fallen, number: index + 1, kind: 'pallet', state: 'standing' }));

const generators = [
  { x: 6.80, y: 6.00 }, { x: 38.55, y: 6.15 }, { x: 24.12, y: 17.40 },
  { x: 3.70, y: 29.70 }, { x: 39.30, y: 29.00 },
].map((position, index) => ({ ...position, w: 0.76, d: 0.61, kind: 'generator', number: index + 1, progress: 0 }));
const gates = [
  { x: 0, y: 13.0, w: 0.24, d: 2.4, control: { x: 0.71, y: 14.20 } },
  { x: 47.76, y: 22.1, w: 0.24, d: 2.4, control: { x: 47.29, y: 23.30 } },
].map((position, index) => ({ ...position, kind: 'gate', number: index + 1, open: false, progress: 0 }));
const hooks = [
  [10.65, 13.0], [32.4, 12.24], [20.8, 23.1], [14.95, 29.9], [41.65, 28.2], [28.5, 5.5],
].map(([x, y]) => ({ x, y, approach: { x: x - 0.47, y: y + 0.12 }, w: 0.24, d: 0.24, kind: 'hook', victim: null }));
const repairSeconds = 36;
const movementScale = 0.8;
const walkSpeed = 2.6 * movementScale;
const runSpeed = 4.2 * movementScale;
const survivorSpeedMultiplier = 1.05;
const survivorWalkSpeed = walkSpeed * survivorSpeedMultiplier;
const survivorRunSpeed = runSpeed * survivorSpeedMultiplier;
const killerSpeedMultiplier = 1.25;
const gateSeconds = 6;
const palletBreakSeconds = 1.15;

const props = [
  ...generators, ...gates, ...hooks,
  ...pallets,
  ...[
    [5.32, 16.9, 1.4, 0.84], [8.64, 18.9, 1.1, 1.4], [15.5, 9.5, 1.6, 0.83],
    [20.6, 12.55, 1.42, 0.75], [26.45, 18.75, 1.2, 0.75], [42.1, 10.4, 1.5, 0.84],
    [30.6, 19.5, 1.4, 0.85], [36.5, 19.65, 1.25, 0.84], [44.9, 26.75, 1.4, 0.7],
    [10.85, 27.7, 0.98, 0.7], [19.2, 26.35, 1.6, 0.84], [20.7, 33.0, 1.25, 1.10],
    [30.15, 28.15, 1.2, 1.2], [32.0, 32.9, 1.35, 0.82], [44.0, 31.0, 1.28, 0.71],
  ].map(([x, y, w, d]) => ({ x, y, w, d, kind: 'crate' })),
];

function splitWall(wall) {
  if (wall.kind === 'window') return [wall];
  const alongX = wall.w > wall.d;
  const count = Math.ceil((alongX ? wall.w : wall.d) / 0.45);
  const stepX = alongX ? wall.w / count : 0;
  const stepY = alongX ? 0 : wall.d / count;
  return Array.from({ length: count }, (_, index) => ({
    x: wall.x + index * stepX, y: wall.y + index * stepY,
    w: stepX || wall.w, d: stepY || wall.d, kind: wall.kind,
  }));
}

const walls = wallRuns.flatMap(splitWall);
const obstacles = [...wallRuns, ...props];
const objects = [...walls, ...props];
const visionWalls = [...wallRuns.filter(wall => wall.kind !== 'window'), ...gates];

const visionRangeMultiplier = 1.15;
const visionProfiles = {
  survivor: { halfAngle: 56 * Math.PI / 180, range: 5.25 * visionRangeMultiplier },
  killer: { halfAngle: 81 * Math.PI / 180, range: 6.85 * visionRangeMultiplier },
};
const nearbySightRange = 1.45 * visionRangeMultiplier;
const sightSamples = Array.from({ length: 144 }, (_, index) => -Math.PI + 2 * Math.PI * index / 144);
const characterColors = {
  survivor: { coat: '#376e65', shoulders: '#62a78f', head: '#3c4339', face: '#d0ae87' },
  killer: { coat: '#633e42', shoulders: '#ac6c63', head: '#2e2b2d', face: '#c4b3a0' },
};

function project(x, y, height = 0) {
  const dx = x - camera.x;
  const dy = y - camera.y;
  return { x: scene.originX + (dx - dy) * scene.tileX, y: scene.originY + (dx + dy) * scene.tileY - height };
}

function unprojectVector(x, y) {
  const horizontal = x / scene.tileX;
  const vertical = y / scene.tileY;
  return { x: (vertical + horizontal) / 2, y: (vertical - horizontal) / 2 };
}

function movementDistance(dx, dy) {
  const screenX = (dx - dy) * scene.tileX;
  const screenY = (dx + dy) * scene.tileY;
  return Math.hypot(screenX, screenY) / (Math.SQRT2 * scene.tileY);
}

function intersectWall(x, y, dx, dy, wall) {
  let near = 0;
  let far = Infinity;
  for (const [origin, direction, min, max] of [
    [x, dx, wall.x, wall.x + wall.w], [y, dy, wall.y, wall.y + wall.d],
  ]) {
    if (Math.abs(direction) < 1e-8) {
      if (origin < min || origin > max) return Infinity;
      continue;
    }
    const first = (min - origin) / direction;
    const second = (max - origin) / direction;
    near = Math.max(near, Math.min(first, second));
    far = Math.min(far, Math.max(first, second));
    if (far < near) return Infinity;
  }
  return near;
}

function rayLength(dx, dy, limit, occluders = visionWalls) {
  const xEdge = dx < 0 ? -player.x : yard.width - player.x;
  const yEdge = dy < 0 ? -player.y : yard.depth - player.y;
  const edgeX = Math.abs(dx) < 1e-8 ? Infinity : xEdge / dx;
  const edgeY = Math.abs(dy) < 1e-8 ? Infinity : yEdge / dy;
  let distance = Math.min(limit, edgeX, edgeY);
  for (const wall of occluders) {
    if (!wall.open) distance = Math.min(distance, intersectWall(player.x, player.y, dx, dy, wall));
  }
  return distance;
}

function angleOffset(angle, facing) {
  return Math.atan2(Math.sin(angle - facing), Math.cos(angle - facing));
}

function sightRangeAt(offset, profile) {
  return Math.abs(offset) <= profile.halfAngle ? profile.range : nearbySightRange;
}

function sightBoundary(facing, profile, occluders) {
  const offsets = [...sightSamples];
  const edgeOffset = 0.0001;
  for (const edge of [-profile.halfAngle, profile.halfAngle]) {
    offsets.push(edge - edgeOffset, edge + edgeOffset);
  }
  // Sample both sides of each corner so close and distant shadows follow the wall edge.
  for (const { x, y, w, d } of occluders) {
    for (const [cornerX, cornerY] of [[x, y], [x + w, y], [x, y + d], [x + w, y + d]]) {
      const angle = Math.atan2(cornerY - player.y, cornerX - player.x);
      offsets.push(angleOffset(angle - edgeOffset, facing), angleOffset(angle + edgeOffset, facing));
    }
  }
  offsets.sort((a, b) => a - b);
  return offsets.map(offset => {
    const dx = Math.cos(facing + offset);
    const dy = Math.sin(facing + offset);
    const distance = rayLength(dx, dy, sightRangeAt(offset, profile), occluders);
    return project(player.x + dx * distance, player.y + dy * distance);
  });
}

function canSee(character, facing, profile, occluders) {
  const dx = character.x - player.x;
  const dy = character.y - player.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 1e-8) return true;
  const limit = sightRangeAt(angleOffset(Math.atan2(dy, dx), facing), profile);
  return distance <= limit && rayLength(dx / distance, dy / distance, limit, occluders) >= distance - 1e-8;
}

function polygon(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  ctx.fill();
}

function line(from, to, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
}

function quad(x, y, w, d, color, z = 0) {
  polygon([project(x, y, z), project(x + w, y, z), project(x + w, y + d, z), project(x, y + d, z)], color);
}

function prism({ x, y, w, d }, height, colors, base = 0) {
  const z = base + height;
  polygon([project(x, y + d, base), project(x + w, y + d, base), project(x + w, y + d, z), project(x, y + d, z)], colors[1]);
  polygon([project(x + w, y, base), project(x + w, y + d, base), project(x + w, y + d, z), project(x + w, y, z)], colors[2]);
  quad(x, y, w, d, colors[0], z);
}

function hash(x, y) {
  return ((Math.imul(x + 17, 73856093) ^ Math.imul(y + 31, 19349663)) >>> 0) % 997 / 997;
}

function viewportBounds() {
  const worldCorners = [[0, 0], [scene.width, 0], [0, scene.height], [scene.width, scene.height]]
    .map(([x, y]) => unprojectVector(x - scene.originX, y - scene.originY));
  return {
    left: camera.x + Math.min(...worldCorners.map(point => point.x)) - 2,
    right: camera.x + Math.max(...worldCorners.map(point => point.x)) + 2,
    top: camera.y + Math.min(...worldCorners.map(point => point.y)) - 2,
    bottom: camera.y + Math.max(...worldCorners.map(point => point.y)) + 2,
  };
}

function onScreen({ x, y, w = 0, d = 0 }, bounds) {
  return x + w >= bounds.left && x <= bounds.right && y + d >= bounds.top && y <= bounds.bottom;
}

const pathRows = new Set([10, 22, 31]);
const pathColumns = new Set([9, 15, 31, 40]);
const floorColors = {
  yard: ['#627063', '#606d5f', '#687467', '#5d695d'],
  path: ['#7a8279', '#798176', '#7f867a', '#758073'],
  concrete: ['#888981', '#82847b', '#8b8a80', '#86897f'],
  wood: ['#85765f', '#8c7e65', '#80725d', '#8b7a62'],
};

function buildFloorTile(material, color, variant) {
  const tile = document.createElement('canvas');
  tile.width = scene.tileX * 2;
  tile.height = scene.tileY * 2;
  const paint = tile.getContext('2d');
  const local = (u, v) => ({ x: scene.tileX * (1 + u - v), y: scene.tileY * (u + v) });
  const stroke = (a, b, tint, width = 1) => {
    paint.beginPath();
    paint.moveTo(a.x, a.y);
    paint.lineTo(b.x, b.y);
    paint.strokeStyle = tint;
    paint.lineWidth = width;
    paint.stroke();
  };
  paint.beginPath();
  paint.moveTo(scene.tileX, 0);
  paint.lineTo(tile.width, scene.tileY);
  paint.lineTo(scene.tileX, tile.height);
  paint.lineTo(0, scene.tileY);
  paint.closePath();
  paint.fillStyle = color;
  paint.fill();
  paint.clip();
  if (material === 'wood') {
    for (const plank of [0.23, 0.49, 0.76]) {
      stroke(local(0, plank), local(1, plank), '#493e3269');
      stroke(local(0, plank + 0.035), local(1, plank + 0.035), '#dbbd854a');
    }
  }
  for (let i = 0; i < 16; i++) {
    const u = hash(i + variant * 7, 13);
    const v = hash(17, i + variant * 9);
    const lift = material === 'wood' ? 0 : (i % 3 - 1) * 0.03;
    stroke(local(u, v), local(u + (material === 'wood' ? 0.28 : 0.07), v + lift),
      i % 3 === 0 ? '#ead8ad38' : '#27393039');
  }
  if (material === 'path') {
    stroke(local(0.08, 0.78), local(0.91, 0.78), '#c7ae724c', 1.3);
  }
  stroke(local(0, 1), local(1, 1), '#26362c75', 1.4);
  stroke(local(1, 0), local(1, 1), '#26362c75', 1.4);
  return tile;
}

const floorTiles = !server && Object.fromEntries(Object.entries(floorColors).map(([material, colors]) =>
  [material, colors.map((color, variant) => buildFloorTile(material, color, variant))]));

function drawGround(bounds) {
  ctx.fillStyle = '#202a2b';
  ctx.fillRect(0, 0, scene.width, scene.height);
  prism({ x: 0, y: 0, w: yard.width, d: yard.depth }, 12, ['#474d4b', '#303735', '#242e2e'], -12);

  for (let y = Math.max(0, Math.floor(bounds.top)); y < Math.min(yard.depth, bounds.bottom); y++) {
    for (let x = Math.max(0, Math.floor(bounds.left)); x < Math.min(yard.width, bounds.right); x++) {
      const building = buildings.find(site => x + 0.5 > site.x && x + 0.5 < site.x + site.w && y + 0.5 > site.y && y + 0.5 < site.y + site.d);
      const path = pathRows.has(y) || pathColumns.has(x);
      const material = building?.floor || (path ? 'path' : 'yard');
      const tiles = floorTiles[material];
      const tile = tiles[Math.floor(hash(x, y) * tiles.length)];
      const origin = project(x, y);
      ctx.drawImage(tile, origin.x - scene.tileX, origin.y);
    }
  }

  for (const wall of wallRuns) {
    if (onScreen(wall, bounds)) quad(wall.x, wall.y, wall.w + 0.13, wall.d + 0.15, '#1b25265b');
  }
}

function drawWallPanel(object, height, colors) {
  prism(object, height, colors);
  const { x, y, w, d } = object;
  const at = (part, z) => w > d ? project(x + w * part, y + d, z) : project(x + w, y + d * part, z);
  line(at(0, 5), at(1, 5), '#243d39a0', 1.25);
  line(at(0, height - 4), at(1, height - 4), '#c4c5aa75', 1);
  if (object.kind === 'shed') {
    line(at(0, 12), at(1, 12), '#4a4139a0');
    line(at(0, 22), at(1, 22), '#4a4139a0');
  } else {
    const shift = hash(Math.round(x * 8), Math.round(y * 8));
    line(at(shift, 5), at(shift, 12 + shift * 5), '#344d4690');
  }
}

function drawObject(object) {
  const { x, y, w, d, kind } = object;
  const wallColors = ['#a3aba4', '#76847f', '#62726e'];
  if (kind === 'wall') {
    drawWallPanel(object, 36, wallColors);
    return;
  }
  if (kind === 'shed' || kind === 'fence') {
    const colors = kind === 'shed' ? ['#b1a58d', '#81796b', '#6f685b'] : ['#929e94', '#5c6c66', '#4a5a55'];
    drawWallPanel(object, kind === 'shed' ? 33 : 26, colors);
    return;
  }
  if (kind === 'window') {
    const frame = ['#ace7e8', '#73c1cb', '#4b919b'];
    prism(object, 10, wallColors);
    if (w > d) {
      prism({ x, y, w: 0.09, d }, 26, frame, 10);
      prism({ x: x + w - 0.09, y, w: 0.09, d }, 26, frame, 10);
    } else {
      prism({ x, y, w, d: 0.09 }, 26, frame, 10);
      prism({ x, y: y + d - 0.09, w, d: 0.09 }, 26, frame, 10);
    }
    prism(object, 4, frame, 32);
    prism(object, 2, frame, 10);
    return;
  }
  if (kind === 'generator') {
    quad(x + 0.08, y + 0.055, w + 0.07, d + 0.09, '#2129279e');
    prism(object, 14, ['#68716c', '#343e3c', '#283231']);
    const powered = object.progress === 1;
    const cover = powered ? ['#8bb88a', '#557f58', '#3e6143'] : ['#db7951', '#ac563e', '#804331'];
    prism({ x: x + 0.07, y: y + 0.045, w: w - 0.14, d: d - 0.09 }, 12, cover, 14);
    prism({ x: x + 0.23, y: y + 0.17, w: 0.13, d: 0.11 }, 2, ['#e8dfab', '#938761', '#755a48'], 26);
    line(project(x + w, y + d * 0.7, 6), project(x + w + 0.29, y + d + 0.19), '#272e2b', 2);
    if (object.progress > 0 && !powered) {
      const meter = project(x + w / 2, y + d / 2, 34);
      line({ x: meter.x - 13, y: meter.y }, { x: meter.x + 13, y: meter.y }, '#25302b', 4);
      line({ x: meter.x - 13, y: meter.y }, { x: meter.x - 13 + 26 * object.progress, y: meter.y }, '#bae0a9', 3);
    }
    return;
  }
  if (kind === 'gate') {
    const colors = ['#bec9c4', '#788e8b', '#576d6d'];
    prism({ x: x - 0.08, y, w: w + 0.16, d: 0.25 }, 49, colors);
    prism({ x: x - 0.08, y: y + d - 0.25, w: w + 0.16, d: 0.25 }, 49, colors);
    prism({ x, y, w, d }, 6, colors, 45);
    if (!object.open) {
      const height = 39 * object.progress;
      prism(object, 39 - height, ['#9baca6', '#596f6b', '#485e5f'], height);
      for (let index = 1; index < 8; index++) {
        const joint = y + d * index / 8;
        line(project(x + w, joint, height + 1), project(x + w, joint, 39), '#9eafaa', 1.4);
      }
    }
    const control = object.control;
    prism({ x: control.x - 0.11, y: control.y - 0.11, w: 0.22, d: 0.22 }, 16, colors);
    const light = object.open ? '#b5f3ba' : portalsReady() ? '#f5cf82' : '#e98376';
    const lamp = project(control.x, control.y, 17);
    dot(lamp.x, lamp.y, 3, light);
    if (object.progress > 0 && !object.open) {
      const meter = project(control.x, control.y, 27);
      line({ x: meter.x - 13, y: meter.y }, { x: meter.x + 13, y: meter.y }, '#24332c', 4);
      line({ x: meter.x - 13, y: meter.y }, { x: meter.x - 13 + 26 * object.progress, y: meter.y }, '#e9c983', 3);
    }
    return;
  }
  if (kind === 'hook') {
    prism(object, 4, ['#987b79', '#745956', '#5b4c4c']);
    const color = object.victim ? '#e6a09a' : '#bd7c78';
    const top = project(x + w / 2, y + d / 2, 38);
    line(project(x + w / 2, y + d / 2, 4), top, color, 3.5);
    line(top, project(x - 0.15, y + d / 2, 38), color, 3);
    line(project(x - 0.15, y + d / 2, 38), project(x - 0.15, y + d / 2, 31), color, 2.5);
    return;
  }
  if (kind === 'pallet') {
    const wood = ['#edb776', '#b47743', '#825430'];
    if (object.state === 'broken') {
      quad(x + 0.02, y + 0.02, w * 0.27, d * 0.58, '#976c4c');
      quad(x + w * 0.64, y + d * 0.38, w * 0.23, d * 0.52, '#8a6246');
      return;
    }
    quad(x + 0.05, y, w + 0.11, d + 0.11, '#2229228f');
    const horizontal = object.fallen.w > object.fallen.d;
    if (object.state === 'down') {
      prism(object, 5, wood);
      for (let slat = 1; slat < 8; slat++) {
        if (horizontal) {
          const seam = x + w * slat / 8;
          line(project(seam, y, 5), project(seam, y + d, 5), '#69482d', 1.4);
        } else {
          const seam = y + d * slat / 8;
          line(project(x, seam, 5), project(x + w, seam, 5), '#69482d', 1.4);
        }
      }
      if (killer.breaking?.pallet === object) {
        const hit = killer.breaking.elapsed / palletBreakSeconds;
        const center = project(x + w / 2, y + d / 2, 7);
        for (let i = 0; i < 4; i++) {
          const toss = Math.sin(Math.PI * hit) * 13;
          const chip = { x: center.x + (i - 1.5) * toss, y: center.y - toss * (1 + (i % 2) * 0.5) };
          line(chip, { x: chip.x + 3, y: chip.y + 2 }, '#ffd291', 1.5);
        }
      }
    } else {
      prism({ x, y, w, d }, 5, wood, 2);
      for (let slat = 0; slat < 4; slat++) {
        const board = horizontal
          ? { x: x + 0.025, y: y + slat * d / 4, w: w - 0.05, d: d / 4 - 0.014 }
          : { x: x + slat * w / 4, y: y + 0.025, w: w / 4 - 0.014, d: d - 0.05 };
        prism(board, 23, wood, 2);
      }
    }
    return;
  }
  prism(object, 15, ['#8a816d', '#6a6857', '#55594c']);
  line(project(x, y + d * 0.5, 15), project(x + w, y + d * 0.5, 15), '#5d574a', 1);
}

function dot(x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function screenLook(character, foot) {
  const aim = project(character.x + character.look.x, character.y + character.look.y);
  const distance = Math.hypot(aim.x - foot.x, aim.y - foot.y);
  return { dx: (aim.x - foot.x) / distance, dy: (aim.y - foot.y) / distance };
}

function drawCharacter(character, role) {
  const groundPoint = project(character.x, character.y);
  const { dx, dy } = screenLook(character, groundPoint);
  const foot = { x: groundPoint.x, y: groundPoint.y - (character.lift || 0) };
  const step = character.moving ? Math.sin(character.stride) * 4 : 0;
  const labor = character === player ? player.repair || player.opening : character.repairing;
  const strike = character === killer && killer.breaking;
  const tuck = character.vault ? Math.sin(Math.PI * character.vault.elapsed / character.vault.duration) : 0;
  const heavy = role === 'killer';
  const bob = Math.abs(step) * 0.28 - (labor ? 4 : 0);
  const colors = characterColors[role];

  ctx.fillStyle = '#121b1aa1';
  ctx.beginPath();
  ctx.ellipse(groundPoint.x, groundPoint.y, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = 'round';
  line({ x: foot.x - 3.4, y: foot.y - 10 - bob }, { x: foot.x - 4 + dx * (step + 7 * tuck), y: foot.y - 1 + dy * step - 4 * tuck }, '#24352f', heavy ? 5.5 : 4.5);
  line({ x: foot.x + 3.4, y: foot.y - 10 - bob }, { x: foot.x + 4 - dx * (step - 3 * tuck), y: foot.y - 1 - dy * step - 5 * tuck }, '#3b4d42', heavy ? 5.5 : 4.5);
  const toward = labor ? 3.5 : tuck * 5;
  const shoulders = { x: foot.x + dx * toward, y: foot.y - (heavy ? 22 : 20) - bob };
  const arm = labor ? 3 + 2 * Math.sin(round.time * 15) : strike ? 7 + 6 * Math.sin(strike.elapsed * 10) : step;
  line(shoulders, { x: shoulders.x + dx * (5 + arm), y: shoulders.y + 7 + dy * arm }, colors.shoulders, heavy ? 4.8 : 3.8);
  line({ x: foot.x, y: foot.y - 10 - bob }, shoulders, colors.coat, heavy ? 15 : 11.5);
  line({ x: shoulders.x - (heavy ? 6 : 4), y: shoulders.y }, { x: shoulders.x + (heavy ? 6 : 4), y: shoulders.y }, colors.shoulders, heavy ? 5.5 : 4.5);
  if (heavy) line({ x: shoulders.x - dx * 5, y: shoulders.y + 3 }, { x: foot.x - dx * 1.8, y: foot.y - 9 - bob }, '#bc8b68', 1.6);
  else line({ x: shoulders.x - dx * 4, y: shoulders.y + 2.5 }, { x: foot.x - dx * 3, y: foot.y - 12 - bob }, '#6e9387', 3);
  dot(shoulders.x + dx * 1.5, shoulders.y - 6, heavy ? 5.6 : 4.6, colors.head);
  dot(shoulders.x + dx * 3.2, shoulders.y - 5 + dy, heavy ? 3.3 : 2.5, colors.face);
  ctx.lineCap = 'butt';
}

function shadeOutsideSight(boundary) {
  ctx.beginPath();
  ctx.rect(0, 0, scene.width, scene.height);
  ctx.moveTo(boundary[0].x, boundary[0].y);
  for (const point of boundary) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  ctx.fillStyle = '#16212c94';
  ctx.fill('evenodd');
}

function drawAimGuide() {
  const foot = project(player.x, player.y);
  const { dx, dy } = screenLook(player, foot);
  const facing = Math.atan2(player.look.y, player.look.x);
  const directionX = Math.cos(facing);
  const directionY = Math.sin(facing);
  const openDistance = rayLength(directionX, directionY, 1.5);
  const end = project(player.x + directionX * openDistance, player.y + directionY * openDistance);
  const length = Math.min(32, Math.hypot(end.x - foot.x, end.y - foot.y));
  ctx.strokeStyle = '#c9f5daba';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(foot.x, foot.y, 11, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (length > 13) {
    line({ x: foot.x + dx * 13, y: foot.y + dy * 13 }, { x: foot.x + dx * length, y: foot.y + dy * length }, '#bbf7c9', 2);
  }
}

function overlapsBox(x, y, box) {
  const dx = x - Math.max(box.x, Math.min(x, box.x + box.w));
  const dy = y - Math.max(box.y, Math.min(y, box.y + box.d));
  return dx * dx + dy * dy < player.radius * player.radius;
}

const collisionBuckets = new Map();
const bucketSize = 6;
const bucketColumns = Math.ceil(yard.width / bucketSize);

function blocked(x, y) {
  const r = player.radius;
  if (x < r || y < r || x > yard.width - r || y > yard.depth - r) return true;
  const bucket = Math.floor(y / bucketSize) * bucketColumns + Math.floor(x / bucketSize);
  return collisionBuckets.get(bucket)?.some(box => overlapsBox(x, y, box)) || false;
}

function moveOnGround(character, nextX, nextY) {
  const { x, y } = character;
  if (!blocked(nextX, character.y)) character.x = nextX;
  if (!blocked(character.x, nextY)) character.y = nextY;
  character.moving = character.x !== x || character.y !== y;
}

function barrierEnds(barrier) {
  const axis = barrier.w > barrier.d ? 'y' : 'x';
  const tangent = axis === 'y' ? 'x' : 'y';
  const length = axis === 'y' ? barrier.w : barrier.d;
  const depth = axis === 'y' ? barrier.d : barrier.w;
  const middle = barrier[tangent] + length / 2;
  return {
    axis, tangent, middle, length,
    center: barrier[axis] + depth / 2,
    points: [barrier[axis] - 0.38, barrier[axis] + depth + 0.38]
      .map(normal => ({ [axis]: normal, [tangent]: middle })),
  };
}

function crossingFrom(character, barrier) {
  const { axis, tangent, middle, length, center, points } = barrierEnds(barrier);
  const side = character[axis] < center ? 0 : 1;
  if (Math.abs(character[tangent] - middle) > length / 2 - 0.10 || Math.abs(character[axis] - points[side][axis]) > 0.55) return null;
  const target = points[1 - side];
  return blocked(target.x, target.y) ? null : { ...target, axis };
}

function usableWindow() {
  for (const window of windows) {
    const target = crossingFrom(player, window);
    if (target) return target;
  }
  return null;
}

function clearanceForPallet(pallet) {
  return characters.every(character => character.state !== 'free' || !overlapsBox(character.x, character.y, pallet.fallen));
}

function repairedCount() {
  return generators.filter(generator => generator.progress === 1).length;
}

function portalsReady() {
  return repairedCount() === generators.length;
}

function canReach(actor, target, range) {
  const dx = target.x + (target.w || 0) / 2 - actor.x;
  const dy = target.y + (target.d || 0) / 2 - actor.y;
  const distance = Math.hypot(dx, dy);
  if (distance > range) return false;
  if (distance < 1e-8) return true;
  const reaches = obstacle => intersectWall(actor.x, actor.y, dx / distance, dy / distance, obstacle) > distance;
  return wallRuns.every(reaches) && pallets.every(pallet => pallet.state !== 'down' || reaches(pallet));
}

function roundAction() {
  if (!round.active) return null;
  if (player.role === 'killer') {
    if (round.carrying) {
      const hook = hooks.find(station => !station.victim && canReach(player, station, 0.95));
      return hook ? { type: 'hook', target: hook, text: 'E · Colocar no gancho' } : { text: 'Leve o sobrevivente a um gancho livre' };
    }
    const survivor = survivors.find(candidate => candidate.state === 'free' && candidate.safeFor === 0 && canReach(player, candidate, 0.73));
    return survivor ? { type: 'capture', target: survivor, text: 'E · Capturar sobrevivente' } : null;
  }

  if (player.repair) return { type: 'pauseRepair', text: 'Reparando gerador ' + player.repair.number + ' · E pausa' };
  if (player.opening) return { type: 'pauseGate', text: 'Abrindo portão ' + player.opening.number + ' · E pausa' };
  const hook = hooks.find(station => station.victim && canReach(player, station, 0.95));
  if (hook) return { type: 'rescue', target: hook, text: 'E · Resgatar ' + hook.victim.name };
  const gate = gates.find(portal => canReach(player, portal.control, 1.10));
  if (gate) {
    if (gate.open) return { type: 'escape', target: gate, text: 'E · Fugir pelo portão ' + gate.number };
    return portalsReady() ? { type: 'open', target: gate, text: 'E · Abrir portão ' + gate.number } : { text: 'Portão trancado · Repare os cinco geradores' };
  }
  const generator = generators.find(asset => asset.progress < 1 && canReach(player, asset, 1.08));
  return generator ? { type: 'repair', target: generator, text: 'E · Reparar gerador ' + generator.number } : null;
}

function actionAtPlayer() {
  if (round.winner) return { text: 'Reinicie para jogar outra partida' };
  if (player.state === 'hooked') return { text: 'No gancho � Aguarde resgate' };
  if (player.state === 'escaped') return { text: 'Você escapou · A partida continua' };
  if (player.state !== 'free') return { text: 'Sobrevivente capturado' };
  if (player.vault) return { text: player.vault.kind === 'pallet' ? 'Saltando o pallet' : 'Saltando pela janela' };
  if (player.breaking) return { text: 'Quebrando pallet' };
  const objective = roundAction();
  if (objective?.type || (round.carrying && player.role === 'killer')) return objective;
  const destination = usableWindow();
  if (destination) return { type: 'vault', target: destination, text: 'E · Pular janela' };
  for (const pallet of pallets) {
    if (pallet.state === 'broken') continue;
    const crossing = crossingFrom(player, pallet.fallen);
    if (!crossing) continue;
    if (pallet.state === 'down') {
      return player.role === 'killer' ? { type: 'breakPallet', target: pallet, text: 'E · Quebrar pallet' }
        : { type: 'vaultPallet', target: crossing, text: 'E · Pular pallet' };
    }
    if (player.role === 'killer') return { text: 'Pallet · O sobrevivente pode derrubá-lo' };
    if (clearanceForPallet(pallet)) return { type: 'pallet', target: pallet, text: 'E · Derrubar pallet' };
    return { text: 'Pallet · Aguarde a passagem ficar livre' };
  }
  return objective || { text: round.active ? 'Aproxime-se de um objetivo' : 'Inicie a partida para ativar os objetivos' };
}

function selectSurvivor(survivor) {
  player.repair = player.opening = null;
  clearSurvivorIntent(survivor);
  player = survivor;
  Object.assign(camera, { x: player.x, y: player.y });
  player.repair = null;
  player.opening = null;
  round.nextOrders = 0;
  keys.clear();
}

function switchSurvivor() {
  if (server || network || round.mode !== 'survivor' || round.winner || player.vault) return;
  const index = survivors.indexOf(player);
  for (let step = 1; step < survivors.length; step++) {
    const partner = survivors[(index + step) % survivors.length];
    if (partner.state === 'free' && !partner.vault) {
      selectSurvivor(partner);
      return;
    }
  }
}

function clearSurvivorIntent(survivor) {
  survivor.repair = survivor.opening = null;
  survivor.intent = null;
  survivor.repairing = null;
  survivor.nextPlan = 0;
}

function catchSurvivor(survivor) {
  round.captures++;
  round.carrying = survivor;
  survivor.state = 'carried';
  survivor.moving = false;
  survivor.vault = null;
  clearSurvivorIntent(survivor);
  round.nextOrders = 0;
  killer.nextPlan = 0;
  if (survivor === player) {
    player.repair = null;
    player.opening = null;
    switchSurvivor();
  }
}

function finishRound(winner) {
  round.winner = winner;
  round.active = false;
  player.repair = null;
  player.opening = null;
  killer.breaking = null;
  killer.moving = false;
  for (const survivor of survivors) {
    clearSurvivorIntent(survivor);
    survivor.moving = false;
  }
  keys.clear();
}

function resolveRound() {
  if (survivors.some(survivor => survivor.state === 'free' || survivor.state === 'carried')) return;
  for (const hook of hooks) {
    if (!hook.victim) continue;
    hook.victim.state = 'eliminated';
    hook.victim.lift = 0;
    hook.victim = null;
  }
  const escapes = survivors.filter(survivor => survivor.state === 'escaped').length;
  finishRound(escapes === survivors.length ? 'survivor' : escapes === 0 ? 'killer' : 'mixed');
}

function putOnHook(hook) {
  const victim = round.carrying;
  hook.victim = victim;
  Object.assign(victim, { x: hook.x - 0.13, y: hook.y + 0.12, state: 'hooked', lift: 10 });
  round.carrying = null;
  round.pause = 2.20;
  round.quarry = null;
  round.nextHunt = 0;
  round.nextOrders = 0;
  killer.nextPlan = 0;
  resolveRound();
}

function rescue(hook, rescuer = player) {
  round.rescues++;
  const victim = hook.victim;
  Object.assign(victim, hook.approach, { state: 'free', lift: 0, safeFor: 2.0 });
  clearSurvivorIntent(victim);
  hook.victim = null;
  rescuer.safeFor = 1.0;
  round.nextOrders = 0;
  killer.nextPlan = 0;
}

function changePallet(pallet, state) {
  Object.assign(pallet, pallet.fallen, { kind: 'pallet', state });
  rebuildNavigation();
  killer.nextPlan = 0;
  for (const survivor of survivors) survivor.nextPlan = 0;
}

function beginBreak(pallet) {
  killer.breaking = { pallet, elapsed: 0 };
  killer.moving = false;
}

function advanceBreak(seconds) {
  if (!killer.breaking) return;
  killer.breaking.elapsed += seconds;
  if (killer.breaking.elapsed >= palletBreakSeconds) {
    changePallet(killer.breaking.pallet, 'broken');
    killer.breaking = null;
  }
}

function beginVault(character, target, kind) {
  character.vault = { from: { x: character.x, y: character.y }, to: target, elapsed: 0, kind,
    duration: character.role === 'survivor' ? 0.34 : 0.64 };
  character.vaultCooldown = 1.25;
}

function advanceGate(gate, seconds, workedGates) {
  if (gate.open || workedGates.has(gate)) return;
  workedGates.add(gate);
  gate.progress = Math.min(1, gate.progress + seconds / gateSeconds);
  if (gate.progress === 1) {
    gate.open = true;
    rebuildNavigation();
    round.nextOrders = 0;
  }
}

function escapeThroughGate(survivor) {
  survivor.state = 'escaped';
  survivor.moving = false;
  clearSurvivorIntent(survivor);
  round.nextOrders = 0;
  round.nextHunt = 0;
  if (survivor === player) {
    player.repair = null;
    player.opening = null;
    switchSurvivor();
  }
  resolveRound();
}

function interact() {
  const { type, target } = actionAtPlayer();
  switch (type) {
    case 'vault':
    case 'vaultPallet':
      beginVault(player, target, type === 'vaultPallet' ? 'pallet' : 'window');
      break;
    case 'pallet': changePallet(target, 'down'); break;
    case 'breakPallet': beginBreak(target); break;
    case 'repair': player.repair = target; break;
    case 'pauseRepair': player.repair = null; break;
    case 'open': player.opening = target; break;
    case 'pauseGate': player.opening = null; break;
    case 'escape': escapeThroughGate(player); break;
    case 'capture': catchSurvivor(target); break;
    case 'hook': putOnHook(target); break;
    case 'rescue': rescue(target); break;
  }
}

function advanceVault(character, seconds) {
  const vault = character.vault;
  vault.elapsed += seconds;
  const progress = Math.min(1, vault.elapsed / vault.duration);
  const align = Math.min(1, progress / 0.23);
  const cross = Math.max(0, (progress - 0.18) / 0.82);
  const horizontal = vault.to.axis === 'y';
  character.x = vault.from.x + (vault.to.x - vault.from.x) * (horizontal ? align : cross);
  character.y = vault.from.y + (vault.to.y - vault.from.y) * (horizontal ? cross : align);
  character.lift = 16 * Math.sin(progress * Math.PI);
  if (progress === 1) {
    character.vault = null;
    character.lift = 0;
    character.nextPlan = 0;
  }
}

const gridStep = 0.5;
const gridColumns = yard.width / gridStep;
const gridRows = yard.depth / gridStep;
const gridPoints = Array.from({ length: gridColumns * gridRows }, (_, index) => ({
  x: (index % gridColumns + 0.5) * gridStep,
  y: (Math.floor(index / gridColumns) + 0.5) * gridStep,
}));
const gridLinks = gridPoints.map((_, index) => {
  const column = index % gridColumns;
  const row = Math.floor(index / gridColumns);
  return [
    column > 0 ? index - 1 : -1,
    column < gridColumns - 1 ? index + 1 : -1,
    row > 0 ? index - gridColumns : -1,
    row < gridRows - 1 ? index + gridColumns : -1,
  ].filter(link => link !== -1);
});
let navigable = [];
let navigationLinks = [];

function rebuildNavigation() {
  collisionBuckets.clear();
  for (const obstacle of obstacles) {
    if (obstacle.open || obstacle.state === 'broken') continue;
    const margin = player.radius;
    const left = Math.max(0, Math.floor((obstacle.x - margin) / bucketSize));
    const right = Math.min(bucketColumns - 1, Math.floor((obstacle.x + obstacle.w + margin) / bucketSize));
    const top = Math.max(0, Math.floor((obstacle.y - margin) / bucketSize));
    const bottom = Math.min(Math.ceil(yard.depth / bucketSize) - 1, Math.floor((obstacle.y + obstacle.d + margin) / bucketSize));
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        const key = row * bucketColumns + column;
        if (!collisionBuckets.has(key)) collisionBuckets.set(key, []);
        collisionBuckets.get(key).push(obstacle);
      }
    }
  }
  navigable = gridPoints.map(({ x, y }) => !blocked(x, y));
  navigationLinks = gridLinks.map((neighbors, index) => navigable[index]
    ? neighbors.filter(next => navigable[next] && clearWalk(gridPoints[index], gridPoints[next])) : []);
}

function clearWalk(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.15));
  for (let index = 1; index <= steps; index++) {
    if (blocked(from.x + dx * index / steps, from.y + dy * index / steps)) return false;
  }
  return true;
}

function closestCell(point, open) {
  const column = Math.floor(point.x / gridStep);
  const row = Math.floor(point.y / gridStep);
  let best = -1;
  let bestDistance = Infinity;
  for (let y = Math.max(0, row - 2); y <= Math.min(gridRows - 1, row + 2); y++) {
    for (let x = Math.max(0, column - 2); x <= Math.min(gridColumns - 1, column + 2); x++) {
      const index = y * gridColumns + x;
      if (!open[index]) continue;
      const cell = gridPoints[index];
      const distance = Math.hypot(cell.x - point.x, cell.y - point.y);
      if (distance < bestDistance && clearWalk(point, cell)) {
        best = index;
        bestDistance = distance;
      }
    }
  }
  return best;
}

function nextWaypoint(from, to) {
  if (clearWalk(from, to)) return { x: to.x, y: to.y };

  const start = closestCell(from, navigable);
  const goal = closestCell(to, navigable);
  if (start === -1 || goal === -1) return null;

  const predecessor = new Int16Array(gridPoints.length).fill(-1);
  predecessor[start] = start;
  const queue = [start];
  for (let index = 0; index < queue.length && predecessor[goal] === -1; index++) {
    const current = queue[index];
    for (const next of navigationLinks[current]) {
      if (predecessor[next] === -1) {
        predecessor[next] = current;
        queue.push(next);
      }
    }
  }
  if (predecessor[goal] === -1) return null;

  // Pick the furthest point on the route that can be reached in a straight line.
  for (let current = goal; current !== start; current = predecessor[current]) {
    if (clearWalk(from, gridPoints[current])) return gridPoints[current];
  }
  return gridPoints[start];
}

function navigate(character, target, speed, seconds) {
  character.moving = false;
  character.nextPlan -= seconds;
  if (character.nextPlan <= 0) {
    character.waypoint = nextWaypoint(character, target);
    character.nextPlan = 0.24;
  }
  if (!character.waypoint) return;

  const dx = character.waypoint.x - character.x;
  const dy = character.waypoint.y - character.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= 0.002) return;
  const step = Math.min(1, seconds * speed / movementDistance(dx, dy));
  moveOnGround(character, character.x + dx * step, character.y + dy * step);
  if (character.moving) {
    character.look = { x: dx / distance, y: dy / distance };
    character.stride += seconds * 14;
  }
}

const huntSpeed = runSpeed * killerSpeedMultiplier;

function separation(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function lowestScore(options, score) {
  let result;
  let lowest = Infinity;
  for (const option of options) {
    const value = score(option);
    if (value < lowest) { result = option; lowest = value; }
  }
  return result;
}

function pursueThroughPallet(target, seconds) {
  const dx = target.x - killer.x;
  const dy = target.y - killer.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 0.01) return false;
  for (const pallet of pallets) {
    if (pallet.state !== 'down' || intersectWall(killer.x, killer.y, dx / distance, dy / distance, pallet) >= distance) continue;
    const { axis, center, points } = barrierEnds(pallet.fallen);
    const approach = points[killer[axis] < center ? 0 : 1];
    const remaining = Math.hypot(approach.x - killer.x, approach.y - killer.y);
    if (remaining > 2.65 || !clearWalk(killer, approach)) continue;
    if (remaining <= 0.23) beginBreak(pallet);
    else {
      const approachX = approach.x - killer.x;
      const approachY = approach.y - killer.y;
      const step = Math.min(1, huntSpeed * seconds / movementDistance(approachX, approachY));
      moveOnGround(killer, killer.x + approachX * step, killer.y + approachY * step);
      killer.look = { x: dx / distance, y: dy / distance };
      killer.stride += seconds * 14;
    }
    return true;
  }
  return false;
}

function dropWhileFleeing(runner) {
  if (Math.hypot(killer.x - runner.x, killer.y - runner.y) > 2.75) return;
  for (const pallet of pallets) {
    if (pallet.state !== 'standing' || !crossingFrom(runner, pallet.fallen) || !clearanceForPallet(pallet)) continue;
    const { axis, center } = barrierEnds(pallet.fallen);
    if ((runner[axis] - center) * (killer[axis] - center) >= 0) continue;
    changePallet(pallet, 'down');
    runner.nextPlan = 0;
    return;
  }
}

function threatens(survivor) {
  if (round.carrying || (round.mode === 'survivor' && round.pause > 0)) return false;
  return separation(killer, survivor) < 1.65 || canReach(survivor, killer, 3.6);
}

function fleeSpot(survivor) {
  const direction = Math.atan2(survivor.y - killer.y, survivor.x - killer.x);
  let escape = { x: survivor.x, y: survivor.y };
  let best = -Infinity;
  for (const offset of [0, -0.5, 0.5, -1.0, 1.0, -1.6, 1.6, -2.3, 2.3]) {
    const dx = Math.cos(direction + offset);
    const dy = Math.sin(direction + offset);
    for (const length of [4.0, 1.55]) {
      const point = { x: survivor.x + dx * length, y: survivor.y + dy * length };
      if (!clearWalk(survivor, point)) continue;
      const cover = canReach(killer, point, 10) ? 0 : 1.7;
      const score = separation(killer, point) + cover - Math.abs(offset) * 0.17;
      if (score > best) { best = score; escape = point; }
    }
  }
  return escape;
}

function repairSpot(survivor, generator) {
  const { x, y, w, d } = generator;
  const candidates = [
    { x: x - 0.40, y: y + d / 2 }, { x: x + w + 0.40, y: y + d / 2 },
    { x: x + w / 2, y: y - 0.40 }, { x: x + w / 2, y: y + d + 0.40 },
  ].filter(point => !blocked(point.x, point.y) && canReach(point, generator, 1.08));
  return lowestScore(candidates, point => separation(survivor, point)) || generator;
}

function giveOrder(survivor, type, target, point) {
  const previous = survivor.intent;
  if (previous?.type !== type || previous?.target !== target || separation(previous.point, point) > 0.6) {
    survivor.nextPlan = 0;
    survivor.waypoint = null;
  }
  survivor.intent = { type, target, point };
  if (type !== 'repair' || survivor.repairing !== target) survivor.repairing = null;
}

function orderSurvivors() {
  const available = new Set();
  for (const survivor of survivors) {
    if (controlled(survivor) || survivor.state !== 'free' || survivor.vault) continue;
    if (threatens(survivor)) giveOrder(survivor, 'flee', killer, fleeSpot(survivor));
    else available.add(survivor);
  }

  for (const hook of hooks.filter(station => station.victim)) {
    const rescuer = lowestScore(available, survivor => separation(survivor, hook.approach));
    if (!rescuer) break;
    giveOrder(rescuer, 'rescue', hook, hook.approach);
    available.delete(rescuer);
  }

  const claims = new Map();
  const remaining = generators.filter(generator => generator.progress < 1);
  for (const survivor of available) {
    if (portalsReady()) {
      const gate = lowestScore(gates, portal => separation(survivor, portal.control) - (portal.open ? 2 : 0));
      giveOrder(survivor, 'escape', gate, gate.control);
      continue;
    }
    const target = lowestScore(remaining, generator => separation(survivor, generator) +
      (claims.get(generator) || 0) * 12 - generator.progress * 2 - (survivor.intent?.target === generator ? 2.5 : 0));
    claims.set(target, (claims.get(target) || 0) + 1);
    giveOrder(survivor, 'repair', target, repairSpot(survivor, target));
  }
}

function trySurvivorVault(survivor) {
  if (survivor.vaultCooldown > 0) return false;
  const before = separation(survivor, killer);
  for (const barrier of [...windows, ...pallets.filter(pallet => pallet.state === 'down')]) {
    const target = crossingFrom(survivor, barrier);
    if (!target || separation(killer, target) < before + 0.28) continue;
    beginVault(survivor, target, barrier.kind);
    return true;
  }
  return false;
}

function countRepairer(repairers, generator) {
  repairers.set(generator, (repairers.get(generator) || 0) + 1);
}

function advanceRepairs(repairers, seconds) {
  for (const [generator, count] of repairers) {
    const rate = Math.min(1.5, 1 + (count - 1) * 0.25);
    generator.progress = Math.min(1, generator.progress + seconds * rate / repairSeconds);
    if (generator.progress === 1) round.nextOrders = 0;
  }
  for (const actor of survivors) if (actor.repair?.progress === 1) actor.repair = null;
}

function advanceSurvivor(survivor, seconds, workedGates, repairers) {
  survivor.moving = false;
  survivor.repairing = null;
  if (survivor.state !== 'free') return;
  if (survivor.vault) {
    advanceVault(survivor, seconds);
    return;
  }
  if (!survivor.intent) return;
  const { type, target, point } = survivor.intent;
  if (type === 'flee') {
    dropWhileFleeing(survivor);
    if (!trySurvivorVault(survivor)) navigate(survivor, point, survivorRunSpeed, seconds);
    return;
  }
  if ((type === 'rescue' && !target.victim) || (type === 'repair' && target.progress === 1)) {
    round.nextOrders = 0;
    return;
  }
  const interaction = type === 'escape' ? target.control : target;
  if (!canReach(survivor, interaction, type === 'rescue' ? 0.95 : 1.08)) {
    const speed = (type === 'repair' ? 3.15 : 3.9) * movementScale * survivorSpeedMultiplier;
    navigate(survivor, point, speed, seconds);
  } else if (type === 'rescue') rescue(target, survivor);
  else if (type === 'repair') {
    survivor.repairing = target;
    countRepairer(repairers, target);
  } else if (target.open) escapeThroughGate(survivor);
  else advanceGate(target, seconds, workedGates);
}

function advanceKiller(seconds) {
  if (killer.breaking) return;
  if (round.pause > 0) {
    round.pause = Math.max(0, round.pause - seconds);
    killer.moving = false;
    return;
  }
  if (round.carrying) {
    const available = hooks.filter(hook => !hook.victim);
    const hook = lowestScore(available, candidate => separation(killer, candidate.approach));
    if (!hook) return;
    if (canReach(killer, hook, 0.72)) putOnHook(hook);
    else navigate(killer, hook.approach, 2.48 * movementScale, seconds);
    return;
  }
  round.nextHunt -= seconds;
  if (round.nextHunt <= 0 || round.quarry?.state !== 'free') {
    const next = lowestScore(survivors.filter(survivor => survivor.state === 'free'), survivor => separation(killer, survivor) +
      (canReach(killer, survivor, 25) ? 0 : 2.7) - (survivor === round.quarry ? 1.1 : 0));
    if (next !== round.quarry) killer.nextPlan = 0;
    round.quarry = next;
    round.nextHunt = 0.72;
  }
  const quarry = round.quarry;
  if (!quarry) return;
  if (!quarry.vault && quarry.safeFor === 0 && canReach(killer, quarry, 0.53)) catchSurvivor(quarry);
  else {
    const target = quarry.vault?.to || quarry;
    if (!pursueThroughPallet(target, seconds)) navigate(killer, target, huntSpeed, seconds);
  }
}

function advanceRound(seconds) {
  if (!round.active) return;
  round.time += seconds;
  const workedGates = new Set();
  const repairers = new Map();
  for (const survivor of survivors) {
    survivor.safeFor = Math.max(0, survivor.safeFor - seconds);
    survivor.vaultCooldown = Math.max(0, survivor.vaultCooldown - seconds);
  }
  for (const actor of server ? humans : [player]) {
    const tryingToMove = actor.trying;
    if (actor.repair) {
      if (tryingToMove || actor.state !== 'free' || !canReach(actor, actor.repair, 1.10)) actor.repair = null;
      else countRepairer(repairers, actor.repair);
    }
    if (actor.opening) {
      if (tryingToMove || actor.state !== 'free' || actor.opening.open || !canReach(actor, actor.opening.control, 1.10)) actor.opening = null;
      else {
        advanceGate(actor.opening, seconds, workedGates);
        if (actor.opening.open) actor.opening = null;
      }
    }
  }
  round.nextOrders -= seconds;
  if (round.nextOrders <= 0) {
    orderSurvivors();
    round.nextOrders = 0.34;
  }
  for (const survivor of survivors) {
    if (!round.active) return;
    if (!controlled(survivor)) advanceSurvivor(survivor, seconds, workedGates, repairers);
  }
  if (!round.active) return;
  if (!server && round.mode === 'survivor' && player.state !== 'free') switchSurvivor();
  advanceRepairs(repairers, seconds);
  if (!controlled(killer)) advanceKiller(seconds);
  if (round.carrying) {
    const victim = round.carrying;
    Object.assign(victim, { x: killer.x - 0.12, y: killer.y - 0.12, lift: 13 });
  }
}

const startButton = !server && document.querySelector('#start');
const soundButton = !server && document.querySelector('#sound');
const hint = !server && document.querySelector('#hint');
const status = !server && document.querySelector('#status');
const generatorCount = !server && document.querySelector('#generator-count');
const gateStatus = !server && document.querySelector('#gate-status');
const survivorStatus = !server && document.querySelector('#survivor-status');
const repairProgress = !server && document.querySelector('#repair-progress');
const survivorLabels = { free: 'livre', carried: 'carregado', hooked: 'no gancho', escaped: 'escapou', eliminated: 'eliminado' };
const swapControl = !server && document.querySelector('#swap-control');
const sound = { enabled: true, context: null, master: null, engineGain: null, enginePan: null, nextBeat: 0, nextMix: 0, cue: null };
const heartbeatRange = 6.5;
const generatorHearingRange = 12;

function startAudio() {
  if (!sound.enabled || !window.AudioContext) return;
  if (!sound.context) {
    const context = new AudioContext();
    const engine = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const pan = context.createStereoPanner();
    const master = context.createGain();
    engine.type = 'sawtooth';
    engine.frequency.value = 64;
    filter.type = 'lowpass';
    filter.frequency.value = 230;
    gain.gain.value = 0;
    engine.connect(filter);
    filter.connect(gain);
    gain.connect(pan);
    pan.connect(master);
    master.connect(context.destination);
    engine.start();
    Object.assign(sound, { context, master, engineGain: gain, enginePan: pan });
  }
  if (sound.context.state !== 'running') sound.context.resume().catch(() => {});
}

function heartbeatPulse(time, strength) {
  const context = sound.context;
  const pulse = context.createOscillator();
  const envelope = context.createGain();
  pulse.type = 'sine';
  pulse.frequency.setValueAtTime(104, time);
  pulse.frequency.exponentialRampToValueAtTime(41, time + 0.12);
  envelope.gain.setValueAtTime(0.0001, time);
  envelope.gain.exponentialRampToValueAtTime(Math.max(0.001, strength), time + 0.021);
  envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
  pulse.connect(envelope);
  envelope.connect(sound.master);
  pulse.start(time);
  pulse.stop(time + 0.16);
}

function heardGenerator() {
  if (!round.active || player !== killer) return null;
  const ringing = generators.filter(generator => generator.progress === 1 || generator === player.repair ||
    survivors.some(survivor => survivor.state === 'free' && survivor.repairing === generator));
  const source = lowestScore(ringing, generator => separation(generator, killer));
  if (!source) return null;
  const strength = 1 - separation(source, killer) / generatorHearingRange;
  if (strength <= 0) return null;
  const listener = project(killer.x, killer.y);
  const target = project(source.x + source.w / 2, source.y + source.d / 2);
  const sectorAngle = Math.PI / 4;
  const direction = Math.round(Math.atan2(target.y - listener.y, target.x - listener.x) / sectorAngle) * sectorAngle;
  return { direction, strength };
}

function updateAudio() {
  sound.cue = heardGenerator();
  const context = sound.context;
  if (!context || context.state !== 'running' || context.currentTime < sound.nextMix) return;
  const now = context.currentTime;
  sound.nextMix = now + 0.075;
  const audible = sound.enabled && round.active && !document.hidden;
  const cue = audible ? sound.cue : null;
  sound.engineGain.gain.setTargetAtTime(cue ? cue.strength * 0.073 : 0, now, 0.09);
  if (cue) sound.enginePan.pan.setTargetAtTime(Math.cos(cue.direction) * 0.64, now, 0.10);
  if (!audible || player === killer || player.state !== 'free') return;
  const strength = 1 - separation(player, killer) / heartbeatRange;
  if (strength <= 0 || now < sound.nextBeat) return;
  const amplitude = 0.025 + 0.115 * strength;
  heartbeatPulse(now, amplitude);
  heartbeatPulse(now + 0.15, amplitude * 0.70);
  sound.nextBeat = now + 0.99 - 0.43 * strength;
}

function drawSoundCue() {
  if (!sound.cue) return;
  const { direction, strength } = sound.cue;
  const dx = Math.cos(direction);
  const dy = Math.sin(direction);
  const radius = Math.min((scene.width / 2 - 28) / Math.max(Math.abs(dx), 0.01),
    (scene.height / 2 - 28) / Math.max(Math.abs(dy), 0.01));
  ctx.save();
  ctx.translate(scene.width / 2 + dx * radius, scene.height / 2 + dy * radius);
  ctx.rotate(direction);
  ctx.scale(0.50, 1.5);
  const blur = ctx.createRadialGradient(0, 0, 5, 0, 0, 76);
  blur.addColorStop(0, 'rgba(245, 201, 126, ' + (0.58 * Math.sqrt(strength)) + ')');
  blur.addColorStop(1, 'rgba(245, 201, 126, 0)');
  ctx.fillStyle = blur;
  ctx.fillRect(-76, -76, 152, 152);
  ctx.restore();
}

function updateFeedback() {
  const results = { killer: 'Assassino venceu', survivor: 'Sobreviventes venceram', mixed: 'Rodada encerrada' };
  const result = results[round.winner];
  const count = repairedCount();
  const openGates = gates.filter(gate => gate.open).length;
  const players = survivors.map(survivor => survivor.name + ' ' + survivorLabels[survivor.state] + (survivor === player ? ' (você)' : '')).join(' · ');
  const time = Math.floor(round.time);
  const clock = Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0');
  const escapes = survivors.filter(survivor => survivor.state === 'escaped').length;
  const eliminated = survivors.filter(survivor => survivor.state === 'eliminated').length;
  const resultDetails = result + ' · ' + clock + ' · Fugas ' + escapes + '/' + survivors.length + ' · Eliminados ' + eliminated + ' · Capturas ' + round.captures + ' · Resgates ' + round.rescues;
  const action = actionAtPlayer();
  const touch = document.body.classList.contains('touch');
  const use = document.querySelector('#use');
  const label = ({vault:'Pular',vaultPallet:'Pular',breakPallet:'Quebrar',pallet:'Derrubar',repair:'Reparar',pauseRepair:'Pausar',pauseGate:'Pausar',open:'Abrir',escape:'Fugir',capture:'Capturar',hook:'Pendurar',rescue:'Resgatar'})[action.type];
  if (use.textContent !== (label || 'Interagir')) use.textContent = label || 'Interagir';
  use.classList.toggle('ready', Boolean(label));
  document.querySelector('#swap').hidden = network || player === killer;
  const labels = [
    [hint, touch ? action.text.replace(/^E · /,'').replace('E pausa','Toque para pausar') : action.text], [status, result ? resultDetails : round.active ? (network ? 'Rede · ' : 'Partida local · ') + clock : 'Treino livre'],
    [generatorCount, 'Geradores ' + count + ' / ' + generators.length], [survivorStatus, players],
    [gateStatus, count < generators.length ? 'Portões trancados' : openGates ? openGates + ' / ' + gates.length + ' portões abertos' : 'Portões liberados'],
  ];
  for (const [element, value] of labels) {
    if (element.textContent !== value) element.textContent = value;
  }
  if (startButton.disabled !== round.active) startButton.disabled = round.active;
  const breaking = player === killer ? killer.breaking : null;
  repairProgress.hidden = !player.repair && !player.opening && !breaking;
  if (player.repair) repairProgress.value = player.repair.progress;
  if (player.opening) repairProgress.value = player.opening.progress;
  if (breaking) repairProgress.value = breaking.elapsed / palletBreakSeconds;
  const progressLabel = breaking ? 'Progresso da quebra do pallet' : player.opening ? 'Progresso da abertura do portão' : 'Progresso do reparo';
  if (repairProgress.getAttribute('aria-label') !== progressLabel) repairProgress.setAttribute('aria-label', progressLabel);
  swapControl.hidden = network || round.mode !== 'survivor';
}

function pressed(first, second) {
  return Number(keys.has(first) || keys.has(second));
}

function readInput() {
  const horizontal = move.x || pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft');
  const vertical = move.y || pressed('KeyS', 'ArrowDown') - pressed('KeyW', 'ArrowUp');
  const running = move.run || keys.has('ShiftLeft') || keys.has('ShiftRight');
  let look = null;
  if (pointer.active) {
    const foot = project(player.x, player.y);
    look = unprojectVector(pointer.x - foot.x, pointer.y - foot.y);
    if (Math.hypot(look.x, look.y) <= 0.12) look = null;
  } else if (aim.x || aim.y) look = unprojectVector(aim.x, aim.y);
  else if (move.x || move.y) look = unprojectVector(move.x, move.y);
  return {horizontal, vertical, running, look};
}

function drive(seconds, {horizontal,vertical,running,look}) {
  player.trying = Boolean(horizontal || vertical);
  if (look) {
    const length = Math.hypot(look.x,look.y);
    if (length) player.look = {x:look.x/length,y:look.y/length};
  }
  player.moving = false;
  if (player.vault) advanceVault(player, seconds);
  else if (!round.winner && player.state === 'free' && !player.breaking && (horizontal || vertical)) {
    const direction = unprojectVector(horizontal, vertical);
    const distance = movementDistance(direction.x, direction.y);

    const survivorSpeed = running ? survivorRunSpeed : survivorWalkSpeed;
    const killerSpeed = running ? huntSpeed : walkSpeed * killerSpeedMultiplier;
    const speed = player === killer ? (round.carrying ? 2.24 * movementScale : killerSpeed) : survivorSpeed;
    const step = speed * seconds / distance;
    const nextX = player.x + direction.x * step;
    const nextY = player.y + direction.y * step;
    moveOnGround(player, nextX, nextY);
    if (player.moving) player.stride += seconds * (running ? 20 : 13);
  }

}

function update(seconds) {
  if (!network) {
    advanceBreak(seconds);
    drive(seconds, readInput());
    advanceRound(seconds);
  }
  const pan = 1 - Math.exp(-11 * seconds);
  camera.x += (player.x - camera.x) * pan;
  camera.y += (player.y - camera.y) * pan;

  updateAudio();
  updateFeedback();
}

function draw() {
  const facing = Math.atan2(player.look.y, player.look.x);
  const profile = visionProfiles[player.role];
  const bounds = viewportBounds();
  const sightBounds = { left: player.x - profile.range, right: player.x + profile.range, top: player.y - profile.range, bottom: player.y + profile.range };
  const occluders = visionWalls.filter(wall => !wall.open && onScreen(wall, sightBounds));
  const visible = characters.filter(character => character.state !== 'escaped' && character.state !== 'eliminated' &&
    (character === player || canSee(character, facing, profile, occluders)));
  const ordered = [...objects.filter(object => onScreen(object, bounds)), ...visible];
  ordered.sort((a, b) => a.x + a.y - b.x - b.y);
  drawGround(bounds);
  for (const item of ordered) {
    if (item.role) drawCharacter(item, item.role);
    else drawObject(item);
  }
  shadeOutsideSight(sightBoundary(facing, profile, occluders));
  if (player.state === 'free') drawAimGuide();
  drawSoundCue();
}

function prepareCanvas() {
  const ratio = canvas.clientWidth / canvas.clientHeight || 2;
  scene.width = Math.round(Math.max(630, 560 * ratio));
  scene.height = Math.round(scene.width / ratio);
  scene.originX = scene.width / 2;
  scene.originY = scene.height / 2 + 24;
  const scale = Math.min(2, Math.max(1, devicePixelRatio * canvas.clientWidth / scene.width));
  canvas.width = scene.width * scale;
  canvas.height = scene.height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  draw();
}

function trackPointer(event) {
  if (event.pointerType === 'touch') return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = (event.clientX - rect.left) * scene.width / rect.width;
  pointer.y = (event.clientY - rect.top) * scene.height / rect.height;
  pointer.active = true;
}

if (!server) {
canvas.addEventListener('pointerenter', trackPointer);
canvas.addEventListener('pointermove', trackPointer);
canvas.addEventListener('pointerleave', () => { pointer.active = false; });
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.code === 'KeyE') {
    if (!event.repeat) useAction();
    event.preventDefault();
    return;
  }
  if (event.code === 'KeyQ') {
    if (!event.repeat) switchSurvivor();
    event.preventDefault();
    return;
  }
  if (!movementKeys.has(event.code)) return;
  keys.add(event.code);
  event.preventDefault();
});
window.addEventListener('keyup', event => { keys.delete(event.code); });
window.addEventListener('blur', () => { keys.clear(); pointer.active = false; });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  keys.clear();
  if (sound.context) sound.engineGain.gain.setTargetAtTime(0, sound.context.currentTime, 0.05);
});
}
const roleButtons = !server && document.querySelectorAll('[data-role]');
function switchPracticeRole() {
  const next = round.mode === 'killer' ? killer : survivors[0];
  const from = { x: player.x, y: player.y };
  const look = { ...player.look };
  Object.assign(player, { x: next.x, y: next.y, moving: false });
  Object.assign(next, from, { look, moving: false });
  player = next;
  Object.assign(camera, from);
  pointer.active = false;
  keys.clear();
  updateFeedback();
}

function resetRound() {
  if (!server) releaseControls();
  for (const character of characters) {
    Object.assign(character, character.spawn, { repair:null, opening:null, trying:false, look: { ...character.initialLook }, stride: 0, moving: false,
      lift: 0, vault: null, state: 'free', waypoint: null, nextPlan: 0, safeFor: 0,
      intent: null, repairing: null, vaultCooldown: 0 });
  }
  for (const generator of generators) generator.progress = 0;
  for (const gate of gates) Object.assign(gate, { open: false, progress: 0 });
  for (const hook of hooks) hook.victim = null;
  killer.breaking = null;
  player = round.mode === 'killer' ? killer : survivors[0];
  Object.assign(camera, { x: player.x, y: player.y });
  for (const pallet of pallets) Object.assign(pallet, pallet.standing, { state: 'standing' });
  rebuildNavigation();
  Object.assign(round, { active: false, winner: '', carrying: null, pause: 0,
    nextOrders: 0, nextHunt: 0, quarry: null, time: 0, captures: 0, rescues: 0 });
  pointer.active = false;
  keys.clear();
  if (!server) updateFeedback();
}

const move = {}, aim = {};
const commands = [];
let releaseControls = () => {};
function requestCommand(cmd) {
  if (commands.length < 4) commands.push(cmd);
}
function useAction() {
  if (network) requestCommand('use');
  else interact();
}
function setupTouch() {
  const toggle = document.querySelector('#touch');
  const releases = [];
  releaseControls = () => {
    keys.clear();
    pointer.active = false;
    releases.forEach(fn => fn());
  };
  function setMode(on) {
    releaseControls();
    document.body.classList.toggle('touch',on);
    toggle.setAttribute('aria-pressed',String(on));
  }
  setMode(matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints > 0);
  toggle.onclick = () => setMode(toggle.getAttribute('aria-pressed') !== 'true');
  for (const [id,stick] of [['move',move],['aim',aim]]) {
    const base = document.getElementById(id);
    const knob = base.querySelector('i');
    let owner = null;
    function track(e) {
      if (e.pointerId !== owner) return;
      pointer.active = false;
      const r = base.getBoundingClientRect();
      const x = e.clientX - r.left - r.width/2, y = e.clientY - r.top - r.height/2;
      const d = Math.hypot(x,y), extent = r.width * .32;
      const scale = Math.min(1,extent/(d || 1));
      stick.x = d > 7 ? x/d : 0;
      stick.y = d > 7 ? y/d : 0;
      stick.run = d >= extent * .86;
      knob.style.transform = 'translate('+x*scale+'px,'+y*scale+'px)';
      base.classList.toggle('sprint',id === 'move' && stick.run);
      if (id === 'move') base.lastElementChild.textContent = stick.run ? 'Correr' : 'Mover';
    }
    function release(e) {
      if (e && e.pointerId !== owner) return;
      owner = null;
      Object.assign(stick,{x:0,y:0,run:false});
      knob.style.transform = '';
      base.classList.remove('sprint');
      if (id === 'move') base.lastElementChild.textContent = 'Mover';
    }
    releases.push(release);
    base.onpointerdown = e => {
      if (owner !== null) return;
      owner = e.pointerId;
      base.setPointerCapture(owner);
      track(e);
    };
    base.onpointermove = track;
    base.onlostpointercapture = base.onpointerup = base.onpointercancel = release;
  }
  document.querySelector('#use').onclick = useAction;
  document.querySelector('#swap').onclick = switchSurvivor;
  window.addEventListener('blur',releaseControls);
  document.addEventListener('visibilitychange',releaseControls);
  new ResizeObserver(prepareCanvas).observe(canvas);
  window.addEventListener('orientationchange', releaseControls);
}

// Only the server simulates a shared round. Clients render their own camera and audio.
function snapshot() {
  return {
    actors:characters.map(({x,y,look,moving,stride,lift,state,safeFor,vault,repair,opening,repairing}) =>
      ({x,y,look,moving,stride,lift,state,safeFor,vault,work:generators.indexOf(repair || repairing),door:gates.indexOf(opening)})),
    round:Object.fromEntries(['active','winner','time','captures','rescues'].map(k=>[k,round[k]])),
    carrying:characters.indexOf(round.carrying),
    hooks:hooks.map(h=>characters.indexOf(h.victim)),
    gens:generators.map(g=>g.progress), gates:gates.map(g=>g.progress),
    pallets:pallets.map(p=>p.state),
    breaking:killer.breaking && [pallets.indexOf(killer.breaking.pallet),killer.breaking.elapsed]
  };
}
function receive(data) {
  const {world:w,slot,host,count} = data;
  const next = characters[slot];
  const snap = player !== next || round.active !== w.round.active;
  player = next;
  Object.assign(round,w.round,{mode:player.role,carrying:characters[w.carrying]});
  w.actors.forEach(({work,door,...props},i)=>Object.assign(characters[i],props,{
    repair:generators[work],repairing:generators[work],opening:gates[door]
  }));
  if (snap) {camera.x=player.x; camera.y=player.y; releaseControls()}
  w.hooks.forEach((v,i)=>hooks[i].victim=characters[v]);
  w.gens.forEach((v,i)=>generators[i].progress=v);
  w.gates.forEach((v,i)=>Object.assign(gates[i],{progress:v,open:v===1}));
  w.pallets.forEach((state,i)=>{
    const p=pallets[i];
    Object.assign(p,state==='standing'?p.standing:p.fallen,{state});
  });
  killer.breaking=w.breaking && {pallet:pallets[w.breaking[0]],elapsed:w.breaking[1]};
  for (const button of roleButtons) {
    button.disabled = round.active || Boolean(round.winner) || (button.dataset.role !== player.role && data.taken.includes(button.dataset.role));
    button.setAttribute('aria-pressed', String(button.dataset.role===player.role));
  }
  startButton.hidden = document.querySelector('#reset').hidden = !host;
  document.querySelector('#room').textContent = player.name+' · '+count+'/5'+(host?' · Líder':round.active?'':' · Aguarde o líder');
}
async function connect() {
  const room = document.querySelector('#room');
  room.textContent='Conectando�';
  room.hidden=false;
  let token=null;
  document.addEventListener('pointerdown',startAudio,{once:true});
  document.addEventListener('keydown',startAudio,{once:true});
  while (true) {
    const now = performance.now();
    try {
      const response=await fetch('/tick',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({token,input:readInput(),cmd:commands.shift()}),signal:AbortSignal.timeout(3000)});
      if (response.status===409) {room.textContent='Sala cheia · Recarregue para tentar de novo';return}
      if (!response.ok) throw Error();
      const data=await response.json();
      token=data.token;
      receive(data);
    } catch {
      room.textContent='Sem conexão · Reconectando…';
      releaseControls();
      commands.length=0;
      await new Promise(r=>setTimeout(r,900));
    }
    await new Promise(r=>setTimeout(r,Math.max(0,(round.active?33:160)-(performance.now()-now))));
  }
}
if (server) {
  const clients = new Map();
  const leader = () => clients.values().next().value;
  function assign(c,actor) {
    if (c.actor) {
      humans.delete(c.actor);
      clearSurvivorIntent(c.actor);
    }
    c.actor=actor;
    clearSurvivorIntent(actor);
    humans.add(actor);
    round.mode = humans.has(killer)?'killer':'survivor';
    round.nextOrders=0;
  }
  function handle({token,cmd,input}) {
    let c=clients.get(token);
    if (!c) {
      const actor=[...survivors,killer].find(a=>!humans.has(a) && a.state==='free') ||
        characters.find(a=>!humans.has(a));
      if (!actor) return null;
      token=require('node:crypto').randomUUID();
      c={};
      clients.set(token,c);
      assign(c,actor);
    }
    c.last=Date.now();
    const axis=n=>Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0;
    c.input={horizontal:axis(input?.horizontal),vertical:axis(input?.vertical),running:!!input?.running,
      look:input?.look && {x:axis(input.look.x),y:axis(input.look.y)}};
    if (!round.active && !round.winner && (cmd==='killer'||cmd==='survivor') && c.actor.role!==cmd) {
      const actor=characters.find(a=>a.role===cmd && !humans.has(a));
      if (actor) assign(c,actor);
    }
    if (leader()===c && (cmd==='reset'||(cmd==='start'&&!round.active))) {
      resetRound();
      round.active=cmd==='start';
    }
    player=c.actor;
    if (cmd==='use' && round.active) interact();
    const taken=['killer','survivor'].filter(role=>characters.every(a=>a.role!==role || humans.has(a)));
    return {taken,token,slot:characters.indexOf(c.actor),host:leader()===c,count:clients.size,world:snapshot()};
  }
  function tick(dt) {
    const now=Date.now();
    for (const [token,c] of clients) {
      if (now-c.last>5000) {
        clients.delete(token);
        humans.delete(c.actor);
        clearSurvivorIntent(c.actor);
        round.mode=humans.has(killer)?'killer':'survivor';
        round.nextOrders=0;
        if (!clients.size) resetRound();
      }
    }
    if (!round.active) return;
    advanceBreak(dt);
    for (const c of clients.values()) {
      player=c.actor;
      drive(dt,now-c.last>350?{}:c.input);
    }
    advanceRound(dt);
  }
  resetRound();
  module.exports={handle,tick};
}

if (!server) {
for (const button of roleButtons) {
  button.addEventListener('click', () => {
    if (network) { requestCommand(button.dataset.role); return; }
    if (round.mode === button.dataset.role) return;
    round.mode = button.dataset.role;
    if (round.active || round.winner || player.vault || killer.breaking) resetRound();
    else switchPracticeRole();
    for (const option of roleButtons) option.setAttribute('aria-pressed', String(option === button));
  });
}
document.querySelector('#reset').addEventListener('click', () => network ? requestCommand('reset') : resetRound());
startButton.addEventListener('click', () => {
  if (network) { startAudio(); requestCommand('start'); return; }
  resetRound();
  round.active = true;
  killer.nextPlan = 0;
  startAudio();
  updateFeedback();
});
soundButton.addEventListener('click', () => {
  sound.enabled = !sound.enabled;
  soundButton.setAttribute('aria-pressed', String(sound.enabled));
  soundButton.textContent = sound.enabled ? 'Som ligado' : 'Som mudo';
  if (sound.enabled) startAudio();
  if (sound.context) sound.master.gain.setTargetAtTime(sound.enabled ? 1 : 0, sound.context.currentTime, 0.02);
});

setupTouch();
resetRound();
prepareCanvas();
if (network) connect();
let previous = performance.now();
function frame(now) {
  update(Math.max(0, Math.min((now - previous) / 1000, 0.03)));
  previous = now;
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

}
