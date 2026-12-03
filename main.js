function giveCraftedHelmet(id, label) {
  if (!helmetSlot) {
    helmetSlot = { id: id, count: 1 };
    syncHelmetFromSlot();
    effects.push({ x: player.x, y: player.y - 40, text: '¡' + label + ' equipado!', color: '#76ff03', life: 36 });
  } else if (addItemToInventory(id, 1)) {
    effects.push({ x: player.x, y: player.y - 40, text: '+' + label + ' en mochila', color: '#ffd54f', life: 36 });
  } else {
    effects.push({ x: player.x, y: player.y - 40, text: '¡Inventario lleno!', color: '#ff5252', life: 30 });
  }
}
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (gameState !== 'playing') return;
  if (k === 'q' && !isInventoryOpen && !isCraftingOpen && !isChatOpen && !isDiplomacyOpen && !activeDuel) {
    if (typeof throwEquippedSpear === 'function' && throwEquippedSpear()) return;
  }
  if (k === 'v' && gameState === 'playing' && !isInventoryOpen && !isCraftingOpen && !isChatOpen && !activeDuel) {
    if (typeof toggleDiplomacyModal === 'function') toggleDiplomacyModal();
    return;
  }
  if (typeof pendingClanInvite !== 'undefined' && pendingClanInvite) {
    if (k === 'y') { acceptPendingClanInvite(); return; }
    if (k === 'n') { pendingClanInvite = null; return; }
  }

  if (e.key === 'Enter' && gameState === 'playing' && !isInventoryOpen && !isCraftingOpen && !activeDuel) {
    if (!isChatOpen) { isChatOpen = true; chatInputText = ''; }
    else { sendChatMessage(chatInputText); isChatOpen = false; chatInputText = ''; }
    return;
  }
  if (typeof isChatOpen !== 'undefined' && isChatOpen) {
    if (e.key === 'Escape') { isChatOpen = false; chatInputText = ''; }
    else if (e.key === 'Backspace') chatInputText = chatInputText.slice(0, -1);
    else if (e.key.length === 1 && chatInputText.length < 60) chatInputText += e.key;
    return;
  }

  if (typeof activeDuel !== 'undefined' && activeDuel) {
    handleDuelKey(e.key.toUpperCase());
    return;
  }

  if (k === 'l' && grabbedByCroc) {
    crocEscapeProgress += 18;
    effects.push({ x: player.x, y: player.y - 35, text: '¡Forcejeando! ' + Math.min(100, crocEscapeProgress) + '%', color: '#ffd54f', life: 20 });
    if (crocEscapeProgress >= 100) {
      const croc = grabbedByCroc;
      grabbedByCroc = null;
      croc.stunTimer = 95;
      player.x -= Math.cos(croc.angle) * 55;
      player.y -= Math.sin(croc.angle) * 55;
      effects.push({ x: player.x, y: player.y - 45, text: '¡TE LIBERASTE!', color: '#76ff03', life: 38 });
    }
    return;
  }

  if (k === 'r' && !isInventoryOpen && !isCraftingOpen) { selectedBuildIdx = (selectedBuildIdx + 1) % BUILD_LIST.length; const b = BUILD_LIST.at(selectedBuildIdx); effects.push({ x: player.x, y: player.y - 42, text: 'Plano: ' + b.name + ' (' + b.cost + ')', color: '#00e5ff', life: 35 }); }
  if (k === 'b' && !isInventoryOpen && !isCraftingOpen) placeSelectedBlueprint();
  if (k === 'f' && !isInventoryOpen && !isCraftingOpen) buildNearestBlueprint();
  if (k === 'g' && isInventoryOpen) {
    if (consumeItem('wood', 3) && consumeItem('food', 2)) giveCraftedHelmet('cap', 'Gorro Cazador');
    else effects.push({ x: player.x, y: player.y - 40, text: 'Falta 3 Mad + 2 Fru', color: '#ff5252', life: 30 });
    return;
  }

  if (k === 'c' && isCraftingOpen) {
    if (consumeItem('food', 2) && consumeItem('gold', 1)) { addItemToInventory('potion', 1); effects.push({ x: player.x, y: player.y - 40, text: '+1 Poción fabricada!', color: '#76ff03', life: 35 }); }
    else effects.push({ x: player.x, y: player.y - 40, text: 'Necesitas 2 Frutas + 1 Oro', color: '#ff5252', life: 32 });
  }
  if (k === 'e') {
    if (typeof handleCastlePortalInteract === 'function' && handleCastlePortalInteract()) return;
    if (isCraftingOpen) { isCraftingOpen = false; return; }
    if (!isInventoryOpen) {
      for (let i = 0; i < structures.length; i++) {
        const s = structures.at(i);
        if (s.woodCur >= s.woodReq && s.stoneCur >= s.stoneReq && Math.hypot(player.x - s.x, player.y - s.y) < 95) {
          if (s.type === 'campfire') { if (consumeItem('meat', 1)) { addItemToInventory('cooked_meat', 1); effects.push({ x: s.x, y: s.y - 35, text: '¡Carne Asada! (+65 HP)', color: '#ffd54f', life: 38 }); } else effects.push({ x: s.x, y: s.y - 35, text: 'Necesitas Carne cruda', color: '#ffab91', life: 32 }); return; }
          if (s.type === 'workbench') { isCraftingOpen = true; isLeftDown = false; isRightDown = false; return; }
          if (s.type === 'chest') { addItemToInventory('wood', 2); effects.push({ x: s.x, y: s.y - 35, text: 'Cofre revisado (+2 Madera)', color: '#ffd54f', life: 32 }); return; }
        }
      }
      for (let i = 0; i < cabins.length; i++) { const c = cabins.at(i); if (c.woodCurrent >= c.woodRequired && Math.hypot(player.x - c.x, player.y - (c.y + c.height / 2)) < 95) { c.doorOpen = !c.doorOpen; if (typeof mpConnected !== 'undefined' && mpConnected && mpSocket && mpSocket.readyState === 1) mpSocket.send(JSON.stringify({ type: 'update_building', kind: 'cabin', idx: i, data: { doorOpen: c.doorOpen } })); return; } }
    }
    isInventoryOpen = !isInventoryOpen; isLeftDown = false; isRightDown = false;
    if (!isInventoryOpen && cursorItem) { addItemToInventory(cursorItem.id, cursorItem.count); cursorItem = null; }
  }
  if (isCraftingOpen) {
    if (e.key === '1') { if (consumeItem('wood', 3) && consumeItem('food', 2)) { giveCraftedHelmet('cap', 'Gorro Cazador'); } else effects.push({ x: player.x, y: player.y - 40, text: 'Falta 3 Mad + 2 Fru', color: '#ff5252', life: 30 }); return; }
    if (e.key === '2') { if (consumeItem('wood', 5) && consumeItem('stone', 4)) { giveCraftedHelmet('viking', 'Casco Vikingo'); } else effects.push({ x: player.x, y: player.y - 40, text: 'Falta 5 Mad + 4 Pie', color: '#ff5252', life: 30 }); return; }
    if (e.key === '3') { if (consumeItem('stone', 8) && consumeItem('gold', 2)) { giveCraftedHelmet('knight', 'Yelmo Caballero'); } else effects.push({ x: player.x, y: player.y - 40, text: 'Falta 8 Pie + 2 Oro', color: '#ff5252', life: 30 }); return; }
    if (e.key === '4') { if (consumeItem('stone', 6) && consumeItem('gold', 5)) { giveCraftedHelmet('samurai', 'Casco Samurái'); } else effects.push({ x: player.x, y: player.y - 40, text: 'Falta 6 Pie + 5 Oro', color: '#ff5252', life: 30 }); return; }
  }
  if (e.key >= '1' && e.key <= '9') selectedHotbarSlot = parseInt(e.key) - 1;
});

window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);
window.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; if (gameState === 'playing' && !isInventoryOpen && !isCraftingOpen) player.angle = Math.atan2(mouseY - canvas.height / 2, mouseX - canvas.width / 2); });
window.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('mousedown', (e) => {
  if (gameState !== 'playing' || isCraftingOpen) return;
  if (isInventoryOpen && e.button === 0) {
    const slotSize = 54, gap = 8;
    const panelW = 9 * slotSize + 8 * gap + 40;
    const panelH = 4 * slotSize + 3 * gap + 195;
    const px = (canvas.width - panelW) / 2, py = (canvas.height - panelH) / 2;

    // 1. Verificar clic en la ranura dedicada de Casco
    const helmSlotX = px + 20 + 104 + 14, helmSlotY = py + 44 + 8;
    if (mouseX >= helmSlotX && mouseX <= helmSlotX + slotSize && mouseY >= helmSlotY && mouseY <= helmSlotY + slotSize) {
      if (!cursorItem && helmetSlot) {
        cursorItem = helmetSlot; helmetSlot = null; syncHelmetFromSlot();
      } else if (cursorItem && ITEM_DEFS[cursorItem.id] && ITEM_DEFS[cursorItem.id].isHelmet) {
        const prev = helmetSlot; helmetSlot = cursorItem; cursorItem = prev; syncHelmetFromSlot();
      }
      return;
    }

    // 2. Verificar clic en las 36 ranuras de mochila y hotbar
    const sx = px + 20, sy = py + 174;
    for (let i = 0; i < INVENTORY_SIZE; i++) {
      const rx = i >= 9 ? sx + ((i - 9) % 9) * (slotSize + gap) : sx + i * (slotSize + gap);
      const ry = i >= 9 ? sy + Math.floor((i - 9) / 9) * (slotSize + gap) : sy + 3 * (slotSize + gap) + 14;
      if (mouseX >= rx && mouseX <= rx + slotSize && mouseY >= ry && mouseY <= ry + slotSize) {
        const clk = inventory.at(i);
        if (!cursorItem) { if (clk) { cursorItem = clk; inventory.splice(i, 1, null); } }
        else if (!clk) { inventory.splice(i, 1, cursorItem); cursorItem = null; }
        else if (clk.id === cursorItem.id && ITEM_DEFS[cursorItem.id].stackable && clk.count < MAX_STACK) { const tr = Math.min(MAX_STACK - clk.count, cursorItem.count); clk.count += tr; cursorItem.count -= tr; if (cursorItem.count <= 0) cursorItem = null; }
        else { inventory.splice(i, 1, cursorItem); cursorItem = clk; }
        break;
      }
    }
    return;
  }
  if (e.button === 0) isLeftDown = true;
  if (e.button === 2 && !isRightDown) { isRightDown = true; player.blockStartTime = performance.now(); }
});
window.addEventListener('mouseup', (e) => { if (e.button === 0) isLeftDown = false; if (e.button === 2) isRightDown = false; });

function performPrimaryAction() {
  const eq = getEquippedType();
  if (eq === 'food' || eq === 'meat' || eq === 'cooked_meat' || eq === 'potion') {
    const heal = { food: 20, meat: 35, cooked_meat: 65, potion: 85 }[eq] || 20, slot = inventory.at(selectedHotbarSlot);
    if (slot && slot.count > 0 && player.hp < player.maxHp) { player.hp = Math.min(player.maxHp, player.hp + heal); slot.count--; if (slot.count <= 0) inventory.splice(selectedHotbarSlot, 1, null); effects.push({ x: player.x, y: player.y - 35, text: '+' + heal + ' HP', color: '#76ff03', life: 35 }); }
    return;
  }
  const reach = { fists: 48, axe: 66, pickaxe: 66, katana: 78 }[eq] || 48, dmg = { fists: 10, axe: 22, pickaxe: 18, katana: 34 }[eq] || 10;
  const hx = player.x + Math.cos(player.angle) * reach, hy = player.y + Math.sin(player.angle) * reach;
  if (mpConnected && mpSocket && mpSocket.readyState === 1) {
    for (const p of remotePlayers.values()) {
      if (p.relation === 'war_active' && Math.hypot(hx - p.x, hy - p.y) < player.radius + 32) {
        mpSocket.send(JSON.stringify({ type: 'pvp_hit', targetId: p.id, dmg: dmg }));
        spawnParrySparks(p.x, p.y, false);
        effects.push({ x: p.x, y: p.y - 28, text: '-' + dmg + ' (PvP)', color: '#ff1744', life: 25 });
      }
    }
  }

  try { if (typeof hitKingdomEntities === 'function') hitKingdomEntities(hx, hy, dmg); } catch (err) {}
  for (let i = animals.length - 1; i >= 0; i--) {
    const a = animals.at(i);
    if (Math.hypot(hx - a.x, hy - a.y) < a.radius + 32) {
      a.hp -= dmg; a.x += Math.cos(player.angle) * 16; a.y += Math.sin(player.angle) * 16; if (a.type === 'boar') a.aggro = true;
      effects.push({ x: a.x, y: a.y - 25, text: '-' + dmg, color: '#ff5252', life: 25 });

      if (a.hp <= 0) { addItemToInventory('meat', a.meat); gainXP(a.type === 'crocodile' ? 80 : 25); effects.push({ x: a.x, y: a.y - 40, text: '+' + a.meat + ' Carne', color: '#ffcc80', life: 40 }); if (typeof spawnMobDeathAnim === 'function') spawnMobDeathAnim(a);
        const wasLand = (a.type === 'rabbit' || a.type === 'boar' || a.type === 'wolf'); animals.splice(i, 1); if (wasLand) spawnAnimal(false); }
    }
  }
  for (let i = 0; i < resources.length; i++) {
    if (typeof kingdomMode !== 'undefined' && kingdomMode !== 'exterior') break;
    const r = resources.at(i);
    if (Math.hypot(hx - r.x, hy - r.y) < r.radius + 26) {
      r.hitAnim = 1.0;
      if (r.type === 'tree') { if (eq === 'axe' && addItemToInventory('wood', 3) && (gainXP(10), true)) effects.push({ x: r.x, y: r.y - 20, text: '+3 Madera', color: '#d7ccc8', life: 35 }); else if (eq !== 'axe') effects.push({ x: r.x, y: r.y - 20, text: '¡Usa el Hacha!', color: '#ffab91', life: 32 }); }
      else if (r.type === 'stone') { if (eq === 'pickaxe' && addItemToInventory('stone', 3) && (gainXP(12), true)) effects.push({ x: r.x, y: r.y - 20, text: '+3 Piedra', color: '#e0e0e0', life: 35 }); else if (eq !== 'pickaxe') effects.push({ x: r.x, y: r.y - 20, text: '¡Usa el Pico!', color: '#ffab91', life: 32 }); }
      else if (r.type === 'gold') { if (eq === 'pickaxe' && addItemToInventory('gold', 2) && (gainXP(20), true)) effects.push({ x: r.x, y: r.y - 20, text: '+2 Oro', color: '#ffd54f', life: 35 }); else if (eq !== 'pickaxe') effects.push({ x: r.x, y: r.y - 20, text: '¡Usa el Pico!', color: '#ffab91', life: 32 }); }
      else if (r.type === 'bush') { if (eq === 'fists' && addItemToInventory('food', 2) && (gainXP(8), true)) effects.push({ x: r.x, y: r.y - 20, text: '+2 Fruta', color: '#ff8a80', life: 35 }); else if (eq !== 'fists') effects.push({ x: r.x, y: r.y - 20, text: '¡Usa tus Puños!', color: '#ffab91', life: 32 }); }
      else if (r.type === 'cactus') {
        if (eq === 'fists') { player.hp = Math.max(1, player.hp - 5); effects.push({ x: player.x, y: player.y - 35, text: '-5 HP (Espinas!)', color: '#ff5252', life: 30 }); }
        else if (eq === 'axe') { addItemToInventory('wood', 2); addItemToInventory('food', 1); gainXP(14); effects.push({ x: r.x, y: r.y - 20, text: '+2 Mad +1 Fruta', color: '#a5d6a7', life: 35 }); }
        else effects.push({ x: r.x, y: r.y - 20, text: '¡Usa el Hacha!', color: '#ffab91', life: 32 });
      }
      else if (r.type === 'desert_stone') {
        if (eq === 'pickaxe') { addItemToInventory('stone', 3); if (Math.random() < 0.45) addItemToInventory('gold', 1); gainXP(16); effects.push({ x: r.x, y: r.y - 20, text: '+3 Piedra Desierto', color: '#ffab91', life: 35 }); }
        else effects.push({ x: r.x, y: r.y - 20, text: '¡Usa el Pico!', color: '#ffab91', life: 32 });
      }
      else if (r.type === 'dry_bush') {
        addItemToInventory('wood', 2); gainXP(8); effects.push({ x: r.x, y: r.y - 20, text: '+2 Madera Seca', color: '#ffe082', life: 32 });
      }
    }
  }
}

function loop() {
  const now = performance.now(), eq = getEquippedType(), reload = Math.min(1, (now - player.lastAttackTime) / (RELOAD_TIMES[eq] || 450));
  // Ciclo completo de 1 hora real (3,600,000 ms), sincronizado por reloj global para multijugador
  dayTime = typeof getServerDayTime === 'function' ? getServerDayTime() : ((Date.now() + 900000) % 3600000) / 3600000;
  let nightAlpha = 0, sunsetAlpha = 0;
  if (dayTime >= 0.48 && dayTime < 0.58) {
    const raw = (dayTime - 0.48) / 0.10;
    const t = raw * raw * (3 - 2 * raw);
    sunsetAlpha = Math.sin(raw * Math.PI) * 0.28;
    nightAlpha = t * 0.68;
  } else if (dayTime >= 0.58 && dayTime < 0.88) {
    nightAlpha = 0.68;
  } else if (dayTime >= 0.88) {
    const raw = (dayTime - 0.88) / 0.12;
    const t = raw * raw * (3 - 2 * raw);
    sunsetAlpha = Math.sin(raw * Math.PI) * 0.22;
    nightAlpha = (1 - t) * 0.68;
  }
  const isNight = nightAlpha > 0.35;

  if (!isNight) for (let i = 0; i < butterflies.length; i++) { const b = butterflies.at(i); b.wingPhase += 0.35; b.angle += (Math.random() - 0.5) * 0.35; b.x = (b.x + Math.cos(b.angle) * b.speed + MAP_SIZE) % MAP_SIZE; b.y = (b.y + Math.sin(b.angle) * b.speed + MAP_SIZE) % MAP_SIZE; }
  if (nightAlpha > 0.15) for (let i = 0; i < fireflies.length; i++) { const f = fireflies.at(i); f.glowPhase += 0.08; f.angle += (Math.random() - 0.5) * 0.25; f.x = (f.x + Math.cos(f.angle) * f.speed + MAP_SIZE) % MAP_SIZE; f.y = (f.y + Math.sin(f.angle) * f.speed + MAP_SIZE) % MAP_SIZE; }

  if (gameState === 'menu') { camX = MAP_SIZE / 2 + Math.cos(now * 0.00018) * 1200; camY = MAP_SIZE / 2 + Math.sin(now * 0.00018) * 1200; }
  else { camX = player.x; camY = player.y; }

  if (gameState === 'playing' && player.hp <= 0) {
    gameState = 'dying';
    playerDeathTimer = 48;
    isLeftDown = false; isRightDown = false;
    spawnParrySparks(player.x, player.y, true);
  }
  if (gameState === 'dying') {
    playerDeathTimer--;
    if (playerDeathTimer <= 0) {
      gameState = 'dead';
      document.getElementById('deadMenu').style.display = 'flex';
    }
  }
  player.isBlocking = (gameState === 'playing') && !isInventoryOpen && !isCraftingOpen && isRightDown && (eq === 'fists' || eq === 'katana');
  if (player.isBlocking) { player.isAttacking = false; player.attackProgress = 0; }

  if (gameState === 'playing' && !isInventoryOpen && !isCraftingOpen && !grabbedByCroc && !activeDuel && !isChatOpen && !isDiplomacyOpen) {
    const playerInWater = isPointInWater(player.x, player.y, 0);
    const spd = (player.isBlocking ? player.baseSpeed * 0.55 : player.baseSpeed) * (playerInWater ? 0.58 : 1.0);
    let dx = 0, dy = 0; if (keys.w) dy -= 1; if (keys.s) dy += 1; if (keys.a) dx -= 1; if (keys.d) dx += 1;
    if (dx !== 0 || dy !== 0) { const l = Math.hypot(dx, dy); player.x += (dx / l) * spd; player.y += (dy / l) * spd; }
    if (typeof kingdomMode === 'undefined' || kingdomMode === 'exterior') { player.x = Math.max(player.radius, Math.min(MAP_SIZE - player.radius, player.x)); } if (typeof kingdomMode === 'undefined' || kingdomMode === 'exterior') { player.y = Math.max(player.radius, Math.min(MAP_SIZE - player.radius, player.y)); }
    for (let i = 0; i < resources.length; i++) {
    if (typeof kingdomMode !== 'undefined' && kingdomMode !== 'exterior') break; const r = resources.at(i), d = Math.hypot(player.x - r.x, player.y - r.y), m = player.radius + r.radius; if (d < m && d > 0) { player.x += ((player.x - r.x) / d) * (m - d); player.y += ((player.y - r.y) / d) * (m - d); } }
    for (let i = 0; i < structures.length; i++) { const s = structures.at(i); if (s.woodCur < s.woodReq || s.stoneCur < s.stoneReq) continue; const d = Math.hypot(player.x - s.x, player.y - s.y), m = player.radius + s.radius; if (d < m && d > 0) { player.x += ((player.x - s.x) / d) * (m - d); player.y += ((player.y - s.y) / d) * (m - d); } }
    for (let idx = 0; idx < cabins.length; idx++) {
      const c = cabins.at(idx); if (c.woodCurrent < c.woodRequired) continue;
      const hw = c.width / 2, hh = c.height / 2, t = c.wallThick, sw = (c.width - c.doorWidth) / 2;
      const walls = new Array({x:c.x-hw,y:c.y-hh,w:c.width,h:t},{x:c.x-hw,y:c.y-hh,w:t,h:c.height},{x:c.x+hw-t,y:c.y-hh,w:t,h:c.height},{x:c.x-hw,y:c.y+hh-t,w:sw,h:t},{x:c.x+hw-sw,y:c.y+hh-t,w:sw,h:t});
      if (!c.doorOpen) walls.push({x:c.x-c.doorWidth/2,y:c.y+hh-t,w:c.doorWidth,h:t});
      for (let i = 0; i < walls.length; i++) { const w = walls.at(i), cx = Math.max(w.x, Math.min(player.x, w.x + w.w)), cy = Math.max(w.y, Math.min(player.y, w.y + w.h)), d = Math.hypot(player.x - cx, player.y - cy); if (d < player.radius && d > 0) { player.x += ((player.x - cx) / d) * (player.radius - d); player.y += ((player.y - cy) / d) * (player.radius - d); } }
    }
    if (isLeftDown && !player.isBlocking && !player.isAttacking && reload >= 1) { player.isAttacking = true; player.attackProgress = 0; player.lastAttackTime = now; if (eq === 'fists') player.attackHand = (player.attackHand === 'right') ? 'left' : 'right';
      if (eq === 'katana') spawnKatanaSlash(player.x, player.y, player.angle); performPrimaryAction(); }
  }
  if (player.isAttacking) { player.attackProgress += player.attackSpeed; if (player.attackProgress >= 1) { player.isAttacking = false; player.attackProgress = 0; } }
  if (typeof updateDuel === 'function') updateDuel();
  if (typeof updateKingdomInstance === 'function') updateKingdomInstance();
  if (!activeDuel && (typeof kingdomMode === 'undefined' || kingdomMode === 'exterior')) updateAnimals(now, eq);
  if (gameState === 'playing' && playerPoisonTimer > 0) {
    playerPoisonTimer--;
    playerPoisonTick++;
    if (playerPoisonTick >= 50) {
      playerPoisonTick = 0;
      player.hp = Math.max(1, player.hp - 4);
      effects.push({ x: player.x, y: player.y - 38, text: '-4 Veneno', color: '#76ff03', life: 25 });
    }
  }


  ctx.fillStyle = '#7da13e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const activeZoom = activeDuel ? 1.48 : CAMERA_ZOOM;
  const shakeX = activeDuel && activeDuel.shake > 0 ? (Math.random() - 0.5) * activeDuel.shake : 0;
  const shakeY = activeDuel && activeDuel.shake > 0 ? (Math.random() - 0.5) * activeDuel.shake : 0;
  const focusX = activeDuel ? (player.x + activeDuel.enemy.x) / 2 + shakeX : camX;
  const focusY = activeDuel ? (player.y + activeDuel.enemy.y) / 2 + shakeY : camY;
  ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2); ctx.scale(activeZoom, activeZoom); ctx.translate(-focusX, -focusY);

  const dayRGB = new Array(182, 219, 102), sunsetRGB = new Array(198, 178, 86), nightRGB = new Array(42, 92, 168);
  const nightFactor = Math.min(1, nightAlpha / 0.68), sunsetFactor = Math.min(1, sunsetAlpha / 0.28);
  let groundColor = lerpColor(dayRGB, nightRGB, nightFactor);
  if (sunsetFactor > 0.05 && nightFactor < 0.7) groundColor = lerpColor(dayRGB, sunsetRGB, sunsetFactor * 0.8);
  const tuftColor = lerpColor(new Array(104, 159, 56), new Array(26, 64, 128), nightFactor);
  const borderColor = lerpColor(new Array(85, 139, 47), new Array(22, 54, 110), nightFactor);

  ctx.fillStyle = groundColor; ctx.fillRect(0, 0, MAP_SIZE, MAP_SIZE);
  const hw = (canvas.width / 2) / CAMERA_ZOOM, hh = (canvas.height / 2) / CAMERA_ZOOM;
  const sx = Math.max(0, Math.floor((camX - hw) / (GRID_SIZE * 2)) * (GRID_SIZE * 2)), ex = Math.min(MAP_SIZE, camX + hw + GRID_SIZE * 2);
  const sy = Math.max(0, Math.floor((camY - hh) / (GRID_SIZE * 2)) * (GRID_SIZE * 2)), ey = Math.min(MAP_SIZE, camY + hh + GRID_SIZE * 2);

  ctx.strokeStyle = 'rgba(85, 139, 47, 0.14)'; ctx.lineWidth = 1.5;
  for (let x = sx; x <= ex; x += GRID_SIZE * 2) { ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x, ey); ctx.stroke(); }
  for (let y = sy; y <= ey; y += GRID_SIZE * 2) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(ex, y); ctx.stroke(); }

  // Dibujar Región del Desierto / Sabana (X > 6350) con transición ondulada
  ctx.fillStyle = nightFactor > 0.35 ? '#7c7662' : '#ebd39b';
  ctx.beginPath();
  ctx.moveTo(MAP_SIZE, 0);
  for (let dy = 0; dy <= MAP_SIZE; dy += 200) ctx.lineTo(getDesertStartX(dy), dy);
  ctx.lineTo(MAP_SIZE, MAP_SIZE);
  ctx.closePath();
  ctx.fill();

  // Dibujar Ríos (curvas suaves de borde a borde) y Lagos orgánicos unificados
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  function traceSmoothRiver(pts) {
    ctx.beginPath();
    ctx.moveTo(pts.at(0).x, pts.at(0).y);
    for (let j = 1; j < pts.length - 1; j++) {
      const xc = (pts.at(j).x + pts.at(j + 1).x) / 2;
      const yc = (pts.at(j).y + pts.at(j + 1).y) / 2;
      ctx.quadraticCurveTo(pts.at(j).x, pts.at(j).y, xc, yc);
    }
    const last = pts.at(pts.length - 1);
    ctx.lineTo(last.x, last.y);
  }

  function traceOrganicLake(l, scale = 1) {
    const v = l.vertices;
    ctx.beginPath();
    for (let j = 0; j < v.length; j++) {
      const p1 = v.at(j), p2 = v.at((j + 1) % v.length);
      const x1 = l.x + (p1.x - l.x) * scale, y1 = l.y + (p1.y - l.y) * scale;
      const x2 = l.x + (p2.x - l.x) * scale, y2 = l.y + (p2.y - l.y) * scale;
      const xc = (x1 + x2) / 2, yc = (y1 + y2) / 2;
      if (j === 0) ctx.moveTo(xc, yc);
      ctx.quadraticCurveTo(x2, y2, (x2 + (l.x + (v.at((j + 2) % v.length).x - l.x) * scale)) / 2, (y2 + (l.y + (v.at((j + 2) % v.length).y - l.y) * scale)) / 2);
    }
    ctx.closePath();
  }

  // Capa 1: Orillas de arena de todos los ríos y lagos
  for (let i = 0; i < rivers.length; i++) { const rv = rivers.at(i); ctx.strokeStyle = '#e6ce9a'; ctx.lineWidth = rv.width + 48; traceSmoothRiver(rv.points); ctx.stroke(); }
  for (let i = 0; i < lakes.length; i++) { const l = lakes.at(i); if (Math.abs(l.x - camX) < hw + l.radius + 120 && Math.abs(l.y - camY) < hh + l.radius + 120) { ctx.fillStyle = '#e6ce9a'; traceOrganicLake(l, 1.11); ctx.fill(); } }

  // Capa 2: Agua celeste principal (se fusiona limpia sobre la arena)
  for (let i = 0; i < rivers.length; i++) { const rv = rivers.at(i); ctx.strokeStyle = '#29b6f6'; ctx.lineWidth = rv.width; traceSmoothRiver(rv.points); ctx.stroke(); }
  for (let i = 0; i < lakes.length; i++) { const l = lakes.at(i); if (Math.abs(l.x - camX) < hw + l.radius + 120 && Math.abs(l.y - camY) < hh + l.radius + 120) { ctx.fillStyle = '#29b6f6'; traceOrganicLake(l, 1.0); ctx.fill(); } }

  // Capa 3: Corriente interior clara
  for (let i = 0; i < rivers.length; i++) { const rv = rivers.at(i); ctx.strokeStyle = '#4fc3f7'; ctx.lineWidth = rv.width * 0.52; traceSmoothRiver(rv.points); ctx.stroke(); }
  for (let i = 0; i < lakes.length; i++) { const l = lakes.at(i); if (Math.abs(l.x - camX) < hw + l.radius + 120 && Math.abs(l.y - camY) < hh + l.radius + 120) { ctx.fillStyle = '#4fc3f7'; traceOrganicLake(l, 0.76); ctx.fill(); } }

  for (let i = 0; i < grassDetails.length; i++) {
    const g = grassDetails.at(i);
    if (Math.abs(g.x - camX) < hw + 40 && Math.abs(g.y - camY) < hh + 40) {
      if (g.kind === 'tuft') { ctx.strokeStyle = tuftColor; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(g.x - 5 * g.scale, g.y - 4 * g.scale); ctx.lineTo(g.x, g.y + 3 * g.scale); ctx.lineTo(g.x + 5 * g.scale, g.y - 5 * g.scale); ctx.moveTo(g.x, g.y + 3 * g.scale); ctx.lineTo(g.x, g.y - 6 * g.scale); ctx.stroke(); }
      else { ctx.fillStyle = g.color; const r = 3.2 * g.scale; ctx.beginPath(); ctx.arc(g.x - r, g.y, r, 0, Math.PI * 2); ctx.arc(g.x + r, g.y, r, 0, Math.PI * 2); ctx.arc(g.x, g.y - r, r, 0, Math.PI * 2); ctx.arc(g.x, g.y + r, r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffb300'; ctx.beginPath(); ctx.arc(g.x, g.y, 2 * g.scale, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.strokeStyle = borderColor; ctx.lineWidth = 14; ctx.strokeRect(0, 0, MAP_SIZE, MAP_SIZE);

  /* KINGDOM_LAYER */
  if (typeof kingdomMode !== 'undefined' && kingdomMode !== 'exterior' && typeof drawKingdomWorld === 'function') {
    drawKingdomWorld(ctx);
  } else if (typeof drawExteriorCastle === 'function') {
    drawExteriorCastle(ctx);
  }
  for (let i = 0; i < cabins.length; i++) drawCabinBaseAndWalls(ctx, cabins.at(i));
  animClock += 0.05;
  for (let i = 0; i < structures.length; i++) {
    const s = structures.at(i);
    if (s.type === 'workbench') drawWorkbenchModel(ctx, s); else if (s.type === 'campfire') drawCampfireModel(ctx, s, animClock); else if (s.type === 'chest') drawChestModel(ctx, s); else if (s.type === 'wall') drawWallModel(ctx, s);
    if (s.woodCur >= s.woodReq && s.stoneCur >= s.stoneReq && gameState === 'playing' && Math.hypot(player.x - s.x, player.y - s.y) < 95) {
      const label = s.type === 'campfire' ? '[E] Asar Carne' : (s.type === 'workbench' ? '[E] Abrir Mesa Crafteo' : (s.type === 'chest' ? '[E] Abrir Cofre' : ''));
      if (label) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(s.x - 80, s.y + 42, 160, 26, 6); ctx.fill(); ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, s.x, s.y + 59); ctx.restore(); }
    }
  }

  for (let i = 0; i < animals.length; i++) {
    if (typeof kingdomMode !== 'undefined' && kingdomMode !== 'exterior') break;
    const a = animals.at(i);
    if (Math.abs(a.x - camX) < hw + 100 && Math.abs(a.y - camY) < hh + 100) {
      ctx.save(); ctx.translate(a.x, a.y);
      if (a.hp < a.maxHp) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(-20, -a.radius - 14, 40, 5); ctx.fillStyle = '#ff5252'; ctx.fillRect(-19, -a.radius - 13, 38 * (a.hp / a.maxHp), 3); }
      if (a.stunTimer > 0) drawStunStars(ctx, a.animTime, a.radius);
      ctx.rotate(a.angle);
      if (a.type === 'boar' && a.chargeWindup > 0) {
        ctx.save(); ctx.strokeStyle = 'rgba(255, 82, 82, 0.55)'; ctx.lineWidth = 18; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, 0); ctx.stroke(); ctx.restore();
      }
      if (a.type === 'rabbit') drawRabbit(ctx, a.animTime, a.isMoving); else if (a.type === 'boar') drawBoar(ctx, a.animTime, a.isMoving, a.attackCooldown > 50); else if (a.type === 'wolf') drawWolf(ctx, a.animTime, a.isMoving, a.attackCooldown > 50); else if (a.type === 'crocodile') drawCrocodile(ctx, a.animTime, grabbedByCroc === a || a.attackCooldown > 110, a.isHiding); else if (a.type === 'duck') drawDuck(ctx, a.animTime, a.isFlying); else if (a.type === 'scorpion') drawScorpion(ctx, a.animTime, grabbedByCroc === a || a.attackCooldown > 110); else if (a.type === 'leopard') drawLeopard(ctx, a.animTime, a.pounceTimer > 0 || grabbedByCroc === a); else if (a.type === 'vulture') drawVulture(ctx, a.animTime, a.isFlying);
      ctx.restore();
    }
  }

  for (let i = 0; i < resources.length; i++) {
    if (typeof kingdomMode !== 'undefined' && kingdomMode !== 'exterior') break;
    const r = resources.at(i);
    if (Math.abs(r.x - camX) < hw + 120 && Math.abs(r.y - camY) < hh + 120) {
      const b = r.hitAnim > 0 ? 1 + Math.sin(r.hitAnim * Math.PI) * 0.07 : 1; if (r.hitAnim > 0) r.hitAnim = Math.max(0, r.hitAnim - 0.14);
      if (r.type === 'tree') drawTree(ctx, r.x, r.y, r.radius, b); else if (r.type === 'stone') drawStone(ctx, r.x, r.y, r.radius, b); else if (r.type === 'gold') drawGold(ctx, r.x, r.y, r.radius, b); else if (r.type === 'bush') drawBush(ctx, r.x, r.y, r.radius, b); else if (r.type === 'cactus') drawCactus(ctx, r.x, r.y, r.radius, b); else if (r.type === 'desert_stone') drawDesertStone(ctx, r.x, r.y, r.radius, b); else if (r.type === 'dry_bush') drawDryBush(ctx, r.x, r.y, r.radius, b);
    }
  }

  if (typeof drawRemotePlayers === 'function') drawRemotePlayers(ctx);
  if (gameState !== 'menu' && gameState !== 'dead') {
    ctx.save(); ctx.translate(player.x, player.y);
    if (gameState === 'dying') {
      const dt = 1 - playerDeathTimer / 48;
      ctx.globalAlpha = Math.max(0, 1 - dt * 0.85);
      ctx.rotate(dt * Math.PI * 2.5);
      ctx.scale(1 - dt * 0.35, 1 - dt * 0.35);
    }
    if (isPointInWater(player.x, player.y, 0)) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, player.radius + 6 + Math.sin(now * 0.008) * 3, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; const myLabel = (typeof myClanName !== 'undefined' && myClanName) ? ('[' + myClanName + '] ' + playerName) : playerName;
    ctx.strokeText(myLabel, 0, -player.radius - 25); ctx.fillText(myLabel, 0, -player.radius - 25);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(-27, -player.radius - 18, 54, 7, 3); ctx.fill();
    ctx.fillStyle = player.hp > 35 ? '#76ff03' : '#ff5252'; ctx.beginPath(); ctx.roundRect(-26, -player.radius - 17, 52 * (player.hp / player.maxHp), 5, 2); ctx.fill();
    ctx.save();
    if (eq === 'axe' || eq === 'pickaxe') {
      const sw = player.isAttacking ? (player.attackProgress < 0.35 ? Math.pow(player.attackProgress / 0.35, 0.35) : 1 - ((player.attackProgress - 0.35) / 0.65)) : 0;
      ctx.rotate(player.angle + (player.isAttacking ? -0.25 + sw * 1.35 : 0));
      const rf = Math.sin(sw * Math.PI) * 6, rx = 21 + rf, ry = 17, lx = 24 + rf, ly = -14;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(Math.atan2(ly - ry, lx - rx)); if (eq === 'axe') drawAxe(ctx); else drawPickaxe(ctx); ctx.restore();
      ctx.fillStyle = player.skinColor; ctx.strokeStyle = player.outlineColor; ctx.lineWidth = player.outlineWidth;
      ctx.beginPath(); ctx.arc(lx, ly, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); drawHelmet(ctx, player.helmet, player.radius);
    } else if (eq === 'spear') {
      ctx.rotate(player.angle);
      const sw = player.isAttacking ? Math.sin(player.attackProgress * Math.PI) : 0;
      const bb = (typeof shieldBlockBlend === 'number') ? shieldBlockBlend : (player.isBlocking ? 1 : 0);
      let lx = 8 + bb * 18, ly = -25 + bb * 23, shieldRot = -1.12 + bb * 1.18;
      if (!player.isBlocking && sw > 0) { lx -= sw * 12; ly -= sw * 5; shieldRot -= sw * 0.42; }
      else if (player.isBlocking && sw > 0) { lx += sw * 4; }
      const thrustDist = player.isBlocking ? (sw * 34) : (sw * 48);
      const rx = (player.isBlocking ? 2 : 5) + thrustDist, ry = player.isBlocking ? 21 : 18;
      const spearRot = player.isBlocking ? 0.0 : (-0.06 + sw * 0.06);

      ctx.save(); ctx.translate(rx, ry); ctx.rotate(spearRot);
      if (typeof drawSpearModel === 'function') drawSpearModel(ctx, performance.now());
      ctx.restore();

      if (typeof hasShieldInHotbar === 'function' && hasShieldInHotbar()) {
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(shieldRot);
        if (typeof drawShieldModel === 'function') drawShieldModel(ctx, player.isBlocking);
        ctx.restore();
      }
      ctx.fillStyle = player.skinColor; ctx.strokeStyle = '#333'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawHelmet(ctx, player.helmet, player.radius);
    } else if (eq === 'shield') {
      ctx.rotate(player.angle);
      const bb = (typeof shieldBlockBlend === 'number') ? shieldBlockBlend : (player.isBlocking ? 1 : 0);
      const lx = 8 + bb * 18, ly = -25 + bb * 23, shieldRot = -1.12 + bb * 1.18;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(shieldRot);
      if (typeof drawShieldModel === 'function') drawShieldModel(ctx, player.isBlocking);
      ctx.restore();
      ctx.fillStyle = player.skinColor; ctx.strokeStyle = '#333'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(14, 18, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawHelmet(ctx, player.helmet, player.radius);
    } else if (eq === 'katana') {
      if (player.equippedShield && typeof drawShieldModel === 'function') {
        const bb = (typeof shieldBlockBlend === 'number') ? shieldBlockBlend : (player.isBlocking ? 1 : 0);
        const slx = 8 + bb * 18, sly = -25 + bb * 23, srot = -1.12 + bb * 1.18;
        ctx.save(); ctx.translate(slx, sly); ctx.rotate(srot); drawShieldModel(ctx, player.isBlocking); ctx.restore();
      }
      ctx.rotate(player.angle);
      let rA = 0.85, rD = player.radius + 2, lA = -0.55, lD = player.radius + 3, kA = 2.15;
      if (player.isBlocking || (activeDuel && activeDuel.kind === 'scorpion' && activeDuel.sliceCutscene === 0)) { rA = 0.88; rD = player.radius + 18; lA = -0.85; lD = player.radius + 2; kA = -1.42; }
      else if (player.isAttacking) { const s = player.attackProgress < 0.35 ? Math.pow(player.attackProgress / 0.35, 0.35) : 1 - ((player.attackProgress - 0.35) / 0.65); rA = 0.85 - s * 0.95; rD = player.radius + 2 + Math.sin(s * Math.PI) * 15; kA = 2.15 - s * 3.30; }
      const rx = Math.cos(rA) * rD, ry = Math.sin(rA) * rD;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(kA); drawKatana(ctx);
      if (player.isBlocking) { const parry = (now - player.blockStartTime) <= PARRY_WINDOW; ctx.beginPath(); ctx.moveTo(25, 10); ctx.lineTo(100, 4); ctx.strokeStyle = parry ? '#00e5ff' : 'rgba(255,255,255,0.85)'; ctx.lineWidth = parry ? 5.5 : 3.5; ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = player.skinColor; ctx.strokeStyle = player.outlineColor; ctx.lineWidth = player.outlineWidth;
      ctx.beginPath(); ctx.arc(Math.cos(lA) * lD, Math.sin(lA) * lD, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); drawHelmet(ctx, player.helmet, player.radius);
    } else {
      ctx.rotate(player.angle);
      let rA = 0.58, rD = player.radius + 3, lA = -0.58, lD = player.radius + 3;
      if (player.isBlocking) { rA = 0.24; rD = player.radius + 7; lA = -0.24; lD = player.radius + 7; }
      else if (activeDuel && activeDuel.punchAnim > 0) { const s = Math.sin(activeDuel.punchAnim * Math.PI); if (activeDuel.step % 2 === 1) { rA -= s * 0.7; rD += s * 22; } else { lA += s * 0.7; lD += s * 22; } } else if (player.isAttacking) { const s = player.attackProgress < 0.35 ? Math.pow(player.attackProgress / 0.35, 0.4) : 1 - ((player.attackProgress - 0.35) / 0.65); if (player.attackHand === 'right') { rA -= s * 0.62; rD += s * 17; } else { lA += s * 0.62; lD += s * 17; } }
      const rx = Math.cos(rA) * rD, ry = Math.sin(rA) * rD;
      if (eq !== 'fists') drawItemIcon(ctx, eq, rx + 8, ry);
      ctx.fillStyle = player.skinColor; ctx.strokeStyle = player.outlineColor; ctx.lineWidth = player.outlineWidth;
      ctx.beginPath(); ctx.arc(Math.cos(lA) * lD, Math.sin(lA) * lD, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, player.handRadius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, player.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); drawHelmet(ctx, player.helmet, player.radius);
    }
    ctx.restore();
    if (reload < 1) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.roundRect(-24, player.radius + 14, 48, 6, 3); ctx.fill(); ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.roundRect(-23, player.radius + 15, 46 * reload, 4, 2); ctx.fill(); }
    ctx.restore();
  }

  for (let i = 0; i < cabins.length; i++) drawCabinRoofAndPrompt(ctx, cabins.at(i), player);
  if (!isNight) {
    for (let i = 0; i < butterflies.length; i++) {
      const b = butterflies.at(i);
      if (Math.abs(b.x - camX) < hw + 50 && Math.abs(b.y - camY) < hh + 50) {
        const ws = Math.abs(Math.cos(b.wingPhase)) * 7 + 1.5; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle); ctx.fillStyle = b.color; ctx.strokeStyle = '#263238'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, -ws * 0.55, 4.5, ws * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, ws * 0.55, 4.5, ws * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
  }
  if (typeof updateAndDrawDyingMobs === 'function') updateAndDrawDyingMobs(ctx);
  if (typeof drawSlicedScorpions === 'function') drawSlicedScorpions(ctx);
  if (typeof updateAndDrawSpears === 'function') updateAndDrawSpears(ctx);
  updateAndDrawVFX(ctx);
  for (let i = effects.length - 1; i >= 0; i--) {
    const ef = effects.at(i); ef.y -= 0.9; ef.life--; ctx.save(); ctx.font = 'bold 15px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = ef.color; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 3.5; ctx.strokeText(ef.text, ef.x, ef.y); ctx.fillText(ef.text, ef.x, ef.y); ctx.restore();
    if (ef.life <= 0) effects.splice(i, 1);
  }
  ctx.restore();

  if (sunsetAlpha > 0.01) { ctx.fillStyle = 'rgba(255, 143, 0, ' + (sunsetAlpha * 0.45) + ')'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  if (nightAlpha > 0.01) {
    ctx.save(); const nStrength = Math.min(1, nightAlpha / 0.68);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(' + Math.round(255 - nStrength * 145) + ',' + Math.round(255 - nStrength * 95) + ',255)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(16, 58, 130, ' + (nStrength * 0.24) + ')'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2); ctx.scale(CAMERA_ZOOM, CAMERA_ZOOM); ctx.translate(-camX, -camY);
    const hwN = (canvas.width / 2) / CAMERA_ZOOM + 50, hhN = (canvas.height / 2) / CAMERA_ZOOM + 50;
    for (let i = 0; i < fireflies.length; i++) {
      const f = fireflies.at(i);
      if (Math.abs(f.x - camX) < hwN && Math.abs(f.y - camY) < hhN) {
        const pulse = 0.45 + Math.sin(f.glowPhase) * 0.55, alpha = pulse * Math.min(1, nightAlpha * 1.7);
        ctx.fillStyle = 'rgba(198, 255, 0, ' + (alpha * 0.35) + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(244, 255, 129, ' + alpha + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, 3.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  drawHUD(nightAlpha, sunsetAlpha);
  requestAnimationFrame(loop);
}
loop();
