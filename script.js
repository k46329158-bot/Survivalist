const canvas = document.createElement('canvas'); document.body.appendChild(canvas); const ctx = canvas.getContext('2d');
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();

const MAP_SIZE = 10000, GRID_SIZE = 60, CAMERA_ZOOM = 0.85, PARRY_WINDOW = 140;
const RELOAD_TIMES = { fists: 450, axe: 850, pickaxe: 950, katana: 600, food: 300 };
const ITEM_DEFS = {
  axe: { name: 'Hacha', stackable: false, sub: 'Madera' }, pickaxe: { name: 'Pico', stackable: false, sub: 'Mineral' },
  katana: { name: 'Katana', stackable: false, sub: 'Combate' }, wood: { name: 'Madera', stackable: true, sub: 'Material' },
  stone: { name: 'Piedra', stackable: true, sub: 'Material' }, gold: { name: 'Oro', stackable: true, sub: 'Mineral' },
  food: { name: 'Fruta', stackable: true, sub: '+20 HP' }
};

const INVENTORY_SIZE = 36, MAX_STACK = 64;
const inventory = new Array(INVENTORY_SIZE).fill(null);
inventory[0] = { id: 'axe', count: 1 }; inventory[1] = { id: 'pickaxe', count: 1 }; inventory[2] = { id: 'katana', count: 1 };

let isInventoryOpen = false, selectedHotbarSlot = 0, cursorItem = null, mouseX = 0, mouseY = 0;

function addItemToInventory(id, amount) {
  let rem = amount;
  if (ITEM_DEFS[id].stackable) {
    for (let i = 0; i < INVENTORY_SIZE; i++) {
      if (inventory[i] && inventory[i].id === id && inventory[i].count < MAX_STACK) {
        const add = Math.min(MAX_STACK - inventory[i].count, rem);
        inventory[i].count += add; rem -= add; if (rem <= 0) return true;
      }
    }
  }
  for (let i = 0; i < INVENTORY_SIZE; i++) {
    if (!inventory[i]) { const add = ITEM_DEFS[id].stackable ? Math.min(MAX_STACK, rem) : 1; inventory[i] = { id, count: add }; rem -= add; if (rem <= 0) return true; }
  }
  return rem === 0;
}

function consumeItem(id, amount) {
  let total = 0;
  for (let i = 0; i < INVENTORY_SIZE; i++) if (inventory[i] && inventory[i].id === id) total += inventory[i].count;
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

const player = { x: MAP_SIZE / 2, y: MAP_SIZE / 2, radius: 26, handRadius: 9, skinColor: '#f5cba7', outlineColor: '#333', outlineWidth: 3.5, angle: 0, baseSpeed: 6.8, hp: 100, maxHp: 100, isAttacking: false, attackProgress: 0, attackSpeed: 0.15, attackHand: 'right', lastAttackTime: 0, isBlocking: false, blockStartTime: 0 };
const projectiles = [], effects = [], resources = [], cabins = [];

for (let i = 0; i < 260; i++) {
  const rand = Math.random(); let type = 'tree', radius = 58;
  if (rand < 0.22) { type = 'stone'; radius = 42; } else if (rand < 0.34) { type = 'gold'; radius = 44; } else if (rand < 0.52) { type = 'bush'; radius = 36; }
  const rx = Math.random() * (MAP_SIZE - 400) + 200, ry = Math.random() * (MAP_SIZE - 400) + 200;
  if (Math.hypot(rx - player.x, ry - player.y) > 260) resources.push({ x: rx, y: ry, type, radius, hitAnim: 0 });
}

const keys = {}; let isLeftDown = false, isRightDown = false;

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (k === 'b' && !isInventoryOpen) {
    const cx = Math.max(200, Math.min(MAP_SIZE - 200, player.x + Math.cos(player.angle) * 210));
    const cy = Math.max(200, Math.min(MAP_SIZE - 200, player.y + Math.sin(player.angle) * 210));
    cabins.push({ x: cx, y: cy, width: 280, height: 240, wallThick: 18, doorWidth: 74, woodCurrent: 0, woodRequired: 20, roofAlpha: 1.0, doorOpen: false, doorAngle: 0 });
    effects.push({ x: cx, y: cy - 30, text: 'Plano colocado [F: Poner 1 Madera]', color: '#00e5ff', life: 45 });
  }
  if (k === 'f' && !isInventoryOpen) {
    for (let i = 0; i < cabins.length; i++) {
      const c = cabins[i];
      if (c.woodCurrent < c.woodRequired && Math.hypot(player.x - c.x, player.y - c.y) < 220) {
        if (consumeItem('wood', 1)) { c.woodCurrent++; effects.push({ x: c.x, y: c.y - 45, text: c.woodCurrent >= 20 ? '¡Cabaña completada!' : '-1 Madera (' + c.woodCurrent + '/20)', color: c.woodCurrent >= 20 ? '#76ff03' : '#ffd54f', life: 32 }); }
        else effects.push({ x: player.x, y: player.y - 35, text: '¡No tienes Madera!', color: '#ff5252', life: 32 });
        break;
      }
    }
  }
  if (k === 'e') {
    if (!isInventoryOpen) {
      for (let i = 0; i < cabins.length; i++) {
        const c = cabins[i];
        if (c.woodCurrent >= c.woodRequired && Math.hypot(player.x - c.x, player.y - (c.y + c.height / 2)) < 95) { c.doorOpen = !c.doorOpen; return; }
      }
    }
    isInventoryOpen = !isInventoryOpen; isLeftDown = false; isRightDown = false;
    if (!isInventoryOpen && cursorItem) { addItemToInventory(cursorItem.id, cursorItem.count); cursorItem = null; }
  }
  if (e.key >= '1' && e.key <= '9') selectedHotbarSlot = parseInt(e.key) - 1;
  if (k === 't' && !isInventoryOpen) {
    const a = player.angle + (Math.random() - 0.5) * 0.8, sx = player.x + Math.cos(a) * 480, sy = player.y + Math.sin(a) * 480, toP = Math.atan2(player.y - sy, player.x - sx);
    projectiles.push({ x: sx, y: sy, vx: Math.cos(toP) * 8, vy: Math.sin(toP) * 8, angle: toP, state: 'enemy', life: 160 });
  }
});
window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);
window.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; if (!isInventoryOpen) player.angle = Math.atan2(mouseY - canvas.height / 2, mouseX - canvas.width / 2); });
window.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('mousedown', (e) => {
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
  if (eq === 'food') {
    const slot = inventory[selectedHotbarSlot];
    if (slot && slot.count > 0 && player.hp < player.maxHp) { player.hp = Math.min(player.maxHp, player.hp + 20); slot.count--; if (slot.count <= 0) inventory[selectedHotbarSlot] = null; effects.push({ x: player.x, y: player.y - 35, text: '+20 HP', color: '#76ff03', life: 35 }); }
    return;
  }
  const reach = { fists: 46, axe: 62, pickaxe: 62, katana: 70 }[eq] || 46;
  const hx = player.x + Math.cos(player.angle) * reach, hy = player.y + Math.sin(player.angle) * reach;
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

function drawSlotBox(x, y, size, data, sel, hint) {
  ctx.save(); ctx.fillStyle = sel ? 'rgba(0,0,0,0.8)' : 'rgba(25,25,25,0.72)'; ctx.beginPath(); ctx.roundRect(x, y, size, size, 6); ctx.fill();
  ctx.lineWidth = sel ? 3 : 2; ctx.strokeStyle = sel ? '#ffd54f' : 'rgba(255,255,255,0.25)'; ctx.stroke();
  if (hint) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = 'bold 10px sans-serif'; ctx.fillText(hint, x + 5, y + 12); }
  if (data) {
    drawItemIcon(ctx, data.id, x + size / 2, y + size / 2 - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(ITEM_DEFS[data.id].name, x + size / 2, y + size - 5);
    if (data.count > 1) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'right'; ctx.strokeText(data.count, x + size - 5, y + 15); ctx.fillText(data.count, x + size - 5, y + 15); }
  }
  ctx.restore();
}

function loop() {
  const now = performance.now(), eq = getEquippedType(), reload = Math.min(1, (now - player.lastAttackTime) / (RELOAD_TIMES[eq] || 450));
  player.isBlocking = !isInventoryOpen && isRightDown && (eq === 'fists' || eq === 'katana');
  if (player.isBlocking) { player.isAttacking = false; player.attackProgress = 0; }

  if (!isInventoryOpen) {
    const spd = player.isBlocking ? player.baseSpeed * 0.55 : player.baseSpeed;
    let dx = 0, dy = 0; if (keys['w']) dy -= 1; if (keys['s']) dy += 1; if (keys['a']) dx -= 1; if (keys['d']) dx += 1;
    if (dx !== 0 || dy !== 0) { const l = Math.hypot(dx, dy); player.x += (dx / l) * spd; player.y += (dy / l) * spd; }
    player.x = Math.max(player.radius, Math.min(MAP_SIZE - player.radius, player.x)); player.y = Math.max(player.radius, Math.min(MAP_SIZE - player.radius, player.y));

    for (let i = 0; i < resources.length; i++) {
      const r = resources[i], d = Math.hypot(player.x - r.x, player.y - r.y), m = player.radius + r.radius;
      if (d < m && d > 0) { player.x += ((player.x - r.x) / d) * (m - d); player.y += ((player.y - r.y) / d) * (m - d); }
    }
    for (let idx = 0; idx < cabins.length; idx++) {
      const c = cabins[idx]; if (c.woodCurrent < c.woodRequired) continue;
      const hw = c.width / 2, hh = c.height / 2, t = c.wallThick, sw = (c.width - c.doorWidth) / 2;
      const walls = [{x:c.x-hw,y:c.y-hh,w:c.width,h:t},{x:c.x-hw,y:c.y-hh,w:t,h:c.height},{x:c.x+hw-t,y:c.y-hh,w:t,h:c.height},{x:c.x-hw,y:c.y+hh-t,w:sw,h:t},{x:c.x+hw-sw,y:c.y+hh-t,w:sw,h:t}];
      if (!c.doorOpen) walls.push({x:c.x-c.doorWidth/2,y:c.y+hh-t,w:c.doorWidth,h:t});
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i], cx = Math.max(w.x, Math.min(player.x, w.x + w.w)), cy = Math.max(w.y, Math.min(player.y, w.y + w.h)), d = Math.hypot(player.x - cx, player.y - cy);
        if (d < player.radius && d > 0) { player.x += ((player.x - cx) / d) * (player.radius - d); player.y += ((player.y - cy) / d) * (player.radius - d); }
      }
    }
    if (isLeftDown && !player.isBlocking && !player.isAttacking && reload >= 1) {
      player.isAttacking = true; player.attackProgress = 0; player.lastAttackTime = now;
      if (eq === 'fists') player.attackHand = (player.attackHand === 'right') ? 'left' : 'right';
      performPrimaryAction();
    }
  }
  if (player.isAttacking) { player.attackProgress += player.attackSpeed; if (player.attackProgress >= 1) { player.isAttacking = false; player.attackProgress = 0; } }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i]; p.x += p.vx; p.y += p.vy; p.life--;
    const d = Math.hypot(p.x - player.x, p.y - player.y);
    if (p.state === 'enemy' && eq === 'katana' && player.isBlocking && d < player.radius + 42 && d > player.radius - 8) {
      let diff = Math.abs(Math.atan2(p.y - player.y, p.x - player.x) - player.angle); if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff < 1.2) {
        if (now - player.blockStartTime <= PARRY_WINDOW) { p.vx = Math.cos(player.angle)*14.5; p.vy = Math.sin(player.angle)*14.5; p.angle = player.angle; p.state = 'parried'; p.life = 100; effects.push({ x: p.x, y: p.y - 25, text: '¡PARRY!', color: '#00e5ff', life: 35 }); }
        else { const na = p.angle + Math.PI + (Math.random() > 0.5 ? 1.15 : -1.15); p.vx = Math.cos(na)*5.5; p.vy = Math.sin(na)*5.5; p.angle = na; p.state = 'deflected'; p.life = 70; effects.push({ x: p.x, y: p.y - 25, text: 'Desviado', color: '#fff', life: 28 }); }
        continue;
      }
    }
    if (p.state === 'enemy' && d < player.radius) { const blk = (eq === 'fists' && player.isBlocking); player.hp = Math.max(0, player.hp - (blk ? 5 : 15)); effects.push({ x: player.x, y: player.y - 35, text: blk ? 'Bloqueado (-5)' : '-15 HP', color: blk ? '#ffd54f' : '#ff5252', life: 30 }); projectiles.splice(i, 1); continue; }
    if (p.life <= 0) projectiles.splice(i, 1);
  }

  ctx.fillStyle = '#7da13e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2); ctx.scale(CAMERA_ZOOM, CAMERA_ZOOM); ctx.translate(-player.x, -player.y);

  ctx.fillStyle = '#b6db66'; ctx.fillRect(0, 0, MAP_SIZE, MAP_SIZE);
  const hw = (canvas.width / 2) / CAMERA_ZOOM, hh = (canvas.height / 2) / CAMERA_ZOOM;
  const sx = Math.max(0, Math.floor((player.x - hw) / GRID_SIZE) * GRID_SIZE), ex = Math.min(MAP_SIZE, player.x + hw + GRID_SIZE);
  const sy = Math.max(0, Math.floor((player.y - hh) / GRID_SIZE) * GRID_SIZE), ey = Math.min(MAP_SIZE, player.y + hh + GRID_SIZE);
  ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = 2;
  for (let x = sx; x <= ex; x += GRID_SIZE) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke(); }
  for (let y = sy; y <= ey; y += GRID_SIZE) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke(); }
  ctx.strokeStyle = '#558b2f'; ctx.lineWidth = 14; ctx.strokeRect(0, 0, MAP_SIZE, MAP_SIZE);

  for (let i = 0; i < cabins.length; i++) drawCabinBaseAndWalls(ctx, cabins[i]);
  for (let i = 0; i < resources.length; i++) {
    const r = resources[i];
    if (Math.abs(r.x - player.x) < hw + 120 && Math.abs(r.y - player.y) < hh + 120) {
      const b = r.hitAnim > 0 ? 1 + Math.sin(r.hitAnim * Math.PI) * 0.07 : 1; if (r.hitAnim > 0) r.hitAnim = Math.max(0, r.hitAnim - 0.14);
      if (r.type === 'tree') drawTree(ctx, r.x, r.y, r.radius, b); else if (r.type === 'stone') drawStone(ctx, r.x, r.y, r.radius, b); else if (r.type === 'gold') drawGold(ctx, r.x, r.y, r.radius, b); else if (r.type === 'bush') drawBush(ctx, r.x, r.y, r.radius, b);
    }
  }
  projectiles.forEach(p => {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.strokeStyle = p.state === 'parried' ? '#00e5ff' : (p.state === 'deflected' ? '#cfd8dc' : '#5d4037'); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(12, 0); ctx.stroke(); ctx.fillStyle = p.state === 'parried' ? '#ffd54f' : '#90a4ae';
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(8, -5); ctx.lineTo(8, 5); ctx.closePath(); ctx.fill(); ctx.restore();
  });

  ctx.save(); ctx.translate(player.x, player.y);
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

  for (let i = 0; i < cabins.length; i++) drawCabinRoofAndPrompt(ctx, cabins[i], player);
  for (let i = effects.length - 1; i >= 0; i--) {
    const ef = effects[i]; ef.y -= 0.9; ef.life--; ctx.save(); ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = ef.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 3.5; ctx.strokeText(ef.text, ef.x, ef.y); ctx.fillText(ef.text, ef.x, ef.y); ctx.restore(); if (ef.life <= 0) effects.splice(i, 1);
  }
  ctx.restore();

  const exp = keys['m'] && !isInventoryOpen, ms = exp ? Math.min(canvas.width, canvas.height) * 0.7 : 150, mx = exp ? (canvas.width - ms) / 2 : 20, my = exp ? (canvas.height - ms) / 2 : canvas.height - ms - 20;
  ctx.save(); ctx.fillStyle = exp ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.35)'; ctx.fillRect(mx, my, ms, ms); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(mx, my, ms, ms);
  const sc = ms / MAP_SIZE;
  for (let i = 0; i < cabins.length; i++) { ctx.fillStyle = cabins[i].woodCurrent >= 20 ? '#ffb300' : '#00e5ff'; ctx.fillRect(mx + cabins[i].x * sc - 2.5, my + cabins[i].y * sc - 2.5, 5, 5); }
  ctx.beginPath(); ctx.arc(mx + player.x * sc, my + player.y * sc, exp ? 6 : 4.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  if (!exp) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('[B: Plano Cabaña | F: -1 Madera | E: Inv/Puerta]', mx, my - 6); }
  ctx.restore();

  if (!isInventoryOpen) {
    const slotSize = 54, gap = 8, totalW = 9 * slotSize + 8 * gap, hx = (canvas.width - totalW) / 2, hy = canvas.height - slotSize - 20;
    for (let i = 0; i < 9; i++) drawSlotBox(hx + i * (slotSize + gap), hy, slotSize, inventory[i], selectedHotbarSlot === i, String(i + 1));
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const slotSize = 54, gap = 8, panelW = 9 * slotSize + 8 * gap + 36, panelH = 4 * slotSize + 3 * gap + 78, px = (canvas.width - panelW) / 2, py = (canvas.height - panelH) / 2 - 20;
    ctx.save(); ctx.fillStyle = '#263238'; ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(px, py, panelW, panelH, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.fillText('Inventario (Clic para mover | [E] Cerrar)', px + 18, py + 30);
    for (let i = 0; i < INVENTORY_SIZE; i++) {
      const rx = i >= 9 ? px + 18 + ((i - 9) % 9) * (slotSize + gap) : px + 18 + i * (slotSize + gap), ry = i >= 9 ? py + 48 + Math.floor((i - 9) / 9) * (slotSize + gap) : py + 48 + 3 * (slotSize + gap) + 14;
      drawSlotBox(rx, ry, slotSize, inventory[i], i < 9 && selectedHotbarSlot === i, i < 9 ? String(i + 1) : null);
    }
    if (cursorItem) drawItemIcon(ctx, cursorItem.id, mouseX, mouseY);
    ctx.restore();
  }
  requestAnimationFrame(loop);
}
loop();
