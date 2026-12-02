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
// MODELOS VISUALES (De CodePen)
// ==========================================
function drawMedievalHouse(ctx, x, y, style) {
  ctx.save();
  ctx.translate(x, y);
  if (style === 0) {
    ctx.fillStyle = '#6d4c41'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-80, -60, 160, 120, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbc02d'; ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-70, -50, 140, 100, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e65100'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.stroke();
    ctx.fillStyle = '#78909c'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
    ctx.fillRect(35, -42, 22, 22); ctx.strokeRect(35, -42, 22, 22);
  } else if (style === 1) {
    ctx.fillStyle = '#455a64'; ctx.strokeStyle = '#1c2529'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-95, -65, 190, 130, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#37474f';
    ctx.beginPath(); ctx.roundRect(-84, -54, 168, 108, 5); ctx.fill();
    ctx.fillStyle = '#ff6d00';
    ctx.beginPath(); ctx.arc(-40, 0, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#263238';
    ctx.fillRect(-15, 76, 30, 12);
  } else {
    ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-85, -70, 170, 140, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = style === 2 ? '#1565c0' : '#c62828';
    ctx.beginPath(); ctx.roundRect(-75, -60, 150, 120, 6); ctx.fill();
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-75, 0); ctx.lineTo(75, 0); ctx.moveTo(0, -60); ctx.lineTo(0, 60); ctx.stroke();
  }
  ctx.restore();
}

function drawSoldierUnit(ctx, x, y, angle, isElite) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.5;
  ctx.fillRect(-35, 14, 95, 6); ctx.strokeRect(-35, 14, 95, 6);
  ctx.fillStyle = isElite ? '#ffd54f' : '#cfd8dc';
  ctx.beginPath(); ctx.moveTo(60, 11); ctx.lineTo(86, 17); ctx.lineTo(60, 23); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = isElite ? '#263238' : '#795548'; ctx.strokeStyle = isElite ? '#ffd54f' : '#263238'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(6, -27, 10, 36, 4); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#f5cba7'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(14, -18, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(14, 18, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = isElite ? '#37474f' : '#90a4ae';
  ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = isElite ? '#ffd54f' : '#cfd8dc';
  ctx.fillRect(-3, -18, 6, 36);
  ctx.restore();
}

// ==========================================
// ENTRADAS Y SALIDAS DE MAPAS DEL REINO
// ==========================================
function enterKingdomVillage() {
  kingdomMode = 'village';
  isLeftDown = false; isRightDown = false;
  player.x = 220; player.y = 550;
  camX = player.x; camY = player.y;
  kingdomEntities.length = 0;
  villageHouses.length = 0;

  // Generar casas variadas a ambos lados del largo pueblo
  let styleIdx = 0;
  for (let hx = 520; hx <= 3400; hx += 360) {
    villageHouses.push({ x: hx, y: 250, style: styleIdx % 4 });
    styleIdx++;
    villageHouses.push({ x: hx + 140, y: 850, style: styleIdx % 4 });
    styleIdx++;
  }

  // Aldeanos IA
  const shirts = new Array('#0288d1', '#8e24aa', '#2e7d32', '#ef6c00');
  for (let i = 0; i < 18; i++) {
    kingdomEntities.push({
      kind: 'villager',
      x: 500 + Math.random() * 3000,
      y: 340 + Math.random() * 420,
      hp: 40, maxHp: 40,
      angle: Math.random() * Math.PI * 2,
      wander: 60 + Math.random() * 80,
      cd: 0, shirt: shirts.at(i % shirts.length)
    });
  }

  // Soldados del pueblo
  for (let i = 0; i < 11; i++) {
    kingdomEntities.push({
      kind: 'soldier',
      x: 780 + i * 265,
      y: 550 + (i % 2 === 0 ? -85 : 85),
      hp: 80, maxHp: 80,
      angle: Math.PI,
      cd: 0
    });
  }

  effects.push({ x: player.x, y: player.y - 50, text: '🏘️ PUEBLO REAL: Avanza hasta el Palacio al Este', color: '#ffd54f', life: 65 });
}

function enterKingdomPalace() {
  kingdomMode = 'palace';
  isLeftDown = false; isRightDown = false;
  player.x = 220; player.y = 450;
  camX = player.x; camY = player.y;
  kingdomEntities.length = 0;

  // Guardias de Élite en los largos pasillos
  for (let i = 0; i < 9; i++) {
    kingdomEntities.push({
      kind: 'elite',
      x: 720 + i * 270,
      y: 450 + (i % 2 === 0 ? -75 : 75),
      hp: 115, maxHp: 115,
      angle: Math.PI,
      cd: 0
    });
  }

  // JEFE FINAL: EL REY con sus 3 habilidades
  kingdomEntities.push({
    kind: 'king',
    x: 3450,
    y: 450,
    hp: 700,
    maxHp: 700,
    angle: Math.PI,
    cd: 50,
    action: 'idle', // 'idle' | 'slash' | 'dash_warn' | 'dash_go' | 'whirlwind'
    actionTimer: 0,
    dashAngle: Math.PI,
    spinAngle: 0,
    abilityCycle: 0
  });

  effects.push({ x: player.x, y: player.y - 50, text: '🏰 PASILLOS DEL PALACIO: ¡Derrota al Rey al fondo!', color: '#ff5252', life: 65 });
}

function exitKingdomToExterior() {
  kingdomMode = 'exterior';
  kingdomEntities.length = 0;
  player.x = EXTERIOR_CASTLE.x;
  player.y = EXTERIOR_CASTLE.y + EXTERIOR_CASTLE.height / 2 + 95;
  camX = player.x; camY = player.y;
  effects.push({ x: player.x, y: player.y - 45, text: '🌲 Has regresado al mundo exterior', color: '#76ff03', life: 45 });
}

function handleCastlePortalInteract() {
  if (kingdomMode === 'exterior') {
    const gateX = EXTERIOR_CASTLE.x;
    const gateY = EXTERIOR_CASTLE.y + EXTERIOR_CASTLE.height / 2 + 25;
    if (Math.hypot(player.x - gateX, player.y - gateY) < 120) {
      enterKingdomVillage();
      return true;
    }
  } else if (kingdomMode === 'village') {
    if (player.x < 190) { exitKingdomToExterior(); return true; }
    if (player.x > 3760) { enterKingdomPalace(); return true; }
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

// ==========================================
// IA DEL REY (TAJO + DASH CON AVISO + REMOLINO) Y SOLDADOS
// ==========================================
function updateKingdomInstance() {
  if (castleUnlockBanner > 0) castleUnlockBanner--;
  if (kingdomMode === 'exterior') return;

  if (kingdomMode === 'village') {
    player.x = Math.max(90, Math.min(3910, player.x));
    player.y = Math.max(180, Math.min(920, player.y));
  } else if (kingdomMode === 'palace') {
    player.x = Math.max(90, Math.min(3710, player.x));
    player.y = Math.max(210, Math.min(690, player.y));
  }

  for (let i = 0; i < kingdomEntities.length; i++) {
    const e = kingdomEntities.at(i);
    if (e.cd > 0) e.cd--;
    const d = Math.hypot(player.x - e.x, player.y - e.y);

    if (e.kind === 'villager') {
      if (d < 160) {
        e.angle = Math.atan2(e.y - player.y, e.x - player.x);
        e.x += Math.cos(e.angle) * 2.8;
        e.y += Math.sin(e.angle) * 2.8;
      } else {
        e.wander--;
        if (e.wander <= 0) { e.wander = 70 + Math.random() * 90; e.angle += (Math.random() - 0.5) * 2.5; }
        e.x += Math.cos(e.angle) * 1.1;
        e.y += Math.sin(e.angle) * 1.1;
      }
      e.x = Math.max(260, Math.min(3700, e.x));
      e.y = Math.max(330, Math.min(770, e.y));
    } else if (e.kind === 'soldier' || e.kind === 'elite') {
      const aggroR = e.kind === 'elite' ? 430 : 350;
      const spd = e.kind === 'elite' ? 4.3 : 3.6;
      const atkDmg = e.kind === 'elite' ? 22 : 14;
      if (d < aggroR) {
        e.angle = Math.atan2(player.y - e.y, player.x - e.x);
        if (d > 58) {
          e.x += Math.cos(e.angle) * spd;
          e.y += Math.sin(e.angle) * spd;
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
        if (e.action === 'dash_warn') {
          // Aviso rojo en el suelo antes de embestir
          if (e.actionTimer === 0) {
            e.action = 'dash_go';
            e.actionTimer = 15;
            e.hitThisMove = false;
          }
        } else if (e.action === 'dash_go') {
          e.x += Math.cos(e.dashAngle) * 23;
          e.y += Math.sin(e.dashAngle) * 23;
          e.x = Math.max(250, Math.min(3620, e.x));
          e.y = Math.max(230, Math.min(670, e.y));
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
          if (e.actionTimer === 0) { e.action = 'idle'; e.cd = 45; }
        } else if (e.action === 'whirlwind') {
          e.spinAngle += 0.58;
          e.x += Math.cos(e.angle) * 2.4;
          e.y += Math.sin(e.angle) * 2.4;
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
          if (e.actionTimer === 0) { e.action = 'idle'; e.spinAngle = 0; e.cd = 50; }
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
          if (e.actionTimer === 0) { e.action = 'idle'; e.cd = 42; }
        }
      } else if (d < 680) {
        e.angle = Math.atan2(player.y - e.y, player.x - e.x);
        if (e.cd <= 0) {
          // Rotar entre las 3 habilidades especiales del Rey
          const move = e.abilityCycle % 3;
          e.abilityCycle++;
          if (move === 0 && d < 420) {
            e.action = 'dash_warn';
            e.actionTimer = 36; // Aviso rojo antes del Dash
            e.dashAngle = e.angle;
            effects.push({ x: e.x, y: e.y - 54, text: '⚠️ ¡EL REY PREPARA UN DASH! (ESQUIVA)', color: '#ff1744', life: 36 });
          } else if (move === 1 && d < 220) {
            e.action = 'whirlwind';
            e.actionTimer = 54;
            e.spinAngle = 0;
            effects.push({ x: e.x, y: e.y - 54, text: '🌀 ¡REMOLINO REAL!', color: '#ffd54f', life: 40 });
          } else if (d < 125) {
            e.action = 'slash';
            e.actionTimer = 24;
          } else {
            e.x += Math.cos(e.angle) * 3.6;
            e.y += Math.sin(e.angle) * 3.6;
          }
        } else if (d > 85) {
          e.x += Math.cos(e.angle) * 3.4;
          e.y += Math.sin(e.angle) * 3.4;
        }
      }
    }
  }
}

// ==========================================
// RENDER DEL CASTILLO EXTERIOR E INTERIORES
// ==========================================
function drawExteriorCastle(ctx) {
  if (kingdomMode !== 'exterior') return;
  const cx = EXTERIOR_CASTLE.x, cy = EXTERIOR_CASTLE.y;
  const w = EXTERIOR_CASTLE.width, h = EXTERIOR_CASTLE.height;

  ctx.save();
  ctx.translate(cx, cy);

  // Foso de agua
  ctx.fillStyle = '#29b6f6';
  ctx.beginPath(); ctx.roundRect(-w / 2 - 36, -h / 2 - 36, w + 72, h + 72, 26); ctx.fill();

  // Puente sobre el foso
  ctx.fillStyle = '#6d4c41'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3;
  ctx.fillRect(-44, h / 2 - 10, 88, 65); ctx.strokeRect(-44, h / 2 - 10, 88, 65);

  // Muralla exterior
  ctx.fillStyle = '#78909c'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 16); ctx.fill(); ctx.stroke();

  // Patio y torreón rojo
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

  // Portón Monumental
  ctx.fillStyle = '#3e2723'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-46, h / 2 - 14, 92, 28, 6); ctx.fill(); ctx.stroke();

  // 2 Guardias Reales custodiando el portón
  [-68, 68].forEach(gx => drawSoldierUnit(ctx, gx, h / 2 + 32, Math.PI / 2, false));

  if (Math.hypot(player.x - cx, player.y - (cy + h / 2 + 25)) < 150) {
    ctx.fillStyle = 'rgba(0,0,0,0.84)';
    ctx.beginPath(); ctx.roundRect(-145, h / 2 + 78, 290, 36, 8); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🏰 [E] Entrar al Reino del Castillo', 0, h / 2 + 101);
  }

  ctx.restore();
}

function drawKingdomWorld(ctx) {
  const nowSec = performance.now() * 0.001;
  if (kingdomMode === 'village') {
    ctx.fillStyle = '#689f38'; ctx.fillRect(0, 0, 4000, 1100);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(60, 150, 3880, 800);
    ctx.fillStyle = '#bcaaa4'; ctx.fillRect(60, 420, 3880, 260);

    // Fuente central del pueblo
    ctx.fillStyle = '#90a4ae'; ctx.strokeStyle = '#37474f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(1950, 550, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#29b6f6';
    ctx.beginPath(); ctx.arc(1950, 550, 40, 0, Math.PI * 2); ctx.fill();

    // Casas variadas del pueblo
    for (let i = 0; i < villageHouses.length; i++) {
      const h = villageHouses.at(i);
      drawMedievalHouse(ctx, h.x, h.y, h.style);
    }

    ctx.fillStyle = '#00e5ff'; ctx.fillRect(60, 450, 28, 200);
    ctx.fillStyle = '#ffd54f'; ctx.fillRect(3912, 430, 32, 240);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px "Fredoka", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('⬅️ [E] Salir al Exterior', 100, 555);
    ctx.textAlign = 'right';
    ctx.fillText('🏰 [E] Entrar al Palacio Real ➡️', 3895, 555);
  } else if (kingdomMode === 'palace') {
    ctx.fillStyle = '#263238'; ctx.fillRect(0, 0, 3800, 900);
    ctx.fillStyle = '#eceff1'; ctx.fillRect(60, 180, 3680, 540);
    ctx.fillStyle = '#b71c1c'; ctx.fillRect(60, 370, 3620, 160);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3; ctx.strokeRect(60, 370, 3620, 160);

    // Columnas de mármol y antorchas encendidas
    for (let cx = 380; cx <= 3450; cx += 340) {
      [220, 680].forEach(cy => {
        ctx.fillStyle = '#cfd8dc'; ctx.strokeStyle = '#455a64'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const flicker = Math.sin(nowSec * 14 + cx) * 3;
        ctx.fillStyle = 'rgba(255, 152, 0, 0.35)';
        ctx.beginPath(); ctx.arc(cx, cy, 34 + flicker, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff6d00';
        ctx.beginPath(); ctx.arc(cx, cy, 8 + flicker * 0.4, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Trono de Oro al fondo
    ctx.fillStyle = '#ffb300'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(3580, 380, 95, 140, 12); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#00e5ff'; ctx.fillRect(60, 370, 28, 160);
    ctx.fillStyle = '#263238'; ctx.font = 'bold 14px "Fredoka", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('⬅️ [E] Volver al Pueblo', 100, 455);
  }

  // Dibujar Aldeanos, Soldados, Élite y EL REY
  for (let i = 0; i < kingdomEntities.length; i++) {
    const e = kingdomEntities.at(i);
    if (e.kind === 'soldier' || e.kind === 'elite') {
      ctx.save();
      ctx.fillStyle = '#ff8a80'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      const lbl = e.kind === 'elite' ? 'Guardia de Élite' : 'Soldado Real';
      ctx.strokeText(lbl, e.x, e.y - 42); ctx.fillText(lbl, e.x, e.y - 42);
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(e.x - 24, e.y - 35, 48, 6);
      ctx.fillStyle = '#ff5252'; ctx.fillRect(e.x - 23, e.y - 34, 46 * Math.max(0, e.hp / e.maxHp), 4);
      ctx.restore();
      drawSoldierUnit(ctx, e.x, e.y, e.angle, e.kind === 'elite');
    } else if (e.kind === 'villager') {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.fillStyle = '#81d4fa'; ctx.font = 'bold 11px "Fredoka", sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5;
      ctx.strokeText('Aldeano', 0, -34); ctx.fillText('Aldeano', 0, -34);
      ctx.rotate(e.angle);
      ctx.fillStyle = '#f5cba7'; ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(14, -18, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(14, 18, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = e.shirt || '#0288d1';
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5cba7';
      ctx.beginPath(); ctx.arc(2, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (e.kind === 'king') {
      // Aviso rojo en el suelo si está cargando el DASH
      if (e.action === 'dash_warn') {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.dashAngle);
        const pulse = 0.32 + Math.sin(nowSec * 20) * 0.18;
        ctx.fillStyle = 'rgba(255, 23, 68, ' + pulse + ')';
        ctx.fillRect(0, -36, 360, 72);
        ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3;
        ctx.strokeRect(0, -36, 360, 72);
        ctx.restore();
      }

      // Barra de vida y título de Jefe
      ctx.save();
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 16px "Fredoka", sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 3.5;
      ctx.strokeText('👑 EL REY (JEFE FINAL)', e.x, e.y - 62); ctx.fillText('👑 EL REY (JEFE FINAL)', e.x, e.y - 62);
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(e.x - 50, e.y - 54, 100, 8);
      ctx.fillStyle = '#ff1744'; ctx.fillRect(e.x - 49, e.y - 53, 98 * Math.max(0, e.hp / e.maxHp), 6);
      ctx.restore();

      ctx.save();
      ctx.translate(e.x, e.y);

      // Aura de Remolino Real
      if (e.action === 'whirlwind') {
        ctx.save();
        ctx.rotate(e.spinAngle);
        ctx.strokeStyle = 'rgba(255, 213, 79, 0.8)'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(0, 0, 135, 0, Math.PI * 1.5); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 23, 68, 0.65)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, 0, 118, Math.PI, Math.PI * 2.4); ctx.stroke();
        ctx.restore();
      }

      let renderAngle = e.angle;
      if (e.action === 'slash') renderAngle += Math.sin((1 - e.actionTimer / 24) * Math.PI) * 1.25;
      else if (e.action === 'dash_go') renderAngle = e.dashAngle;
      else if (e.action === 'whirlwind') renderAngle = e.spinAngle;

      ctx.rotate(renderAngle);
      const r = 38;

      ctx.fillStyle = '#b71c1c'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(-12, 0, r + 8, Math.PI * 0.52, Math.PI * 1.48); ctx.fill(); ctx.stroke();

      ctx.save();
      if (e.action === 'dash_go') ctx.translate(28, 0);
      else ctx.translate(18, 26);
      ctx.fillStyle = '#eceff1'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(105, -5); ctx.lineTo(122, 0); ctx.lineTo(105, 5); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.roundRect(-6, -18, 10, 36, 3); ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#ffe0b2'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.arc(20, -28, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(20, 28, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ffb300';
      ctx.beginPath(); ctx.arc(0, -32, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 32, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#e65100'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d50000';
      [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(a => {
        ctx.beginPath(); ctx.arc(Math.cos(a) * 16, Math.sin(a) * 16, 3.8, 0, Math.PI * 2); ctx.fill();
      });

      ctx.restore();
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
