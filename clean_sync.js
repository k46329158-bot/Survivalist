
// Sincronización ÚNICA al entrar un jugador nuevo (evita Error 646 sin causar Error 312)
let snapshotSentCount = 0;
setInterval(() => {
  if (!mpConnected || !mpSocket || mpSocket.readyState !== 1 || gameState !== 'playing') return;
  if (remotePlayers.size > snapshotSentCount) {
    snapshotSentCount = remotePlayers.size;
    // El jugador con ID menor envía una única foto inicial de posiciones actuales
    let amLowest = true;
    for (const id of remotePlayers.keys()) { if (myPlayerId && id < myPlayerId) amLowest = false; }
    if (amLowest) {
      const snap = new Array();
      for (let i = 0; i < animals.length; i++) {
        const a = animals.at(i);
        snap.push({ u: a.uid, x: Math.round(a.x), y: Math.round(a.y), a: Number(a.angle.toFixed(2)), h: a.hp });
      }
      mpSocket.send(JSON.stringify({ type: 'mob_snapshot', snap: snap }));
    }
  } else if (remotePlayers.size < snapshotSentCount) {
    snapshotSentCount = remotePlayers.size;
  }
}, 1000);
