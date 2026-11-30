const remotePlayers = new Map();
let mpSocket = null;
let mpConnected = false;
let mpRoomCount = 1;
let mpMaxPlayers = 30;
let isChatOpen = false;
let chatInputText = '';
const chatMessages = new Array();
let lastSelectedServerObj = null;

function connectMultiplayer(serverObj) {
  lastSelectedServerObj = serverObj;
  if (mpSocket) {
    try { mpSocket.close(); } catch (e) {}
    mpSocket = null;
    mpConnected = false;
    remotePlayers.clear();
  }

  mpRoomCount = 1;
  mpMaxPlayers = 30;
  const wsUrl = 'wss://' + 'survivalist-io-server.' + 'onrender.com';

  try {
    mpSocket = new WebSocket(wsUrl);
    mpSocket.onopen = () => {
      mpConnected = true;
      mpSocket.send(JSON.stringify({
        type: 'join',
        room: serverObj.id,
        roomName: serverObj.name,
        name: playerName,
        skin: player.skinColor,
        helmet: player.helmet || 'none'
      }));
      effects.push({ x: player.x, y: player.y - 55, text: '🌐 Conectado: ' + serverObj.name, color: '#76ff03', life: 45 });
    };

    mpSocket.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'server_shutdown') {
        mpConnected = false;
        if (typeof triggerServerStoppedAlert === 'function') triggerServerStoppedAlert(msg.reason);
        return;
      }
      if (msg.type === 'full') {
        mpConnected = false;
        effects.push({ x: player.x, y: player.y - 55, text: '⚠️ Servidor lleno (30/30)', color: '#ff5252', life: 55 });
        return;
      }
      if (msg.type === 'welcome') {
        myPlayerId = msg.id;
      } else if (msg.type === 'clan_invite') {
        pendingClanInvite = { fromId: msg.fromId, fromName: msg.fromName, clan: msg.clan };
      } else if (msg.type === 'war_declared') {
        activeWarAlert = { labelA: msg.labelA, labelB: msg.labelB, activeTime: msg.activeTime, announcedStart: false };
        if (typeof playWarTrumpet === 'function') playWarTrumpet();
        if (typeof isDiplomacyOpen !== 'undefined' && isDiplomacyOpen) renderDiplomacyList();
        if (Array.isArray(msg.mobs) && !amIRoomHost() && !activeDuel) {
          for (let i = 0; i < msg.mobs.length; i++) {
            const sm = msg.mobs.at(i);
            const local = animals.at(sm.idx);
            if (!local) continue;
            const isBusy = (grabbedByCroc === local) || (local.chargeWindup > 0) || (local.chargeDash > 0) || (local.pounceTimer > 0) || (local.stunTimer > 0) || (local.fleeTimer > 0);
            if (!isBusy) {
              local.targetX = sm.x;
              local.targetY = sm.y;
              local.targetAngle = sm.angle;
              local.hp = sm.hp;
              local.isMoving = sm.isMoving;
              local.isFlying = sm.isFlying;
              local.stunTimer = sm.stunTimer;
            }
          }
        }
      } else if (msg.type === 'take_pvp_dmg') {
        const finalPvpDmg = Math.max(2, Math.round(msg.dmg * (1 - (HELMET_DEFENSE[player.helmet] || 0))));
        player.hp = Math.max(0, player.hp - finalPvpDmg);
        spawnParrySparks(player.x, player.y, false);
        effects.push({ x: player.x, y: player.y - 38, text: '-' + finalPvpDmg + ' HP (' + msg.fromName + ')', color: '#ff1744', life: 32 });
      } else if (msg.type === 'state') {
        mpRoomCount = msg.roomCount || (msg.players.length + 1);
        mpMaxPlayers = msg.maxPlayers || 30;
        const activeIds = new Set();
        for (let i = 0; i < msg.players.length; i++) {
          const p = msg.players.at(i);
          activeIds.add(p.id);
          remotePlayers.set(p.id, p);
        }
        for (const id of remotePlayers.keys()) {
          if (!activeIds.has(id)) remotePlayers.delete(id);
        }
        if (typeof isDiplomacyOpen !== 'undefined' && isDiplomacyOpen) renderDiplomacyList();
        if (Array.isArray(msg.mobs) && !amIRoomHost() && !activeDuel) {
          for (let i = 0; i < msg.mobs.length; i++) {
            const sm = msg.mobs.at(i);
            const local = animals.at(sm.idx);
            if (!local) continue;
            const isBusy = (grabbedByCroc === local) || (local.chargeWindup > 0) || (local.chargeDash > 0) || (local.pounceTimer > 0) || (local.stunTimer > 0) || (local.fleeTimer > 0);
            if (!isBusy) {
              local.targetX = sm.x;
              local.targetY = sm.y;
              local.targetAngle = sm.angle;
              local.hp = sm.hp;
              local.isMoving = sm.isMoving;
              local.isFlying = sm.isFlying;
              local.stunTimer = sm.stunTimer;
            }
          }
        }
      } else if (msg.type === 'chat') {
        chatMessages.push({ name: msg.name, text: msg.text, time: Date.now() });
        if (chatMessages.length > 6) chatMessages.shift();
      }
    };

    mpSocket.onclose = () => {
      const wasOnline = mpConnected;
      mpConnected = false;
      remotePlayers.clear();
      if (wasOnline && gameState === 'playing' && typeof triggerServerStoppedAlert === 'function') {
        triggerServerStoppedAlert();
      }
    };
    mpSocket.onerror = () => { mpConnected = false; };
  } catch (e) {
    mpConnected = false;
  }
}

setInterval(() => {
  if (gameState === 'playing' && !mpConnected && lastSelectedServerObj && (!mpSocket || mpSocket.readyState === 3)) {
    connectMultiplayer(lastSelectedServerObj);
  }
}, 4000);

setInterval(() => {
  if (mpConnected && mpSocket && mpSocket.readyState === 1 && gameState === 'playing') {
    mpSocket.send(JSON.stringify({
      type: 'update',
      x: Math.round(player.x),
      y: Math.round(player.y),
      angle: Number(player.angle.toFixed(2)),
      hp: player.hp,
      maxHp: player.maxHp,
      skin: player.skinColor,
      helmet: player.helmet || 'none',
      eq: getEquippedType(),
      attacking: player.isAttacking,
      blocking: player.isBlocking
    }));
  }
}, 50);

function sendChatMessage(text) {
  const clean = text.trim();
  if (!clean) return;
  chatMessages.push({ name: playerName, text: clean, time: Date.now() });
  if (chatMessages.length > 6) chatMessages.shift();
  if (mpConnected && mpSocket && mpSocket.readyState === 1) {
    mpSocket.send(JSON.stringify({ type: 'chat', name: playerName, text: clean }));
  }
}


function amIRoomHost() {
  if (!mpConnected || !myPlayerId) return true;
  for (const id of remotePlayers.keys()) {
    if (id < myPlayerId) return false;
  }
  return true;
}

// Si soy el Host de la sala, envío las posiciones reales de los animales cercanos cada 100ms
setInterval(() => {
  if (mpConnected && mpSocket && mpSocket.readyState === 1 && gameState === 'playing' && amIRoomHost()) {
    const pack = new Array();
    for (let i = 0; i < animals.length; i++) {
      const a = animals.at(i);
      pack.push({
        idx: i,
        x: Math.round(a.x),
        y: Math.round(a.y),
        angle: Number(a.angle.toFixed(2)),
        hp: a.hp,
        isMoving: a.isMoving,
        isFlying: Boolean(a.isFlying),
        stunTimer: a.stunTimer || 0
      });
    }
    mpSocket.send(JSON.stringify({ type: 'mobs_sync', mobs: pack }));
  }
}, 100);

function smoothSyncGuestAnimals() {
  if (!mpConnected || amIRoomHost()) return;
  for (let i = 0; i < animals.length; i++) {
    const a = animals.at(i);
    const isSpecialActive = (grabbedByCroc === a) || (a.chargeWindup > 0) || (a.chargeDash > 0) || (a.pounceTimer > 0) || (a.stunTimer > 0) || (a.fleeTimer > 0);
    if (!isSpecialActive && typeof a.targetX === 'number') {
      a.x += (a.targetX - a.x) * 0.25;
      a.y += (a.targetY - a.y) * 0.25;
      let diff = a.targetAngle - a.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      a.angle += diff * 0.25;
      a.animTime += 0.05;
    }
  }
}

function drawRemotePlayers(ctx) {
  for (const p of remotePlayers.values()) {
    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.relation === 'ally') {
      ctx.strokeStyle = '#00e676'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, player.radius + 9, 0, Math.PI * 2); ctx.stroke();
    } else if (p.relation === 'war_active' || p.relation === 'war_pending') {
      ctx.strokeStyle = p.relation === 'war_active' ? '#ff1744' : '#ff9100'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, player.radius + 9, 0, Math.PI * 2); ctx.stroke();
    }
    const displayTag = p.clan ? ('[' + p.clan + '] ' + p.name) : p.name;

    ctx.fillStyle = p.relation === 'ally' ? '#00e676' : (p.relation === 'war_active' ? '#ff5252' : '#ffd54f');
    ctx.font = 'bold 13px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.strokeText(displayTag, 0, -player.radius - 25);
    ctx.fillText(displayTag, 0, -player.radius - 25);

    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(-27, -player.radius - 18, 54, 7, 3); ctx.fill();
    ctx.fillStyle = p.hp > 35 ? '#76ff03' : '#ff5252';
    ctx.beginPath(); ctx.roundRect(-26, -player.radius - 17, 52 * Math.max(0, p.hp / (p.maxHp || 100)), 5, 2); ctx.fill();

    const r = player.radius;
    if (p.attacking) p.swingAnim = Math.min(1, (p.swingAnim || 0) + 0.25);
    else p.swingAnim = Math.max(0, (p.swingAnim || 0) - 0.25);
    const sw = Math.sin((p.swingAnim || 0) * Math.PI);

    if (p.eq === 'axe' || p.eq === 'pickaxe') {
      ctx.rotate((p.angle || 0) + sw * 0.95);
      const rf = sw * 6, rx = 21 + rf, ry = 17, lx = 24 + rf, ly = -14;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(Math.atan2(ly - ry, lx - rx));
      if (p.eq === 'axe') drawAxe(ctx); else drawPickaxe(ctx);
      ctx.restore();
      ctx.fillStyle = p.skin || '#f5cba7'; ctx.strokeStyle = '#333'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (typeof drawHelmet === 'function') drawHelmet(ctx, p.helmet, r);
    } else if (p.eq === 'katana') {
      ctx.rotate(p.angle || 0);
      let rA = 0.85, rD = r + 2, lA = -0.55, lD = r + 3, kA = 2.15;
      if (p.blocking) { rA = 0.88; rD = r + 18; lA = -0.85; lD = r + 2; kA = -1.42; }
      else if (sw > 0) { rA = 0.85 - sw * 0.95; rD = r + 2 + sw * 15; kA = 2.15 - sw * 3.30; }
      const rx = Math.cos(rA) * rD, ry = Math.sin(rA) * rD;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(kA); drawKatana(ctx); ctx.restore();
      ctx.fillStyle = p.skin || '#f5cba7'; ctx.strokeStyle = '#333'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(Math.cos(lA) * lD, Math.sin(lA) * lD, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (typeof drawHelmet === 'function') drawHelmet(ctx, p.helmet, r);
    } else {
      ctx.rotate(p.angle || 0);
      let rA = 0.58, rD = r + 3 + sw * 14, lA = -0.58, lD = r + 3;
      if (p.blocking) { rA = 0.24; rD = r + 7; lA = -0.24; lD = r + 7; }
      const rx = Math.cos(rA) * rD, ry = Math.sin(rA) * rD;
      if (p.eq && p.eq !== 'fists') drawItemIcon(ctx, p.eq, rx + 8, ry);
      ctx.fillStyle = p.skin || '#f5cba7'; ctx.strokeStyle = '#333'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(Math.cos(lA) * lD, Math.sin(lA) * lD, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (typeof drawHelmet === 'function') drawHelmet(ctx, p.helmet, r);
    }

    ctx.restore();
  }
}

function drawMultiplayerHUD() {
  if (gameState !== 'playing') return;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(canvas.width - 235, 60, 215, 28, 8); ctx.fill();
  ctx.fillStyle = mpConnected ? '#76ff03' : '#ffd54f';
  ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center';
  const statusTxt = mpConnected
    ? ('🟢 Online (' + mpRoomCount + ' / ' + mpMaxPlayers + ' jugadores)')
    : ('🟡 Conectando sala... [Enter: Chat]');
  ctx.fillText(statusTxt, canvas.width - 127, 78);

  const now = Date.now();
  let cy = canvas.height - 220;
  ctx.textAlign = 'left';
  for (let i = chatMessages.length - 1; i >= 0; i--) {
    const m = chatMessages.at(i);
    if (now - m.time > 12000 && !isChatOpen) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(20, cy - 15, 310, 20);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px "Fredoka", sans-serif';
    ctx.fillText(m.name + ': ', 26, cy);
    const nameW = ctx.measureText(m.name + ': ').width;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(m.text, 26 + nameW, cy);
    cy -= 22;
  }

  if (isChatOpen) {
    ctx.fillStyle = 'rgba(20, 28, 34, 0.92)'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(20, canvas.height - 205, 310, 32, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px "Fredoka", sans-serif';
    ctx.fillText('> ' + chatInputText + '_', 28, canvas.height - 184);
  }
  ctx.restore();
}
