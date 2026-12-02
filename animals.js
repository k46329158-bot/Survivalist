const animals = [];

function initAnimalsForServer() {
  animals.length = 0;
}

function updateAnimals(now, eq) {
  if (!mpConnected) return;
  for (let i = 0; i < animals.length; i++) {
    const a = animals[i];
    if (!a) continue;
    if (typeof a.tx === 'number') {
      a.x += (a.tx - a.x) * 0.25;
      a.y += (a.ty - a.y) * 0.25;
      let d = a.ta - a.angle;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      a.angle += d * 0.28;
      a.animTime = (a.animTime || 0) + 0.08;
    }
  }
}

setInterval(() => {
  if (mpSocket && !mpSocket._mobsReady) {
    mpSocket._mobsReady = true;
    const prev = mpSocket.onmessage;
    mpSocket.onmessage = function(ev) {
      if (typeof prev === 'function') prev.call(this, ev);
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'state' && Array.isArray(msg.mobs)) {
          const map = new Map(animals.map(a => [a.id, a]));
          const next = [];
          for (const sm of msg.mobs) {
            let loc = map.get(sm.id);
            if (!loc) {
              loc = { id: sm.id, type: sm.type, x: sm.x, y: sm.y, tx: sm.x, ty: sm.y, angle: sm.angle, ta: sm.angle, hp: sm.hp, maxHp: sm.maxHp, radius: sm.radius, isMoving: sm.moving, animTime: 0 };
            } else {
              loc.tx = sm.x; loc.ty = sm.y; loc.ta = sm.angle; loc.hp = sm.hp; loc.isMoving = sm.moving;
            }
            next.push(loc);
          }
          animals.length = 0;
          animals.push(...next);
        } else if (msg.type === 'reward') {
          addItemToInventory('meat', msg.meat || 1);
          gainXP(25);
        } else if (msg.type === 'mob_dmg' && gameState === 'playing') {
          player.hp = Math.max(0, player.hp - (msg.dmg || 10));
        }
      } catch (e) {}
    };
  }
}, 200);

window.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || !mpConnected || gameState !== 'playing') return;
  const eq = getEquippedType();
  const reach = eq === 'katana' ? 92 : 68;
  const dmg = eq === 'katana' ? 34 : (eq === 'axe' ? 22 : (eq === 'pickaxe' ? 18 : 10));
  const hx = player.x + Math.cos(player.angle) * (reach * 0.65);
  const hy = player.y + Math.sin(player.angle) * (reach * 0.65);
  for (const a of animals) {
    if (Math.hypot(hx - a.x, hy - a.y) < a.radius + 30) {
      if (mpSocket && mpSocket.readyState === 1) mpSocket.send(JSON.stringify({ type: 'hit_mob', id: a.id, dmg }));
      break;
    }
  }
});
