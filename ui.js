const SERVERS = new Array(
  { id: 'sa', name: '🌎 Sudamérica (BR/AR)', offsetMs: 900000 },
  { id: 'na', name: '🗽 Norteamérica (EE.UU.)', offsetMs: 1800000 },
  { id: 'eu', name: '🏰 Europa (Madrid)', offsetMs: 2800000 },
  { id: 'as', name: '🏯 Asia (Tokio)', offsetMs: 200000 }
);
let currentServer = SERVERS.at(0);

function getServerDayTime() {
  return ((Date.now() + currentServer.offsetMs) % 3600000) / 3600000;
}

function getServerTimeBadge() {
  const dt = getServerDayTime();
  if (dt >= 0.58 && dt < 0.88) return '🌙 Noche';
  if ((dt >= 0.48 && dt < 0.58) || dt >= 0.88) return '🌅 Atardecer';
  return '☀️ Día';
}

const menuDiv = document.createElement('div');
menuDiv.innerHTML = `
  <div id="mainMenu" style="position:fixed;inset:0;background:rgba(0,0,0,0.45);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:100;">
    <h1 class="io-title">SURVIVALIST<span style="color:#ffd54f;">.IO</span></h1>
    <p id="menuSubtitle" class="io-subtitle">Recolecta, caza y construye tu refugio</p>
    <div style="background:rgba(38,50,56,0.94);padding:24px 28px;border-radius:16px;border:3px solid #90a4ae;display:flex;flex-direction:column;gap:14px;width:330px;box-shadow:0 12px 30px rgba(0,0,0,0.55);">
      <input id="nameInput" type="text" maxlength="16" placeholder="Tu nombre..." value="Superviviente" style="padding:12px;font-size:16px;border-radius:8px;border:2px solid #546e7a;background:#1c2529;color:#fff;text-align:center;font-weight:bold;outline:none;">

      <div style="display:flex;flex-direction:column;gap:6px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span id="serverLabelSpan" style="color:#b0bec5;font-size:12px;font-weight:bold;">SERVIDOR (30 CUPOS):</span>
          <span id="serverClockBadge" style="color:#ffd54f;font-size:12px;font-weight:bold;">☀️ Día</span>
        </div>
        <div style="display:flex;gap:6px;">
          <select id="serverSelect" style="flex:1;padding:10px;font-size:13px;border-radius:8px;border:2px solid #546e7a;background:#1c2529;color:#fff;font-weight:bold;outline:none;cursor:pointer;">
            <option value="0">🌎 Sudamérica (0/30)</option>
            <option value="1">🗽 Norteamérica (0/30)</option>
            <option value="2">🏰 Europa (0/30)</option>
            <option value="3">🏯 Asia (0/30)</option>
          </select>
          <button id="toggleCreateServerBtn" title="Crear tu propio servidor" style="padding:0 12px;font-size:16px;font-weight:bold;background:#0288d1;color:#fff;border:none;border-radius:8px;cursor:pointer;">+</button>
        </div>

        <div id="createServerPanel" style="display:none;flex-direction:column;gap:8px;background:#182024;padding:10px;border-radius:8px;border:1.5px solid #0288d1;margin-top:4px;">
          <span style="color:#4fc3f7;font-size:11px;font-weight:bold;">CREAR SERVIDOR PROPIO (30 JUGADORES):</span>
          <input id="customServerName" type="text" maxlength="20" placeholder="Nombre de tu sala..." style="padding:8px;font-size:13px;border-radius:6px;border:1.5px solid #455a64;background:#263238;color:#fff;outline:none;">
          <select id="customServerZone" style="padding:7px;font-size:12px;border-radius:6px;border:1.5px solid #455a64;background:#263238;color:#fff;outline:none;">
            <option value="900000">Horario: Sudamérica</option>
            <option value="1800000">Horario: Norteamérica</option>
            <option value="2800000">Horario: Europa</option>
            <option value="200000">Horario: Asia</option>
          </select>
          <button id="confirmCreateServerBtn" style="padding:8px;font-size:13px;font-weight:bold;background:#00acc1;color:#fff;border:none;border-radius:6px;cursor:pointer;">CREAR Y SELECCIONAR SALA</button>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span id="langLabelSpan" style="color:#b0bec5;font-size:12px;font-weight:bold;">IDIOMA:</span>
        <select id="langSelect" style="flex:1;padding:8px;font-size:13px;border-radius:8px;border:2px solid #546e7a;background:#1c2529;color:#fff;font-weight:bold;outline:none;cursor:pointer;">
          <option value="es">🇦🇷 Español</option>
          <option value="en">🇺🇸 English</option>
          <option value="pt">🇧🇷 Português</option>
        </select>
      </div>

      <div style="display:flex;justify-content:center;gap:10px;">
        <button class="skinBtn" data-color="#f5cba7" style="width:32px;height:32px;border-radius:50%;background:#f5cba7;border:3px solid #ffd54f;cursor:pointer;"></button>
        <button class="skinBtn" data-color="#d7a179" style="width:32px;height:32px;border-radius:50%;background:#d7a179;border:3px solid #333;cursor:pointer;"></button>
        <button class="skinBtn" data-color="#8d5524" style="width:32px;height:32px;border-radius:50%;background:#8d5524;border:3px solid #333;cursor:pointer;"></button>
        <button class="skinBtn" data-color="#ffe0b2" style="width:32px;height:32px;border-radius:50%;background:#ffe0b2;border:3px solid #333;cursor:pointer;"></button>
      </div>

      <button id="playBtn" style="padding:14px;font-size:20px;font-weight:bold;background:#689f38;color:#fff;border:none;border-radius:8px;cursor:pointer;box-shadow:0 4px 0 #33691e;">JUGAR</button>
    </div>
  </div>

  <div id="deadMenu" style="position:fixed;inset:0;background:rgba(90,0,0,0.62);display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:100;">
    <h1 id="deadTitleH1" class="io-title" style="color:#ff5252;">¡HAS MUERTO!</h1>
    <div style="display:flex;gap:14px;">
      <button id="respawnBtn" style="padding:14px 28px;font-size:18px;font-weight:bold;background:#ffd54f;color:#212121;border:none;border-radius:8px;cursor:pointer;box-shadow:0 4px 0 #f57f17;">REAPARECER</button>
      <button id="backMenuBtn" style="padding:14px 28px;font-size:18px;font-weight:bold;background:#546e7a;color:#ffffff;border:none;border-radius:8px;cursor:pointer;box-shadow:0 4px 0 #263238;">MENÚ PRINCIPAL</button>
    </div>
  </div>
`;
document.body.appendChild(menuDiv);

const serverSelect = document.getElementById('serverSelect');
const serverClockBadge = document.getElementById('serverClockBadge');
serverClockBadge.innerText = getServerTimeBadge();

const toggleCreateServerBtn = document.getElementById('toggleCreateServerBtn');
const createServerPanel = document.getElementById('createServerPanel');
toggleCreateServerBtn.onclick = () => {
  createServerPanel.style.display = createServerPanel.style.display === 'none' ? 'flex' : 'none';
};

document.getElementById('confirmCreateServerBtn').onclick = () => {
  const rawName = document.getElementById('customServerName').value.trim() || ('Sala de ' + (document.getElementById('nameInput').value.trim() || 'Superviviente'));
  const offset = parseInt(document.getElementById('customServerZone').value) || 900000;
  const slug = 'custom-' + rawName.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 18);
  const newSrv = { id: slug, name: '👑 ' + rawName, offsetMs: offset };
  SERVERS.push(newSrv);
  const opt = document.createElement('option');
  opt.value = String(SERVERS.length - 1);
  opt.text = newSrv.name + ' (0/30)';
  serverSelect.appendChild(opt);
  serverSelect.value = opt.value;
  currentServer = newSrv;
  serverClockBadge.innerText = getServerTimeBadge();
  createServerPanel.style.display = 'none';
  if (typeof generateWorldForServer === 'function') generateWorldForServer(currentServer.id);
};

serverSelect.onchange = () => {
  currentServer = SERVERS.at(parseInt(serverSelect.value)) || SERVERS.at(0);
  serverClockBadge.innerText = getServerTimeBadge();
  if (typeof generateWorldForServer === 'function') generateWorldForServer(currentServer.id);
};

document.querySelectorAll('.skinBtn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.skinBtn').forEach(b => b.style.borderColor = '#333');
    btn.style.borderColor = '#ffd54f'; player.skinColor = btn.dataset.color;
  };
});

function resetPlayerForSpawn() {
  isInventoryOpen = false; isCraftingOpen = false;
  grabbedByCroc = null; activeDuel = null;
  playerPoisonTimer = 0; playerDeathTimer = 0;
  player.hp = player.maxHp;
  player.x = MAP_SIZE / 2; player.y = MAP_SIZE / 2;
  camX = player.x; camY = player.y;
}


const nameInputEl = document.getElementById('nameInput');
if (typeof playerName !== 'undefined' && playerName) nameInputEl.value = playerName;

const langSelect = document.getElementById('langSelect');
if (typeof currentLang !== 'undefined') langSelect.value = currentLang;

function applyMenuLanguage() {
  if (typeof t !== 'function') return;
  document.getElementById('menuSubtitle').innerText = t('subtitle');
  nameInputEl.placeholder = t('namePlaceholder');
  document.getElementById('serverLabelSpan').innerText = t('serverLabel');
  document.getElementById('langLabelSpan').innerText = t('langLabel');
  document.getElementById('playBtn').innerText = t('playBtn');
  document.getElementById('deadTitleH1').innerText = t('deadTitle');
  document.getElementById('respawnBtn').innerText = t('respawnBtn');
  document.getElementById('backMenuBtn').innerText = t('menuBtn');
}
applyMenuLanguage();

langSelect.onchange = () => {
  currentLang = langSelect.value;
  if (typeof savePlayerProgress === 'function') savePlayerProgress();
  applyMenuLanguage();
};

document.getElementById('playBtn').onclick = () => {
  if (typeof generateWorldForServer === 'function') generateWorldForServer(currentServer.id);
  playerName = document.getElementById('nameInput').value.trim() || 'Superviviente';
  if (typeof savePlayerProgress === 'function') savePlayerProgress();
  resetPlayerForSpawn();
  document.getElementById('mainMenu').style.display = 'none';
  gameState = 'playing';
  if (typeof connectMultiplayer === 'function') connectMultiplayer(currentServer);
};

document.getElementById('respawnBtn').onclick = () => {
  resetPlayerForSpawn();
  document.getElementById('deadMenu').style.display = 'none';
  gameState = 'playing';
  if (typeof connectMultiplayer === 'function') connectMultiplayer(currentServer);
};

document.getElementById('backMenuBtn').onclick = () => {
  resetPlayerForSpawn();
  document.getElementById('deadMenu').style.display = 'none';
  serverClockBadge.innerText = getServerTimeBadge();
  document.getElementById('mainMenu').style.display = 'flex';
  gameState = 'menu';
};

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

function drawHUD(nightAlpha, sunsetAlpha) {
  if (gameState !== 'playing') return;
  if (typeof activeDuel !== 'undefined' && activeDuel) { drawDuelHUD(); return; }

  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(canvas.width - 235, 18, 215, 36, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "Fredoka", sans-serif'; ctx.textAlign = 'center';
  const period = nightAlpha > 0.35 ? '🌙 Noche' : (sunsetAlpha > 0.05 ? '🌅 Atardecer' : '☀️ Día');
  const shortSrv = currentServer.name.replace(/\s*\(.*?\)/g, '');
  ctx.fillText(shortSrv + ' • ' + period, canvas.width - 127, 41); ctx.restore();

  if (typeof grabbedByCroc !== 'undefined' && grabbedByCroc) {
    const bw = 340, bh = 66, bx = (canvas.width - bw) / 2, by = canvas.height / 2 - 130;
    ctx.save(); ctx.fillStyle = 'rgba(183, 28, 28, 0.9)'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⚠️ ¡ATRAPADO! Toca [L] rápido para soltarte', canvas.width / 2, by + 26);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(bx + 20, by + 38, bw - 40, 16, 6); ctx.fill();
    ctx.fillStyle = '#76ff03'; ctx.beginPath(); ctx.roundRect(bx + 22, by + 40, (bw - 44) * Math.min(1, crocEscapeProgress / 100), 12, 4); ctx.fill();
    ctx.restore();
  }

  if (typeof drawMultiplayerHUD === 'function') drawMultiplayerHUD();
  if (typeof drawDiplomacyHUD === 'function') drawDiplomacyHUD();
  if (typeof drawCastleUnlockHUD === 'function') drawCastleUnlockHUD();
  drawCanvasShieldSlot();
  if (typeof drawLevelBar === 'function') drawLevelBar();

  const exp = keys.m && !isInventoryOpen && !isCraftingOpen, ms = exp ? Math.min(canvas.width, canvas.height) * 0.7 : 150;
  const mx = exp ? (canvas.width - ms) / 2 : 20, my = exp ? (canvas.height - ms) / 2 : canvas.height - ms - 20;
  ctx.save(); ctx.fillStyle = exp ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.35)'; ctx.fillRect(mx, my, ms, ms);
  ctx.fillStyle = 'rgba(235, 211, 155, 0.55)'; ctx.fillRect(mx + ms * 0.635, my, ms * 0.365, ms);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(mx, my, ms, ms);
  const sc = ms / MAP_SIZE;

  ctx.strokeStyle = '#29b6f6'; ctx.lineCap = 'round';
  for (let i = 0; i < rivers.length; i++) {
    const rv = rivers.at(i); ctx.lineWidth = Math.max(1.5, rv.width * sc);
    ctx.beginPath(); rv.points.forEach((p, idx) => idx === 0 ? ctx.moveTo(mx + p.x * sc, my + p.y * sc) : ctx.lineTo(mx + p.x * sc, my + p.y * sc)); ctx.stroke();
  }
  ctx.fillStyle = '#29b6f6';
  for (let i = 0; i < lakes.length; i++) {
    const l = lakes.at(i); ctx.beginPath(); ctx.arc(mx + l.x * sc, my + l.y * sc, Math.max(2, l.radius * sc), 0, Math.PI * 2); ctx.fill();
  }

  if (typeof EXTERIOR_CASTLE !== 'undefined') { ctx.fillStyle = '#ffd54f'; ctx.fillRect(mx + EXTERIOR_CASTLE.x * sc - 4.5, my + EXTERIOR_CASTLE.y * sc - 4.5, 9, 9); }
  for (let i = 0; i < cabins.length; i++) { ctx.fillStyle = cabins.at(i).woodCurrent >= 20 ? '#ffb300' : '#00e5ff'; ctx.fillRect(mx + cabins.at(i).x * sc - 2.5, my + cabins.at(i).y * sc - 2.5, 5, 5); }
  ctx.beginPath(); ctx.arc(mx + player.x * sc, my + player.y * sc, exp ? 6 : 4.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  if (!exp) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = 'bold 11px "Fredoka", sans-serif'; ctx.fillText('[R: Plano (' + BUILD_LIST.at(selectedBuildIdx).name + ') | B: Colocar | F: Construir]', mx, my - 6); }
  ctx.restore();

  if (isCraftingOpen) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const pw = 460, ph = 310, px = (canvas.width - pw) / 2, py = (canvas.height - ph) / 2;
    ctx.save(); ctx.fillStyle = '#263238'; ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 18px "Fredoka", sans-serif'; ctx.textAlign = 'left'; ctx.fillText('Mesa de Trabajo ([E] Cerrar)', px + 20, py + 34);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Fredoka", sans-serif';
    ctx.fillText(' Gorro Cazador (-15% Daño): 3 Mad + 2 Fru', px + 24, py + 76);
    ctx.fillText(' Casco Vikingo (-30% Daño): 5 Mad + 4 Pie', px + 24, py + 112);
    ctx.fillText(' Yelmo Caballero (-45% Daño): 8 Pie + 2 Oro', px + 24, py + 148);
    ctx.fillText(' Casco Samurái (-60% Daño): 6 Pie + 5 Oro', px + 24, py + 184);
    ctx.fillStyle = '#80cbc4'; ctx.fillText('[C] Poción Curativa (+85 HP): 2 Fru + 1 Oro', px + 24, py + 232);
    ctx.restore();
  } else if (!isInventoryOpen) {
    const slotSize = 54, gap = 8, totalW = 9 * slotSize + 8 * gap, hx = (canvas.width - totalW) / 2, hy = canvas.height - slotSize - 20;
    for (let i = 0; i < 9; i++) drawSlotBox(hx + i * (slotSize + gap), hy, slotSize, inventory.at(i), selectedHotbarSlot === i, String(i + 1));
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const slotSize = 54, gap = 8, panelW = 9 * slotSize + 8 * gap + 40, panelH = 4 * slotSize + 3 * gap + 195;
    const px = (canvas.width - panelW) / 2, py = (canvas.height - panelH) / 2;
    ctx.save(); ctx.fillStyle = '#263238'; ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(px, py, panelW, panelH, 14); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px "Fredoka", sans-serif'; ctx.textAlign = 'left'; ctx.fillText('Inventario y Equipo ([E] Cerrar)', px + 20, py + 30);

    const previewX = px + 20, previewY = py + 44, previewW = 104, previewH = 114;
    ctx.fillStyle = '#182024'; ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(previewX, previewY, previewW, previewH, 8); ctx.fill(); ctx.stroke();

    ctx.save(); ctx.translate(previewX + previewW / 2, previewY + previewH / 2 + 4); ctx.scale(1.15, 1.15);
    ctx.fillStyle = player.skinColor; ctx.strokeStyle = '#333'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(Math.cos(-0.58) * 29, Math.sin(-0.58) * 29, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(Math.cos(0.58) * 29, Math.sin(0.58) * 29, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawHelmet(ctx, player.helmet, 24);
    ctx.restore();

    const helmSlotX = previewX + previewW + 14, helmSlotY = previewY + 8;
    drawSlotBox(helmSlotX, helmSlotY, slotSize, helmetSlot, false, '🛡️');
    ctx.fillStyle = '#b0bec5'; ctx.font = 'bold 11px "Fredoka", sans-serif'; ctx.textAlign = 'left'; ctx.fillText('Casco', helmSlotX + 10, helmSlotY + slotSize + 15);
    const defPct = Math.round((HELMET_DEFENSE[player.helmet] || 0) * 100);
    ctx.fillStyle = defPct > 0 ? '#76ff03' : '#90a4ae'; ctx.fillText('Defensa: -' + defPct + '%', helmSlotX, helmSlotY + slotSize + 32);

    const craftBoxX = px + 265, craftBoxY = previewY, craftBoxW = panelW - 285, craftBoxH = previewH;
    ctx.fillStyle = '#1c262b'; ctx.strokeStyle = '#455a64'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(craftBoxX, craftBoxY, craftBoxW, craftBoxH, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 13px "Fredoka", sans-serif'; ctx.fillText('Fabricación Rápida:', craftBoxX + 12, craftBoxY + 22);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.fillText('• [G] Gorro Cazador (-15%): 3 Mad + 2 Fru', craftBoxX + 12, craftBoxY + 46);
    ctx.fillStyle = '#90a4ae'; ctx.font = '11px "Fredoka", sans-serif';
    ctx.fillText('Usa una Mesa de Trabajo para cascos pesados', craftBoxX + 12, craftBoxY + 72);
    ctx.fillText('(Vikingo, Caballero, Samurái) y Pociones.', craftBoxX + 12, craftBoxY + 88);

    const gridStartY = py + 174;
    for (let i = 0; i < INVENTORY_SIZE; i++) {
      const rx = i >= 9 ? px + 20 + ((i - 9) % 9) * (slotSize + gap) : px + 20 + i * (slotSize + gap);
      const ry = i >= 9 ? gridStartY + Math.floor((i - 9) / 9) * (slotSize + gap) : gridStartY + 3 * (slotSize + gap) + 14;
      drawSlotBox(rx, ry, slotSize, inventory.at(i), i < 9 && selectedHotbarSlot === i, i < 9 ? String(i + 1) : null);
    }

    if (cursorItem) drawItemIcon(ctx, cursorItem.id, mouseX, mouseY);
    ctx.restore();
  }
}

function updateShieldSlotButton() {
  const btn = document.getElementById('shieldSlotBtn');
  if (!btn) return;
  if (player.equippedShield) {
    btn.innerText = '🛡️ Escudo Táctico (Clic: Quitar)';
    btn.style.background = '#0277bd';
  } else {
    const hasOne = inventory.some(x => x && x.id === 'shield');
    btn.innerText = hasOne ? 'Equipar Escudo' : 'Vacío';
    btn.style.background = hasOne ? '#2e7d32' : '#263238';
  }
}


function drawCanvasShieldSlot() {
  if (!isInventoryOpen || gameState !== 'playing') return;
  const bx = canvas.width / 2 + 135;
  const by = canvas.height / 2 - 145;
  window._shieldSlotRect = { x: bx, y: by, w: 155, h: 42 };
  ctx.save();
  ctx.fillStyle = player.equippedShield ? '#0277bd' : '#263238';
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(bx, by, 155, 42, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  const hasSh = inventory.some(x => x && x.id === 'shield');
  const txt = player.equippedShield ? '🛡️ Escudo: PUESTO' : (hasSh ? '🛡️ Equipar Escudo' : '🛡️ Mano Izq: Vacía');
  ctx.fillText(txt, bx + 77, by + 26);
  ctx.restore();
}

window.addEventListener('mousedown', (e) => {
  if (!isInventoryOpen || !window._shieldSlotRect) return;
  const r = window._shieldSlotRect;
  if (e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h) {
    if (player.equippedShield) {
      player.equippedShield = false;
      addItemToInventory('shield', 1);
      effects.push({ x: player.x, y: player.y - 38, text: '🛡️ Escudo guardado', color: '#cfd8dc', life: 28 });
    } else {
      const idx = inventory.findIndex(x => x && x.id === 'shield');
      if (idx !== -1) {
        player.equippedShield = true;
        inventory[idx].count--;
        if (inventory[idx].count <= 0) inventory[idx] = null;
        effects.push({ x: player.x, y: player.y - 38, text: '🛡️ Escudo equipado en Mano Izquierda', color: '#00e5ff', life: 32 });
      }
    }
  }
});
