const resources = new Array(), butterflies = new Array(), fireflies = new Array(), grassDetails = new Array();
const lakes = new Array(), rivers = new Array();
const bflyColors = new Array('#ffd54f', '#4fc3f7', '#ff8a65', '#f48fb1');
const flowerColors = new Array('#ffffff', '#fff59d', '#81d4fa', '#f48fb1');

function getDesertStartX(y) {
  return 6350 + Math.sin(y * 0.0012) * 320 + Math.cos(y * 0.0028) * 140;
}
function isInDesert(x, y) {
  return x >= getDesertStartX(y);
}

// Generador determinista (Seeded RNG) para que todos los jugadores de un mismo servidor tengan el MISMO mapa exacto
function createSeededRandom(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

function isPointInWater(px, py, extraMargin = 0) {
  for (let i = 0; i < lakes.length; i++) {
    const l = lakes.at(i);
    if (Math.hypot(px - l.x, py - l.y) < l.radius * 0.96 + extraMargin) return true;
  }
  for (let i = 0; i < rivers.length; i++) {
    const rv = rivers.at(i);
    for (let j = 0; j < rv.points.length - 1; j++) {
      const p1 = rv.points.at(j), p2 = rv.points.at(j + 1);
      if (distToSegment(px, py, p1.x, p1.y, p2.x, p2.y) < rv.width / 2 + extraMargin) return true;
    }
  }
  return false;
}

let currentWorldSeed = '';

function generateWorldForServer(seedStr) {
  if (currentWorldSeed === seedStr && resources.length > 0) return;
  currentWorldSeed = seedStr;

  rivers.length = 0;
  lakes.length = 0;
  resources.length = 0;
  grassDetails.length = 0;
  butterflies.length = 0;
  fireflies.length = 0;

  const rng = createSeededRandom('survivalist-map-' + seedStr);

  // 1. Generar 2 Ríos continuos deterministas por servidor
  function generateCrossRiver(horizontal) {
    const pts = new Array();
    const steps = 16;
    const width = 135 + rng() * 45;
    let pos = (MAP_SIZE * 0.22) + rng() * (MAP_SIZE * 0.56);
    if (Math.abs(pos - MAP_SIZE / 2) < 600) pos += 950;
    let drift = (rng() - 0.5) * 450;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mainAxis = -100 + t * (MAP_SIZE + 200);
      const wave = Math.sin(t * Math.PI * 2.5) * 420 + drift * t;
      const crossAxis = Math.max(400, Math.min(MAP_SIZE - 400, pos + wave));
      pts.push(horizontal ? { x: mainAxis, y: crossAxis } : { x: crossAxis, y: mainAxis });
    }
    rivers.push({ points: pts, width: width });
  }
  generateCrossRiver(true);
  generateCrossRiver(false);

  // 2. Generar 6 Lagos orgánicos separados deterministas
  let lakeAttempts = 0;
  while (lakes.length < 6 && lakeAttempts < 250) {
    lakeAttempts++;
    const lx = 900 + rng() * (MAP_SIZE - 1800);
    const ly = 900 + rng() * (MAP_SIZE - 1800);
    const baseR = 260 + rng() * 170;
    if (Math.hypot(lx - MAP_SIZE / 2, ly - MAP_SIZE / 2) < baseR + 550) continue;

    let tooClose = false;
    for (let prev = 0; prev < lakes.length; prev++) {
      const other = lakes.at(prev);
      if (Math.hypot(lx - other.x, ly - other.y) < baseR + other.radius + 1400) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;

    const verts = new Array();
    const count = 14;
    const phase1 = rng() * Math.PI * 2;
    const phase2 = rng() * Math.PI * 2;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      const deform = 1 + 0.16 * Math.sin(a * 3 + phase1) + 0.10 * Math.cos(a * 5 + phase2);
      verts.push({ x: lx + Math.cos(a) * baseR * deform, y: ly + Math.sin(a) * baseR * deform });
    }
    lakes.push({ x: lx, y: ly, radius: baseR, vertices: verts });
  }

  // 3. Mariposas, luciérnagas y detalles del pasto
  for (let i = 0; i < 120; i++) butterflies.push({ x: rng() * MAP_SIZE, y: rng() * MAP_SIZE, angle: rng() * Math.PI * 2, wingPhase: rng() * 10, color: bflyColors.at(Math.floor(rng() * bflyColors.length)), speed: 1.6 + rng() * 1.2 });
  for (let i = 0; i < 180; i++) fireflies.push({ x: rng() * MAP_SIZE, y: rng() * MAP_SIZE, angle: rng() * Math.PI * 2, glowPhase: rng() * Math.PI * 2, speed: 0.9 + rng() * 0.8 });

  for (let i = 0; i < 4500; i++) {
    const gx = rng() * MAP_SIZE, gy = rng() * MAP_SIZE;
    if (!isPointInWater(gx, gy, 36) && !isInDesert(gx, gy)) {
      grassDetails.push({ x: gx, y: gy, kind: rng() < 0.78 ? 'tuft' : 'flower', color: flowerColors.at(Math.floor(rng() * flowerColors.length)), scale: 0.7 + rng() * 0.6 });
    }
  }

  // 4. Árboles, piedras, oro, arbustos y recursos del desierto idénticos para todo el servidor
  for (let i = 0; i < 1150; i++) {
    const rx = rng() * (MAP_SIZE - 300) + 150, ry = rng() * (MAP_SIZE - 300) + 150;
    const rand = rng(); let type = 'tree', radius = 58;
    if (isInDesert(rx, ry)) {
      if (rand < 0.45) { type = 'cactus'; radius = 44; }
      else if (rand < 0.78) { type = 'desert_stone'; radius = 42; }
      else { type = 'dry_bush'; radius = 36; }
    } else {
      if (rand < 0.24) { type = 'stone'; radius = 42; }
      else if (rand < 0.36) { type = 'gold'; radius = 44; }
      else if (rand < 0.52) { type = 'bush'; radius = 36; }
    }
    if (Math.hypot(rx - MAP_SIZE / 2, ry - MAP_SIZE / 2) > 220 && !isPointInWater(rx, ry, radius + 40)) {
      let ok = true;
      for (let j = resources.length - 1; j >= Math.max(0, resources.length - 45); j--) {
        if (Math.hypot(rx - resources.at(j).x, ry - resources.at(j).y) < radius + resources.at(j).radius + 25) { ok = false; break; }
      }
      if (ok) resources.push({ x: rx, y: ry, type: type, radius: radius, hitAnim: 0 });
    }
  }
}

// Generar mapa inicial por defecto ('sa' = Sudamérica)
generateWorldForServer('sa');
