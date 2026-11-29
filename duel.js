let activeDuel = null;
const slicedScorpions = new Array();
const QTE_KEYS = new Array('F', 'R', 'K', 'L', 'Q', 'Z', 'X', 'C');

function createRandomSequence(len) {
  const seq = new Array();
  for (let i = 0; i < len; i++) seq.push(QTE_KEYS.at(Math.floor(Math.random() * QTE_KEYS.length)));
  return seq;
}

// 1. Duelo en 3 Fases contra el Leopardo
function startLeopardDuel(leopard) {
  grabbedByCroc = null; isLeftDown = false; isRightDown = false;
  const dodgeKey = Math.random() < 0.5 ? 'A' : 'D';
  const finishKey = Math.random() < 0.5 ? 'F' : 'K';
  activeDuel = {
    kind: 'leopard',
    phase: 'struggle',
    enemy: leopard,
    sequence: createRandomSequence(4),
    dodgeKey: dodgeKey,
    finishKey: finishKey,
    step: 0,
    timer: 240,
    maxTimer: 240,
    punchAnim: 0,
    shake: 8,
    pushOffset: 0,
    dodgeOffset: 0,
    targetDodgeOffset: 0,
    leopardPassProg: 0,
    sliceCutscene: 0,
    angle: Math.atan2(leopard.y - player.y, leopard.x - player.x),
    startX: player.x,
    startY: player.y
  };
  spawnParrySparks((player.x + leopard.x) / 2, (player.y + leopard.y) / 2, true);
  effects.push({ x: player.x, y: player.y - 52, text: '🐾 ¡FORCEJEO CONTRA SUS GARRAS!', color: '#ffd54f', life: 45 });
}

// 2. Duelo de Fuerza Katana vs Pinzas del Escorpión
function startScorpionDuel(scorpion) {
  grabbedByCroc = null; isLeftDown = false; isRightDown = false;
  activeDuel = {
    kind: 'scorpion',
    phase: 'struggle',
    enemy: scorpion,
    sequence: createRandomSequence(5),
    step: 0,
    timer: 280,
    maxTimer: 280,
    punchAnim: 0,
    shake: 10,
    pushOffset: 0,
    dodgeOffset: 0,
    targetDodgeOffset: 0,
    leopardPassProg: 0,
    sliceCutscene: 0,
    angle: Math.atan2(scorpion.y - player.y, scorpion.x - player.x),
    startX: player.x,
    startY: player.y
  };
  spawnParrySparks((player.x + scorpion.x) / 2, (player.y + scorpion.y) / 2, true);
  effects.push({ x: player.x, y: player.y - 52, text: '⚔️ ¡KATANA ATRAPADA EN SUS PINZAS!', color: '#76ff03', life: 48 });
}

function handleDuelKey(keyUpper) {
  if (!activeDuel || activeDuel.sliceCutscene > 0 || activeDuel.phase === 'finish_anim') return false;

  // FASE 1: FORCEJEO
  if (activeDuel.phase === 'struggle') {
    const expected = activeDuel.sequence.at(activeDuel.step);
    if (keyUpper === expected) {
      activeDuel.step++;
      activeDuel.punchAnim = 1.0;
      activeDuel.shake = 13;
      activeDuel.pushOffset += 11;
      activeDuel.timer = Math.min(activeDuel.maxTimer, activeDuel.timer + 38);
      spawnParrySparks((player.x + activeDuel.enemy.x) / 2, (player.y + activeDuel.enemy.y) / 2, true);

      if (activeDuel.kind === 'leopard') {
        effects.push({ x: activeDuel.enemy.x, y: activeDuel.enemy.y - 32, text: '💢 ¡CANSANDO GARRAS! (' + activeDuel.step + '/4)', color: '#ffd54f', life: 26 });
        if (activeDuel.step >= activeDuel.sequence.length) {
          activeDuel.phase = 'slowmo_dodge';
          activeDuel.timer = 150;
          activeDuel.maxTimer = 150;
          activeDuel.leopardPassProg = 0;
          activeDuel.enemy.pounceTimer = 150;
          effects.push({ x: activeDuel.enemy.x, y: activeDuel.enemy.y - 45, text: '⏳ ¡CÁMARA LENTA! ¡ESQUIVA EL SALTO!', color: '#00e5ff', life: 42 });
        }
      } else {
        effects.push({ x: activeDuel.enemy.x, y: activeDuel.enemy.y - 32, text: '⚡ ¡EMPUJANDO PINZAS! (' + activeDuel.step + '/5)', color: '#76ff03', life: 26 });
        if (activeDuel.step >= activeDuel.sequence.length) {
          // Iniciar escena oscura anime con estela roja de corte (65 frames)
          activeDuel.sliceCutscene = 65;
          activeDuel.shake = 18;
        }
      }
    } else if (QTE_KEYS.includes(keyUpper)) {
      activeDuel.timer -= 26;
      activeDuel.pushOffset = Math.max(-18, activeDuel.pushOffset - 6);
      activeDuel.shake = 7;
      effects.push({ x: player.x, y: player.y - 35, text: '¡Tecla incorrecta!', color: '#ff5252', life: 20 });
    }
    return true;
  }

  // FASE 2 (LEOPARDO): ESQUIVE LATERAL REAL ([A] o [D])
  if (activeDuel.phase === 'slowmo_dodge') {
    if (keyUpper === activeDuel.dodgeKey) {
      const side = activeDuel.dodgeKey === 'A' ? -1 : 1;
      activeDuel.targetDodgeOffset = side * 66;
      activeDuel.phase = 'counter_blow';
      activeDuel.timer = 130;
      activeDuel.maxTimer = 130;
      spawnParrySparks(player.x, player.y, false);
      effects.push({ x: player.x, y: player.y - 42, text: '💨 ¡ESQUIVE PERFECTO!', color: '#00e5ff', life: 32 });
    } else if (keyUpper === 'A' || keyUpper === 'D') {
      activeDuel.timer -= 35;
      effects.push({ x: player.x, y: player.y - 35, text: '¡Lado equivocado!', color: '#ff5252', life: 20 });
    }
    return true;
  }

  // FASE 3 (LEOPARDO): GOLPE FUERTE QUE ATURDE Y LO HACE HUIR DESPAVORIDO
  if (activeDuel.phase === 'counter_blow') {
    if (keyUpper === activeDuel.finishKey) {
      activeDuel.phase = 'finish_anim';
      activeDuel.sliceCutscene = 42;
      activeDuel.punchAnim = 1.0;
      activeDuel.shake = 20;
      const leo = activeDuel.enemy;
      leo.pounceTimer = 0;
      leo.hp = Math.max(15, leo.hp - 75);
      leo.stunTimer = 95;
      leo.fleeTimer = 360;
      leo.aggro = false;
      spawnParrySparks(leo.x, leo.y, true);
      effects.push({ x: leo.x, y: leo.y - 48, text: '💥 ¡GOLPE DEVASTADOR! (-75 HP | ATURDIDO)', color: '#ffd54f', life: 50 });
    }
    return true;
  }

  return true;
}

function finishDuelVictory() {
  if (!activeDuel) return;
  const mob = activeDuel.enemy;
  const kind = activeDuel.kind;
  activeDuel = null;

  if (kind === 'scorpion') {
    mob.hp = 0;
    slicedScorpions.push({ x: mob.x, y: mob.y, angle: mob.angle, splitDist: 8, life: 110, maxLife: 110 });
    addItemToInventory('meat', mob.meat + 1);
    gainXP(75);
    spawnParrySparks(mob.x, mob.y, true);
    effects.push({ x: mob.x, y: mob.y - 48, text: '🏆 ¡ESCORPIÓN PARTIDO EN DOS! (+75 XP)', color: '#76ff03', life: 55 });
    if (typeof mpConnected !== 'undefined' && mpConnected && mpSocket && mpSocket.readyState === 1 && mob.serverId) { mpSocket.send(JSON.stringify({ type: 'mob_hit', mobId: mob.serverId, dmg: 9999 })); }
    const idx = animals.indexOf(mob);
    if (idx !== -1) animals.splice(idx, 1);
  } else {
    gainXP(60);
    effects.push({ x: mob.x, y: mob.y - 45, text: '😱 ¡EL LEOPARDO HUYE DESPAVORIDO! (+60 XP)', color: '#76ff03', life: 55 });
  }
}

function updateDuel() {
  for (let i = slicedScorpions.length - 1; i >= 0; i--) {
    const sc = slicedScorpions.at(i);
    sc.life--; sc.splitDist += 0.55;
    if (sc.life <= 0) slicedScorpions.splice(i, 1);
  }

  if (!activeDuel) return;
  if (activeDuel.punchAnim > 0) activeDuel.punchAnim = Math.max(0, activeDuel.punchAnim - 0.08);
  if (activeDuel.shake > 0) activeDuel.shake = Math.max(0, activeDuel.shake - 1);

  const mob = activeDuel.enemy;
  const perpAngle = activeDuel.angle + Math.PI / 2;

  // Escena final (corte oscuro anime del escorpión o golpe fuerte al leopardo)
  if (activeDuel.sliceCutscene > 0) {
    activeDuel.sliceCutscene--;
    // Justo después del corte rojo en pantalla negra, teletransportar al jugador detrás del escorpión partido
    if (activeDuel.kind === 'scorpion' && activeDuel.sliceCutscene === 24) {
      player.x = mob.x + Math.cos(activeDuel.angle) * 76;
      player.y = mob.y + Math.sin(activeDuel.angle) * 76;
      mob.hp = 0;
      slicedScorpions.push({ x: mob.x, y: mob.y, angle: mob.angle, splitDist: 4, life: 110, maxLife: 110 });
      if (typeof mpConnected !== 'undefined' && mpConnected && mpSocket && mpSocket.readyState === 1 && mob.serverId) { mpSocket.send(JSON.stringify({ type: 'mob_hit', mobId: mob.serverId, dmg: 9999 })); }
      const idx = animals.indexOf(mob);
      if (idx !== -1) animals.splice(idx, 1);
      spawnKatanaSlash(mob.x, mob.y, activeDuel.angle + 0.3);
    }
    if (activeDuel.sliceCutscene <= 0) {
      if (activeDuel.kind === 'scorpion') {
        addItemToInventory('meat', mob.meat + 1);
        gainXP(75);
        effects.push({ x: player.x, y: player.y - 45, text: '🏆 ¡CORTE ANIME COMPLETADO! (+75 XP)', color: '#76ff03', life: 55 });
        activeDuel = null;
      } else {
        finishDuelVictory();
      }
    }
    return;
  }

  activeDuel.timer--;

  if (activeDuel.phase === 'struggle') {
    if (activeDuel.kind === 'scorpion') {
      activeDuel.pushOffset -= 0.14;
      if (Math.random() < 0.25) spawnParrySparks((player.x + mob.x) / 2, (player.y + mob.y) / 2, false);
    }
    const baseDist = activeDuel.kind === 'scorpion' ? 68 : 54;
    const dist = baseDist + activeDuel.pushOffset - Math.sin(activeDuel.punchAnim * Math.PI) * 14;
    player.angle = activeDuel.angle;
    mob.angle = activeDuel.angle + Math.PI;
    mob.x = player.x + Math.cos(activeDuel.angle) * dist;
    mob.y = player.y + Math.sin(activeDuel.angle) * dist;
  } else if (activeDuel.phase === 'slowmo_dodge') {
    // El leopardo retrocede y salta en cámara lenta hacia la posición original del jugador
    const prog = 1 - activeDuel.timer / activeDuel.maxTimer;
    const jumpDist = 175 - prog * 170;
    player.angle = activeDuel.angle;
    mob.angle = activeDuel.angle + Math.PI;
    mob.x = activeDuel.startX + Math.cos(activeDuel.angle) * jumpDist;
    mob.y = activeDuel.startY + Math.sin(activeDuel.angle) * jumpDist;
  } else if (activeDuel.phase === 'counter_blow') {
    // 1. El jugador se mueve suavemente hacia un lado (esquive lateral real)
    activeDuel.dodgeOffset += (activeDuel.targetDodgeOffset - activeDuel.dodgeOffset) * 0.28;
    player.x = activeDuel.startX + Math.cos(perpAngle) * activeDuel.dodgeOffset;
    player.y = activeDuel.startY + Math.sin(perpAngle) * activeDuel.dodgeOffset;

    // 2. El leopardo pasa de largo JUSTO ENFRENTE del jugador (cruzando de +35 a -75)
    activeDuel.leopardPassProg = Math.min(1, activeDuel.leopardPassProg + 0.045);
    const passDist = 35 - activeDuel.leopardPassProg * 110;
    mob.x = activeDuel.startX + Math.cos(activeDuel.angle) * passDist;
    mob.y = activeDuel.startY + Math.sin(activeDuel.angle) * passDist;
    mob.angle = activeDuel.angle + Math.PI;
    mob.pounceTimer = activeDuel.leopardPassProg < 0.8 ? 10 : 0;

    // El jugador gira la mirada siguiendo al leopardo mientras pasa frente a él
    player.angle = Math.atan2(mob.y - player.y, mob.x - player.x);
  }

  if (activeDuel.timer <= 0) {
    const dmg = Math.max(10, Math.round(28 * (1 - (HELMET_DEFENSE[player.helmet] || 0))));
    player.hp = Math.max(0, player.hp - dmg);
    if (activeDuel.kind === 'scorpion') playerPoisonTimer = 240;
    effects.push({ x: player.x, y: player.y - 40, text: '¡Superado! -' + dmg + ' HP', color: '#ff5252', life: 40 });
    mob.stunTimer = 35;
    mob.pounceTimer = 0;
    activeDuel = null;
  }
}

function drawSlicedScorpions(ctx) {
  for (let i = 0; i < slicedScorpions.length; i++) {
    const sc = slicedScorpions.at(i);
    const alpha = Math.min(1, sc.life / 35);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(sc.x, sc.y); ctx.rotate(sc.angle);

    // Línea de corte roja/carmesí brillante en el suelo
    ctx.strokeStyle = 'rgba(255, 23, 68, ' + (alpha * 0.85) + ')'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(0, 38); ctx.stroke();

    // Mitad delantera (Pinzas + cabeza) separándose
    ctx.save(); ctx.translate(sc.splitDist, -sc.splitDist * 0.3); ctx.rotate(0.22);
    ctx.fillStyle = '#4e1d13'; ctx.strokeStyle = '#260e08'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(8, 0, 15, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5d2418';
    ctx.beginPath(); ctx.ellipse(26, -12, 14, 7, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(26, 12, 14, 7, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Mitad trasera (Abdomen + cola con aguijón) separándose
    ctx.save(); ctx.translate(-sc.splitDist, sc.splitDist * 0.3); ctx.rotate(-0.22);
    ctx.fillStyle = '#4e1d13'; ctx.strokeStyle = '#260e08'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(-6, 0, 15, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6d291b';
    new Array(-18, -26).forEach(tx => { ctx.beginPath(); ctx.arc(tx, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = '#76ff03';
    ctx.beginPath(); ctx.moveTo(-30, -3); ctx.lineTo(-40, 0); ctx.lineTo(-30, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
}

function drawDuelHUD() {
  if (!activeDuel) return;
  ctx.save();

  // ESCENA ANIME EN PANTALLA NEGRA CON ESTELA ROJA DE CORTE (ESCORPIÓN)
  if (activeDuel.kind === 'scorpion' && activeDuel.sliceCutscene > 0) {
    // Durante los primeros 40 frames (65 -> 25) pantalla completamente negra con tajo rojo estilo anime
    if (activeDuel.sliceCutscene > 24) {
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Destello relámpago de 16 frames (aparece de golpe y se afina hasta desaparecer)
      const elapsed = 65 - activeDuel.sliceCutscene;
      if (elapsed >= 4 && elapsed <= 22) {
        const t = (elapsed - 4) / 18; // 0 -> 1
        const stretch = Math.min(1, t * 4.5); // Cruza ultra rápido
        const fade = Math.max(0, 1 - Math.pow(t, 1.4)); // Se desvanece rápido
        const cx = canvas.width / 2, cy = canvas.height / 2;
        const halfLen = Math.max(canvas.width, canvas.height) * 0.58 * stretch;
        const thick = 14 * fade;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.42);
        ctx.globalAlpha = fade;

        // Aura roja afilada en punta (forma de aguja/corte real)
        ctx.fillStyle = '#ff1744';
        ctx.beginPath();
        ctx.moveTo(-halfLen, 0);
        ctx.quadraticCurveTo(0, -thick, halfLen, 0);
        ctx.quadraticCurveTo(0, thick, -halfLen, 0);
        ctx.closePath();
        ctx.fill();

        // Núcleo blanco ultra fino en el centro del corte
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-halfLen * 0.85, 0);
        ctx.quadraticCurveTo(0, -thick * 0.32, halfLen * 0.85, 0);
        ctx.quadraticCurveTo(0, thick * 0.32, -halfLen * 0.85, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    } else {
      // Últimos 24 frames: vuelve la luz mostrando el escorpión ya partido en dos
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(0, 0, canvas.width, 68);
      ctx.fillRect(0, canvas.height - 68, canvas.width, 68);
      ctx.fillStyle = '#ff1744';
      ctx.font = 'bold 22px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚔️ ¡TAJO CARMESÍ! ⚔️', canvas.width / 2, 42);
    }
    ctx.restore();
    return;
  }

  // Escena final de golpe fuerte al Leopardo
  if (activeDuel.sliceCutscene > 0 || activeDuel.phase === 'finish_anim') {
    const flash = Math.max(0, (activeDuel.sliceCutscene - 28) / 14);
    if (flash > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (flash * 0.7) + ')';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
    ctx.fillRect(0, 0, canvas.width, 76);
    ctx.fillRect(0, canvas.height - 76, canvas.width, 76);
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 22px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💥 ¡GOLPE DE CONTRAATAQUE ÉPICO! 💥', canvas.width / 2, 46);
    ctx.restore();
    return;
  }

  if (activeDuel.phase === 'slowmo_dodge') {
    ctx.fillStyle = 'rgba(0, 188, 212, 0.14)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.fillRect(0, 0, canvas.width, 64);
  ctx.fillRect(0, canvas.height - 64, canvas.width, 64);

  let title = '🐾 ¡FORCEJEA CONTRA SUS GARRAS PARA CANSARLO!';
  if (activeDuel.kind === 'scorpion') title = '🦂 ¡FORCEJEO DE KATANA VS PINZAS! TOCA LAS TECLAS RÁPIDO ⚔️';
  else if (activeDuel.phase === 'slowmo_dodge') title = '⏳ ¡CÁMARA LENTA! INCLÍNATE PARA ESQUIVAR EL SALTO';
  else if (activeDuel.phase === 'counter_blow') title = '💥 ¡AHORA! LANZA EL GOLPE FUERTE MIENTRAS PASA FRENTE A TI';

  ctx.fillStyle = activeDuel.phase === 'slowmo_dodge' ? '#00e5ff' : '#ffd54f';
  ctx.font = 'bold 17px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, canvas.width / 2, 40);

  const boxW = 360, boxH = 115, bx = (canvas.width - boxW) / 2, by = canvas.height / 2 - 155;
  ctx.fillStyle = 'rgba(20, 28, 34, 0.94)';
  ctx.strokeStyle = activeDuel.phase === 'slowmo_dodge' ? '#00e5ff' : '#ffd54f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(bx, by, boxW, boxH, 14); ctx.fill(); ctx.stroke();

  if (activeDuel.phase === 'struggle') {
    const len = activeDuel.sequence.length;
    const keySize = 48, gap = 12;
    const startX = bx + (boxW - (len * keySize + (len - 1) * gap)) / 2;
    for (let i = 0; i < len; i++) {
      const kx = startX + i * (keySize + gap), ky = by + 18;
      const done = i < activeDuel.step, current = i === activeDuel.step;
      const pulse = current ? Math.sin(performance.now() * 0.02) * 3 : 0;
      ctx.fillStyle = done ? '#558b2f' : (current ? '#ff8f00' : '#37474f');
      ctx.strokeStyle = current ? '#ffffff' : '#90a4ae';
      ctx.lineWidth = current ? 3.5 : 2;
      ctx.beginPath(); ctx.roundRect(kx - pulse / 2, ky - pulse / 2, keySize + pulse, keySize + pulse, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px "Fredoka", sans-serif';
      ctx.fillText(activeDuel.sequence.at(i), kx + keySize / 2, ky + 32);
    }
  } else if (activeDuel.phase === 'slowmo_dodge') {
    const dirText = activeDuel.dodgeKey === 'A' ? '⬅️ ESQUIVAR IZQUIERDA [A]' : 'ESQUIVAR DERECHA [D] ➡️';
    ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 20px "Fredoka", sans-serif';
    ctx.fillText(dirText, canvas.width / 2, by + 50);
  } else if (activeDuel.phase === 'counter_blow') {
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 22px "Fredoka", sans-serif';
    ctx.fillText('👊 GOLPE FUERTE: PRESIONA [' + activeDuel.finishKey + ']', canvas.width / 2, by + 50);
  }

  const barW = boxW - 40, barH = 14, barX = bx + 20, barY = by + 84;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 6); ctx.fill();
  ctx.fillStyle = activeDuel.timer > 60 ? '#00e5ff' : '#ff5252';
  ctx.beginPath(); ctx.roundRect(barX + 2, barY + 2, (barW - 4) * Math.max(0, activeDuel.timer / activeDuel.maxTimer), barH - 4, 4); ctx.fill();

  ctx.restore();
}
