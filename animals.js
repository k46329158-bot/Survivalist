function mobDetRand(uid, salt) {
  const sec = Math.floor(Date.now() / 1000);
  let h = (uid * 374761393 + sec * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function getClosestAnyPlayer(ax, ay) {
  let best = { x: player.x, y: player.y, isLocal: true };
  let bestD = (gameState === 'playing') ? Math.hypot(player.x - ax, player.y - ay) : 999999;
  if (typeof remotePlayers !== 'undefined') {
    for (const rp of remotePlayers.values()) {
      if (rp.hp > 0) {
        const d = Math.hypot(rp.x - ax, rp.y - ay);
        if (d < bestD) { bestD = d; best = { x: rp.x, y: rp.y, isLocal: false }; }
      }
    }
  }
  return { target: best, dist: bestD };
}

let playerPoisonTimer = 0, playerPoisonTick = 0;
let grabbedByCroc = null;
let crocEscapeProgress = 0;
let crocDrownTick = 0;
const animals = new Array();
function spawnAnimal(nearCenter = false) {
  const r = Math.random(); let type = 'rabbit', hp = 30, speed = 4.4, radius = 18, meat = 1, dmg = 0;
  if (r < 0.15) { type = 'wolf'; hp = 75; speed = 4.7; radius = 24; meat = 2; dmg = 16; } else if (r < 0.45) { type = 'boar'; hp = 85; speed = 3.5; radius = 26; meat = 3; dmg = 12; }
  
  const ax = nearCenter ? (MAP_SIZE / 2) + (Math.random() - 0.5) * 1600 : Math.random() * (MAP_SIZE - 400) + 200;
  const ay = nearCenter ? (MAP_SIZE / 2) + (Math.random() - 0.5) * 1600 : Math.random() * (MAP_SIZE - 400) + 200;
  animals.push({ x: Math.max(150, Math.min(MAP_SIZE - 150, ax)), y: Math.max(150, Math.min(MAP_SIZE - 150, ay)), type: type, hp: hp, maxHp: hp, speed: speed, radius: radius, meat: meat, dmg: dmg, angle: Math.random() * Math.PI * 2, wanderTimer: Math.random() * 120, aggro: (type === 'wolf'), attackCooldown: 0, stunTimer: 0, animTime: Math.random() * 10, isMoving: false, chargeWindup: 0, chargeDash: 0, chargeAngle: 0 });
}
function segmentsIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (den === 0) return false;
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

function lineIntersectsRect(x1, y1, x2, y2, rx, ry, rw, rh) {
  if (x1 >= rx && x1 <= rx + rw && y1 >= ry && y1 <= ry + rh) return true;
  if (x2 >= rx && x2 <= rx + rw && y2 >= ry && y2 <= ry + rh) return true;
  return segmentsIntersect(x1, y1, x2, y2, rx, ry, rx + rw, ry) ||
         segmentsIntersect(x1, y1, x2, y2, rx + rw, ry, rx + rw, ry + rh) ||
         segmentsIntersect(x1, y1, x2, y2, rx + rw, ry + rh, rx, ry + rh) ||
         segmentsIntersect(x1, y1, x2, y2, rx, ry + rh, rx, ry);
}

function animalCanSeePlayer(a) {
  for (let idx = 0; idx < cabins.length; idx++) {
    const c = cabins.at(idx);
    if (c.woodCurrent < c.woodRequired) continue;
    const hw = c.width / 2, hh = c.height / 2, t = c.wallThick, sw = (c.width - c.doorWidth) / 2;
    const walls = new Array(
      {x:c.x-hw,y:c.y-hh,w:c.width,h:t},
      {x:c.x-hw,y:c.y-hh,w:t,h:c.height},
      {x:c.x+hw-t,y:c.y-hh,w:t,h:c.height},
      {x:c.x-hw,y:c.y+hh-t,w:sw,h:t},
      {x:c.x+hw-sw,y:c.y+hh-t,w:sw,h:t}
    );
    if (!c.doorOpen) walls.push({x:c.x-c.doorWidth/2,y:c.y+hh-t,w:c.doorWidth,h:t});
    for (let w = 0; w < walls.length; w++) {
      const wl = walls.at(w);
      if (lineIntersectsRect(a.x, a.y, player.x, player.y, wl.x, wl.y, wl.w, wl.h)) return false;
    }
  }
  return true;
}

for (let i = 0; i < 85; i++) spawnAnimal(i < 12);

function spawnWaterCreatures() {
  for (let i = 0; i < lakes.length; i++) {
    const l = lakes.at(i);
    // 65% de probabilidad de que un lago tenga un Cocodrilo acechando
    if (Math.random() < 0.65) {
      animals.push({
        x: l.x + (Math.random() - 0.5) * l.radius * 0.6,
        y: l.y + (Math.random() - 0.5) * l.radius * 0.6,
        homeLake: l,
        type: 'crocodile', hp: 220, maxHp: 220, speed: 4.5, radius: 34, meat: 5, dmg: 26,
        angle: Math.random() * Math.PI * 2, wanderTimer: 60, aggro: true,
        attackCooldown: 0, stunTimer: 0, animTime: Math.random() * 10, isMoving: false,
        isHiding: true, isFlying: false, flyTimer: 0
      });
    }
    // 2 a 3 Patos por lago
    const duckCount = 2 + Math.floor(Math.random() * 2);
    for (let d = 0; d < duckCount; d++) {
      animals.push({
        x: l.x + (Math.random() - 0.5) * l.radius * 1.1,
        y: l.y + (Math.random() - 0.5) * l.radius * 1.1,
        homeLake: l,
        type: 'duck', hp: 25, maxHp: 25, speed: 5.8, radius: 16, meat: 1, dmg: 0,
        angle: Math.random() * Math.PI * 2, wanderTimer: 80, aggro: false,
        attackCooldown: 0, stunTimer: 0, animTime: Math.random() * 10, isMoving: false,
        isHiding: false, isFlying: false, flyTimer: 0
      });
    }
  }
}
spawnWaterCreatures();

function spawnDesertCreatures() {
  for (let i = 0; i < 36; i++) {
    const dx = 6500 + Math.random() * (MAP_SIZE - 6750);
    const dy = 300 + Math.random() * (MAP_SIZE - 600);
    if (isPointInWater(dx, dy, 40)) continue;
    const r = Math.random();
    let type = 'vulture', hp = 35, speed = 5.6, radius = 18, meat = 1, dmg = 0;
    if (r < 0.35) { type = 'scorpion'; hp = 140; speed = 3.8; radius = 26; meat = 3; dmg = 18; }
    else if (r < 0.68) { type = 'leopard'; hp = 115; speed = 5.4; radius = 24; meat = 3; dmg = 22; }
    animals.push({
      x: dx, y: dy, type: type, hp: hp, maxHp: hp, speed: speed, radius: radius, meat: meat, dmg: dmg,
      angle: Math.random() * Math.PI * 2, wanderTimer: 70, aggro: (type !== 'vulture'),
      attackCooldown: 0, stunTimer: 0, animTime: Math.random() * 10, isMoving: false,
      isHiding: false, isFlying: false, flyTimer: 0, pounceTimer: 0, chargeWindup: 0, chargeDash: 0, chargeAngle: 0
    });
  }
}
spawnDesertCreatures();



function updateAnimals(now, eq) {
  for (let i = 0; i < animals.length; i++) {
    const a = animals.at(i); a.animTime += 0.05;
    if (a.attackCooldown > 0) a.attackCooldown--;
    if (a.stunTimer > 0) { a.stunTimer--; continue; }
    // Si el Leopardo fue derrotado en el duelo, huye despavorido sin atacar
    if (a.fleeTimer && a.fleeTimer > 0) {
      a.fleeTimer--;
      a.angle = Math.atan2(a.y - focusP.y, a.x - focusP.x);
      a.x += Math.cos(a.angle) * (a.speed * 1.45);
      a.y += Math.sin(a.angle) * (a.speed * 1.45);
      a.isMoving = true;
      a.x = Math.max(100, Math.min(MAP_SIZE - 100, a.x));
      a.y = Math.max(100, Math.min(MAP_SIZE - 100, a.y));
      continue;
    }

    const closestInfo = getClosestAnyPlayer(a.x, a.y);
    const focusP = closestInfo.target;
    const d = closestInfo.dist; let moving = false;
    const inWater = isPointInWater(a.x, a.y, 0);
    // Buitre: se asusta con solo acercarte y levanta vuelo
    if (a.type === 'vulture') {
      if (a.flyTimer > 0) {
        a.flyTimer--; a.isFlying = true;
        a.x += Math.cos(a.angle) * (a.speed * 1.4); a.y += Math.sin(a.angle) * (a.speed * 1.4); a.isMoving = true;
        a.x = Math.max(100, Math.min(MAP_SIZE - 100, a.x)); a.y = Math.max(100, Math.min(MAP_SIZE - 100, a.y));
        continue;
      } else a.isFlying = false;
      if (gameState === 'playing' && d < 240 && animalCanSeePlayer(a)) {
        a.angle = Math.atan2(a.y - focusP.y, a.x - focusP.x) + (Math.random() - 0.5) * 0.4;
        a.flyTimer = 130; a.isFlying = true; continue;
      }
    }

    // Escorpión Gigante y Leopardo: pueden atrapar al jugador (se libera con [L])
    if (a.type === 'scorpion' || a.type === 'leopard') {
      if (grabbedByCroc === a) {
        a.isMoving = false;
        player.x = a.x + Math.cos(a.angle) * 44;
        player.y = a.y + Math.sin(a.angle) * 44;
        crocDrownTick++;
        if (crocDrownTick >= 45) {
          crocDrownTick = 0;
          const holdDmg = Math.max(2, Math.round(6 * (1 - (HELMET_DEFENSE[player.helmet] || 0))));
          player.hp = Math.max(0, player.hp - holdDmg);
          if (a.type === 'scorpion') playerPoisonTimer = 240;
          effects.push({ x: player.x, y: player.y - 35, text: a.type === 'scorpion' ? '¡Veneno! -' + holdDmg : '¡Zarpazo! -' + holdDmg, color: a.type === 'scorpion' ? '#76ff03' : '#ff5252', life: 28 });
        }
        if (player.hp <= 0 || a.hp <= 0) grabbedByCroc = null;
        continue;
      }

      if (gameState === 'playing' && d < 390 && animalCanSeePlayer(a)) {
        a.angle = Math.atan2(focusP.y - a.y, focusP.x - a.x);
        // El leopardo pega un salto rápido cuando está a media distancia
        let leapMult = 1.0;
        if (a.type === 'leopard' && d > 95 && d < 220 && a.attackCooldown <= 0) {
          a.pounceTimer = 18;
          a.attackCooldown = 90;
        }
        if (a.pounceTimer > 0) { a.pounceTimer--; leapMult = 2.1; }

        if (d > player.radius + a.radius + 10) {
          a.x += Math.cos(a.angle) * a.speed * leapMult;
          a.y += Math.sin(a.angle) * a.speed * leapMult;
          a.isMoving = true;
        } else if (!grabbedByCroc && (a.pounceTimer > 0 || a.attackCooldown <= 0)) {
          if (a.type === 'leopard' && player.isBlocking && eq === 'fists' && (now - player.blockStartTime) <= PARRY_WINDOW + 90) {
            a.pounceTimer = 0;
            a.attackCooldown = 160;
            startLeopardDuel(a);
            continue;
          }
          if (a.type === 'scorpion' && player.isBlocking && eq === 'katana' && (now - player.blockStartTime) <= PARRY_WINDOW + 110) {
            a.attackCooldown = 160;
            startScorpionDuel(a);
            continue;
          }
          a.attackCooldown = 140;
          grabbedByCroc = a;
          crocEscapeProgress = 0;
          crocDrownTick = 0;
          if (a.type === 'scorpion') playerPoisonTimer = 260;
          const hitDmg = Math.max(4, Math.round(a.dmg * (1 - (HELMET_DEFENSE[player.helmet] || 0))));
          player.hp = Math.max(0, player.hp - hitDmg);
          effects.push({ x: player.x, y: player.y - 42, text: a.type === 'scorpion' ? '¡PINZAS + VENENO! (-' + hitDmg + ')' : '¡LEOPARDO TE ATRAPÓ! (-' + hitDmg + ')', color: '#ff5252', life: 42 });
        }
        continue;
      }
    }

    // Embestida cargada del Jabalí cuando está provocado (aggro)
    if (a.type === 'boar' && gameState === 'playing' && a.aggro && d < 420 && animalCanSeePlayer(a)) {
      if (a.chargeDash > 0) {
        a.chargeDash--;
        a.x += Math.cos(a.chargeAngle) * (a.speed * 2.65);
        a.y += Math.sin(a.chargeAngle) * (a.speed * 2.65);
        a.isMoving = true;
        if (d < player.radius + a.radius + 10) {
          a.chargeDash = 0;
          a.attackCooldown = 85;
          const ramDmg = Math.max(5, Math.round(24 * (1 - (HELMET_DEFENSE[player.helmet] || 0))));
          player.hp = Math.max(0, player.hp - ramDmg);
          player.x += Math.cos(a.chargeAngle) * 55;
          player.y += Math.sin(a.chargeAngle) * 55;
          effects.push({ x: player.x, y: player.y - 40, text: '🐗 ¡EMBESTIDA! (-' + ramDmg + ' HP)', color: '#ff5252', life: 36 });
        }
        a.x = Math.max(100, Math.min(MAP_SIZE - 100, a.x)); a.y = Math.max(100, Math.min(MAP_SIZE - 100, a.y));
        continue;
      }
      if (a.chargeWindup > 0) {
        a.chargeWindup--;
        a.angle = Math.atan2(focusP.y - a.y, focusP.x - a.x);
        a.chargeAngle = a.angle;
        a.isMoving = false;
        if (a.chargeWindup === 0) a.chargeDash = 26;
        continue;
      }
      if (d > 110 && d < 320 && a.attackCooldown <= 0) {
        a.chargeWindup = 38;
        a.attackCooldown = 130;
        effects.push({ x: a.x, y: a.y - 35, text: '💢 ¡VA A EMBESTIR!', color: '#ffab91', life: 32 });
        continue;
      }
    }

    // Lógica especial de Pato (vuela sobre obstáculos si te acercás)
    if (a.type === 'duck') {
      if (a.flyTimer > 0) {
        a.flyTimer--;
        a.isFlying = true;
        a.x += Math.cos(a.angle) * (a.speed * 1.35);
        a.y += Math.sin(a.angle) * (a.speed * 1.35);
        a.isMoving = true;
        a.x = Math.max(100, Math.min(MAP_SIZE - 100, a.x));
        a.y = Math.max(100, Math.min(MAP_SIZE - 100, a.y));
        continue;
      } else {
        a.isFlying = false;
      }
      if (gameState === 'playing' && d < 190 && animalCanSeePlayer(a)) {
        a.angle = Math.atan2(a.y - focusP.y, a.x - focusP.x) + (Math.random() - 0.5) * 0.5;
        a.flyTimer = 110;
        a.isFlying = true;
        continue;
      }
    }

    // Lógica especial de Cocodrilo (acecha en el lago, atrapa con fauces y arrastra al agua)
    if (a.type === 'crocodile') {
      if (grabbedByCroc === a) {
        a.isHiding = false;
        a.isMoving = true;
        // Arrastrar al jugador hacia el centro del lago
        const targetX = a.homeLake ? a.homeLake.x : a.x;
        const targetY = a.homeLake ? a.homeLake.y : a.y;
        const distCenter = Math.hypot(targetX - a.x, targetY - a.y);
        if (distCenter > 15) {
          a.angle = Math.atan2(targetY - a.y, targetX - a.x);
          a.x += Math.cos(a.angle) * 2.8;
          a.y += Math.sin(a.angle) * 2.8;
        }
        // Mantener al jugador atrapado en la punta del hocico
        player.x = a.x + Math.cos(a.angle) * 58;
        player.y = a.y + Math.sin(a.angle) * 58;

        // Daño continuo por ahogamiento / mordida mientras está atrapado
        crocDrownTick++;
        if (crocDrownTick >= 45) {
          crocDrownTick = 0;
          const drownDmg = Math.max(2, Math.round(7 * (1 - (HELMET_DEFENSE[player.helmet] || 0))));
          player.hp = Math.max(0, player.hp - drownDmg);
          effects.push({ x: player.x, y: player.y - 35, text: '-' + drownDmg + ' ¡Ahogándote!', color: '#00e5ff', life: 28 });
        }
        if (player.hp <= 0 || a.hp <= 0) {
          grabbedByCroc = null;
        }
        continue;
      }

      // Si no tiene a nadie atrapado, acechar en su lago
      const distHome = a.homeLake ? Math.hypot(a.x - a.homeLake.x, a.y - a.homeLake.y) : 0;
      const maxRange = a.homeLake ? a.homeLake.radius + 130 : 350;
      if (gameState === 'playing' && d < maxRange && distHome < maxRange + 80 && animalCanSeePlayer(a)) {
        a.isHiding = false;
        a.angle = Math.atan2(focusP.y - a.y, focusP.x - a.x);
        if (d > player.radius + a.radius + 14) {
          a.x += Math.cos(a.angle) * a.speed;
          a.y += Math.sin(a.angle) * a.speed;
          a.isMoving = true;
        } else if (a.attackCooldown <= 0 && !grabbedByCroc) {
          // ¡Atrapar al jugador en sus fauces!
          a.attackCooldown = 140;
          grabbedByCroc = a;
          crocEscapeProgress = 0;
          crocDrownTick = 0;
          const biteDmg = Math.max(5, Math.round(a.dmg * (1 - (HELMET_DEFENSE[player.helmet] || 0))));
          player.hp = Math.max(0, player.hp - biteDmg);
          effects.push({ x: player.x, y: player.y - 40, text: '¡ATRAPADO! (-' + biteDmg + ' HP)', color: '#ff5252', life: 40 });
        }
        continue;
      } else {
        // Volver al centro del lago y sumergirse al acecho
        a.isHiding = inWater;
        if (a.homeLake && distHome > a.homeLake.radius * 0.5) {
          a.angle = Math.atan2(a.homeLake.y - a.y, a.homeLake.x - a.x);
          a.x += Math.cos(a.angle) * 2.2;
          a.y += Math.sin(a.angle) * 2.2;
          a.isMoving = true;
          continue;
        }
      }
    }
 const spdMult = inWater ? 0.55 : 1.0;
    if (gameState === 'playing' && a.type === 'rabbit' && d < 220 && animalCanSeePlayer(a)) {
      a.angle = Math.atan2(a.y - focusP.y, a.x - focusP.x); a.x += Math.cos(a.angle) * a.speed * spdMult; a.y += Math.sin(a.angle) * a.speed * spdMult; moving = true;
    } else if (gameState === 'playing' && a.aggro && d < 380 && animalCanSeePlayer(a)) {
      a.angle = Math.atan2(focusP.y - a.y, focusP.x - a.x);
      if (d > player.radius + a.radius + 8) { a.x += Math.cos(a.angle) * a.speed * spdMult; a.y += Math.sin(a.angle) * a.speed * spdMult; moving = true; }
      else if (a.attackCooldown <= 0) {
        a.attackCooldown = 65;
        if (player.isBlocking && (eq === 'katana' || eq === 'fists')) {
          if (eq === 'katana' && (now - player.blockStartTime) <= PARRY_WINDOW) {
            a.stunTimer = 90; a.hp -= 20; a.x -= Math.cos(a.angle) * 35; a.y -= Math.sin(a.angle) * 35;
            spawnParrySparks((player.x + a.x) / 2, (player.y + a.y) / 2, true); effects.push({ x: a.x, y: a.y - 30, text: '¡PARRY! (-20)', color: '#00e5ff', life: 35 });
          } else {
            player.hp = Math.max(0, player.hp - Math.floor(a.dmg * 0.35));
            spawnParrySparks((player.x + a.x) / 2, (player.y + a.y) / 2, false); effects.push({ x: player.x, y: player.y - 35, text: 'Bloqueado', color: '#ffd54f', life: 28 });
          }
        } else {
          const finalDmg = Math.max(1, Math.round(a.dmg * (1 - (HELMET_DEFENSE[player.helmet] || 0)))); player.hp = Math.max(0, player.hp - finalDmg);
          effects.push({ x: player.x, y: player.y - 35, text: '-' + finalDmg + ' HP', color: '#ff5252', life: 30 });
        }
      }
    } else {
      a.wanderTimer--; if (a.wanderTimer <= 0) { a.wanderTimer = 90 + Math.random() * 140; a.angle += (Math.random() - 0.5) * 2.5; }
      if (a.wanderTimer > 45) { a.x += Math.cos(a.angle) * (a.speed * 0.4); a.y += Math.sin(a.angle) * (a.speed * 0.4); moving = true; }
    }
    // Colisión física de los animales con las paredes de las cabañas y puerta cerrada
    for (let idx = 0; idx < cabins.length; idx++) {
      const c = cabins.at(idx);
      if (c.woodCurrent < c.woodRequired) continue;
      const hw = c.width / 2, hh = c.height / 2, t = c.wallThick, sw = (c.width - c.doorWidth) / 2;
      const walls = new Array(
        {x:c.x-hw,y:c.y-hh,w:c.width,h:t},
        {x:c.x-hw,y:c.y-hh,w:t,h:c.height},
        {x:c.x+hw-t,y:c.y-hh,w:t,h:c.height},
        {x:c.x-hw,y:c.y+hh-t,w:sw,h:t},
        {x:c.x+hw-sw,y:c.y+hh-t,w:sw,h:t}
      );
      if (!c.doorOpen) walls.push({x:c.x-c.doorWidth/2,y:c.y+hh-t,w:c.doorWidth,h:t});
      for (let wIdx = 0; wIdx < walls.length; wIdx++) {
        const w = walls.at(wIdx);
        const cx = Math.max(w.x, Math.min(a.x, w.x + w.w));
        const cy = Math.max(w.y, Math.min(a.y, w.y + w.h));
        const distW = Math.hypot(a.x - cx, a.y - cy);
        if (distW < a.radius && distW > 0) {
          a.x += ((a.x - cx) / distW) * (a.radius - distW);
          a.y += ((a.y - cy) / distW) * (a.radius - distW);
        }
      }
    }

    // Colisión con estructuras terminadas (y daño si chocan contra Muro con Pinchos)
    for (let sIdx = 0; sIdx < structures.length; sIdx++) {
      const s = structures.at(sIdx);
      if (s.woodCur < s.woodReq || s.stoneCur < s.stoneReq) continue;
      const distS = Math.hypot(a.x - s.x, a.y - s.y);
      const minD = a.radius + s.radius;
      if (distS < minD && distS > 0) {
        a.x += ((a.x - s.x) / distS) * (minD - distS);
        a.y += ((a.y - s.y) / distS) * (minD - distS);
        if (s.type === 'wall' && a.attackCooldown <= 0) {
          a.hp -= 10;
          a.attackCooldown = 40;
          effects.push({ x: a.x, y: a.y - 25, text: '-10 (Pinchos)', color: '#ffab91', life: 22 });
          if (a.hp <= 0) {
            animals.splice(i, 1);
            spawnAnimal(false);
            i--;
            break;
          }
        }
      }
    }

    a.x = Math.max(100, Math.min(MAP_SIZE - 100, a.x)); a.y = Math.max(100, Math.min(MAP_SIZE - 100, a.y)); a.isMoving = moving;
  }
}
