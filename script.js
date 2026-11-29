const canvas = document.createElement('canvas'); document.body.appendChild(canvas); const ctx = canvas.getContext('2d');
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();

const MAP_SIZE = 10000, GRID_SIZE = 60, CAMERA_ZOOM = 0.85, PARRY_WINDOW = 140;
const RELOAD_TIMES = { fists: 450, axe: 850, pickaxe: 950, katana: 600, food: 300, meat: 350, cooked_meat: 350, potion: 300 };
const ITEM_DEFS = {
  axe: { name: 'Hacha', stackable: false }, pickaxe: { name: 'Pico', stackable: false }, katana: { name: 'Katana', stackable: false },
  wood: { name: 'Madera', stackable: true }, stone: { name: 'Piedra', stackable: true }, gold: { name: 'Oro', stackable: true },
  food: { name: 'Fruta', stackable: true }, meat: { name: 'Carne', stackable: true }, cooked_meat: { name: 'Asado', stackable: true }, potion: { name: 'Poción', stackable: true }
};

const INVENTORY_SIZE = 36, MAX_STACK = 64;
const inventory = new Array(INVENTORY_SIZE).fill(null);
inventory = { id: 'axe', count: 1 }; inventory = { id: 'pickaxe', count: 1 }; inventory = { id: 'katana', count: 1 };
let isInventoryOpen = false, isCraftingOpen = false, selectedHotbarSlot = 0, cursorItem = null, mouseX = 0, mouseY = 0;

function addItemToInventory(id, amount) {
  let rem = amount;
  if (ITEM_DEFS[id].stackable) {
    for (let i = 0; i < INVENTORY_SIZE; i++) {
      if (inventory[i] && inventory[i].id === id && inventory[i].count < MAX_STACK) {
        const add = Math.min(MAX_STACK - inventory[i].count, rem); inventory[i].count += add; rem -= add; if (rem <= 0) return true;
      }
    }
  }
  for (let i = 0; i < INVENTORY_SIZE; i++) {
    if (!inventory[i]) { const add = ITEM_DEFS[id].stackable ? Math.min(MAX_STACK, rem) : 1; inventory[i] = { id, count: add }; rem -= add; if (rem <= 0) return true; }
  }
  return rem === 0;
}

function consumeItem(id, amount) {
  let total = 0; for (let i = 0; i < INVENTORY_SIZE; i++) if (inventory[i] && inventory[i].id === id) total += inventory[i].count;
  if (total < amount) return false;
  let rem = amount;
  for (let i = INVENTORY_SIZE - 1; i >= 0; i--) {
    if (inventory[i] && inventory[i].id === id) {
      const take = Math.min(inventory[i].count, rem); inventory[i].count -= take; rem -= take;
      if (inventory[i].count <= 0) inventory[i] = null; if (rem <= 0) break;
    }
  }
  return true;
}

function getEquippedType() { return inventory[selectedHotbarSlot] ? inventory[selectedHotbarSlot].id : 'fists'; }

let camX = MAP_SIZE / 2, camY = MAP_SIZE / 2, gameState = 'menu', playerName = 'Superviviente', dayTime = 0.25, animClock = 0;
const DAY_SPEED = 0.00018;
const player = { x: MAP_SIZE / 2, y: MAP_SIZE / 2, radius: 26, handRadius: 9, skinColor: '#f5cba7', outlineColor: '#333', outlineWidth: 3.5, angle: 0, baseSpeed: 6.8, hp: 100, maxHp: 100, isAttacking: false, attackProgress: 0, attackSpeed: 0.15, attackHand: 'right', lastAttackTime: 0, isBlocking: false, blockStartTime: 0 };

const effects = new Array(), resources = new Array(), cabins = new Array(), animals = new Array(), structures = new Array();
const butterflies = new Array(), fireflies = new Array(), grassDetails = new Array();
const bflyColors = new Array('#ffd54f', '#4fc3f7', '#ff8a65', '#f48fb1');
const flowerColors = new Array('#ffffff', '#fff59d', '#81d4fa', '#f48fb1');
const BUILD_LIST = new Array(
  { id: 'cabin', name: 'Cabaña', cost: '20 Madera' }, { id: 'workbench', name: 'Mesa de Trabajo', cost: '8 Mad + 4 Pie' },
  { id: 'campfire', name: 'Fogata', cost: '6 Mad + 4 Pie' }, { id: 'chest', name: 'Cofre', cost: '10 Madera' }, { id: 'wall', name: 'Muro Pinchos', cost: '5 Madera' }
);
let selectedBuildIdx = 0;

for (let i = 0; i < 120; i++) butterflies.push({ x: Math.random() * MAP_SIZE, y: Math.random() * MAP_SIZE, angle: Math.random() * Math.PI * 2, wingPhase: Math.random() * 10, color: bflyColors[Math.floor(Math.random() * bflyColors.length)], speed: 1.6 + Math.random() * 1.2 });
for (let i = 0; i < 180; i++) fireflies.push({ x: Math.random() * MAP_SIZE, y: Math.random() * MAP_SIZE, angle: Math.random() * Math.PI * 2, glowPhase: Math.random() * Math.PI * 2, speed: 0.9 + Math.random() * 0.8 });
for (let i = 0; i < 4500; i++) grassDetails.push({ x: Math.random() * MAP_SIZE, y: Math.random() * MAP_SIZE, kind: Math.random() < 0.78 ? 'tuft' : 'flower', color: flowerColors[Math.floor(Math.random() * flowerColors.length)], scale: 0.7 + Math.random() * 0.6 });

for (let i = 0; i < 1150; i++) {
  const rand = Math.random(); let type = 'tree', radius = 58;
  if (rand < 0.24) { type = 'stone'; radius = 42; } else if (rand < 0.36) { type = 'gold'; radius = 44; } else if (rand < 0.52) { type = 'bush'; radius = 36; }
  const rx = Math.random() * (MAP_SIZE - 300) + 150, ry = Math.random() * (MAP_SIZE - 300) + 150;
  if (Math.hypot(rx - player.x, ry - player.y) > 220) {
    let ok = true;
    for (let j = resources.length - 1; j >= Math.max(0, resources.length - 45); j--) if (Math.hypot(rx - resources[j].x, ry - resources[j].y) < radius + resources[j].radius + 25) { ok = false; break; }
    if (ok) resources.push({ x: rx, y: ry, type, radius, hitAnim: 0 });
  }
}

function spawnAnimal(nearCenter = false) {
  const r = Math.random(); let type = 'rabbit', hp = 30, speed = 4.4, radius = 18, meat = 1, dmg = 0;
  if (r < 0.35) { type = 'boar'; hp = 85; speed = 3.5; radius = 26; meat = 3; dmg = 12; } else if (r < 0.65) { type = 'wolf'; hp = 75; speed = 4.7; radius = 24; meat = 2; dmg = 16; }
  const ax = nearCenter ? (MAP_SIZE / 2) + (Math.random() - 0.5) * 1600 : Math.random() * (MAP_SIZE - 400) + 200;
  const ay = nearCenter ? (MAP_SIZE / 2) + (Math.random() - 0.5) * 1600 : Math.random() * (MAP_SIZE - 400) + 200;
  animals.push({ x: Math.max(150, Math.min(MAP_SIZE - 150, ax)), y: Math.max(150, Math.min(MAP_SIZE - 150, ay)), type, hp, maxHp: hp, speed, radius, meat, dmg, angle: Math.random() * Math.PI * 2, wanderTimer: Math.random() * 120, aggro: (type === 'wolf'), attackCooldown: 0, stunTimer: 0, animTime: Math.random() * 10, isMoving: false });
}
for (let i = 0; i < 160; i++) spawnAnimal(i < 25);

const menuDiv = document.createElement('div');
menuDiv.innerHTML = `
  <div id="mainMenu" style="position:fixed;inset:0;background:rgba(0,0,0,0.45);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:100;">
    <h1 class="io-title">SURVIVALIST<span style="color:#ffd54f;">.IO</span></h1>
    <p class="io-subtitle">Recolecta, caza y construye tu refugio</p>
    <div style="background:rgba(38,50,56,0.92);padding:24px 28px;border-radius:14px;border:3px solid #90a4ae;display:flex;flex-direction:column;gap:14px;width:300px;box-shadow:0 12px 30px rgba(0,0,0,0.5);">
      <input id="nameInput" type="text" maxlength="16" placeholder="Tu nombre..." value="Superviviente" style="padding:12px;font-size:16px;border-radius:8px;border:2px solid #546e7a;background:#1c2529;color:#fff;text-align:center;font-weight:bold;outline:none;">
      <div style="display:flex;justify-content:center;gap:10px;">
        <button class="skinBtn" data-color="#f5cba7" style="width:32px;height:32px;border-radius:50%;background:#f5cba7;border:3px solid #ffd54f;cursor:pointer;"></button>
        <button class="skinBtn" data-color="#d7a179" style="width:32px;height:32px;border-radius:50%;background:#d7a179;border:3px solid #333;cursor:pointer;"></button>
        <button class="skinBtn" data-color="#8d5524" style="width:32px;height:32px;border-radius:50%;background:#8d5524;border:3px solid #333;cursor:pointer;"></button>
        <button class="skinBtn" data-color="#ffe0b2" style="width:32px;height:32px;border-radius:50%;background:#ffe0b2;border:3px solid #333;cursor:pointer;"></button>
      </div>
      <button id="playBtn" style="padding:14px;font-size:20px;font-weight:bold;background:#689f38;color:#fff;border:none;border-radius:8px;cursor:pointer;box-shadow:0 4px 0 #33691e;">JUGAR</button>
    </div>
  </div>
  <div id="deadMenu" style="position:fixed;inset:0;background:rgba(120,0,0,0.55);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:100;">
    <h1 class="io-title" style="color:#ff5252;">¡HAS MUERTO!</h1>
    <button id="respawnBtn" style="padding:14px 32px;font-size:20px;font-weight:bold;background:#ffd54f;color:#212121;border:none;border-radius:8px;cursor:pointer;box-shadow:0 4px 0 #f57f17;">REAPARECER</button>
  </div>
`;
document.body.appendChild(menuDiv);

document.querySelectorAll('.skinBtn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.skinBtn').forEach(b => b.style.borderColor = '#333');
    btn.style.borderColor = '#ffd54f';
    player.skinColor = btn.dataset.color;
  };
});

document.getElementById('playBtn').onclick = () => {
  const val = document.getElementById('nameInput').value.trim();
  playerName = val || 'Superviviente';
  isInventoryOpen = false; isCraftingOpen = false;
  player.hp = player.maxHp; player.x = MAP_SIZE / 2; player.y = MAP_SIZE / 2;
  camX = player.x; camY = player.y;
  document.getElementById('mainMenu').style.display = 'none';
  gameState = 'playing';
};

document.getElementById('respawnBtn').onclick = () => {
  isInventoryOpen = false; isCraftingOpen = false;
  player.hp = player.maxHp; player.x = MAP_SIZE / 2; player.y = MAP_SIZE / 2;
  camX = player.x; camY = player.y;
  document.getElementById('deadMenu').style.display = 'none';
  gameState = 'playing';
};

const keys = {}; let isLeftDown = false, isRightDown = false;

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (gameState !== 'playing') return;
  if (k === 'n') dayTime = (dayTime + 0.15) % 1.0;
  if (k === 'r' && !isInventoryOpen && !isCraftingOpen) {
    selectedBuildIdx = (selectedBuildIdx + 1) % BUILD_LIST.length;
    const b = BUILD_LIST[selectedBuildIdx];
    effects.push({ x: player.x, y: player.y - 42, text: 'Plano: ' + b.name + ' (' + b.cost + ')', color: '#00e5ff', life: 35 });
  }
  if (k === 'b' && !isInventoryOpen && !isCraftingOpen) {
    const b = BUILD_LIST[selectedBuildIdx], dist = b.id === 'cabin' ? 210 : 105;
    const cx = Math.max(150, Math.min(MAP_SIZE - 150, player.x + Math.cos(player.angle) * dist));
    const cy = Math.max(150, Math.min(MAP_SIZE - 150, player.y + Math.sin(player.angle) * dist));
    if (b.id === 'cabin') cabins.push({ x: cx, y: cy, width: 280, height: 240, wallThick: 18, doorWidth: 74, woodCurrent: 0, woodRequired: 20, roofAlpha: 1.0, doorOpen: false, doorAngle: 0 });
    else if (b.id === 'workbench') structures.push({ type: 'workbench', x: cx, y: cy, radius: 44, woodCur: 0, woodReq: 8, stoneCur: 0, stoneReq: 4 });
    else if (b.id === 'campfire') structures.push({ type: 'campfire', x: cx, y: cy, radius: 36, woodCur: 0, woodReq: 6, stoneCur: 0, stoneReq: 4 });
    else if (b.id === 'chest') structures.push({ type: 'chest', x: cx, y: cy, radius: 34, woodCur: 0, woodReq: 10, stoneCur: 0, stoneReq: 0 });
    else if (b.id === 'wall') structures.push({ type: 'wall', x: cx, y: cy, radius: 36, angle: player.angle + Math.PI / 2, woodCur: 0, woodReq: 5, stoneCur: 0, stoneReq: 0 });
    effects.push({ x: cx, y: cy - 30, text: 'Plano: ' + b.name + ' [F: Construir]', color: '#00e5ff', life: 42 });
  }
  if (k === 'f' && !isInventoryOpen && !isCraftingOpen) {
    for (let i = 0; i < structures.length; i++) {
      const s = structures[i];
      if ((s.woodCur < s.woodReq || s.stoneCur < s.stoneReq) && Math.hypot(player.x - s.x, player.y - s.y) < 130) {
        if (s.woodCur < s.woodReq && consumeItem('wood', 1)) { s.woodCur++; const done = (s.woodCur >= s.woodReq && s.stoneCur >= s.stoneReq); effects.push({ x: s.x, y: s.y - 35, text: done ? '¡Construido!' : '-1 Madera', color: done ? '#76ff03' : '#ffd54f', life: 28 }); }
        else if (s.stoneCur < s.stoneReq && consumeItem('stone', 1)) { s.stoneCur++; const done = (s.woodCur >= s.woodReq && s.stoneCur >= s.stoneReq); effects.push({ x: s.x, y: s.y - 35, text: done ? '¡Construido!' : '-1 Piedra', color: done ? '#76ff03' : '#e0e0e0', life: 28 }); }
        else effects.push({ x: player.x, y: player.y - 35, text: '¡Falta Madera o Piedra!', color: '#ff5252', life: 28 });
        return;
      }
    }
    for (let i = 0; i < cabins.length; i++) {
      const c = cabins[i];
      if (c.woodCurrent < c.woodRequired && Math.hypot(player.x - c.x, player.y - c.y) < 220) {
        if (consumeItem('wood', 1)) { c.woodCurrent++; effects.push({ x: c.x, y: c.y - 45, text: c.woodCurrent >= 20 ? '¡Cabaña completada!' : '-1 Madera (' + c.woodCurrent + '/20)', color: c.woodCurrent >= 20 ? '#76ff03' : '#ffd54f', life: 32 }); }
        else effects.push({ x: player.x, y: player.y - 35, text: '¡No tienes Madera!', color: '#ff5252', life: 32 });
        break;
      }
    }
  }
  if (k === 'c' && isCraftingOpen) {
    if (consumeItem('food', 2) && consumeItem('gold', 1)) { addItemToInventory('potion', 1); effects.push({ x: player.x, y: player.y - 40, text: '+1 Poción fabricada!', color: '#76ff03', life: 35 }); }
    else effects.push({ x: player.x, y: player.y - 40, text: 'Necesitas 2 Frutas + 1 Oro', color: '#ff5252', life: 32 });
  }
  if (k === 'e') {
    if (isCraftingOpen) { isCraftingOpen = false; return; }
    if (!isInventoryOpen) {
      for (let i = 0; i < structures.length; i++) {
        const s = structures[i];
        if (s.woodCur >= s.woodReq && s.stoneCur >= s.stoneReq && Math.hypot(player.x - s.x, player.y - s.y) < 95) {
          if (s.type === 'campfire') {
            if (consumeItem('meat', 1)) { addItemToInventory('cooked_meat', 1); effects.push({ x: s.x, y: s.y - 35, text: '¡Carne Asada! (+65 HP)', color: '#ffd54f', life: 38 }); }
            else effects.push({ x: s.x, y: s.y - 35, text: 'Necesitas Carne cruda', color: '#ffab91', life: 32 });
            return;
          } else if (s.type === 'workbench') { isCraftingOpen = true; isLeftDown = false; isRightDown = false; return; }
          else if (s.type === 'chest') { addItemToInventory('wood', 2); effects.push({ x: s.x, y: s.y - 35, text: 'Cofre revisado (+2 Madera)', color: '#ffd54f', life: 32 }); return; }
        }
      }
      for (let i = 0; i < cabins.length; i++) {
        const c = cabins[i];
        if (c.woodCurrent >= c.woodRequired && Math.hypot(player.x - c.x, player.y - (c.y + c.height / 2)) < 95) { c.doorOpen = !c.doorOpen; return; }
      }
    }
    isInventoryOpen = !isInventoryOpen; isLeftDown = false; isRightDown = false;
    if (!isInventoryOpen && cursorItem) { addItemToInventory(cursorItem.id, cursorItem.count); cursorItem = null; }
  }
  if (e.key >= '1' && e.key <= '9') selectedHotbarSlot = parseInt(e.key) - 1;
});

window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);
window.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; if (gameState === 'playing' && !isInventoryOpen && !isCraftingOpen) player.angle = Math.atan2(mouseY - canvas.height / 2, mouseX - canvas.width / 2); });
window.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('mousedown', (e) => {
  if (gameState !== 'playing' || isCraftingOpen) return;
  if (isInventoryOpen) {
    if (e.button === 0) {
      const slotSize = 54, gap = 8, panelW = 9 * slotSize + 8 * gap + 36, panelH = 4 * slotSize + 3 * gap + 78;
      const sx = (canvas.width - panelW) / 2 + 18, sy = (canvas.height - panelH) / 2 + 28;
      for (let i = 0; i < INVENTORY_SIZE; i++) {
        const rx = i >= 9 ? sx + ((i - 9) % 9) * (slotSize + gap) : sx + i * (slotSize + gap);
        const ry = i >= 9 ? sy + Math.floor((i - 9) / 9) * (slotSize + gap) : sy + 3 * (slotSize + gap) + 14;
        if (mouseX >= rx && mouseX <= rx + slotSize && mouseY >= ry && mouseY <= ry + slotSize) {
          const clk = inventory[i];
          if (!cursorItem) { if (clk) { cursorItem = clk; inventory[i] = null; } }
          else if (!clk) { inventory[i] = cursorItem; cursorItem = null; }
          else if (clk.id === cursorItem.id && ITEM_DEFS[cursorItem.id].stackable && clk.count < MAX_STACK) { const tr = Math.min(MAX_STACK - clk.count, cursorItem.count); clk.count += tr; cursorItem.count -= tr; if (cursorItem.count <= 0) cursorItem = null; }
          else { inventory[i] = cursorItem; cursorItem = clk; }
          break;
        }
      }
    }
    return;
  }
  if (e.button === 0) isLeftDown = true;
  if (e.button === 2 && !isRightDown) { isRightDown = true; player.blockStartTime = performance.now(); }
});
window.addEventListener('mouseup', (e) => { if (e.button === 0) isLeftDown = false; if (e.button === 2) isRightDown = false; });

function performPrimaryAction() {
  const eq = getEquippedType();
  if (eq === 'food' || eq === 'meat' || eq === 'cooked_meat' || eq === 'potion') {
    const heal = { food: 20, meat: 35, cooked_meat: 65, potion: 85 }[eq] || 20;
    const slot = inventory[selectedHotbarSlot];
    if (slot && slot.count > 0 && player.hp < player.maxHp) { player.hp = Math.min(player.maxHp, player.hp + heal); slot.count--; if (slot.count <= 0) inventory[selectedHotbarSlot] = null; effects.push({ x: player.x, y: player.y - 35, text: '+' + heal + ' HP', color: '#76ff03', life: 35 }); }
    return;
  }
  const reach = { fists: 48, axe: 66, pickaxe: 66, katana: 78 }[eq] || 48, dmg = { fists: 10, axe: 22, pickaxe: 18, katana: 34 }[eq] || 10;
  const hx = player.x + Math.cos(player.angle) * reach, hy = player.y + Math.sin(player.angle) * reach;

  for (let i = animals.length - 1; i >= 0; i--) {
    const a = animals[i];
    if (Math.hypot(hx - a.x, hy - a.y) < a.radius + 32) {
      a.hp -= dmg; a.x += Math.cos(player.angle) * 16; a.y += Math.sin(player.angle) * 16;
      if (a.type === 'boar') a.aggro = true;
      effects.push({ x: a.x, y: a.y - 25, text: '-' + dmg, color: '#ff5252', life: 25 });
      if (a.hp <= 0) { addItemToInventory('meat', a.meat); effects.push({ x: a.x, y: a.y - 40, text: '+' + a.meat + ' Carne', color: '#ffcc80', life: 40 }); animals.splice(i, 1); spawnAnimal(false); }
    }
  }
  for (let i = 0; i < resources.length; i++) {
    const r = resources[i];
    if (Math.hypot(hx - r.x, hy - r.y) < r.radius + 26) {
      r.hitAnim = 1.0;
      if (r.type === 'tree') { if (eq === 'axe' && addItemToInventory('wood', 3)) effects.push({ x: r.x, y: r.y - 20, text: '+3 Madera', color: '#d7ccc8', life: 35 }); else if (eq !== 'axe') effects.push({ x: r.x, y: r.y - 20, text: '¡Usa el Hacha!', color: '#ffab91', life: 32 }); }
      else if (r.type === 'stone') { if (eq === 'pickaxe' && addItemToInventory('stone', 3)) effects.push({ x: r.x, y: r.y - 20, text: '+3 Piedra', color: '#e0e0e0', life: 35 }); else if (eq !== 'pickaxe') effects.push({ x: r.x, y: r.y - 20, text: '¡Usa el Pico!', color: '#ffab91', life: 32 }); }
      else if (r.type === 'gold') { if (eq === 'pickaxe' && addItemToInventory('gold', 2)) effects.push({ x: r.x, y: r.y - 20, text: '+2 Oro', color: '#ffd54f', life: 35 }); else if (eq !== 'pickaxe') effects.push({ x: r.x, y: r.y - 20, text: '¡Usa el Pico!', color: '#ffab91', life: 32 }); }
      else if (r.type === 'bush') { if (eq === 'fists' && addItemToInventory('food', 2)) effects.push({ x: r.x, y: r.y - 20, text: '+2 Fruta', color: '#ff8a80', life: 35 }); else if (eq !== 'fists') effects.push({ x: r.x, y: r.y - 20, text: '¡Usa tus Puños!', color: '#ffab91', life: 32 }); }
    }
  }
}

function updateAnimals(now, eq) {
  for (let i = 0; i < animals.length; i++) {
    const a = animals[i]; a.animTime += 0.05;
    if (a.attackCooldown > 0) a.attackCooldown--;
    if (a.stunTimer > 0) { a.stunTimer--; continue; }
    const d = Math.hypot(player.x - a.x, player.y - a.y); let moving = false;
    if (gameState === 'playing' && a.type === 'rabbit' && d < 220) { a.angle = Math.atan2(a.y - player.y, a.x - player.x); a.x += Math.cos(a.angle) * a.speed; a.y += Math.sin(a.angle) * a.speed; moving = true; }
    else if (gameState === 'playing' && a.aggro && d < 380) {
      a.angle = Math.atan2(player.y - a.y, player.x - a.x);
      if (d > player.radius + a.radius + 8) { a.x += Math.cos(a.angle) * a.speed; a.y += Math.sin(a.angle) * a.speed; moving = true; }
      else if (a.attackCooldown <= 0) {
        a.attackCooldown = 65;
        if (player.isBlocking && (eq === 'katana' || eq === 'fists')) {
          if (eq === 'katana' && (now - player.blockStartTime) <= PARRY_WINDOW) { a.stunTimer = 90; a.hp -= 20; a.x -= Math.cos(a.angle) * 35; a.y -= Math.sin(a.angle) * 35; effects.push({ x: a.x, y: a.y - 30, text: '¡PARRY! (-20)', color: '#00e5ff', life: 35 }); }
          else { player.hp = Math.max(0, player.hp - Math.floor(a.dmg * 0.35)); effects.push({ x: player.x, y: player.y - 35, text: 'Bloqueado', color: '#ffd54f', life: 28 }); }
        } else { player.hp = Math.max(0, player.hp - a.dmg); effects.push({ x: player.x, y: player.y - 35, text: '-' + a.dmg + ' HP', color: '#ff5252', life: 30 }); }
      }
    } else {
      a.wanderTimer--; if (a.wanderTimer <= 0) { a.wanderTimer = 90 + Math.random() * 140; a.angle += (Math.random() - 0.5) * 2.5; }
      if (a.wanderTimer > 45) { a.x += Math.cos(a.angle) * (a.speed * 0.4); a.y += Math.sin(a.angle) * (a.speed * 0.4); moving = true; }
    }
    a.x = Math.max(100, Math.min(MAP_SIZE - 100, a.x)); a.y = Math.max(100, Math.min(MAP_SIZE - 100, a.y)); a.isMoving = moving;
  }
}

function drawSlotBox(x, y, size, data, sel, hint) {
  ctx.save(); ctx.fillStyle = sel ? 'rgba(0,0,0,0.8)' : 'rgba(25,25,25,0.72)'; ctx.beginPath(); ctx.roundRect(x, y, size, size, 6); ctx.fill();
  ctx.lineWidth = sel ? 3 : 2; ctx.strokeStyle = sel ? '#ffd54f' : 'rgba(255,255,255,0.25)'; ctx.stroke();
  if (hint) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = 'bold 10px "Fredoka", sans-serif'; ctx.fillText(hint, x + 5, y + 12); }
  if (data) {
    drawItemIcon(ctx, data.id, x + size / 2, y + size / 2 - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 9px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(ITEM_DEFS[data.id].name, x + size / 2, y + size - 5);
    if (data.count > 1) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'right'; ctx.strokeText(data.count, x + size - 5, y + 15); ctx.fillText(data.count, x + size - 5, y + 15); }
  }
  ctx.restore();
}

function lerpColor(c1, c2, t) {
  return 'rgb(' + Math.round(c1[0] + (c2[0] - c1[0]) * t) + ',' + Math.round(c1[1] + (c2[1] - c1[1]) * t) + ',' + Math.round(c1[2] + (c2[2] - c1[2]) * t) + ')';
}

function loop() {
  const now = performance.now(), eq = getEquippedType(), reload = Math.min(1, (now - player.lastAttackTime) / (RELOAD_TIMES[eq] || 450));
  dayTime = (dayTime + DAY_SPEED) % 1.0;
  let nightAlpha = 0, sunsetAlpha = 0;
  if (dayTime >= 0.48 && dayTime < 0.58) { const t = (dayTime - 0.48) / 0.10; sunsetAlpha = Math.sin(t * Math.PI) * 0.28; nightAlpha = t * 0.68; }
  else if (dayTime >= 0.58 && dayTime < 0.88) nightAlpha = 0.68;
  else if (dayTime >= 0.88) { const t = (dayTime - 0.88) / 0.12; sunsetAlpha = Math.sin(t * Math.PI) * 0.22; nightAlpha = (1 - t) * 0.68; }
  const isNight = nightAlpha > 0.35;

  if (!isNight) for (let i = 0; i < butterflies.length; i++) { const b = butterflies[i]; b.wingPhase += 0.35; b.angle += (Math.random() - 0.5) * 0.35; b.x = (b.x + Math.cos(b.angle) * b.speed + MAP_SIZE) % MAP_SIZE; b.y = (b.y + Math.sin(b.angle) * b.speed + MAP_SIZE) % MAP_SIZE; }
  if (nightAlpha > 0.15) for (let i = 0; i < fireflies.length; i++) { const f = fireflies[i]; f.glowPhase += 0.08; f.angle += (Math.random() - 0.5) * 0.25; f.x = (f.x + Math.cos(f.angle) * f.speed + MAP_SIZE) % MAP_SIZE; f.y = (f.y + Math.sin(f.angle) * f.speed + MAP_SIZE) % MAP_SIZE; }

  if (gameState === 'menu') { camX = MAP_SIZE / 2 + Math.cos(now * 0.00018) * 1200; camY = MAP_SIZE / 2 + Math.sin(now * 0.00018) * 1200; }
  else { camX = player.x; camY = player.y; }

  if (gameState === 'playing' && player.hp <= 0) { gameState = 'dead'; isLeftDown = false; isRightDown = false; document.getElementById('deadMenu').style.display = 'flex'; }
  player.isBlocking = (gameState === 'playing') && !isInventoryOpen && !isCraftingOpen && isRightDown && (eq === 'fists' || eq === 'katana');
  if (player.isBlocking) { player.isAttacking = false; player.attackProgress = 0; }

  if (gameState === 'playing' && !isInventoryOpen && !isCraftingOpen) {
    const spd = player.isBlocking ? player.baseSpeed * 0.55 : player.baseSpeed;
    let dx = 0, dy = 0; if (keys['w']) dy -= 1; if (keys['s']) dy += 1; if (keys['a']) dx -= 1; if (keys['d']) dx += 1;
    if (dx !== 0 || dy !== 0) { const l = Math.hypot(dx, dy); player.x += (dx / l) * spd; player.y += (dy / l) * spd; }
    player.x = Math.max(player.radius, Math.min(MAP_SIZE - player.radius, player.x)); player.y = Math.max(player.radius, Math.min(MAP_SIZE - player.radius, player.y));

    for (let i = 0; i < resources.length; i++) { const r = resources[i], d = Math.hypot(player.x - r.x, player.y - r.y), m = player.radius + r.radius; if (d < m && d > 0) { player.x += ((player.x - r.x) / d) * (m - d); player.y += ((player.y - r.y) / d) * (m - d); } }
    for (let i = 0; i < structures.length; i++) { const s = structures[i]; if (s.woodCur < s.woodReq || s.stoneCur < s.stoneReq) continue; const d = Math.hypot(player.x - s.x, player.y - s.y), m = player.radius + s.radius; if (d < m && d > 0) { player.x += ((player.x - s.x) / d) * (m - d); player.y += ((player.y - s.y) / d) * (m - d); } }
    for (let idx = 0; idx < cabins.length; idx++) {
      const c = cabins[idx]; if (c.woodCurrent < c.woodRequired) continue;
      const hw = c.width / 2, hh = c.height / 2, t = c.wallThick, sw = (c.width - c.doorWidth) / 2;
      const walls = new Array({x:c.x-hw,y:c.y-hh,w:c.width,h:t},{x:c.x-hw,y:c.y-hh,w:t,h:c.height},{x:c.x+hw-t,y:c.y-hh,w:t,h:c.height},{x:c.x-hw,y:c.y+hh-t,w:sw,h:t},{x:c.x+hw-sw,y:c.y+hh-t,w:sw,h:t});
      if (!c.doorOpen) walls.push({x:c.x-c.doorWidth/2,y:c.y+hh-t,w:c.doorWidth,h:t});
      for (let i = 0; i < walls.length; i++) { const w = walls[i], cx = Math.max(w.x, Math.min(player.x, w.x + w.w)), cy = Math.max(w.y, Math.min(player.y, w.y + w.h)), d = Math.hypot(player.x - cx, player.y - cy); if (d < player.radius && d > 0) { player.x += ((player.x - cx) / d) * (player.radius - d); player.y += ((player.y - cy) / d) * (player.radius - d); } }
    }
    if (isLeftDown && !player.isBlocking && !player.isAttacking && reload >= 1) { player.isAttacking = true; player.attackProgress = 0; player.lastAttackTime = now; if (eq === 'fists') player.attackHand = (player.attackHand === 'right') ? 'left' : 'right'; performPrimaryAction(); }
  }
  if (player.isAttacking) { player.attackProgress += player.attackSpeed; if (player.attackProgress >= 1) { player.isAttacking = false; player.attackProgress = 0; } }
  updateAnimals(now, eq);

  ctx.fillStyle = '#7da13e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2); ctx.scale(CAMERA_ZOOM, CAMERA_ZOOM); ctx.translate(-camX, -camY);

  const dayRGB = new Array(182, 219, 102), sunsetRGB = new Array(198, 178, 86), nightRGB = new Array(42, 92, 168);
  const nightFactor = Math.min(1, nightAlpha / 0.68), sunsetFactor = Math.min(1, sunsetAlpha / 0.28);
  let groundColor = lerpColor(dayRGB, nightRGB, nightFactor);
  if (sunsetFactor > 0.05 && nightFactor < 0.7) groundColor = lerpColor(dayRGB, sunsetRGB, sunsetFactor * 0.8);
  const tuftColor = lerpColor(new Array(104, 159, 56), new Array(26, 64, 128), nightFactor);
  const borderColor = lerpColor(new Array(85, 139, 47), new Array(22, 54, 110), nightFactor);

  ctx.fillStyle = groundColor; ctx.fillRect(0, 0, MAP_SIZE, MAP_SIZE);
  const hw = (canvas.width / 2) / CAMERA_ZOOM, hh = (canvas.height / 2) / CAMERA_ZOOM;
  const sx = Math.max(0, Math.floor((camX - hw) / (GRID_SIZE * 2)) * (GRID_SIZE * 2)), ex = Math.min(MAP_SIZE, camX + hw + GRID_SIZE * 2);
  const sy = Math.max(0, Math.floor((camY - hh) / (GRID_SIZE * 2)) * (GRID_SIZE * 2)), ey = Math.min(MAP_SIZE, camY + hh + GRID_SIZE * 2);

  ctx.strokeStyle = 'rgba(85, 139, 47, 0.14)'; ctx.lineWidth = 1.5;
  for (let x = sx; x <= ex; x += GRID_SIZE * 2) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke(); }
  for (let y = sy; y <= ey; y += GRID_SIZE * 2) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke(); }

  for (let i = 0; i < grassDetails.length; i++) {
    const g = grassDetails[i];
    if (Math.abs(g.x - camX) < hw + 40 && Math.abs(g.y - camY) < hh + 40) {
      if (g.kind === 'tuft') { ctx.strokeStyle = tuftColor; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(g.x - 5 * g.scale, g.y - 4 * g.scale); ctx.lineTo(g.x, g.y + 3 * g.scale); ctx.lineTo(g.x + 5 * g.scale, g.y - 5 * g.scale); ctx.moveTo(g.x, g.y + 3 * g.scale); ctx.lineTo(g.x, g.y - 6 * g.scale); ctx.stroke(); }
      else { ctx.fillStyle = g.color; const r = 3.2 * g.scale; ctx.beginPath(); ctx.arc(g.x - r, g.y, r, 0, Math.PI * 2); ctx.arc(g.x + r, g.y, r, 0, Math.PI * 2); ctx.arc(g.x, g.y - r, r, 0, Math.PI * 2); ctx.arc(g.x, g.y + r, r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffb300'; ctx.beginPath(); ctx.arc(g.x, g.y, 2 * g.scale, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.strokeStyle = borderColor; ctx.lineWidth = 14; ctx.strokeRect(0, 0, MAP_SIZE, MAP_SIZE);

  for (let i = 0; i < cabins.length; i++) drawCabinBaseAndWalls(ctx, cabins[i]);
  animClock += 0.05;
  for (let i = 0; i < structures.length; i++) {
    const s = structures[i];
    if (s.type === 'workbench') drawWorkbenchModel(ctx, s); else if (s.type === 'campfire') drawCampfireModel(ctx, s, animClock); else if (s.type === 'chest') drawChestModel(ctx, s); else if (s.type === 'wall') drawWallModel(ctx, s);
    const done = (s.woodCur >= s.woodReq && s.stoneCur >= s.stoneReq);
    if (done && gameState === 'playing' && Math.hypot(player.x - s.x, player.y - s.y) < 95) {
      const label = s.type === 'campfire' ? '[E] Asar Carne' : (s.type === 'workbench' ? '[E] Abrir Mesa Crafteo' : (s.type === 'chest' ? '[E] Abrir Cofre' : ''));
      if (label) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(s.x - 80, s.y + 42, 160, 26, 6); ctx.fill(); ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, s.x, s.y + 59); ctx.restore(); }
    }
  }

  for (let i = 0; i < animals.length; i++) {
    const a = animals[i];
    if (Math.abs(a.x - camX) < hw + 100 && Math.abs(a.y - camY) < hh + 100) {
      ctx.save(); ctx.translate(a.x, a.y);
      if (a.hp < a.maxHp) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(-20, -a.radius - 14, 40, 5); ctx.fillStyle = '#ff5252'; ctx.fillRect(-19, -a.radius - 13, 38 * (a.hp / a.maxHp), 3); }
      ctx.rotate(a.angle);
      if (a.type === 'rabbit') drawRabbit(ctx, a.animTime, a.isMoving); else if (a.type === 'boar') drawBoar(ctx, a.animTime, a.isMoving, a.attackCooldown > 50); else drawWolf(ctx, a.animTime, a.isMoving, a.attackCooldown > 50);
      ctx.restore();
    }
  }

  for (let i = 0; i < resources.length; i++) {
    const r = resources[i];
    if (Math.abs(r.x - camX) < hw + 120 && Math.abs(r.y - camY) < hh + 120) {
      const b = r.hitAnim > 0 ? 1 + Math.sin(r.hitAnim * Math.PI) * 0.07 : 1; if (r.hitAnim > 0) r.hitAnim = Math.max(0, r.hitAnim - 0.14);
      if (r.type === 'tree') drawTree(ctx, r.x, r.y, r.radius, b); else if (r.type === 'stone') drawStone(ctx, r.x, r.y, r.radius, b); else if (r.type === 'gold') drawGold(ctx, r.x, r.y, r.radius, b); else if (r.type === 'bush') drawBush(ctx, r.x, r.y, r.radius, b);
    }
  }

  if (gameState !== 'menu') {
    ctx.save(); ctx.translate(player.x, player.y);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(playerName, 0, -player.radius - 25); ctx.fillText(playerName, 0, -player.radius - 25);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(-27, -player.radius - 18, 54, 7, 3); ctx.fill();
    ctx.fillStyle = player.hp > 35 ? '#76ff03' : '#ff5252'; ctx.beginPath(); ctx.roundRect(-26, -player.radius - 17, 52 * (player.hp / player.maxHp), 5, 2); ctx.fill();
    ctx.save();
    if (eq === 'axe' || eq === 'pickaxe') {
      const sw = player.isAttacking ? (player.attackProgress < 0.35 ? Math.pow(player.attackProgress / 0.35, 0.35) : 1 - ((player.attackProgress - 0.35) / 0.65)) : 0;
      ctx.rotate(player.angle + (player.isAttacking ? -0.25 + sw * 1.35 : 0));
      const rf = Math.sin(sw * Math.PI) * 6, rx = 21 + rf, ry = 17, lx = 24 + rf, ly = -14;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(Math.atan2(ly - ry, lx - rx)); if (eq === 'axe') drawAxe(ctx); else drawPickaxe(ctx); ctx.restore();
      ctx.fillStyle = player.skinColor; ctx.strokeStyle = player.outlineColor; ctx.lineWidth = player.outlineWidth;
      ctx.beginPath(); ctx.arc(lx, ly, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (eq === 'katana') {
      ctx.rotate(player.angle);
      let rA = 0.85, rD = player.radius + 2, lA = -0.55, lD = player.radius + 3, kA = 2.15;
      if (player.isBlocking) { rA = 0.88; rD = player.radius + 18; lA = -0.85; lD = player.radius + 2; kA = -1.42; }
      else if (player.isAttacking) { const s = player.attackProgress < 0.35 ? Math.pow(player.attackProgress / 0.35, 0.35) : 1 - ((player.attackProgress - 0.35) / 0.65); rA = 0.85 - s * 0.95; rD = player.radius + 2 + Math.sin(s * Math.PI) * 15; kA = 2.15 - s * 3.30; }
      const rx = Math.cos(rA) * rD, ry = Math.sin(rA) * rD;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(kA); drawKatana(ctx);
      if (player.isBlocking) { const parry = (now - player.blockStartTime) <= PARRY_WINDOW; ctx.beginPath(); ctx.moveTo(25, 10); ctx.lineTo(100, 4); ctx.strokeStyle = parry ? '#00e5ff' : 'rgba(255,255,255,0.85)'; ctx.lineWidth = parry ? 5.5 : 3.5; ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = player.skinColor; ctx.strokeStyle = player.outlineColor; ctx.lineWidth = player.outlineWidth;
      ctx.beginPath(); ctx.arc(Math.cos(lA) * lD, Math.sin(lA) * lD, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.rotate(player.angle);
      let rA = 0.58, rD = player.radius + 3, lA = -0.58, lD = player.radius + 3;
      if (player.isBlocking) { rA = 0.24; rD = player.radius + 7; lA = -0.24; lD = player.radius + 7; }
      else if (player.isAttacking) { const s = player.attackProgress < 0.35 ? Math.pow(player.attackProgress / 0.35, 0.4) : 1 - ((player.attackProgress - 0.35) / 0.65); if (player.attackHand === 'right') { rA -= s * 0.62; rD += s * 17; } else { lA += s * 0.62; lD += s * 17; } }
      const rx = Math.cos(rA) * rD, ry = Math.sin(rA) * rD;
      if (eq !== 'fists') drawItemIcon(ctx, eq, rx + 8, ry);
      ctx.fillStyle = player.skinColor; ctx.strokeStyle = player.outlineColor; ctx.lineWidth = player.outlineWidth;
      ctx.beginPath(); ctx.arc(Math.cos(lA) * lD, Math.sin(lA) * lD, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    if (reload < 1) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(-24, player.radius + 14, 48, 6, 3); ctx.fill(); ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.roundRect(-23, player.radius + 15, 46 * reload, 4, 2); ctx.fill(); }
    ctx.restore();
  }

  for (let i = 0; i < cabins.length; i++) drawCabinRoofAndPrompt(ctx, cabins[i], player);
  if (!isNight) {
    for (let i = 0; i < butterflies.length; i++) {
      const b = butterflies[i];
      if (Math.abs(b.x - camX) < hw + 50 && Math.abs(b.y - camY) < hh + 50) {
        const ws = Math.abs(Math.cos(b.wingPhase)) * 7 + 1.5; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle); ctx.fillStyle = b.color; ctx.strokeStyle = '#263238'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, -ws * 0.55, 4.5, ws * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, ws * 0.55, 4.5, ws * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
  }
  for (let i = effects.length - 1; i >= 0; i--) {
    const ef = effects[i]; ef.y -= 0.9; ef.life--; ctx.save(); ctx.font = 'bold 15px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = ef.color; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 3.5; ctx.strokeText(ef.text, ef.x, ef.y); ctx.fillText(ef.text, ef.x, ef.y); ctx.restore();
    if (ef.life <= 0) effects.splice(i, 1);
  }
  ctx.restore();

  if (sunsetAlpha > 0.01) { ctx.fillStyle = 'rgba(255, 143, 0, ' + (sunsetAlpha * 0.45) + ')'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  if (nightAlpha > 0.01) {
    ctx.save(); const nStrength = Math.min(1, nightAlpha / 0.68);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(' + Math.round(255 - nStrength * 145) + ',' + Math.round(255 - nStrength * 95) + ',255)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(16, 58, 130, ' + (nStrength * 0.24) + ')'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2); ctx.scale(CAMERA_ZOOM, CAMERA_ZOOM); ctx.translate(-camX, -camY);
    const hwN = (canvas.width / 2) / CAMERA_ZOOM + 50, hhN = (canvas.height / 2) / CAMERA_ZOOM + 50;
    for (let i = 0; i < fireflies.length; i++) {
      const f = fireflies[i];
      if (Math.abs(f.x - camX) < hwN && Math.abs(f.y - camY) < hhN) {
        const pulse = 0.45 + Math.sin(f.glowPhase) * 0.55, alpha = pulse * Math.min(1, nightAlpha * 1.7);
        ctx.fillStyle = 'rgba(198, 255, 0, ' + (alpha * 0.35) + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(244, 255, 129, ' + alpha + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, 3.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  if (gameState !== 'menu') {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(canvas.width - 185, 18, 165, 36, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(nightAlpha > 0.35 ? '🌙 Noche [N]' : (sunsetAlpha > 0.05 ? '🌅 Atardecer [N]' : '☀️ Día [N]'), canvas.width - 102, 41); ctx.restore();

    const exp = keys['m'] && !isInventoryOpen && !isCraftingOpen, ms = exp ? Math.min(canvas.width, canvas.height) * 0.7 : 150, mx = exp ? (canvas.width - ms) / 2 : 20, my = exp ? (canvas.height - ms) / 2 : canvas.height - ms - 20;
    ctx.save(); ctx.fillStyle = exp ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.35)'; ctx.fillRect(mx, my, ms, ms); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(mx, my, ms, ms);
    const sc = ms / MAP_SIZE;
    for (let i = 0; i < cabins.length; i++) { ctx.fillStyle = cabins[i].woodCurrent >= 20 ? '#ffb300' : '#00e5ff'; ctx.fillRect(mx + cabins[i].x * sc - 2.5, my + cabins[i].y * sc - 2.5, 5, 5); }
    ctx.beginPath(); ctx.arc(mx + player.x * sc, my + player.y * sc, exp ? 6 : 4.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    if (!exp) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = 'bold 11px "Fredoka", sans-serif'; ctx.fillText('[R: Plano (' + BUILD_LIST[selectedBuildIdx].name + ') | B: Colocar | F: Construir]', mx, my - 6); }
    ctx.restore();

    if (isCraftingOpen) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      const pw = 420, ph = 240, px = (canvas.width - pw) / 2, py = (canvas.height - ph) / 2;
      ctx.save(); ctx.fillStyle = '#263238'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 18px "Fredoka", sans-serif'; ctx.fillText('Mesa de Trabajo ([C] Poción | [E] Cerrar)', px + 20, py + 34);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Fredoka", sans-serif';
      ctx.fillText('• Poción Curativa (+85 HP): 2 Frutas + 1 Oro', px + 24, py + 80); ctx.fillText('  (Presiona [C] para fabricar Poción)', px + 24, py + 104); ctx.restore();
    } else if (!isInventoryOpen) {
      const slotSize = 54, gap = 8, totalW = 9 * slotSize + 8 * gap, hx = (canvas.width - totalW) / 2, hy = canvas.height - slotSize - 20;
      for (let i = 0; i < 9; i++) drawSlotBox(hx + i * (slotSize + gap), hy, slotSize, inventory[i], selectedHotbarSlot === i, String(i + 1));
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      const slotSize = 54, gap = 8, panelW = 9 * slotSize + 8 * gap + 36, panelH = 4 * slotSize + 3 * gap + 78, px = (canvas.width - panelW) / 2, py = (canvas.height - panelH) / 2 - 20;
      ctx.save(); ctx.fillStyle = '#263238'; ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(px, py, panelW, panelH, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 16px "Fredoka", sans-serif'; ctx.fillText('Inventario (Clic para mover | [E] Cerrar)', px + 18, py + 30);
      for (let i = 0; i < INVENTORY_SIZE; i++) {
        const rx = i >= 9 ? px + 18 + ((i - 9) % 9) * (slotSize + gap) : px + 18 + i * (slotSize + gap), ry = i >= 9 ? py + 48 + Math.floor((i - 9) / 9) * (slotSize + gap) : py + 48 + 3 * (slotSize + gap) + 14;
        drawSlotBox(rx, ry, slotSize, inventory[i], i < 9 && selectedHotbarSlot === i, i < 9 ? String(i + 1) : null);
      }
      if (cursorItem) drawItemIcon(ctx, cursorItem.id, mouseX, mouseY);
      ctx.restore();
    }
  }
  requestAnimationFrame(loop);
}
loop();
