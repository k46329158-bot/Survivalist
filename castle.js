// ==========================================================
// MÓDULO DE CASTILLO REAL, PUEBLO MEDIEVAL, PALACIO Y JEFE REY
// ==========================================================
const EXTERIOR_CASTLE = { x: 1800, y: 1800, width: 460, height: 360 };
let kingdomMode = 'exterior'; // 'exterior' | 'village' | 'palace'
let hasUnlockedSpearShield = localStorage.getItem('surv_spear_unlocked') === 'true';
let kingdomEntities = new Array();
let villageHouses = new Array();
let castleUnlockBanner = 0;

function checkSpearShieldLock() {
  if (hasUnlockedSpearShield) return true;
  effects.push({
    x: player.x,
    y: player.y - 45,
    text: '🔒 Derrota al Rey del Castillo (Noroeste) para usar Lanza y Escudo',
    color: '#ffd54f',
    life: 45
  });
  return false;
}

// ==========================================
// 1. ARQUITECTURA DETALLADA DEL PUEBLO
// ==========================================
function drawDetailedHouse(ctx, x, y, style) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath(); ctx.roundRect(-84, -58, 176, 132, 14); ctx.fill();

  if (style === 0) {
    ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-82, -62, 164, 124, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbc02d'; ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-72, -52, 144, 104, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 2;
    for (let sx = -55; sx <= 55; sx += 22) { ctx.beginPath(); ctx.moveTo(sx, -45); ctx.lineTo(sx, 45); ctx.stroke(); }
    ctx.strokeStyle = '#e65100'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-64, 0); ctx.lineTo(64, 0); ctx.stroke();
    ctx.fillStyle = '#78909c'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
    ctx.fillRect(36, -44, 24, 24); ctx.strokeRect(36, -44, 24, 24);
  } else if (style === 1) {
    ctx.fillStyle = '#37474f'; ctx.strokeStyle = '#102027'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-96, -66, 192, 132, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#455a64';
    ctx.beginPath(); ctx.roundRect(-84, -54, 168, 108, 5); ctx.fill();
    ctx.fillStyle = '#ff6d00'; ctx.beginPath(); ctx.arc(-42, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(-42, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#263238'; ctx.fillRect(-18, 76, 32, 13);
    ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.arc(45, 82, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#4e342e'; ctx.strokeStyle = '#1b0000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-88, -70, 176, 140, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = style === 2 ? '#1565c0' : '#c62828';
    ctx.beginPath(); ctx.roundRect(-78, -60, 156, 120, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
    for (let ty = -42; ty <= 42; ty += 21) { ctx.beginPath(); ctx.moveTo(-74, ty); ctx.lineTo(74, ty); ctx.stroke(); }
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-78, 0); ctx.lineTo(78, 0); ctx.moveTo(0, -60); ctx.lineTo(0, 60); ctx.stroke();
  }
  ctx.restore();
}

function drawMarketStall(ctx, x, y, colorA) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-44, -24, 92, 54);
  ctx.fillStyle = '#6d4c41'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-45, -26, 90, 52, 6); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : '#fff8e1';
    ctx.fillRect(-42 + i * 16.8, -23, 16.8, 46);
  }
  ctx.restore();
}

// ==========================================
// 2. MODELOS DE LUJO (De la primera imagen de CodePen)
// ==========================================
function drawDetailedVillager(ctx, x, y, angle, variant, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  const walk = Math.sin(t * 6) * 4;
  const tunics = new Array('#1565c0', '#6a1b9a', '#2e7d32', '#d84315');
  const tunicColor = tunics.at(variant % tunics.length);

  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.arc(-2, 3, 23, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5cba7'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(13 + walk, -18, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(13 - walk, 18, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = tunicColor; ctx.strokeStyle = '#1c2529'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 19, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.fillRect(15, -3.5, 5, 7);

  ctx.fillStyle = '#f5cba7'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(3, 0, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (variant % 4 === 0) {
    ctx.fillStyle = '#fbc02d'; ctx.strokeStyle = '#827717'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(2, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f57f17'; ctx.beginPath(); ctx.arc(2, 0, 10, 0, Math.PI * 2); ctx.fill();
  } else if (variant % 4 === 1) {
    ctx.fillStyle = '#37474f'; ctx.strokeStyle = '#102027'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 14.5, Math.PI * 0.45, Math.PI * 1.55); ctx.fill(); ctx.stroke();
  } else if (variant % 4 === 2) {
    ctx.fillStyle = '#8d6e63'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(1, -2, 13, 11, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawDetailedSoldier(ctx, x, y, angle, isElite, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.beginPath(); ctx.arc(-2, 4, 25, 0, Math.PI * 2); ctx.fill();

  if (isElite) {
    ctx.fillStyle = '#880e4f'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(-7, 0, 26, Math.PI * 0.55, Math.PI * 1.45); ctx.fill(); ctx.stroke();
  }

  ctx.save(); ctx.translate(6, 18);
  ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(-42, -3, 102, 6, 2.5); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = isElite ? '#ffd54f' : '#d50000'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(56, 2); ctx.lineTo(44, 9 + Math.sin(t * 8) * 2); ctx.stroke();
  ctx.fillStyle = isElite ? '#fff59d' : '#eceff1'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(60, -2.5); ctx.quadraticCurveTo(72, -8, 96, 0); ctx.quadraticCurveTo(72, 8, 60, 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();

  ctx.save(); ctx.translate(9, -24); ctx.rotate(-1.05);
  ctx.fillStyle = isElite ? '#263238' : '#5d4037'; ctx.strokeStyle = '#1c2529'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.roundRect(-3, -20, 10, 40, 4); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = isElite ? '#ffd54f' : '#cfd8dc'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(6, -18); ctx.quadraticCurveTo(12, 0, 6, 18); ctx.stroke();
  ctx.restore();

  ctx.fillStyle = isElite ? '#ffd54f' : '#90a4ae'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(10, -22, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(14, 18, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = isElite ? '#37474f' : '#607d8b'; ctx.strokeStyle = '#1c2529'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = isElite ? '#ffb300' : '#b0bec5';
  ctx.beginPath(); ctx.arc(0, -20, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 20, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = isElite ? '#455a64' : '#cfd8dc';
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = isElite ? '#ffd54f' : '#37474f';
  ctx.fillRect(10, -10, 4, 20);
  ctx.fillRect(6, -2, 11, 4);
  ctx.fillStyle = isElite ? '#ff1744' : '#d32f2f';
  ctx.beginPath(); ctx.ellipse(-14, 0, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDetailedKing(ctx, x, y, angle, action, actionTimer, dashAngle, spinAngle, t = 0) {
  ctx.save(); ctx.translate(x, y);
  if (action === 'whirlwind') {
    ctx.save(); ctx.rotate(spinAngle);
    ctx.strokeStyle = 'rgba(255, 213, 79, 0.8)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, 135, 0, Math.PI * 1.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 23, 68, 0.65)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 118, Math.PI, Math.PI * 2.4); ctx.stroke();
    ctx.restore();
  }

  let renderAngle = angle;
  if (action === 'slash') renderAngle += Math.sin((1 - actionTimer / 24) * Math.PI) * 1.25;
  else if (action === 'dash_go') renderAngle = dashAngle;
  else if (action === 'whirlwind') renderAngle = spinAngle;

  ctx.rotate(renderAngle);
  const r = 38;

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.arc(-4, 6, r + 8, 0, Math.PI * 2); ctx.fill();

  const capeWave = Math.sin(t * 4) * 2.5;
  ctx.fillStyle = '#b71c1c'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-12 - capeWave, 0, r + 10, Math.PI * 0.5, Math.PI * 1.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#212121';
  [-0.85, -0.68, 0.68, 0.85].forEach(a => {
    const mx = -12 + Math.cos(Math.PI + a) * (r + 10);
    const my = Math.sin(Math.PI + a) * (r + 10);
    ctx.beginPath(); ctx.arc(mx, my, 1.8, 0, Math.PI * 2); ctx.fill();
  });

  ctx.save();
  if (action === 'dash_go') ctx.translate(28, 0);
  else ctx.translate(18, 26);
  ctx.fillStyle = '#eceff1'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(108, -5.5); ctx.lineTo(126, 0); ctx.lineTo(108, 5.5); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(102, 0); ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-7, -20, 11, 40, 4); ctx.fill(); ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(20, -28, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(20, 28, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffb300'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  [-32, 32].forEach(hy => {
    ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, hy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d50000';
    ctx.beginPath(); ctx.arc(0, hy, 4.5, 0, Math.PI * 2); ctx.fill();
  });

  ctx.fillStyle = '#ffe0b2'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(4, 0, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#e65100'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(2, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  const gems = new Array('#d50000', '#00c853', '#d50000', '#00b0ff');
  for (let i = 0; i < 4; i++) {
    const ga = i * (Math.PI / 2);
    ctx.fillStyle = gems.at(i);
    ctx.beginPath(); ctx.arc(2 + Math.cos(ga) * 15, Math.sin(ga) * 15, 3.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ==========================================
// 3. ENTRADAS, SALIDAS E IA DEL REINO
// ==========================================
function enterKingdomVillage() {
  kingdomMode = 'village';
  isLeftDown = false; isRightDown = false;
  player.x = 240; player.y = 550;
  camX = player.x; camY = player.y;
  kingdomEntities.length = 0;
  villageHouses.length = 0;

  let st = 0;
  for (let x = 380; x <= 3250; x += 390) {
    if (Math.abs(x - 1800) > 320) {
      villageHouses.push({ x: x, y: 240, style: st++ % 4 });
      villageHouses.push({ x: x + 120, y: 860, style: st++ % 4 });
    }
  }

  for (let i = 0; i < 16; i++) {
    kingdomEntities.push({
      kind: 'villager', variant: i,
      x: 420 + Math.random() * 2800, y: 430 + Math.random() * 240,
      hp: 40, maxHp: 40, angle: Math.random() * Math.PI * 2, wander: 70 + Math.random() * 80, cd: 0
    });
  }

  for (let i = 0; i < 10; i++) {
    kingdomEntities.push({
      kind: 'soldier',
      x: 780 + i * 260, y: 550 + (i % 2 === 0 ? -85 : 85),
      hp: 80, maxHp: 80, angle: Math.PI, cd: 0
    });
  }

  effects.push({ x: player.x, y: player.y - 50, text: '🏘️ PUEBLO MEDIEVAL: Avanza hasta el Palacio al Este', color: '#ffd54f', life: 65 });
}

function enterKingdomPalace() {
  kingdomMode = 'palace';
  isLeftDown = false; isRightDown = false;
  player.x = 240; player.y = 450;
  camX = player.x; camY = player.y;
  kingdomEntities.length = 0;

  for (let i = 0; i < 8; i++) {
    kingdomEntities.push({
      kind: 'elite',
      x: 720 + i * 280, y: 450 + (i % 2 === 0 ? -75 : 75),
      hp: 115, maxHp: 115, angle: Math.PI, cd: 0
    });
  }

  kingdomEntities.push({
    kind: 'king', x: 3060, y: 450, hp: 1800, maxHp: 1800, angle: Math.PI, cd: 28,
    action: 'idle', actionTimer: 0, dashAngle: Math.PI, spinAngle: 0, abilityCycle: 0
  });

  effects.push({ x: player.x, y: player.y - 50, text: '🏰 PALACIO REAL: ¡Derrota al Rey al fondo!', color: '#ff5252', life: 65 });
}

function exitKingdomToExterior() {
  kingdomMode = 'exterior';
  kingdomEntities.length = 0;
  player.x = EXTERIOR_CASTLE.x;
  player.y = EXTERIOR_CASTLE.y + EXTERIOR_CASTLE.height / 2 + 95;
  camX = player.x; camY = player.y;
  effects.push({ x: player.x, y: player.y - 45, text: '🌲 Regresaste al mundo exterior', color: '#76ff03', life: 45 });
}

function handleCastlePortalInteract() {
  if (kingdomMode === 'exterior') {
    const gateX = EXTERIOR_CASTLE.x, gateY = EXTERIOR_CASTLE.y + EXTERIOR_CASTLE.height / 2 + 25;
    if (Math.hypot(player.x - gateX, player.y - gateY) < 120) { enterKingdomVillage(); return true; }
  } else if (kingdomMode === 'village') {
    if (player.x < 190) { exitKingdomToExterior(); return true; }
    if (player.x > 3380) { enterKingdomPalace(); return true; }
  } else if (kingdomMode === 'palace') {
    if (player.x < 190) { enterKingdomVillage(); return true; }
  }
  return false;
}

function hitKingdomEntities(hx, hy, dmg) {
  if (kingdomMode === 'exterior') return false;
  let hitAny = false;
  for (let i = kingdomEntities.length - 1; i >= 0; i--) {
    const e = kingdomEntities.at(i);
    if (e.kind === 'villager') continue;
    const hitR = e.kind === 'king' ? 72 : 44;
    if (Math.hypot(hx - e.x, hy - e.y) < hitR) {
      hitAny = true;
      e.hp -= dmg;
      if (e.kind !== 'king' || e.action === 'idle') {
        e.x += Math.cos(player.angle) * (e.kind === 'king' ? 5 : 18);
        e.y += Math.sin(player.angle) * (e.kind === 'king' ? 5 : 18);
      }
      if (typeof spawnParrySparks === 'function') spawnParrySparks(e.x, e.y, e.kind === 'king');
      effects.push({ x: e.x, y: e.y - 32, text: '-' + dmg, color: '#ff5252', life: 25 });

      if (e.hp <= 0) {
        const wasKing = (e.kind === 'king');
        kingdomEntities.splice(i, 1);
        gainXP(wasKing ? 500 : 45);
        if (wasKing) {
          hasUnlockedSpearShield = true;
          localStorage.setItem('surv_spear_unlocked', 'true');
          castleUnlockBanner = 280;
          addItemToInventory('gold', 15);
          if (!addItemToInventory('spear', 1)) { inventory[inventory.length - 2] = { id: 'spear', count: 1 }; }
          if (!addItemToInventory('shield', 1)) { inventory[inventory.length - 1] = { id: 'shield', count: 1 }; }
          if (typeof renderInventoryUI === 'function') renderInventoryUI();
          if (typeof spawnParrySparks === 'function') spawnParrySparks(e.x, e.y, true);
          effects.push({ x: e.x, y: e.y - 55, text: '👑 ¡EL REY HA CAÍDO! (+500 XP)', color: '#ffd54f', life: 90 });
        } else {
          effects.push({ x: e.x, y: e.y - 35, text: '⚔️ Soldado derrotado (+45 XP)', color: '#76ff03', life: 32 });
        }
      }
    }
  }
  return hitAny;
}

function updateKingdomInstance() {
  if (castleUnlockBanner > 0) castleUnlockBanner--;
  if (kingdomMode === 'exterior') return;

  if (kingdomMode === 'village') {
    player.x = Math.max(95, Math.min(3505, player.x));
    player.y = Math.max(360, Math.min(730, player.y));
  } else if (kingdomMode === 'palace') {
    player.x = Math.max(95, Math.min(3305, player.x));
    player.y = Math.max(210, Math.min(690, player.y));
  }

  for (let i = 0; i < kingdomEntities.length; i++) {
    const e = kingdomEntities.at(i);
    if (e.cd > 0) e.cd--;
    const d = Math.hypot(player.x - e.x, player.y - e.y);

    if (e.kind === 'villager') {
      if (d < 160) {
        e.angle = Math.atan2(e.y - player.y, e.x - player.x);
        e.x += Math.cos(e.angle) * 2.8; e.y += Math.sin(e.angle) * 2.8;
      } else {
        e.wander--;
        if (e.wander <= 0) { e.wander = 70 + Math.random() * 90; e.angle += (Math.random() - 0.5) * 2.5; }
        e.x += Math.cos(e.angle) * 1.1; e.y += Math.sin(e.angle) * 1.1;
      }
      e.x = Math.max(240, Math.min(3360, e.x));
      e.y = Math.max(380, Math.min(710, e.y));
    } else if (e.kind === 'soldier' || e.kind === 'elite') {
      const aggroR = e.kind === 'elite' ? 430 : 350;
      const spd = e.kind === 'elite' ? 4.3 : 3.6;
      const atkDmg = e.kind === 'elite' ? 22 : 14;
      if (d < aggroR) {
        e.angle = Math.atan2(player.y - e.y, player.x - e.x);
        if (d > 58) {
          e.x += Math.cos(e.angle) * spd; e.y += Math.sin(e.angle) * spd;
        } else if (e.cd <= 0 && gameState === 'playing') {
          e.cd = 55;
          if (player.isBlocking) {
            if (typeof spawnParrySparks === 'function') spawnParrySparks(player.x, player.y, true);
            effects.push({ x: player.x, y: player.y - 35, text: '🛡️ ¡BLOQUEADO!', color: '#00e5ff', life: 24 });
          } else {
            const def = (typeof HELMET_DEFENSE !== 'undefined' && HELMET_DEFENSE[player.helmet]) || 0;
            const finalD = Math.max(2, Math.round(atkDmg * (1 - def)));
            player.hp = Math.max(0, player.hp - finalD);
            effects.push({ x: player.x, y: player.y - 35, text: '-' + finalD + ' HP', color: '#ff5252', life: 26 });
          }
        }
      }
    } else if (e.kind === 'king') {
      if (e.actionTimer > 0) {
        e.actionTimer--;
        if (e.action === 'dash_warn' && e.actionTimer === 0) {
          e.action = 'dash_go'; e.actionTimer = 15; e.hitThisMove = false;
        } else if (e.action === 'dash_go') {
          e.x += Math.cos(e.dashAngle) * 23; e.y += Math.sin(e.dashAngle) * 23;
          e.x = Math.max(240, Math.min(3150, e.x)); e.y = Math.max(220, Math.min(680, e.y));
          if (!e.hitThisMove && Math.hypot(player.x - e.x, player.y - e.y) < 76 && gameState === 'playing') {
            e.hitThisMove = true;
            if (player.isBlocking) {
              if (typeof spawnParrySparks === 'function') spawnParrySparks(player.x, player.y, true);
              effects.push({ x: player.x, y: player.y - 42, text: '⚡ ¡DASH REAL BLOQUEADO!', color: '#00e5ff', life: 34 });
            } else {
              const def = (typeof HELMET_DEFENSE !== 'undefined' && HELMET_DEFENSE[player.helmet]) || 0;
              const dmg = Math.max(8, Math.round(40 * (1 - def)));
              player.hp = Math.max(0, player.hp - dmg);
              effects.push({ x: player.x, y: player.y - 42, text: '👑 ¡ESTOCADA DASH! -' + dmg + ' HP', color: '#ff1744', life: 36 });
            }
          }
          if (e.actionTimer === 0) { e.action = 'idle'; e.cd = (e.hp <= 900) ? 20 : 30; }
        } else if (e.action === 'whirlwind') {
          e.spinAngle += 0.58;
          e.x += Math.cos(e.angle) * 2.4; e.y += Math.sin(e.angle) * 2.4;
          if (e.actionTimer % 16 === 0 && Math.hypot(player.x - e.x, player.y - e.y) < 138 && gameState === 'playing') {
            if (player.isBlocking) {
              if (typeof spawnParrySparks === 'function') spawnParrySparks(player.x, player.y, false);
              effects.push({ x: player.x, y: player.y - 36, text: '🛡️ ¡REMOLINO BLOQUEADO!', color: '#00e5ff', life: 22 });
            } else {
              const def = (typeof HELMET_DEFENSE !== 'undefined' && HELMET_DEFENSE[player.helmet]) || 0;
              const dmg = Math.max(5, Math.round(22 * (1 - def)));
              player.hp = Math.max(0, player.hp - dmg);
              effects.push({ x: player.x, y: player.y - 36, text: '🌀 ¡REMOLINO REAL! -' + dmg + ' HP', color: '#ff1744', life: 26 });
            }
          }
          if (e.actionTimer === 0) { e.action = 'idle'; e.spinAngle = 0; e.cd = (e.hp <= 900) ? 22 : 32; }
        } else if (e.action === 'slash') {
          if (e.actionTimer === 10 && Math.hypot(player.x - e.x, player.y - e.y) < 120 && gameState === 'playing') {
            if (player.isBlocking) {
              if (typeof spawnParrySparks === 'function') spawnParrySparks(player.x, player.y, true);
              effects.push({ x: player.x, y: player.y - 40, text: '⚡ ¡TAJO REAL DESVIADO!', color: '#00e5ff', life: 30 });
            } else {
              const def = (typeof HELMET_DEFENSE !== 'undefined' && HELMET_DEFENSE[player.helmet]) || 0;
              const dmg = Math.max(8, Math.round(32 * (1 - def)));
              player.hp = Math.max(0, player.hp - dmg);
              effects.push({ x: player.x, y: player.y - 40, text: '👑 ¡MANDOBLE REAL! -' + dmg + ' HP', color: '#ff1744', life: 32 });
            }
          }
          if (e.actionTimer === 0) { e.action = 'idle'; e.cd = (e.hp <= 900) ? 18 : 26; }
        }
      } else if (d < 780) {
        const phase2 = e.hp <= (e.maxHp * 0.5);
        if (phase2 && !e.enraged) {
          e.enraged = true;
          effects.push({ x: e.x, y: e.y - 68, text: '🔥 ¡FASE 2: FURIA DEL REY! 🔥', color: '#ff1744', life: 55 });
        }
        e.angle = Math.atan2(player.y - e.y, player.x - e.x);
        if (e.cd <= 0) {
          const move = e.abilityCycle % 3;
          e.abilityCycle++;
          if (move === 0 && d < 520) {
            e.action = 'dash_warn'; e.actionTimer = phase2 ? 26 : 32; e.dashAngle = e.angle;
            effects.push({ x: e.x, y: e.y - 54, text: '⚠️ ¡EL REY PREPARA UN DASH! (ESQUIVA)', color: '#ff1744', life: 32 });
          } else if (move === 1 && d < 260) {
            e.action = 'whirlwind'; e.actionTimer = phase2 ? 68 : 54; e.spinAngle = 0;
            effects.push({ x: e.x, y: e.y - 54, text: '🌀 ¡REMOLINO REAL!', color: '#ffd54f', life: 40 });
          } else if (d < 135) {
            e.action = 'slash'; e.actionTimer = phase2 ? 18 : 22;
          } else {
            const spd = phase2 ? 5.2 : 4.3;
            e.x += Math.cos(e.angle) * spd; e.y += Math.sin(e.angle) * spd;
          }
        } else if (d > 80) {
          const spd = phase2 ? 4.9 : 4.0;
          e.x += Math.cos(e.angle) * spd; e.y += Math.sin(e.angle) * spd;
        }
      }
    }
  }
}

// ==========================================
// 4. RENDER DEL CASTILLO EXTERIOR E INTERIORES
// ==========================================
function drawExteriorCastle(ctx) {
  if (kingdomMode !== 'exterior') return;
  const cx = EXTERIOR_CASTLE.x, cy = EXTERIOR_CASTLE.y;
  const w = EXTERIOR_CASTLE.width, h = EXTERIOR_CASTLE.height;
  const t = performance.now() * 0.004;

  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = '#29b6f6';
  ctx.beginPath(); ctx.roundRect(-w / 2 - 36, -h / 2 - 36, w + 72, h + 72, 26); ctx.fill();

  ctx.fillStyle = '#6d4c41'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3;
  ctx.fillRect(-44, h / 2 - 10, 88, 65); ctx.strokeRect(-44, h / 2 - 10, 88, 65);

  ctx.fillStyle = '#78909c'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#546e7a'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-w / 2 + 34, -h / 2 + 34, w - 68, h - 68, 10); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#b71c1c'; ctx.strokeStyle = '#4a0000'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-110, -85, 220, 170, 8); ctx.fill(); ctx.stroke();

  [[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2]].forEach(([tx, ty]) => {
    ctx.fillStyle = '#455a64'; ctx.strokeStyle = '#1c2529'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(tx, ty, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath(); ctx.arc(tx, ty, 20, 0, Math.PI * 2); ctx.fill();
  });

  ctx.fillStyle = '#3e2723'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-46, h / 2 - 14, 92, 28, 6); ctx.fill(); ctx.stroke();

  [-68, 68].forEach(gx => drawDetailedSoldier(ctx, gx, h / 2 + 32, Math.PI / 2, false, t));

  if (Math.hypot(player.x - cx, player.y - (cy + h / 2 + 25)) < 150) {
    ctx.fillStyle = 'rgba(0,0,0,0.84)';
    ctx.beginPath(); ctx.roundRect(-145, h / 2 + 78, 290, 36, 8); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🏰 [E] Entrar al Reino del Castillo', 0, h / 2 + 101);
  }
  ctx.restore();
}

function drawKingdomWorld(ctx) {
  const t = performance.now() * 0.004;

  // Rellenar todo el fondo de la pantalla alrededor del mapa interior para que jamás se vea el pasto exterior
  ctx.fillStyle = kingdomMode === 'village' ? '#33691e' : '#10181c';
  ctx.fillRect(-1500, -1500, 7000, 4500);

  if (kingdomMode === 'village') {
    ctx.fillStyle = '#558b2f'; ctx.fillRect(0, 0, 3600, 1100);
    ctx.fillStyle = '#6d4c41'; ctx.fillRect(60, 120, 3480, 860);
    ctx.fillStyle = '#a1887f'; ctx.fillRect(80, 410, 3440, 280);

    ctx.fillStyle = 'rgba(62, 39, 35, 0.16)';
    for (let ax = 120; ax < 3480; ax += 65) {
      for (let ay = 430; ay < 670; ay += 48) {
        ctx.beginPath(); ctx.roundRect(ax + (ay % 96 === 0 ? 18 : 0), ay, 42, 26, 5); ctx.fill();
      }
    }

    ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.arc(1800, 550, 130, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78909c'; ctx.strokeStyle = '#37474f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(1800, 550, 64, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#29b6f6';
    ctx.beginPath(); ctx.arc(1800, 550, 46 + Math.sin(t * 4) * 2, 0, Math.PI * 2); ctx.fill();

    drawMarketStall(ctx, 1580, 360, '#d32f2f');
    drawMarketStall(ctx, 2020, 360, '#1976d2');
    drawMarketStall(ctx, 1580, 740, '#388e3c');
    drawMarketStall(ctx, 2020, 740, '#fbc02d');

    for (let i = 0; i < villageHouses.length; i++) {
      const h = villageHouses.at(i);
      drawDetailedHouse(ctx, h.x, h.y, h.style);
    }

    ctx.fillStyle = '#00e5ff'; ctx.fillRect(80, 440, 28, 220);
    ctx.fillStyle = '#ffd54f'; ctx.fillRect(3492, 430, 28, 240);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px "Fredoka", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('⬅️ [E] Salir al Exterior', 120, 555);
    ctx.textAlign = 'right';
    ctx.fillText('🏰 [E] Entrar al Palacio Real ➡️', 3475, 555);
  } else if (kingdomMode === 'palace') {
    ctx.fillStyle = '#1c2529'; ctx.fillRect(0, 0, 3400, 900);
    ctx.fillStyle = '#eceff1'; ctx.fillRect(80, 170, 3240, 560);
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 2;
    for (let mx = 160; mx < 3300; mx += 110) { ctx.beginPath(); ctx.moveTo(mx, 170); ctx.lineTo(mx, 730); ctx.stroke(); }

    ctx.fillStyle = '#b71c1c'; ctx.fillRect(80, 365, 3180, 170);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4; ctx.strokeRect(80, 365, 3180, 170);

    for (let x = 360; x <= 3020; x += 330) {
      [225, 675].forEach(y => {
        ctx.fillStyle = '#cfd8dc'; ctx.strokeStyle = '#455a64'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const fl = Math.sin(t * 12 + x) * 3;
        ctx.fillStyle = 'rgba(255, 152, 0, 0.35)'; ctx.beginPath(); ctx.arc(x, y, 36 + fl, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff6d00'; ctx.beginPath(); ctx.arc(x, y, 9 + fl * 0.4, 0, Math.PI * 2); ctx.fill();
      });
    }

    ctx.fillStyle = '#ffb300'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(3170, 375, 95, 150, 14); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#00e5ff'; ctx.fillRect(80, 370, 28, 160);
    ctx.fillStyle = '#263238'; ctx.font = 'bold 14px "Fredoka", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('⬅️ [E] Volver al Pueblo', 120, 455);
  }

  for (let i = 0; i < kingdomEntities.length; i++) {
    const e = kingdomEntities.at(i);
    if (e.kind === 'villager') {
      ctx.save(); ctx.fillStyle = '#81d4fa'; ctx.font = 'bold 11px "Fredoka", sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5;
      ctx.strokeText('Aldeano', e.x, e.y - 34); ctx.fillText('Aldeano', e.x, e.y - 34); ctx.restore();
      drawDetailedVillager(ctx, e.x, e.y, e.angle, e.variant || i, t);
    } else if (e.kind === 'soldier' || e.kind === 'elite') {
      ctx.save(); ctx.fillStyle = '#ff8a80'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      const lbl = e.kind === 'elite' ? 'Guardia de Élite' : 'Soldado Real';
      ctx.strokeText(lbl, e.x, e.y - 42); ctx.fillText(lbl, e.x, e.y - 42);
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(e.x - 24, e.y - 35, 48, 6);
      ctx.fillStyle = '#ff5252'; ctx.fillRect(e.x - 23, e.y - 34, 46 * Math.max(0, e.hp / e.maxHp), 4);
      ctx.restore();
      drawDetailedSoldier(ctx, e.x, e.y, e.angle, e.kind === 'elite', t);
    } else if (e.kind === 'king') {
      if (e.action === 'dash_warn') {
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.dashAngle);
        const pulse = 0.32 + Math.sin(t * 20) * 0.18;
        ctx.fillStyle = 'rgba(255, 23, 68, ' + pulse + ')'; ctx.fillRect(0, -36, 360, 72);
        ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3; ctx.strokeRect(0, -36, 360, 72);
        ctx.restore();
      }
      ctx.save(); ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 16px "Fredoka", sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 3.5;
      ctx.strokeText('👑 EL REY (JEFE FINAL)', e.x, e.y - 62); ctx.fillText('👑 EL REY (JEFE FINAL)', e.x, e.y - 62);
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(e.x - 50, e.y - 54, 100, 8);
      ctx.fillStyle = '#ff1744'; ctx.fillRect(e.x - 49, e.y - 53, 98 * Math.max(0, e.hp / e.maxHp), 6);
      ctx.restore();
      drawDetailedKing(ctx, e.x, e.y, e.angle, e.action, e.actionTimer, e.dashAngle, e.spinAngle, t);
    }
  }
}

function drawCastleUnlockHUD() {
  if (castleUnlockBanner <= 0) return;
  castleUnlockBanner--;
  ctx.save();
  const bw = 540, bh = 88, bx = (canvas.width - bw) / 2, by = 90;
  ctx.fillStyle = 'rgba(24, 32, 36, 0.95)'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 20px "Fredoka", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('👑 ¡EL REY HA SIDO DERROTADO! 👑', canvas.width / 2, by + 34);
  ctx.fillStyle = '#76ff03'; ctx.font = 'bold 15px "Fredoka", sans-serif';
  ctx.fillText('Notificación Real: Ya puedes usar la Lanza de Guerra y el Escudo', canvas.width / 2, by + 64);
  ctx.restore();
}
