const animals = new Array();

function initAnimalsForServer(seedStr) {
  animals.length = 0;
  const rng = typeof createSeededRandom === 'function'
    ? createSeededRandom('survivalist-animals-' + (seedStr || 'sa'))
    : Math.random;

  for (let i = 0; i < 85; i++) {
    const nearCenter = i < 6;
    const r = rng();
    let type = 'rabbit', hp = 30, speed = 4.4, radius = 18, meat = 1, dmg = 0;
    if (!nearCenter) {
      if (r < 0.16) { type = 'wolf'; hp = 75; speed = 4.7; radius = 24; meat = 2; dmg = 16; }
      else if (r < 0.46) { type = 'boar'; hp = 85; speed = 3.5; radius = 26; meat = 3; dmg = 12; }
    }
    let ax = nearCenter ? (MAP_SIZE / 2) + (rng() - 0.5) * 1100 : rng() * (MAP_SIZE - 400) + 200;
    let ay = nearCenter ? (MAP_SIZE / 2) + (rng() - 0.5) * 1100 : rng() * (MAP_SIZE - 400) + 200;
    if (!nearCenter && Math.hypot(ax - MAP_SIZE / 2, ay - MAP_SIZE / 2) < 950) ax += 1100;

    animals.push({
      x: Math.max(150, Math.min(MAP_SIZE - 150, ax)),
      y: Math.max(150, Math.min(MAP_SIZE - 150, ay)),
      type, hp, maxHp: hp, speed, radius, meat, dmg,
      angle: rng() * Math.PI * 2, wanderTimer: 60 + rng() * 100,
      aggro: (type === 'wolf'), attackCooldown: 0, stunTimer: 0,
      animTime: rng() * 10, isMoving: false,
      chargeWindup: 0, chargeDash: 0, chargeAngle: 0, pounceTimer: 0
    });
  }

  // Cocodrilos y Patos en los lagos
  for (let i = 0; i < lakes.length; i++) {
    const l = lakes.at(i);
    if (rng() < 0.7) {
      animals.push({
        x: l.x + (rng() - 0.5) * l.radius * 0.5,
        y: l.y + (rng() - 0.5) * l.radius * 0.5,
        homeLake: l, type: 'crocodile', hp: 220, maxHp: 220, speed: 4.5, radius: 34, meat: 5, dmg: 26,
        angle: rng() * Math.PI * 2, wanderTimer: 60, aggro: true, attackCooldown: 0, stunTimer: 0,
        animTime: rng() * 10, isMoving: false, isHiding: true, isFlying: false, flyTimer: 0,
        pounceTimer: 0, chargeWindup: 0, chargeDash: 0, chargeAngle: 0
      });
    }
    const duckCount = 2 + Math.floor(rng() * 2);
    for (let d = 0; d < duckCount; d++) {
      animals.push({
        x: l.x + (rng() - 0.5) * l.radius * 1.1,
        y: l.y + (rng() - 0.5) * l.radius * 1.1,
        homeLake: l, type: 'duck', hp: 25, maxHp: 25, speed: 5.8, radius: 16, meat: 1, dmg: 0,
        angle: rng() * Math.PI * 2, wanderTimer: 80, aggro: false, attackCooldown: 0, stunTimer: 0,
        animTime: rng() * 10, isMoving: false, isHiding: false, isFlying: false, flyTimer: 0,
        pounceTimer: 0, chargeWindup: 0, chargeDash: 0, chargeAngle: 0
      });
    }
  }

  // Fauna del Desierto (Escorpiones, Leopardos, Buitres)
  for (let i = 0; i < 42; i++) {
    const dx = 6550 + rng() * (MAP_SIZE - 6800);
    const dy = 300 + rng() * (MAP_SIZE - 600);
    if (typeof isPointInWater === 'function' && isPointInWater(dx, dy, 40)) continue;
    const r = rng();
    let type = 'vulture', hp = 35, speed = 5.6, radius = 18, meat = 1, dmg = 0;
    if (r < 0.36) { type = 'scorpion'; hp = 140; speed = 3.8; radius = 26; meat = 3; dmg = 18; }
    else if (r < 0.70) { type = 'leopard'; hp = 115; speed = 5.4; radius = 24; meat = 3; dmg = 22; }
    animals.push({
      x: dx, y: dy, type, hp, maxHp: hp, speed, radius, meat, dmg,
      angle: rng() * Math.PI * 2, wanderTimer: 70, aggro: (type !== 'vulture'),
      attackCooldown: 0, stunTimer: 0, animTime: rng() * 10, isMoving: false,
      isHiding: false, isFlying: false, flyTimer: 0, pounceTimer: 0,
      chargeWindup: 0, chargeDash: 0, chargeAngle: 0
    });
  }
}

initAnimalsForServer('sa');

function spawnAnimal(nearCenter = false) {
  const r = Math.random();
  let type = 'rabbit', hp = 30, speed = 4.4, radius = 18, meat = 1, dmg = 0;
  if (!nearCenter) {
    if (r < 0.16) { type = 'wolf'; hp = 75; speed = 4.7; radius = 24; meat = 2; dmg = 16; }
    else if (r < 0.46) { type = 'boar'; hp = 85; speed = 3.5; radius = 26; meat = 3; dmg = 12; }
  }
  const ax = nearCenter ? (MAP_SIZE / 2) + (Math.random() - 0.5) * 1000 : Math.random() * (MAP_SIZE - 400) + 200;
  const ay = nearCenter ? (MAP_SIZE / 2) + (Math.random() - 0.5) * 1000 : Math.random() * (MAP_SIZE - 400) + 200;
  animals.push({
    x: Math.max(150, Math.min(MAP_SIZE - 150, ax)),
    y: Math.max(150, Math.min(MAP_SIZE - 150, ay)),
    type, hp, maxHp: hp, speed, radius, meat, dmg,
    angle: Math.random() * Math.PI * 2, wanderTimer: 90,
    aggro: (type === 'wolf'), attackCooldown: 0, stunTimer: 0,
    animTime: Math.random() * 10, isMoving: false,
    chargeWindup: 0, chargeDash: 0, chargeAngle: 0, pounceTimer: 0
  });
}

function updateAnimals(now, eq) {
  for (let i = 0; i < animals.length; i++) {
    const a = animals.at(i);
    if (!a) continue;
    a.isMoving = false;
    if (a.attackCooldown > 0) a.attackCooldown--;
    if (a.stunTimer > 0) { a.stunTimer--; continue; }

    const d = (gameState === 'playing') ? Math.hypot(player.x - a.x, player.y - a.y) : 99999;

    // 1. HABILIDAD ESPECIAL DEL JABALÍ: Carga con aviso rojo y Embestida
    if (a.type === 'boar') {
      if (a.chargeWindup > 0) {
        a.chargeWindup--;
        a.angle = Math.atan2(player.y - a.y, player.x - a.x);
        a.chargeAngle = a.angle;
        if (a.chargeWindup === 0) { a.chargeDash = 18; a.hitInDash = false; }
        continue;
      }
      if (a.chargeDash > 0) {
        a.chargeDash--;
        a.x += Math.cos(a.chargeAngle) * 12.5;
        a.y += Math.sin(a.chargeAngle) * 12.5;
        a.isMoving = true;
        if (!a.hitInDash && d < player.radius + a.radius + 10 && gameState === 'playing') {
          a.hitInDash = true;
          if (player.isBlocking && (eq === 'katana' || eq === 'spear' || eq === 'shield' || eq === 'fists')) {
            const isPerfect = (now - player.blockStartTime) < 280;
            if (typeof spawnParrySparks === 'function') spawnParrySparks(player.x, player.y, isPerfect);
            if (isPerfect) {
              a.stunTimer = 95;
              a.chargeDash = 0;
              effects.push({ x: a.x, y: a.y - 34, text: '⚡ ¡EMBESTIDA DESVIADA! (ATURDIDO)', color: '#ffd54f', life: 42 });
            } else {
              effects.push({ x: player.x, y: player.y - 34, text: '🛡️ ¡EMBESTIDA BLOQUEADA!', color: '#00e5ff', life: 30 });
            }
          } else {
            const def = (typeof HELMET_DEFENSE !== 'undefined' && HELMET_DEFENSE[player.helmet]) || 0;
            const boarDmg = Math.max(4, Math.round(24 * (1 - def)));
            player.hp = Math.max(0, player.hp - boarDmg);
            player.x += Math.cos(a.chargeAngle) * 38;
            player.y += Math.sin(a.chargeAngle) * 38;
            effects.push({ x: player.x, y: player.y - 36, text: '🐗 ¡EMBESTIDA! -' + boarDmg + ' HP', color: '#ff1744', life: 36 });
          }
        }
        continue;
      }
      if (a.aggro && d > 130 && d < 320 && a.attackCooldown <= 0) {
        a.attackCooldown = 140;
        a.chargeWindup = 34;
        a.chargeAngle = Math.atan2(player.y - a.y, player.x - a.x);
        continue;
      }
    }

    // 2. HABILIDAD ESPECIAL DEL LEOPARDO: Salto con Duelo Cinemático
    if (a.type === 'leopard' && a.aggro && d < 240 && a.attackCooldown <= 0 && gameState === 'playing' && !activeDuel) {
      a.attackCooldown = 160;
      if (typeof startAnimalDuel === 'function') {
        startAnimalDuel(a, 'leopard');
        return;
      }
    }

    // 3. HABILIDAD ESPECIAL DEL ESCORPIÓN: Pinzas con Duelo Cinemático
    if (a.type === 'scorpion' && a.aggro && d < 88 && a.attackCooldown <= 0 && gameState === 'playing' && !activeDuel) {
      a.attackCooldown = 170;
      if (typeof startAnimalDuel === 'function') {
        startAnimalDuel(a, 'scorpion');
        return;
      }
    }

    // 4. HABILIDAD ESPECIAL DEL COCODRILO: Emboscada en lago y arrastre
    if (a.type === 'crocodile' && a.homeLake) {
      const distLake = Math.hypot(player.x - a.homeLake.x, player.y - a.homeLake.y);
      if (distLake < a.homeLake.radius + 70 && gameState === 'playing') {
        a.isHiding = false;
        a.angle = Math.atan2(player.y - a.y, player.x - a.x);
        if (d > player.radius + a.radius + 6) {
          a.x += Math.cos(a.angle) * a.speed;
          a.y += Math.sin(a.angle) * a.speed;
          a.isMoving = true;
        } else if (!grabbedByCroc && a.attackCooldown <= 0) {
          grabbedByCroc = a;
          crocEscapeCount = 0;
          a.attackCooldown = 180;
          effects.push({ x: player.x, y: player.y - 45, text: '🐊 ¡ATRAPADO! TOCA [L] RÁPIDO PARA SOLTARTE', color: '#ff1744', life: 60 });
        }
        continue;
      } else {
        a.isHiding = true;
      }
    }

    // 5. PATOS Y BUITRES: Vuelo al asustarse
    if (a.type === 'duck' || a.type === 'vulture') {
      if (a.flyTimer > 0) {
        a.flyTimer--; a.isFlying = true;
        a.x += Math.cos(a.angle) * (a.speed * 1.4);
        a.y += Math.sin(a.angle) * (a.speed * 1.4);
        a.isMoving = true;
        continue;
      }
      a.isFlying = false;
      if (d < 210) {
        a.angle = Math.atan2(a.y - player.y, a.x - player.x);
        a.flyTimer = 110; a.isFlying = true;
        continue;
      }
    }

    // 6. CONEJOS: Huida rápida
    if (a.type === 'rabbit' && d < 220) {
      a.angle = Math.atan2(a.y - player.y, a.x - player.x);
      a.x += Math.cos(a.angle) * a.speed;
      a.y += Math.sin(a.angle) * a.speed;
      a.isMoving = true;
    } else if (a.aggro && d < 360) {
      // 7. PERSECUCIÓN Y ATAQUE NORMAL DE DEPREDADORES
      a.angle = Math.atan2(player.y - a.y, player.x - a.x);
      if (d > player.radius + a.radius + 8) {
        a.x += Math.cos(a.angle) * (a.speed * 1.35);
        a.y += Math.sin(a.angle) * (a.speed * 1.35);
        a.isMoving = true;
      } else if (a.attackCooldown <= 0 && gameState === 'playing') {
        a.attackCooldown = 55;
        if (player.isBlocking && (eq === 'katana' || eq === 'spear' || eq === 'shield' || eq === 'fists')) {
          const isPerfect = (now - player.blockStartTime) < 280;
          if (typeof spawnParrySparks === 'function') spawnParrySparks(player.x, player.y, isPerfect);
          if (isPerfect) a.stunTimer = 65;
          effects.push({ x: player.x, y: player.y - 34, text: isPerfect ? '⚡ ¡PARRY PERFECTO!' : '🛡️ ¡BLOQUEADO!', color: isPerfect ? '#ffd54f' : '#00e5ff', life: 28 });
        } else {
          const def = (typeof HELMET_DEFENSE !== 'undefined' && HELMET_DEFENSE[player.helmet]) || 0;
          const hitDmg = Math.max(1, Math.round((a.dmg || 12) * (1 - def)));
          player.hp = Math.max(0, player.hp - hitDmg);
          effects.push({ x: player.x, y: player.y - 34, text: '-' + hitDmg + ' HP', color: '#ff5252', life: 28 });
        }
      }
    } else {
      // 8. PATRULLAJE TRANQUILO
      a.wanderTimer--;
      if (a.wanderTimer <= 0) {
        a.wanderTimer = 80 + Math.random() * 120;
        a.angle += (Math.random() - 0.5) * 2.4;
      }
      if (a.wanderTimer > 40) {
        a.x += Math.cos(a.angle) * (a.speed * 0.65);
        a.y += Math.sin(a.angle) * (a.speed * 0.65);
        a.isMoving = true;
      }
    }

    a.x = Math.max(120, Math.min(MAP_SIZE - 120, a.x));
    a.y = Math.max(120, Math.min(MAP_SIZE - 120, a.y));
    if (a.isMoving) a.animTime += 0.08;
  }
}
