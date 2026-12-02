(function() {
  let hookedSocket = null;
  const receivedRewards = new Set();

  // Apagar simulación local cuando estamos online; solo interpolar suave hacia el servidor
  const _origUpdate = window.updateAnimals;
  window.updateAnimals = function(now, eq) {
    if (!mpConnected) {
      if (typeof _origUpdate === 'function') _origUpdate(now, eq);
      return;
    }
    for (let i = 0; i < animals.length; i++) {
      const a = animals.at(i);
      if (typeof a.srvX === 'number') {
        a.x += (a.srvX - a.x) * 0.25;
        a.y += (a.srvY - a.y) * 0.25;
        let d = a.srvAngle - a.angle;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        a.angle += d * 0.28;
        a.animTime = (a.animTime || 0) + 0.08;
      }
    }
  };

  setInterval(() => {
    if (mpSocket && mpSocket !== hookedSocket) {
      hookedSocket = mpSocket;
      const prev = mpSocket.onmessage;
      mpSocket.onmessage = function(ev) {
        if (typeof prev === 'function') prev.call(this, ev);
        try {
          const msg = JSON.parse(ev.data);
          if (false && msg.type === 'state' && Array.isArray(msg.mobs)) {
            const byId = new Map();
            for (let i = 0; i < animals.length; i++) {
              if (animals.at(i).netId) byId.set(animals.at(i).netId, animals.at(i));
            }
            const nextList = new Array();
            for (let i = 0; i < msg.mobs.length; i++) {
              const sm = msg.mobs.at(i);
              let loc = byId.get(sm.id);
              if (!loc) {
                loc = {
                  netId: sm.id, type: sm.type, x: sm.x, y: sm.y, srvX: sm.x, srvY: sm.y,
                  angle: sm.angle, srvAngle: sm.angle, hp: sm.hp, maxHp: sm.maxHp,
                  radius: sm.radius, isMoving: sm.isMoving, animTime: Math.random() * 10
                };
              } else {
                loc.srvX = sm.x; loc.srvY = sm.y; loc.srvAngle = sm.angle;
                loc.hp = sm.hp; loc.isMoving = sm.isMoving;
              }
              nextList.push(loc);
            }
            animals.length = 0;
            for (let i = 0; i < nextList.length; i++) animals.push(nextList.at(i));
          } else if (msg.type === 'mob_reward' && msg.rewardId && !receivedRewards.has(msg.rewardId)) {
            receivedRewards.add(msg.rewardId);
            addItemToInventory('meat', msg.meat || 1);
            gainXP(25);
            effects.push({ x: player.x, y: player.y - 40, text: '+' + (msg.meat || 1) + ' Carne', color: '#ffcc80', life: 38 });
          } else if (msg.type === 'mob_dmg' && gameState === 'playing') {
            const eqNow = typeof getEquippedType === 'function' ? getEquippedType() : 'fists';
            if (player.isBlocking && (eqNow === 'katana' || eqNow === 'fists')) {
              if (typeof spawnParrySparks === 'function') spawnParrySparks(player.x, player.y, true);
              effects.push({ x: player.x, y: player.y - 35, text: '¡BLOQUEADO!', color: '#00e5ff', life: 26 });
            } else {
              const def = (typeof HELMET_DEFENSE !== 'undefined' && HELMET_DEFENSE[player.helmet]) || 0;
              const finalDmg = Math.max(1, Math.round((msg.dmg || 12) * (1 - def)));
              player.hp = Math.max(0, player.hp - finalDmg);
              effects.push({ x: player.x, y: player.y - 35, text: '-' + finalDmg + ' HP', color: '#ff5252', life: 28 });
            }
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
      if (a.netId && a.hp > 0 && Math.hypot(hx - a.x, hy - a.y) < a.radius + 32) {
        if (mpSocket && mpSocket.readyState === 1) {
          const hitId = String(myPlayerId || 'u') + '-' + Date.now() + '-' + a.netId;
          mpSocket.send(JSON.stringify({ type: 'hit_mob', id: a.netId, dmg: dmg, hitId: hitId }));
        }
        break;
      }
    }
  });
})();
