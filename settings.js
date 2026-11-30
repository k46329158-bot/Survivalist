const LANG_DICT = {
  es: {
    subtitle: 'Recolecta, caza y construye tu refugio',
    namePlaceholder: 'Tu nombre...',
    serverLabel: 'SERVIDOR (30 CUPOS):',
    langLabel: 'IDIOMA:',
    playBtn: 'JUGAR',
    deadTitle: '¡HAS MUERTO!',
    respawnBtn: 'REAPARECER',
    menuBtn: 'MENÚ PRINCIPAL',
    serverDownTitle: '⚠️ SERVIDOR DETENIDO',
    serverDownDesc: 'El servidor se ha cerrado por una actualización o falla técnica. Tu nombre y nivel están a salvo.',
    serverDownBtn: 'VOLVER AL MENÚ PRINCIPAL'
  },
  en: {
    subtitle: 'Gather, hunt and build your shelter',
    namePlaceholder: 'Your name...',
    serverLabel: 'SERVER (30 SLOTS):',
    langLabel: 'LANGUAGE:',
    playBtn: 'PLAY',
    deadTitle: 'YOU DIED!',
    respawnBtn: 'RESPAWN',
    menuBtn: 'MAIN MENU',
    serverDownTitle: '⚠️ SERVER STOPPED',
    serverDownDesc: 'The server was shut down for an update or technical issue. Your name and level were saved.',
    serverDownBtn: 'RETURN TO MAIN MENU'
  },
  pt: {
    subtitle: 'Colete, cace e construa seu abrigo',
    namePlaceholder: 'Seu nome...',
    serverLabel: 'SERVIDOR (30 VAGAS):',
    langLabel: 'IDIOMA:',
    playBtn: 'JOGAR',
    deadTitle: 'VOCÊ MORREU!',
    respawnBtn: 'RENASCER',
    menuBtn: 'MENU PRINCIPAL',
    serverDownTitle: '⚠️ SERVIDOR INTERROMPIDO',
    serverDownDesc: 'O servidor foi fechado para atualização ou falha técnica. Seu nome e nível foram salvos.',
    serverDownBtn: 'VOLTAR AO MENU PRINCIPAL'
  }
};

let currentLang = localStorage.getItem('surv_lang') || 'es';
function t(key) {
  return (LANG_DICT[currentLang] && LANG_DICT[currentLang][key]) || LANG_DICT.es[key] || key;
}

// Cargar progreso guardado (solo Nombre, Nivel, XP y Vida Máxima correspondiente)
function loadSavedProgress() {
  try {
    const savedName = localStorage.getItem('surv_player_name');
    if (savedName) playerName = savedName;

    const savedLvl = parseInt(localStorage.getItem('surv_player_level') || '1');
    const savedXp = parseInt(localStorage.getItem('surv_player_xp') || '0');
    const savedXpNext = parseInt(localStorage.getItem('surv_player_xp_next') || '100');

    if (savedLvl > 1) {
      player.level = savedLvl;
      player.xp = savedXp;
      player.xpNext = savedXpNext;
      player.maxHp = 100 + (savedLvl - 1) * 10;
      player.hp = player.maxHp;
    }
  } catch (e) {}
}

function savePlayerProgress() {
  try {
    localStorage.setItem('surv_player_name', playerName);
    localStorage.setItem('surv_player_level', String(player.level || 1));
    localStorage.setItem('surv_player_xp', String(player.xp || 0));
    localStorage.setItem('surv_player_xp_next', String(player.xpNext || 100));
    localStorage.setItem('surv_lang', currentLang);
  } catch (e) {}
}

// Panel Rojo de Alerta Crítica cuando se cae o actualiza el servidor
const serverAlertDiv = document.createElement('div');
serverAlertDiv.innerHTML = `
  <div id="serverDownOverlay" style="position:fixed;inset:0;background:rgba(140,0,0,0.86);backdrop-filter:blur(4px);display:none;flex-direction:column;align-items:center;justify-content:center;z-index:250;padding:20px;">
    <div style="background:#b71c1c;border:4px solid #ff8a80;border-radius:16px;padding:28px 34px;max-width:440px;text-align:center;box-shadow:0 16px 40px rgba(0,0,0,0.75);display:flex;flex-direction:column;gap:16px;">
      <h2 id="srvDownTitle" style="margin:0;color:#ffffff;font-size:26px;text-shadow:0 3px 0 #4a0000;">⚠️ SERVIDOR DETENIDO</h2>
      <p id="srvDownDesc" style="margin:0;color:#ffebee;font-size:15px;line-height:1.45;font-weight:bold;">
        El servidor se ha cerrado por una actualización o falla técnica. Tu nombre y nivel están a salvo.
      </p>
      <button id="srvDownExitBtn" style="padding:14px 24px;font-size:16px;font-weight:bold;background:#ffffff;color:#b71c1c;border:none;border-radius:10px;cursor:pointer;box-shadow:0 4px 0 #7f0000;">
        VOLVER AL MENÚ PRINCIPAL
      </button>
    </div>
  </div>
`;
document.body.appendChild(serverAlertDiv);

function triggerServerStoppedAlert(customReason) {
  savePlayerProgress();
  isLeftDown = false; isRightDown = false;
  if (typeof isDiplomacyOpen !== 'undefined' && isDiplomacyOpen) toggleDiplomacyModal(false);
  isInventoryOpen = false; isCraftingOpen = false;

  document.getElementById('srvDownTitle').innerText = t('serverDownTitle');
  document.getElementById('srvDownDesc').innerText = customReason || t('serverDownDesc');
  document.getElementById('srvDownExitBtn').innerText = t('serverDownBtn');
  document.getElementById('serverDownOverlay').style.display = 'flex';
}

document.getElementById('srvDownExitBtn').onclick = () => {
  document.getElementById('serverDownOverlay').style.display = 'none';
  if (typeof resetPlayerForSpawn === 'function') resetPlayerForSpawn();
  document.getElementById('deadMenu').style.display = 'none';
  document.getElementById('mainMenu').style.display = 'flex';
  gameState = 'menu';
};

// ==========================================
// PANEL DE ACTUALIZACIONES EN EL MENÚ PRINCIPAL
// ==========================================
const GAME_UPDATES = {
  es: [
    { ver: 'v1.4 • Clanes y Diplomacia', items: ['Crea tu propio Clan e invita aliados (borde verde).', 'Declara la guerra con trompeta y cuenta atrás de 20s.', 'Panel rojo de aviso si el servidor entra en mantenimiento.'] },
    { ver: 'v1.3 • Bioma Desierto y Duelos Anime', items: ['Nuevo bioma de Desierto con Cactus, Escorpiones, Leopardos y Buitres.', 'Escenas cinematográficas de Parry contra Escorpión y Leopardo.', 'Cocodrilos de lago que te arrastran al agua (toca [L] rápido).'] },
    { ver: 'v1.2 • Cascos e Inventario Minecraft', items: ['4 Cascos equipables con defensa real (Cazador, Vikingo, Caballero, Samurái).', 'Salas multijugador de hasta 30 jugadores y creador de salas propias.'] }
  ],
  en: [
    { ver: 'v1.4 • Clans & Diplomacy', items: ['Create your own Clan and invite allies (green aura).', 'Declare war with a 20s war horn countdown.', 'Red alert screen when the server stops for updates.'] },
    { ver: 'v1.3 • Desert Biome & Anime Duels', items: ['New Desert biome with Cacti, Scorpions, Leopards & Vultures.', 'Cinematic Parry duels against Scorpion and Leopard.', 'Lake crocodiles that drag you underwater (mash [L]).'] },
    { ver: 'v1.2 • Helmets & Minecraft Inventory', items: ['4 equippable helmets with damage reduction.', '30-player regional rooms and custom room creator.'] }
  ],
  pt: [
    { ver: 'v1.4 • Clãs e Diplomacia', items: ['Crie seu próprio Clã e convide aliados (borda verde).', 'Declare guerra com trombeta e contagem de 20s.', 'Painel vermelho de aviso quando o servidor parar para atualização.'] },
    { ver: 'v1.3 • Bioma Deserto e Duelos Anime', items: ['Novo bioma Deserto com Cactos, Escorpiões, Leopardos e Abutres.', 'Cenas cinematográficas de Parry contra Escorpião e Leopardo.', 'Crocodilos de lago que arrastam você (aperte [L] rápido).'] },
    { ver: 'v1.2 • Capacetes e Inventário Minecraft', items: ['4 capacetes equipáveis com redução de dano.', 'Salas de 30 jogadores e criador de servidores próprios.'] }
  ]
};

const updatesPanelDiv = document.createElement('div');
updatesPanelDiv.id = 'updatesBoard';
updatesPanelDiv.style.cssText = 'position:fixed;right:22px;top:50%;transform:translateY(-50%);width:285px;max-height:74vh;background:rgba(28,37,41,0.94);border:3px solid #ffd54f;border-radius:14px;padding:16px 18px;box-shadow:0 12px 28px rgba(0,0,0,0.55);z-index:105;overflow-y:auto;display:flex;flex-direction:column;gap:10px;';
document.body.appendChild(updatesPanelDiv);

function renderUpdatesBoard() {
  const board = document.getElementById('updatesBoard');
  if (!board) return;
  board.style.display = (gameState === 'menu') ? 'flex' : 'none';

  const titles = { es: '📢 ACTUALIZACIONES', en: '📢 GAME UPDATES', pt: '📢 ATUALIZAÇÕES' };
  const list = GAME_UPDATES[currentLang] || GAME_UPDATES.es;

  const ctrlTitles = { es: '🎮 CONTROLES RÁPIDOS', en: '🎮 QUICK CONTROLS', pt: '🎮 CONTROLES RÁPIDOS' };
  const ctrlLines = {
    es: 'WASD: Mover • Clic Izq: Atacar/Talar • Clic Der: Bloquear/Parry • [E]: Inventario/Usar • [R/B/F]: Construir • [V]: Clanes/Guerra • [M]: Mapa • [Enter]: Chat',
    en: 'WASD: Move • Left Click: Attack/Gather • Right Click: Block/Parry • [E]: Inventory/Use • [R/B/F]: Build • [V]: Clans/War • [M]: Map • [Enter]: Chat',
    pt: 'WASD: Mover • Clique Esq: Atacar • Clique Dir: Bloquear/Parry • [E]: Inventário • [R/B/F]: Construir • [V]: Clãs/Guerra • [M]: Mapa • [Enter]: Chat'
  };
  let html = '<div style="background:#182024;padding:9px 11px;border-radius:8px;border-left:3px solid #00e5ff;margin-bottom:4px;">';
  html += '<div style="color:#00e5ff;font-size:12px;font-weight:bold;margin-bottom:3px;">' + (ctrlTitles[currentLang] || ctrlTitles.es) + '</div>';
  html += '<div style="color:#cfd8dc;font-size:11px;line-height:1.35;">' + (ctrlLines[currentLang] || ctrlLines.es) + '</div></div>';
  html += '<div style="color:#ffd54f;font-size:15px;font-weight:bold;border-bottom:2px solid #455a64;padding-bottom:6px;">' + (titles[currentLang] || titles.es) + '</div>';
  list.forEach(u => {
    html += '<div style="background:#182024;padding:9px 11px;border-radius:8px;border-left:3px solid #76ff03;">';
    html += '<div style="color:#76ff03;font-size:12px;font-weight:bold;margin-bottom:4px;">' + u.ver + '</div>';
    html += '<ul style="margin:0;padding-left:16px;color:#eceff1;font-size:11px;line-height:1.4;">';
    u.items.forEach(it => { html += '<li style="margin-bottom:3px;">' + it + '</li>'; });
    html += '</ul></div>';
  });
  board.innerHTML = html;
}

renderUpdatesBoard();
setInterval(() => {
  const board = document.getElementById('updatesBoard');
  if (board) board.style.display = (gameState === 'menu') ? 'flex' : 'none';
}, 200);
