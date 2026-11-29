player.level = 1;
player.xp = 0;
player.xpNext = 100;
player.helmet = 'none';

const HELMET_DEFENSE = { none: 0, cap: 0.15, viking: 0.30, knight: 0.45, samurai: 0.60 };

function gainXP(amount) {
  player.xp += amount;
  if (typeof savePlayerProgress === 'function') savePlayerProgress();
  while (player.xp >= player.xpNext) {
    player.xp -= player.xpNext;
    player.level++;
    player.xpNext = Math.round(player.xpNext * 1.35);
    player.maxHp += 10;
    player.hp = player.maxHp;
    effects.push({ x: player.x, y: player.y - 52, text: '¡NIVEL ' + player.level + '! (+10 HP Max)', color: '#00e5ff', life: 55 });
  }
}

function drawLevelBar() {
  if (gameState === 'menu') return;
  const w = 320, h = 16, x = (canvas.width - w) / 2, y = canvas.height - 96;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#76ff03';
  ctx.beginPath(); ctx.roundRect(x + 2, y + 2, (w - 4) * Math.min(1, player.xp / player.xpNext), h - 4, 6); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2.5;
  ctx.font = 'bold 11px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  const txt = 'Nivel ' + player.level + '  (' + player.xp + ' / ' + player.xpNext + ' XP)';
  ctx.strokeText(txt, canvas.width / 2, y + 12);
  ctx.fillText(txt, canvas.width / 2, y + 12);
  ctx.restore();
}

if (typeof loadSavedProgress === 'function') loadSavedProgress();
