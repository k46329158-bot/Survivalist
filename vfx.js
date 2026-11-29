const vfxList = new Array();

// 1. Estela de viento cortante al golpear con la Katana
function spawnKatanaSlash(x, y, angle) {
  vfxList.push({
    type: 'slash',
    x: x,
    y: y,
    angle: angle,
    life: 14,
    maxLife: 14
  });
}

// 2. Chispas de impacto y onda expansiva al hacer Parry o devolver ataque
function spawnParrySparks(x, y, isPerfect) {
  vfxList.push({
    type: 'shockwave',
    x: x,
    y: y,
    radius: 10,
    color: isPerfect ? '#00e5ff' : '#ffd54f',
    life: 16,
    maxLife: 16
  });

  const count = isPerfect ? 20 : 10;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = (isPerfect ? 4.5 : 3) + Math.random() * 5.5;
    vfxList.push({
      type: 'spark',
      x: x,
      y: y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      color: i % 2 === 0 ? (isPerfect ? '#00e5ff' : '#ffd54f') : '#ffffff',
      size: 2.5 + Math.random() * 2.5,
      life: 16 + Math.floor(Math.random() * 10),
      maxLife: 26
    });
  }
}

// 3. Actualizar y dibujar estelas de viento y chispas
function updateAndDrawVFX(ctx) {
  for (let i = vfxList.length - 1; i >= 0; i--) {
    const v = vfxList.at(i);
    v.life--;
    const alpha = Math.max(0, v.life / v.maxLife);

    if (v.type === 'slash') {
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.rotate(v.angle);
      const expand = (1 - alpha) * 18;
      // Arco exterior celeste suave
      ctx.strokeStyle = 'rgba(0, 229, 255, ' + (alpha * 0.65) + ')';
      ctx.lineWidth = 14 * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(12, 0, 74 + expand, -1.05, 1.05);
      ctx.stroke();

      // Filo interior blanco brillante de viento
      ctx.strokeStyle = 'rgba(255, 255, 255, ' + (alpha * 0.9) + ')';
      ctx.lineWidth = 6 * alpha;
      ctx.beginPath();
      ctx.arc(16, 0, 76 + expand, -0.85, 0.85);
      ctx.stroke();
      ctx.restore();
    } else if (v.type === 'shockwave') {
      v.radius += 5.5;
      ctx.save();
      ctx.strokeStyle = v.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 4 * alpha;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (v.type === 'spark') {
      v.x += v.vx;
      v.y += v.vy;
      v.vx *= 0.9;
      v.vy *= 0.9;
      ctx.save();
      ctx.fillStyle = v.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.size * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (v.life <= 0) vfxList.splice(i, 1);
  }
}

// 4. Dibujar estrellas amarillas girando encima de animales aturdidos
function drawStunStars(ctx, time, radius) {
  ctx.save();
  for (let s = 0; s < 3; s++) {
    const orbit = time * 4 + (s * Math.PI * 2) / 3;
    const sx = Math.cos(orbit) * (radius * 0.85);
    const sy = -radius - 12 + Math.sin(orbit) * 6;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(time * 5 + s);
    ctx.fillStyle = '#ffd54f';
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? 6 : 2.6;
      const a = (p * Math.PI) / 5;
      if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

const dyingMobs = new Array();
let playerDeathTimer = 0;

function spawnMobDeathAnim(mob) {
  dyingMobs.push({
    x: mob.x,
    y: mob.y,
    angle: mob.angle,
    type: mob.type,
    radius: mob.radius,
    life: 28,
    maxLife: 28
  });

  // Nube de humo cartoon al morir
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    vfxList.push({
      type: 'spark',
      x: mob.x,
      y: mob.y,
      vx: Math.cos(a) * (1.8 + Math.random() * 2),
      vy: Math.sin(a) * (1.8 + Math.random() * 2),
      color: i % 2 === 0 ? '#ffffff' : '#cfd8dc',
      size: 6 + Math.random() * 4,
      life: 22,
      maxLife: 22
    });
  }
}

function updateAndDrawDyingMobs(ctx) {
  for (let i = dyingMobs.length - 1; i >= 0; i--) {
    const m = dyingMobs.at(i);
    m.life--;
    const t = 1 - m.life / m.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.translate(m.x, m.y - Math.sin(t * Math.PI) * 14);
    ctx.rotate(m.angle + t * 2.4);
    ctx.scale(1 - t * 0.35, 1 - t * 0.35);

    if (m.type === 'rabbit') drawRabbit(ctx, 0, false);
    else if (m.type === 'boar') drawBoar(ctx, 0, false, false);
    else if (m.type === 'wolf') drawWolf(ctx, 0, false, false);
    else if (m.type === 'crocodile') drawCrocodile(ctx, 0, false, false);
    else if (m.type === 'duck') drawDuck(ctx, 0, false);
    else if (m.type === 'scorpion') drawScorpion(ctx, 0, false);
    else if (m.type === 'leopard') drawLeopard(ctx, 0, false);
    else if (m.type === 'vulture') drawVulture(ctx, 0, false);

    ctx.restore();
    if (m.life <= 0) dyingMobs.splice(i, 1);
  }
}
