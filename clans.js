let myPlayerId = null;
let myClanName = '';
let isDiplomacyOpen = false;
let pendingClanInvite = null; // { fromId, fromName, clan }
let activeWarAlert = null;    // { labelA, labelB, activeTime, announcedStart }
let lastDiploSnapshot = '';

// Trompeta de Guerra épica sintetizada con Web Audio API
function playWarTrumpet() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ac = new AudioCtx();
    if (ac.state === 'suspended') ac.resume();
    const notes = new Array(
      { freq: 293.66, start: 0.00, dur: 0.32 },
      { freq: 392.00, start: 0.34, dur: 0.32 },
      { freq: 493.88, start: 0.68, dur: 0.36 },
      { freq: 587.33, start: 1.06, dur: 1.15 }
    );
    notes.forEach(n => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.freq, ac.currentTime + n.start);
      gain.gain.setValueAtTime(0.001, ac.currentTime + n.start);
      gain.gain.exponentialRampToValueAtTime(0.20, ac.currentTime + n.start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime + n.start);
      osc.stop(ac.currentTime + n.start + n.dur + 0.02);
    });
  } catch (e) {}
}

function createClanAction(name) {
  const clean = name.trim().slice(0, 16);
  if (!clean) return;
  myClanName = clean;
  if (mpConnected && mpSocket && mpSocket.readyState === 1) {
    mpSocket.send(JSON.stringify({ type: 'create_clan', clan: clean }));
  }
  effects.push({ x: player.x, y: player.y - 45, text: '🛡️ Clan [' + clean + '] creado', color: '#00e676', life: 45 });
  lastDiploSnapshot = '';
  renderDiplomacyList(true);
}

function invitePlayerToClan(targetId, targetName) {
  if (!myClanName) {
    effects.push({ x: player.x, y: player.y - 40, text: 'Primero crea tu Clan arriba', color: '#ff5252', life: 35 });
    return;
  }
  if (!mpConnected || !mpSocket || mpSocket.readyState !== 1) {
    effects.push({ x: player.x, y: player.y - 40, text: '⏳ Conectando servidor...', color: '#ffd54f', life: 30 });
    return;
  }
  mpSocket.send(JSON.stringify({ type: 'invite_clan', targetId: Number(targetId) }));
  effects.push({ x: player.x, y: player.y - 42, text: '✉️ Invitación enviada a ' + (targetName || 'jugador'), color: '#00e676', life: 38 });
}

function acceptPendingClanInvite() {
  if (!pendingClanInvite) return;
  myClanName = pendingClanInvite.clan;
  if (mpConnected && mpSocket && mpSocket.readyState === 1) {
    mpSocket.send(JSON.stringify({ type: 'accept_clan', clan: myClanName }));
  }
  effects.push({ x: player.x, y: player.y - 45, text: '🛡️ Te uniste a [' + myClanName + ']', color: '#00e676', life: 45 });
  pendingClanInvite = null;
  lastDiploSnapshot = '';
  if (isDiplomacyOpen) renderDiplomacyList(true);
}

function declareWarToPlayer(targetId, targetName) {
  if (!mpConnected || !mpSocket || mpSocket.readyState !== 1) {
    effects.push({ x: player.x, y: player.y - 40, text: '⏳ Conectando servidor...', color: '#ffd54f', life: 30 });
    return;
  }
  mpSocket.send(JSON.stringify({ type: 'declare_war', targetId: Number(targetId) }));
  playWarTrumpet();
  effects.push({ x: player.x, y: player.y - 45, text: '🎺 ¡Declarando guerra a ' + (targetName || 'rival') + '!', color: '#ff5252', life: 42 });
}

// Panel HTML interactivo de Clanes y Diplomacia
const diploDiv = document.createElement('div');
diploDiv.innerHTML = `
  <div id="diplomacyModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.68);display:none;align-items:center;justify-content:center;z-index:180;">
    <div style="background:#263238;border:4px solid #ffd54f;border-radius:14px;padding:22px 26px;width:480px;max-height:80vh;display:flex;flex-direction:column;gap:14px;box-shadow:0 14px 35px rgba(0,0,0,0.65);">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h2 style="margin:0;color:#ffd54f;font-size:20px;">🛡️ Clanes y Diplomacia</h2>
        <button id="closeDiploBtn" type="button" style="background:#e53935;color:#fff;border:none;border-radius:6px;padding:6px 12px;font-weight:bold;cursor:pointer;">X</button>
      </div>

      <div style="background:#1c2529;padding:12px;border-radius:10px;border:1.5px solid #455a64;display:flex;gap:8px;align-items:center;">
        <input id="clanNameInput" type="text" maxlength="16" placeholder="Nombre de tu clan..." style="flex:1;padding:9px;border-radius:6px;border:1.5px solid #546e7a;background:#12181b;color:#fff;font-weight:bold;outline:none;">
        <button id="createClanBtn" type="button" style="padding:9px 14px;background:#00c853;color:#fff;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Crear Clan</button>
      </div>
      <div id="myClanStatus" style="color:#00e676;font-size:13px;font-weight:bold;">Sin clan actual</div>

      <div style="color:#b0bec5;font-size:12px;font-weight:bold;">JUGADORES ACTIVOS EN ESTA SALA:</div>
      <div id="diplomacyPlayerList" style="display:flex;flex-direction:column;gap:8px;overflow-y:auto;max-height:240px;padding-right:4px;"></div>
    </div>
  </div>
`;
document.body.appendChild(diploDiv);

const diplomacyModal = document.getElementById('diplomacyModal');
const diplomacyPlayerList = document.getElementById('diplomacyPlayerList');
const myClanStatus = document.getElementById('myClanStatus');

// Evitar que clics dentro del modal disparen ataques del canvas
diplomacyModal.addEventListener('mousedown', (e) => e.stopPropagation());
diplomacyModal.addEventListener('mouseup', (e) => e.stopPropagation());

function toggleDiplomacyModal(forceState) {
  isDiplomacyOpen = (typeof forceState === 'boolean') ? forceState : !isDiplomacyOpen;
  diplomacyModal.style.display = isDiplomacyOpen ? 'flex' : 'none';
  if (isDiplomacyOpen) {
    isLeftDown = false; isRightDown = false;
    lastDiploSnapshot = '';
    renderDiplomacyList(true);
  }
}

document.getElementById('closeDiploBtn').onclick = () => toggleDiplomacyModal(false);
document.getElementById('createClanBtn').onclick = () => {
  createClanAction(document.getElementById('clanNameInput').value);
};

// Solo reconstruir los botones si cambió la lista o el estado (evita matar el clic cada 50ms)
function renderDiplomacyList(force) {
  const peersArr = Array.from(remotePlayers.values());
  const snapshot = myClanName + '|' + peersArr.map(p => p.id + ':' + p.name + ':' + (p.clan || '') + ':' + (p.relation || 'neutral')).join(',');
  if (!force && snapshot === lastDiploSnapshot) return;
  lastDiploSnapshot = snapshot;

  myClanStatus.innerText = myClanName
    ? ('🛡️ Tu Clan: [' + myClanName + '] (Aliados marcados con borde verde)')
    : 'Sin clan (Crea uno arriba para invitar aliados)';
  diplomacyPlayerList.innerHTML = '';

  if (peersArr.length === 0) {
    diplomacyPlayerList.innerHTML = '<div style="color:#90a4ae;font-size:13px;padding:8px;">No hay otros jugadores conectados en esta sala todavía.</div>';
    return;
  }

  peersArr.forEach(p => {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;background:#1c2529;padding:10px 12px;border-radius:8px;border:1.5px solid #37474f;';

    const tag = p.clan ? ('<span style="color:#00e676;">[' + p.clan + ']</span> ') : '';
    let statusBadge = '';
    if (p.relation === 'ally') statusBadge = '<span style="color:#00e676;font-size:11px;margin-left:6px;">(Aliado)</span>';
    else if (p.relation === 'war_pending') statusBadge = '<span style="color:#ffd54f;font-size:11px;margin-left:6px;">(🎺 Preparando Guerra...)</span>';
    else if (p.relation === 'war_active') statusBadge = '<span style="color:#ff1744;font-size:11px;margin-left:6px;">(⚔️ EN GUERRA)</span>';

    const info = document.createElement('div');
    info.innerHTML = '<strong style="color:#fff;font-size:14px;">' + tag + p.name + '</strong>' + statusBadge;

    const btns = document.createElement('div');
    btns.style.cssText = 'display:flex;gap:6px;';

    if (p.relation !== 'ally') {
      if (myClanName && !p.clan) {
        const invBtn = document.createElement('button');
        invBtn.type = 'button';
        invBtn.innerText = 'Invitar';
        invBtn.style.cssText = 'padding:7px 11px;background:#0288d1;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;';
        invBtn.onclick = (e) => {
          e.stopPropagation();
          invBtn.innerText = 'Enviado ✓';
          invBtn.style.background = '#37474f';
          invitePlayerToClan(p.id, p.name);
        };
        btns.appendChild(invBtn);
      }

      if (!p.relation || p.relation === 'neutral') {
        const warBtn = document.createElement('button');
        warBtn.type = 'button';
        warBtn.innerText = 'Comenzar guerra';
        warBtn.style.cssText = 'padding:7px 11px;background:#d32f2f;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;';
        warBtn.onclick = (e) => {
          e.stopPropagation();
          warBtn.innerText = '🎺 Declarada...';
          warBtn.style.background = '#e65100';
          declareWarToPlayer(p.id, p.name);
        };
        btns.appendChild(warBtn);
      }
    }

    row.appendChild(info);
    row.appendChild(btns);
    diplomacyPlayerList.appendChild(row);
  });
}

function drawDiplomacyHUD() {
  if (gameState !== 'playing') return;
  ctx.save();

  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.roundRect(canvas.width - 235, 96, 215, 30, 8); ctx.fill();
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🛡️ Diplomacia y Clanes [V]', canvas.width - 127, 115);

  if (pendingClanInvite) {
    const bw = 380, bh = 54, bx = (canvas.width - bw) / 2, by = 24;
    ctx.fillStyle = 'rgba(27, 94, 32, 0.94)'; ctx.strokeStyle = '#00e676'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px "Fredoka", sans-serif';
    ctx.fillText('🛡️ ' + pendingClanInvite.fromName + ' te invita al clan [' + pendingClanInvite.clan + ']', canvas.width / 2, by + 22);
    ctx.fillStyle = '#ffd54f';
    ctx.fillText('Presiona [Y] para Aceptar  |  [N] para Rechazar', canvas.width / 2, by + 42);
  }

  if (activeWarAlert) {
    const remMs = activeWarAlert.activeTime - Date.now();
    if (remMs > 0) {
      const secs = Math.ceil(remMs / 1000);
      const bw = 420, bh = 58, bx = (canvas.width - bw) / 2, by = pendingClanInvite ? 88 : 24;
      ctx.fillStyle = 'rgba(183, 28, 28, 0.94)'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px "Fredoka", sans-serif';
      ctx.fillText('🎺 ¡GUERRA DECLARADA! ' + activeWarAlert.labelA + ' vs ' + activeWarAlert.labelB, canvas.width / 2, by + 23);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('El PvP comenzará en ' + secs + ' segundos...', canvas.width / 2, by + 44);
    } else if (!activeWarAlert.announcedStart) {
      activeWarAlert.announcedStart = true;
      effects.push({ x: player.x, y: player.y - 55, text: '⚔️ ¡LA GUERRA HA COMENZADO! (PvP ACTIVO)', color: '#ff1744', life: 60 });
    }
  }

  ctx.restore();
}
