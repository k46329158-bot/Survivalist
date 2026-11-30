// ==========================================================
// MÓDULO AISLADO DE SINCRONIZACIÓN DE VISIÓN ENTRE JUGADORES
// ==========================================================
(function() {
  // Asignar UID fijo a cada animal creado por la semilla del servidor
  const _origInitAnimals = window.initAnimalsForServer;
  if (typeof _origInitAnimals === 'function') {
    window.initAnimalsForServer = function(seedStr) {
      _origInitAnimals(seedStr);
      for (let i = 0; i < animals.length; i++) {
        animals.at(i).uid = i;
        animals.at(i).netX = animals.at(i).x;
        animals.at(i).netY = animals.at(i).y;
        animals.at(i).netAngle = animals.at(i).angle;
      }
    };
  }
  for (let i = 0; i < animals.length; i++) {
    animals.at(i).uid = i;
    animals.at(i).netX = animals.at(i).x;
    animals.at(i).netY = animals.at(i).y;
    animals.at(i).netAngle = animals.at(i).angle;
  }

  function isSalaHost() {
    if (!mpConnected || !myPlayerId) return true;
    for (const id of remotePlayers.keys()) {
      if (id < myPlayerId) return false;
    }
    return true;
  }

  // Envolver updateAnimals: solo el Host simula el movimiento; los demás interpolan suave
  const _origUpdateAnimals = window.updateAnimals;
  window.updateAnimals = function(now, eq) {
    if (!mpConnected || isSalaHost()) {
      if (typeof _origUpdateAnimals === 'function') _origUpdateAnimals(now, eq);
      return;
    }
    // Invitado: deslizar suavemente hacia la posición del Host (cero temblor, misma visión)
    for (let i = 0; i < animals.length; i++) {
      const a = animals.at(i);
      if (typeof a.netX === 'number') {
        a.x += (a.netX - a.x) * 0.22;
        a.y += (a.netY - a.y) * 0.22;
        let d = a.netAngle - a.angle;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        a.angle += d * 0.25;
        a.animTime += 0.05;
      }
    }
  };

  // Enviar posiciones de animales desde el Host cada 80ms
  setInterval(() => {
    if (mpConnected && mpSocket && mpSocket.readyState === 1 && gameState === 'playing' && isSalaHost()) {
      const list = new Array();
      for (let i = 0; i < animals.length; i++) {
        const a = animals.at(i);
        list.push({ u: a.uid, x: Math.round(a.x), y: Math.round(a.y), a: Number(a.angle.toFixed(2)), h: a.hp, m: a.isMoving ? 1 : 0, f: a.isFlying ? 1 : 0 });
      }
      mpSocket.send(JSON.stringify({ type: 'mobs_sync', mobs: list }));
    }
  }, 80);

  // Interceptar mensajes del WebSocket para recibir msg.mobs sin tocar multiplayer.js
  setInterval(() => {
    if (mpSocket && !mpSocket._syncHooked) {
      mpSocket._syncHooked = true;
      const prevOnMsg = mpSocket.onmessage;
      mpSocket.onmessage = function(ev) {
        if (typeof prevOnMsg === 'function') prevOnMsg.call(this, ev);
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'state' && Array.isArray(msg.mobs) && !isSalaHost()) {
            const mapByUid = new Map();
            for (let i = 0; i < animals.length; i++) mapByUid.set(animals.at(i).uid, animals.at(i));
            for (let i = 0; i < msg.mobs.length; i++) {
              const sm = msg.mobs.at(i);
              const loc = mapByUid.get(sm.u);
              if (loc) {
                loc.netX = sm.x;
                loc.netY = sm.y;
                loc.netAngle = sm.a;
                loc.hp = sm.h;
                loc.isMoving = Boolean(sm.m);
                loc.isFlying = Boolean(sm.f);
              }
            }
          }
        } catch (e) {}
      };
    }
  }, 300);
})();
