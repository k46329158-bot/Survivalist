const thrownSpears = new Array();
const bleedingTargets = new Array();
let shieldBlockBlend = 0;

function hasShieldInHotbar() {
  if (player.equippedShield) return true;
  for (let i = 0; i < 9; i++) {
    const it = inventory.at(i);
    if (it && (it.id === 'shield' || it.id === 'spear')) return true;
  }
  return false;
}

function drawSpearModel(ctx, t = 0) {
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-58, 6); ctx.lineTo(106, 6); ctx.stroke();

  ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-62, -3.8, 134, 7.6, 3.5); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-54, -1); ctx.lineTo(64, -1); ctx.stroke();

  ctx.fillStyle = '#b0bec5'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-62, -4.5); ctx.lineTo(-76, 0); ctx.lineTo(-62, 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffd54f';
  ctx.fillRect(-20, -4.2, 5, 8.4); ctx.fillRect(32, -4.2, 5, 8.4);

  const tasselWave = Math.sin(t * 0.015) * 3.5;
  ctx.strokeStyle = '#d50000'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(68, 3); ctx.quadraticCurveTo(56, 11 + tasselWave, 44, 13 + tasselWave * 1.3); ctx.stroke();
  ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(68, 2); ctx.quadraticCurveTo(58, 8 + tasselWave * 0.8, 48, 10 + tasselWave); ctx.stroke();

  ctx.fillStyle = '#ffb300'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(66, -5.5, 10, 11, 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#cfd8dc'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(76, -3); ctx.quadraticCurveTo(90, -10.5, 124, 0); ctx.quadraticCurveTo(90, 10.5, 76, 3); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#607d8b'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(79, 0); ctx.lineTo(106, 0); ctx.stroke();

  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(82, -4.2); ctx.quadraticCurveTo(98, -5, 118, -0.5); ctx.stroke();
  ctx.restore();
}

function drawShieldModel(ctx, blocking = false) {
  ctx.save();
  if (blocking) ctx.scale(1.06, 1.08);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath(); ctx.roundRect(-2, -26, 14, 56, 6); ctx.fill();

  ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.roundRect(-4, -27, 13, 54, 5); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#90a4ae'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(6, -25); ctx.quadraticCurveTo(14, 0, 6, 25); ctx.lineTo(3, 25); ctx.lineTo(3, -25); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#eceff1'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(7, -21); ctx.quadraticCurveTo(13.5, 0, 7, 21); ctx.stroke();

  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.arc(6, -18, 2.2, 0, Math.PI * 2); ctx.arc(6, 18, 2.2, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#ffb300'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(7, -7, 6, 14, 3); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function throwEquippedSpear() {
  if (typeof checkSpearShieldLock === 'function' && !checkSpearShieldLock()) return true;
  const slot = inventory.at(selectedHotbarSlot);
  if (!slot || slot.id !== 'spear' || slot.count <= 0) return false;

  slot.count--;
  if (slot.count <= 0) inventory[selectedHotbarSlot] = null;

  thrownSpears.push({
    x: player.x + Math.cos(player.angle) * 45,
    y: player.y + Math.sin(player.angle) * 45,
    angle: player.angle,
    speed: 36,
    dist: 0,
    maxDist: 680,
    stuck: false,
    wobble: 1.0,
    pickupDelay: 18
  });
  effects.push({ x: player.x, y: player.y - 40, text: '🔱 ¡LANZA ARROJADA!', color: '#ffd54f', life: 28 });
  return true;
}

function updateAndDrawSpears(ctx) {
  const targetB = player.isBlocking ? 1 : 0;
  shieldBlockBlend += (targetB - shieldBlockBlend) * 0.22;

  for (let i = bleedingTargets.length - 1; i >= 0; i--) {
    const b = bleedingTargets.at(i);
    b.timer--;
    if (b.timer % 20 === 0 && b.mob && b.mob.hp > 0) {
      b.ticks--;
      const bleedDmg = 6;
      b.mob.hp -= bleedDmg;
      effects.push({ x: b.mob.x, y: b.mob.y - 26, text: '🩸 -' + bleedDmg, color: '#ff1744', life: 24 });
      if (mpConnected && mpSocket && mpSocket.readyState === 1 && b.mob.id) {
        mpSocket.send(JSON.stringify({ type: 'hit_mob', id: b.mob.id, dmg: bleedDmg }));
      }
    }
    if (b.ticks <= 0 || !b.mob || b.mob.hp <= 0) bleedingTargets.splice(i, 1);
  }

  for (let i = thrownSpears.length - 1; i >= 0; i--) {
    const sp = thrownSpears.at(i);
    if (sp.pickupDelay > 0) sp.pickupDelay--;

    if (!sp.stuck) {
      const prevX = sp.x, prevY = sp.y;
      sp.x += Math.cos(sp.angle) * sp.speed;
      sp.y += Math.sin(sp.angle) * sp.speed;
      sp.dist += sp.speed;

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(prevX - Math.cos(sp.angle) * 50, prevY - Math.sin(sp.angle) * 50);
      ctx.lineTo(sp.x + Math.cos(sp.angle) * 60, sp.y + Math.sin(sp.angle) * 60); ctx.stroke();
      ctx.restore();

      let hitMob = false;
      for (let j = 0; j < animals.length; j++) {
        const a = animals.at(j);
        if (a && a.hp > 0 && Math.hypot(sp.x - a.x, sp.y - a.y) < a.radius + 26) {
          hitMob = true;
          const spearThrowDmg = 78;
          a.hp -= spearThrowDmg;
          a.x += Math.cos(sp.angle) * 28;
          a.y += Math.sin(sp.angle) * 28;
          if (typeof spawnParrySparks === 'function') spawnParrySparks(a.x, a.y, true);
          effects.push({ x: a.x, y: a.y - 34, text: '💥 ¡IMPACTO DE LANZA! -' + spearThrowDmg + ' + 🩸SANGRADO', color: '#ff1744', life: 45 });
          bleedingTargets.push({ mob: a, ticks: 5, timer: 100 });
          if (mpConnected && mpSocket && mpSocket.readyState === 1 && a.id) {
            mpSocket.send(JSON.stringify({ type: 'hit_mob', id: a.id, dmg: spearThrowDmg }));
          }
          break;
        }
      }

      if (!hitMob && typeof hitKingdomEntities === 'function' && hitKingdomEntities(sp.x, sp.y, 78)) {
        hitMob = true;
      }

      if (!hitMob && mpConnected && mpSocket && mpSocket.readyState === 1) {
        for (const rp of remotePlayers.values()) {
          if (rp.relation === 'war_active' && Math.hypot(sp.x - rp.x, sp.y - rp.y) < player.radius + 28) {
            hitMob = true;
            mpSocket.send(JSON.stringify({ type: 'pvp_hit', targetId: rp.id, dmg: 65 }));
            effects.push({ x: rp.x, y: rp.y - 32, text: '💥 ¡LANZA CLAVADA! -65 (PvP)', color: '#ff1744', life: 38 });
            break;
          }
        }
      }

      if (hitMob) {
        sp.stuck = true;
        sp.wobble = 1.0;
      } else {
        for (let r = 0; r < resources.length; r++) {
          const res = resources.at(r);
          if (Math.hypot(sp.x - res.x, sp.y - res.y) < res.radius + 14) {
            sp.stuck = true;
            sp.wobble = 1.0;
            if (typeof spawnHitParticles === 'function') spawnHitParticles(sp.x, sp.y, '#ffd54f');
            break;
          }
        }
        if (!sp.stuck && sp.dist >= sp.maxDist) {
          sp.stuck = true;
          sp.wobble = 0.6;
        }
      }
    } else {
      if (sp.wobble > 0) sp.wobble = Math.max(0, sp.wobble - 0.03);
      if (sp.pickupDelay <= 0 && gameState === 'playing' && Math.hypot(player.x - sp.x, player.y - sp.y) < player.radius + 36) {
        addItemToInventory('spear', 1);
        effects.push({ x: player.x, y: player.y - 38, text: '+1 Lanza recogida', color: '#76ff03', life: 30 });
        thrownSpears.splice(i, 1);
        continue;
      }
    }

    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(sp.angle + Math.sin(performance.now() * 0.05) * sp.wobble * 0.14);
    drawSpearModel(ctx, performance.now());
    ctx.restore();
  }
}
