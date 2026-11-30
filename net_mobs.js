(function() {
  const _origUpdate = window.updateAnimals;
  window.updateAnimals = function(now, eq) {
    if (!mpConnected) {
      if (typeof _origUpdate === 'function') _origUpdate(now, eq);
      return;
    }
    // Online: interpolación suave de los animales enviados por el servidor
    for (let i = 0; i < animals.length; i++) {
      const a = animals.at(i);
      if (typeof a.targetX === 'number') {
        a.x += (a.targetX - a.x) * 0.25;
        a.y += (a.targetY - a.y) * 0.25;
        let diff = a.targetAngle - a.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        a.angle += diff * 0.28;
        a.animTime = (a.animTime || 0) + 0.08;
      }
    }
  };

  setInterval(() => {
    if (mpSocket && !mpSocket._netMobsHooked) {
      mpSocket._netMobsHooked = true;
      const prev = mpSocket.onmessage;
      mpSocket.onmessage = function(ev) {
        if (typeof prev === 'function') prev.call(this, ev);
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'state' && Array.isArray(msg.mobs)) {
            const byId = new Map();
            for (let i = 0; i < animals.length; i++) if (animals.at(i).netId) byId.set(animals.at(i).netId, animals.at(i));
            const nextList = new Array();
            for (let i = 0; i < msg.mobs.length; i++) {
              const sm = msg.mobs.at(i);
              let loc = byId.get(sm.id);
              if (!loc) {
                loc = {
                  netId: sm.id, type: sm.type, x: sm.x, y: sm.y, targetX: sm.x, targetY: sm.y,
                  angle: sm.angle, targetAngle: sm.angle, hp: sm.hp, maxHp: sm.maxHp,
                  radius: sm.radius, isMoving: sm.isMoving, animTime: Math.random() * 10
                };
              } else {
                loc.targetX = sm.x; loc.targetY = sm.y; loc.targetAngle = sm.angle;
                loc.hp = sm.hp; loc.isMoving = sm.isMoving;
              }
              nextList.push(loc);
            }
            animals.length = 0;
            for (let i = 0; i < nextList.length; i++) animals.push(nextList.at(i));
          } else if (msg.type === 'mob_reward') {
            addItemToInventory('meat', msg.meat || 1);
            gainXP(25);
            effects.push({ x: player.x, y: player.y - 40, text: '+' + (msg.meat || 1) + ' Carne', color: '#ffcc80', life: 38 });
          }
        } catch (e) {}
      };
    }
  }, 200);

  window.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || !mpConnected || gameState !== 'playing' || isInventoryOpen || isCraftingOpen || isDiplomacyOpen) return;
    const eq = typeof getEquippedType === 'function' ? getEquippedType() : 'fists';
    const reach = eq === 'katana' ? 92 : 68;
    const dmg = eq === 'katana' ? 34 : (eq === 'axe' ? 22 : (eq === 'pickaxe' ? 18 : 10));
    const hx = player.x + Math.cos(player.angle) * (reach * 0.65);
    const hy = player.y + Math.sin(player.angle) * (reach * 0.65);
    for (let i = 0; i < animals.length; i++) {
      const a = animals.at(i);
      if (a.netId && Math.hypot(hx - a.x, hy - a.y) < a.radius + 32) {
        if (mpSocket && mpSocket.readyState === 1) {
          mpSocket.send(JSON.stringify({ type: 'hit_mob', id: a.netId, dmg: dmg }));
          effects.push({ x: a.x, y: a.y - 25, text: '-' + dmg, color: '#ff5252', life: 22 });
        }
        break;
      }
    }
  });
})();
