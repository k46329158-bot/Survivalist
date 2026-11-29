const cabins = new Array(), structures = new Array();
const BUILD_LIST = new Array(
  { id: 'cabin', name: 'Cabaña', cost: '20 Madera' },
  { id: 'workbench', name: 'Mesa de Trabajo', cost: '8 Mad + 4 Pie' },
  { id: 'campfire', name: 'Fogata', cost: '6 Mad + 4 Pie' },
  { id: 'chest', name: 'Cofre', cost: '10 Madera' },
  { id: 'wall', name: 'Muro Pinchos', cost: '5 Madera' }
);
let selectedBuildIdx = 0;

function placeSelectedBlueprint() {
  const b = BUILD_LIST.at(selectedBuildIdx), dist = b.id === 'cabin' ? 210 : 105;
  const cx = Math.max(150, Math.min(MAP_SIZE - 150, player.x + Math.cos(player.angle) * dist));
  const cy = Math.max(150, Math.min(MAP_SIZE - 150, player.y + Math.sin(player.angle) * dist));
  let createdObj = null, kind = 'structure';
  if (b.id === 'cabin') { kind = 'cabin'; createdObj = { x: cx, y: cy, width: 280, height: 240, wallThick: 18, doorWidth: 74, woodCurrent: 0, woodRequired: 20, roofAlpha: 1.0, doorOpen: false, doorAngle: 0 }; cabins.push(createdObj); }
  else if (b.id === 'workbench') { createdObj = { type: 'workbench', x: cx, y: cy, radius: 44, woodCur: 0, woodReq: 8, stoneCur: 0, stoneReq: 4 }; structures.push(createdObj); }
  else if (b.id === 'campfire') { createdObj = { type: 'campfire', x: cx, y: cy, radius: 36, woodCur: 0, woodReq: 6, stoneCur: 0, stoneReq: 4 }; structures.push(createdObj); }
  else if (b.id === 'chest') { createdObj = { type: 'chest', x: cx, y: cy, radius: 34, woodCur: 0, woodReq: 10, stoneCur: 0, stoneReq: 0 }; structures.push(createdObj); }
  else if (b.id === 'wall') { createdObj = { type: 'wall', x: cx, y: cy, radius: 36, angle: player.angle + Math.PI / 2, woodCur: 0, woodReq: 5, stoneCur: 0, stoneReq: 0 }; structures.push(createdObj); }
  if (createdObj && typeof mpConnected !== 'undefined' && mpConnected && mpSocket && mpSocket.readyState === 1) {
    mpSocket.send(JSON.stringify({ type: 'place_building', kind: kind, data: createdObj }));
  }
  effects.push({ x: cx, y: cy - 30, text: 'Plano: ' + b.name + ' [F: Construir]', color: '#00e5ff', life: 42 });
}

function buildNearestBlueprint() {
  for (let i = 0; i < structures.length; i++) {
    const s = structures.at(i);
    if ((s.woodCur < s.woodReq || s.stoneCur < s.stoneReq) && Math.hypot(player.x - s.x, player.y - s.y) < 130) {
      if (s.woodCur < s.woodReq && consumeItem('wood', 1)) {
        s.woodCur++; if (typeof mpConnected !== 'undefined' && mpConnected && mpSocket && mpSocket.readyState === 1) mpSocket.send(JSON.stringify({ type: 'update_building', kind: 'structure', idx: i, data: { woodCur: s.woodCur, stoneCur: s.stoneCur } })); const done = (s.woodCur >= s.woodReq && s.stoneCur >= s.stoneReq);
        effects.push({ x: s.x, y: s.y - 35, text: done ? '¡Construido!' : '-1 Madera', color: done ? '#76ff03' : '#ffd54f', life: 28 });
      } else if (s.stoneCur < s.stoneReq && consumeItem('stone', 1)) {
        s.stoneCur++; if (typeof mpConnected !== 'undefined' && mpConnected && mpSocket && mpSocket.readyState === 1) mpSocket.send(JSON.stringify({ type: 'update_building', kind: 'structure', idx: i, data: { woodCur: s.woodCur, stoneCur: s.stoneCur } })); const done = (s.woodCur >= s.woodReq && s.stoneCur >= s.stoneReq);
        effects.push({ x: s.x, y: s.y - 35, text: done ? '¡Construido!' : '-1 Piedra', color: done ? '#76ff03' : '#e0e0e0', life: 28 });
      } else effects.push({ x: player.x, y: player.y - 35, text: '¡Falta Madera o Piedra!', color: '#ff5252', life: 28 });
      return;
    }
  }
  for (let i = 0; i < cabins.length; i++) {
    const c = cabins.at(i);
    if (c.woodCurrent < c.woodRequired && Math.hypot(player.x - c.x, player.y - c.y) < 220) {
      if (consumeItem('wood', 1)) {
        c.woodCurrent++; if (typeof mpConnected !== 'undefined' && mpConnected && mpSocket && mpSocket.readyState === 1) mpSocket.send(JSON.stringify({ type: 'update_building', kind: 'cabin', idx: i, data: { woodCurrent: c.woodCurrent } }));
        effects.push({ x: c.x, y: c.y - 45, text: c.woodCurrent >= 20 ? '¡Cabaña completada!' : '-1 Madera (' + c.woodCurrent + '/20)', color: c.woodCurrent >= 20 ? '#76ff03' : '#ffd54f', life: 32 });
      } else effects.push({ x: player.x, y: player.y - 35, text: '¡No tienes Madera!', color: '#ff5252', life: 32 });
      break;
    }
  }
}
