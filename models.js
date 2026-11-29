function drawTree(ctx, x, y, r, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(6, 8, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fill();
  ctx.beginPath();
  for (let i = 0; i <= 16; i++) {
    const a = (i * Math.PI) / 8, rad = i % 2 === 0 ? r : r * 0.86;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fillStyle = '#689f38'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#333'; ctx.stroke();
  ctx.beginPath(); ctx.arc(-5, -5, r * 0.62, 0, Math.PI * 2); ctx.fillStyle = '#8bc34a'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fillStyle = '#558b2f'; ctx.fill();
  ctx.restore();
}

function drawStone(ctx, x, y, r, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(5, 6, r * 0.95, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fill();
  const pts = [{a:0,d:1},{a:0.8,d:0.92},{a:1.6,d:1.02},{a:2.4,d:0.88},{a:3.2,d:0.98},{a:4.1,d:0.9},{a:5,d:1},{a:5.7,d:0.92}];
  ctx.beginPath();
  pts.forEach((p, idx) => { const px = Math.cos(p.a)*r*p.d, py = Math.sin(p.a)*r*p.d; if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
  ctx.closePath(); ctx.fillStyle = '#9e9e9e'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#333'; ctx.stroke();
  ctx.beginPath(); ctx.arc(-6, -6, r * 0.55, 0, Math.PI * 2); ctx.fillStyle = '#bdbdbd'; ctx.fill();
  ctx.beginPath(); ctx.arc(8, 8, r * 0.35, 0, Math.PI * 2); ctx.fillStyle = '#757575'; ctx.fill();
  ctx.restore();
}

function drawGold(ctx, x, y, r, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(5, 6, r * 0.95, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fill();
  const pts = [{a:0.1,d:0.98},{a:0.9,d:0.9},{a:1.8,d:1},{a:2.6,d:0.92},{a:3.5,d:0.96},{a:4.4,d:0.88},{a:5.3,d:1}];
  ctx.beginPath();
  pts.forEach((p, idx) => { const px = Math.cos(p.a)*r*p.d, py = Math.sin(p.a)*r*p.d; if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
  ctx.closePath(); ctx.fillStyle = '#616161'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#333'; ctx.stroke();
  ctx.fillStyle = '#ffca28'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-24,-6); ctx.lineTo(-14,-22); ctx.lineTo(2,-16); ctx.lineTo(-4,-2); ctx.lineTo(-18,2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6,-12); ctx.lineTo(22,-8); ctx.lineTo(26,6); ctx.lineTo(10,10); ctx.lineTo(4,-2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16,12); ctx.lineTo(-2,8); ctx.lineTo(8,20); ctx.lineTo(-10,24); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawBush(ctx, x, y, r, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(4, 5, r * 0.96, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a1 = (i/10)*Math.PI*2, a2 = ((i+0.5)/10)*Math.PI*2, a3 = ((i+1)/10)*Math.PI*2;
    if (i === 0) ctx.moveTo(Math.cos(a1)*r*0.88, Math.sin(a1)*r*0.88);
    ctx.quadraticCurveTo(Math.cos(a2)*r*1.08, Math.sin(a2)*r*1.08, Math.cos(a3)*r*0.88, Math.sin(a3)*r*0.88);
  }
  ctx.closePath(); ctx.fillStyle = '#558b2f'; ctx.fill(); ctx.lineWidth = 3.8; ctx.strokeStyle = '#333'; ctx.stroke();
  ctx.beginPath(); ctx.arc(-3, -3, r * 0.65, 0, Math.PI * 2); ctx.fillStyle = '#7cb342'; ctx.fill();
  [{bx:-11,by:-9},{bx:12,by:-7},{bx:-7,by:12},{bx:10,by:10}].forEach(b => {
    ctx.beginPath(); ctx.arc(b.bx, b.by, 6, 0, Math.PI * 2); ctx.fillStyle = '#e53935'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#333'; ctx.stroke();
  });
  ctx.restore();
}

function drawAxe(ctx) {
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#333'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = '#795548'; ctx.beginPath(); ctx.roundRect(-18, -5, 102, 10, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b0bec5'; ctx.beginPath(); ctx.moveTo(54,6); ctx.lineTo(72,6); ctx.quadraticCurveTo(76,24,84,34); ctx.quadraticCurveTo(62,40,44,30); ctx.quadraticCurveTo(52,20,54,6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#546e7a'; ctx.beginPath(); ctx.roundRect(52, -7, 22, 14, 3); ctx.fill(); ctx.stroke();
}

function drawPickaxe(ctx) {
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#333'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = '#6d4c41'; ctx.beginPath(); ctx.roundRect(-18, -5, 102, 10, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#90a4ae'; ctx.beginPath(); ctx.moveTo(44,-42); ctx.quadraticCurveTo(74,-24,76,0); ctx.quadraticCurveTo(74,24,44,42); ctx.quadraticCurveTo(60,18,60,0); ctx.quadraticCurveTo(60,-18,44,-42); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#455a64'; ctx.beginPath(); ctx.roundRect(56, -8, 18, 16, 4); ctx.fill(); ctx.stroke();
}

function drawKatana(ctx) {
  ctx.lineWidth = 3.2; ctx.strokeStyle = '#333'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.moveTo(-18,-3.5); ctx.lineTo(14,-3.5); ctx.lineTo(14,3.5); ctx.lineTo(-18,3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#eceff1'; ctx.beginPath(); ctx.moveTo(18,-4.5); ctx.quadraticCurveTo(60,-6,102,-11); ctx.lineTo(112,-4); ctx.quadraticCurveTo(65,2,18,4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffb300'; ctx.beginPath(); ctx.roundRect(13, -10, 6, 20, 3); ctx.fill(); ctx.stroke();
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  if (id === 'axe') { ctx.rotate(-0.6); ctx.scale(0.42, 0.42); ctx.translate(-35, 0); drawAxe(ctx); }
  else if (id === 'pickaxe') { ctx.rotate(-0.6); ctx.scale(0.40, 0.40); ctx.translate(-35, 0); drawPickaxe(ctx); }
  else if (id === 'katana') { ctx.rotate(-0.7); ctx.scale(0.38, 0.38); ctx.translate(-45, 0); drawKatana(ctx); }
  else if (id === 'wood') { ctx.fillStyle = '#795548'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-14,-8,28,16,4); ctx.fill(); ctx.stroke(); }
  else if (id === 'stone') { ctx.fillStyle = '#9e9e9e'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0,0,11,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
  else if (id === 'gold') { ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0,0,11,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
  else if (id === 'food') { ctx.fillStyle = '#e53935'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0,2,11,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
  else if (id === 'meat') { ctx.fillStyle = '#d84315'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0,0,12,8,-0.4,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
  else if (id === 'cooked_meat') { ctx.fillStyle = '#6d4c41'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0,0,13,8.5,-0.4,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
  else if (id === 'potion') { ctx.fillStyle = '#e53935'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0,3,10,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

function drawRabbit(ctx, time, moving) {
  const hop = moving ? Math.abs(Math.sin(time * 10)) * 5 : Math.sin(time * 3) * 1.2;
  const earWiggle = Math.sin(time * 6) * 0.12;
  ctx.save(); ctx.translate(hop, 0);
  ctx.beginPath(); ctx.ellipse(3, 5, 22, 16, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fill();
  ctx.fillStyle = '#d7ccc8'; ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-10, -13, 7, 4.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-10, 13, 7, 4.5, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#efebe9'; ctx.beginPath(); ctx.ellipse(-2, 0, 20, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-22, 0, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#efebe9'; ctx.beginPath(); ctx.arc(14, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(10, -6); ctx.rotate(-0.35 + earWiggle); ctx.fillStyle = '#efebe9';
  ctx.beginPath(); ctx.ellipse(-10, -3, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f48fb1'; ctx.beginPath(); ctx.ellipse(-10, -3, 8, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(10, 6); ctx.rotate(0.35 - earWiggle); ctx.fillStyle = '#efebe9';
  ctx.beginPath(); ctx.ellipse(-10, 3, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f48fb1'; ctx.beginPath(); ctx.ellipse(-10, 3, 8, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#212121'; ctx.beginPath(); ctx.arc(17, -6, 2.3, 0, Math.PI * 2); ctx.arc(17, 6, 2.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f06292'; ctx.beginPath(); ctx.arc(25, 0, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBoar(ctx, time, moving, attacking) {
  const trot = moving ? Math.sin(time * 12) * 3 : Math.sin(time * 2.5) * 1;
  ctx.save(); ctx.translate(attacking ? 12 : 0, 0);
  ctx.beginPath(); ctx.ellipse(4, 7, 34, 24, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  ctx.fillStyle = '#3e2723'; ctx.strokeStyle = '#212121'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(14 + trot, -20, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(14 - trot, 20, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-16 - trot, -19, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-16 + trot, 19, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.ellipse(-2, 0, 32, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3e2723'; ctx.beginPath(); ctx.roundRect(-24, -4, 38, 8, 4); ctx.fill();
  ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-42, -6, -39, 3); ctx.stroke();
  ctx.fillStyle = '#6d4c41'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(24, 0, 15, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fffde7'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(30,-10); ctx.quadraticCurveTo(42,-16,44,-8); ctx.quadraticCurveTo(37,-7,32,-6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30,10); ctx.quadraticCurveTo(42,16,44,8); ctx.quadraticCurveTo(37,7,32,6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a1887f'; ctx.beginPath(); ctx.ellipse(37, 0, 5, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4e342e';
  ctx.beginPath(); ctx.moveTo(16, -12); ctx.lineTo(10, -21); ctx.lineTo(22, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 12); ctx.lineTo(10, 21); ctx.lineTo(22, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(26, -7, 2.5, 0, Math.PI * 2); ctx.arc(26, 7, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawWolf(ctx, time, moving, attacking) {
  const stride = moving ? Math.sin(time * 13) * 5 : 0;
  const tailWag = Math.sin(time * 5) * 0.25;
  ctx.save(); ctx.translate(attacking ? 14 : 0, 0);
  ctx.beginPath(); ctx.ellipse(4, 7, 36, 20, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  ctx.save(); ctx.translate(-30, 0); ctx.rotate(tailWag);
  ctx.fillStyle = '#546e7a'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.ellipse(-14, 0, 16, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#455a64'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(16 + stride, -17, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(16 - stride, 17, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-18 - stride, -16, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-18 + stride, 16, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#78909c'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(-4, 0, 30, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#546e7a'; ctx.beginPath(); ctx.ellipse(-6, 0, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#90a4ae'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(14,-15); ctx.lineTo(44,-5); ctx.lineTo(44,5); ctx.lineTo(14,15); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(43, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#455a64';
  ctx.beginPath(); ctx.moveTo(16, -12); ctx.lineTo(8, -22); ctx.lineTo(24, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 12); ctx.lineTo(8, 22); ctx.lineTo(24, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(26, -7, 2.8, 0, Math.PI * 2); ctx.arc(26, 7, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCabinBaseAndWalls(ctx, c) {
  const hw = c.width / 2, hh = c.height / 2, t = c.wallThick, sw = (c.width - c.doorWidth) / 2, prog = c.woodCurrent / c.woodRequired;
  ctx.save();
  if (prog < 1) {
    ctx.fillStyle = 'rgba(0,229,255,0.14)'; ctx.fillRect(c.x - hw, c.y - hh, c.width, c.height);
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3; ctx.setLineDash(new Array(10, 6));
    // Dibujar contorno dejando abierto el hueco de la puerta abajo
    ctx.beginPath();
    ctx.moveTo(c.x - c.doorWidth / 2, c.y + hh);
    ctx.lineTo(c.x - hw, c.y + hh);
    ctx.lineTo(c.x - hw, c.y - hh);
    ctx.lineTo(c.x + hw, c.y - hh);
    ctx.lineTo(c.x + hw, c.y + hh);
    ctx.lineTo(c.x + c.doorWidth / 2, c.y + hh);
    ctx.stroke();
    ctx.setLineDash(new Array());

    // Umbral y flecha grande señalando la entrada abajo
    ctx.fillStyle = 'rgba(255, 213, 79, 0.32)';
    ctx.fillRect(c.x - c.doorWidth / 2, c.y + hh - 10, c.doorWidth, 20);
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(c.x, c.y + hh - 26);
    ctx.lineTo(c.x - 14, c.y + hh - 8);
    ctx.lineTo(c.x + 14, c.y + hh - 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.beginPath(); ctx.roundRect(c.x - 95, c.y - 34, 190, 52, 8); ctx.fill();
    ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 13px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Plano: Cabaña', c.x, c.y - 14);
    ctx.fillStyle = '#ffd54f'; ctx.fillText('Madera: ' + c.woodCurrent + ' / ' + c.woodRequired + ' [F: -1]', c.x, c.y + 7);
    ctx.restore(); return;
  }

  // Suelo interior de tablones
  ctx.fillStyle = '#a1887f'; ctx.fillRect(c.x - hw, c.y - hh, c.width, c.height);

  // Losa de piedra larga sobresaliendo hacia afuera como escalón de entrada
  ctx.fillStyle = '#78909c'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(c.x - c.doorWidth / 2 - 4, c.y + hh - 10, c.doorWidth + 8, 42, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#455a64'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(c.x - c.doorWidth / 2 - 4, c.y + hh + 12); ctx.lineTo(c.x + c.doorWidth / 2 + 4, c.y + hh + 12); ctx.stroke();

  // Paredes gruesas
  ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3.5;
  new Array({x:c.x-hw,y:c.y-hh,w:c.width,h:t},{x:c.x-hw,y:c.y-hh,w:t,h:c.height},{x:c.x+hw-t,y:c.y-hh,w:t,h:c.height},{x:c.x-hw,y:c.y+hh-t,w:sw,h:t},{x:c.x+hw-sw,y:c.y+hh-t,w:sw,h:t}).forEach(w => { ctx.fillRect(w.x, w.y, w.w, w.h); ctx.strokeRect(w.x, w.y, w.w, w.h); });

  // Dos postes/faroles dorados marcando el marco de la puerta
  ctx.fillStyle = '#ffb300'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(c.x - c.doorWidth / 2, c.y + hh - t / 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(c.x + c.doorWidth / 2, c.y + hh - t / 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Puerta abatible
  c.doorAngle += ((c.doorOpen ? -Math.PI / 2 : 0) - c.doorAngle) * 0.2;
  ctx.save(); ctx.translate(c.x - c.doorWidth / 2, c.y + hh - t / 2); ctx.rotate(c.doorAngle);
  ctx.fillStyle = '#a1887f'; ctx.beginPath(); ctx.roundRect(0, -6, c.doorWidth, 12, 3); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
}

function drawCabinRoofAndPrompt(ctx, c, p) {
  if (c.woodCurrent < c.woodRequired) return;
  const inside = (p.x > c.x - c.width / 2 && p.x < c.x + c.width / 2 && p.y > c.y - c.height / 2 && p.y < c.y + c.height / 2);
  c.roofAlpha += ((inside ? 0.0 : 1.0) - c.roofAlpha) * 0.14;
  if (c.roofAlpha > 0.02) {
    ctx.save(); ctx.globalAlpha = c.roofAlpha; ctx.fillStyle = '#6d4c41'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(c.x - c.width / 2 - 12, c.y - c.height / 2 - 12, c.width + 24, c.height + 24, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4e342e'; ctx.fillRect(c.x - c.width / 2 - 12, c.y - 8, c.width + 24, 16); ctx.restore();
  }
  if (Math.hypot(p.x - c.x, p.y - (c.y + c.height / 2)) < 95) {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(c.x - 75, c.y + c.height / 2 + 36, 150, 28, 6); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(c.doorOpen ? '[E] Cerrar puerta' : '[E] Abrir puerta', c.x, c.y + c.height / 2 + 54); ctx.restore();
  }
}

function drawWorkbenchModel(ctx, s) {
  const prog = (s.woodCur + s.stoneCur) / (s.woodReq + s.stoneReq);
  ctx.save(); ctx.translate(s.x, s.y);
  if (prog < 1) {
    ctx.fillStyle = 'rgba(0,229,255,0.16)'; ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.roundRect(-55, -36, 110, 72, 8); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(-80, -24, 160, 48, 8); ctx.fill();
    ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Mesa de Trabajo', 0, -5);
    ctx.fillStyle = '#ffd54f'; ctx.fillText('Mad:' + s.woodCur + '/' + s.woodReq + ' Pie:' + s.stoneCur + '/' + s.stoneReq + ' [F]', 0, 14);
    ctx.restore(); return;
  }
  ctx.fillStyle = '#8d6e63'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-55, -36, 110, 72, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6d4c41'; ctx.fillRect(-44, -24, 48, 48); ctx.strokeRect(-44, -24, 48, 48);
  ctx.restore();
}

function drawCampfireModel(ctx, s, t) {
  const prog = (s.woodCur + s.stoneCur) / (s.woodReq + s.stoneReq);
  ctx.save(); ctx.translate(s.x, s.y);
  if (prog < 1) {
    ctx.fillStyle = 'rgba(0,229,255,0.16)'; ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(-75, -24, 150, 48, 8); ctx.fill();
    ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Fogata', 0, -5);
    ctx.fillStyle = '#ffd54f'; ctx.fillText('Mad:' + s.woodCur + '/' + s.woodReq + ' Pie:' + s.stoneCur + '/' + s.stoneReq + ' [F]', 0, 14);
    ctx.restore(); return;
  }
  const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 140);
  grad.addColorStop(0, 'rgba(255, 160, 0, 0.45)'); grad.addColorStop(1, 'rgba(255, 87, 34, 0)');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, 140, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2; ctx.fillStyle = '#757575'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 30, Math.sin(a) * 30, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#ff6d00'; ctx.beginPath(); ctx.arc(0, 0, 18 + Math.sin(t * 12) * 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawChestModel(ctx, s) {
  const prog = s.woodCur / s.woodReq;
  ctx.save(); ctx.translate(s.x, s.y);
  if (prog < 1) {
    ctx.fillStyle = 'rgba(0,229,255,0.16)'; ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.roundRect(-36, -24, 72, 48, 6); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(-65, -22, 130, 44, 8); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Cofre: ' + s.woodCur + '/' + s.woodReq + ' [F]', 0, 4);
    ctx.restore(); return;
  }
  ctx.fillStyle = '#795548'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-36, -24, 72, 48, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.roundRect(-6, 14, 12, 12, 3); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawWallModel(ctx, s) {
  const prog = s.woodCur / s.woodReq;
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle || 0);
  if (prog < 1) {
    ctx.fillStyle = 'rgba(0,229,255,0.16)'; ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.roundRect(-54, -16, 108, 32, 6); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(-65, -20, 130, 40, 8); ctx.fill();
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px "Fredoka", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Muro: ' + s.woodCur + '/' + s.woodReq + ' [F]', 0, 4);
    ctx.restore(); return;
  }
  ctx.fillStyle = '#d7ccc8'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.5;
  for (let x = -42; x <= 42; x += 21) { ctx.beginPath(); ctx.moveTo(x - 7, -12); ctx.lineTo(x, -28); ctx.lineTo(x + 7, -12); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  [-40, -20, 0, 20, 40].forEach(lx => { ctx.beginPath(); ctx.arc(lx, 0, 14, 0, Math.PI * 2); ctx.fillStyle = '#6d4c41'; ctx.fill(); ctx.stroke(); });
  ctx.restore();
}

function drawHelmet(ctx, type, r) {
  if (!type || type === 'none') return;
  ctx.save();
  if (type === 'cap') {
    ctx.fillStyle = '#4e342e'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(8, -r + 5); ctx.quadraticCurveTo(r + 16, 0, 8, r - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.arc(0, 0, r + 1.5, 0.52, Math.PI * 2 - 0.52);
    ctx.quadraticCurveTo(r * 0.65, 0, Math.cos(0.52) * (r + 1.5), Math.sin(0.52) * (r + 1.5)); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r * 0.55, 0); ctx.moveTo(-2, -r); ctx.lineTo(-2, r); ctx.stroke();
  } else if (type === 'viking') {
    ctx.fillStyle = '#fffde7'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-2, -r + 3); ctx.quadraticCurveTo(-8, -r - 23, 14, -r - 25); ctx.quadraticCurveTo(2, -r - 12, 6, -r + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, r - 3); ctx.quadraticCurveTo(-8, r + 23, 14, r + 25); ctx.quadraticCurveTo(2, r + 12, 6, r - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#607d8b'; ctx.beginPath(); ctx.arc(-1, 0, r + 1.5, 0.72, Math.PI * 2 - 0.72); ctx.lineTo(r * 0.55, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r * 0.45, 0); ctx.stroke();
  } else if (type === 'knight') {
    ctx.fillStyle = '#d32f2f'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-r - 5, 0, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b0bec5'; ctx.beginPath(); ctx.arc(0, 0, r + 2, 0.72, Math.PI * 2 - 0.72); ctx.lineTo(r * 0.72, -5); ctx.lineTo(r * 0.92, 0); ctx.lineTo(r * 0.72, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#eceff1'; ctx.beginPath(); ctx.roundRect(-r + 2, -3.5, r * 1.55, 7, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(r * 0.4, -r * 0.52); ctx.lineTo(r * 0.72, 0); ctx.lineTo(r * 0.4, r * 0.52); ctx.stroke();
  } else if (type === 'samurai') {
    ctx.fillStyle = '#b71c1c'; ctx.strokeStyle = '#212121'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-2, 0, r + 5, Math.PI * 0.58, Math.PI * 1.42); ctx.lineTo(-r + 4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(0, 0, r + 1.5, 0.75, Math.PI * 2 - 0.75);
    ctx.quadraticCurveTo(r * 0.35, 0, Math.cos(0.75) * (r + 1.5), Math.sin(0.75) * (r + 1.5)); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(r * 0.55, -2); ctx.quadraticCurveTo(r * 0.45, -r - 12, -2, -r - 16); ctx.quadraticCurveTo(r * 0.15, -r - 6, r * 0.38, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.55, 2); ctx.quadraticCurveTo(r * 0.45, r + 12, -2, r + 16); ctx.quadraticCurveTo(r * 0.15, r + 6, r * 0.38, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffca28'; ctx.beginPath(); ctx.arc(r * 0.55, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawCrocodile(ctx, t, biting, hiding) {
  const tailSwing = Math.sin(t * 5) * 0.25;
  ctx.save();
  if (hiding) ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.ellipse(0, 8, 56, 20, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fill();
  ctx.save(); ctx.translate(-34, 0); ctx.rotate(tailSwing);
  ctx.fillStyle = '#33691e'; ctx.strokeStyle = '#1b3009'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(-28, -9, -56, 0); ctx.quadraticCurveTo(-28, 9, 0, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1b5e20';
  for (let sx = -10; sx >= -44; sx -= 11) { ctx.beginPath(); ctx.arc(sx, 0, 3.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();

  const legWalk = Math.sin(t * 6) * 4;
  ctx.fillStyle = '#33691e'; ctx.strokeStyle = '#1b3009'; ctx.lineWidth = 3;
  new Array({x:18+legWalk,y:-21},{x:18-legWalk,y:21},{x:-18-legWalk,y:-21},{x:-18+legWalk,y:21}).forEach(l => {
    ctx.beginPath(); ctx.ellipse(l.x, l.y, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });

  ctx.fillStyle = '#38761d'; ctx.strokeStyle = '#1b3009'; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.ellipse(-2, 0, 36, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#274e13';
  for (let bx = -22; bx <= 18; bx += 10) {
    ctx.beginPath(); ctx.roundRect(bx - 3, -10, 6, 5, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(bx - 3, -2.5, 6, 5, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(bx - 3, 5, 6, 5, 2); ctx.fill();
  }

  ctx.fillStyle = '#438a22'; ctx.strokeStyle = '#1b3009'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(24, -14); ctx.lineTo(66, -8); ctx.quadraticCurveTo(72, 0, 66, 8); ctx.lineTo(24, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let tx = 34; tx <= 60; tx += 8) {
    const spread = biting ? 3.5 : 1.5;
    ctx.beginPath(); ctx.moveTo(tx - 2, -9); ctx.lineTo(tx, -13 - spread); ctx.lineTo(tx + 2, -9); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 2, 9); ctx.lineTo(tx, 13 + spread); ctx.lineTo(tx + 2, 9); ctx.fill();
  }
  ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#1b3009'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(28, -11, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(28, 11, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#000'; ctx.fillRect(27, -13, 2, 4); ctx.fillRect(27, 9, 2, 4);
  ctx.restore();
}

function drawDuck(ctx, t, flying) {
  const lift = flying ? 18 : 0;
  const wingFlap = flying ? Math.sin(t * 18) * 14 : 0;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(lift * 0.5, lift + 5, flying ? 15 : 18, flying ? 11 : 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  ctx.translate(0, -lift * 0.4);
  if (flying) ctx.scale(1.15, 1.15);

  if (flying) {
    ctx.fillStyle = '#795548'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(4, -8); ctx.quadraticCurveTo(-4, -34 + wingFlap, -16, -26 + wingFlap * 0.7); ctx.lineTo(-10, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 8); ctx.quadraticCurveTo(-4, 34 - wingFlap, -16, 26 - wingFlap * 0.7); ctx.lineTo(-10, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-23, 0); ctx.lineTo(-14, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8d6e63'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-2, 0, 16, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(9, 0, 8.5, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#ffb300'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(22, 0, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1b5e20'; ctx.strokeStyle = '#112211'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(13, 0, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(15, -4.5, 2, 0, Math.PI * 2); ctx.arc(15, 4.5, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(15.5, -4.5, 1.1, 0, Math.PI * 2); ctx.arc(15.5, 4.5, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

const _origDrawIcon3 = drawItemIcon;
drawItemIcon = function(ctx, id, cx, cy) {
  if (id === 'cap' || id === 'viking' || id === 'knight' || id === 'samurai') {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.4); ctx.scale(0.55, 0.55);
    drawHelmet(ctx, id, 22);
    ctx.restore(); return;
  }
  _origDrawIcon3(ctx, id, cx, cy);
};

function drawCactus(ctx, x, y, r, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(6, 8, r * 0.92, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fill();
  ctx.strokeStyle = '#fffde7'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96); ctx.stroke(); }
  ctx.fillStyle = '#2e7d32'; ctx.strokeStyle = '#1b3b1a'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(-r * 0.62, -6, r * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(r * 0.62, 8, r * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#388e3c'; ctx.beginPath();
  for (let i = 0; i <= 16; i++) { const a = (i * Math.PI) / 8, rad = i % 2 === 0 ? r * 0.78 : r * 0.64; if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fillStyle = '#4caf50'; ctx.fill();
  ctx.fillStyle = '#e91e63'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 2;
  for (let p = 0; p < 5; p++) { const pa = (p / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(pa) * 6, Math.sin(pa) * 6, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDesertStone(ctx, x, y, r, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(5, 7, r * 0.95, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fill();
  const pts = new Array({a:0,d:1},{a:0.75,d:0.9},{a:1.55,d:1.04},{a:2.35,d:0.88},{a:3.15,d:0.98},{a:4.05,d:0.92},{a:4.95,d:1.02},{a:5.65,d:0.9});
  ctx.beginPath(); pts.forEach((p, idx) => { const px = Math.cos(p.a)*r*p.d, py = Math.sin(p.a)*r*p.d; if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
  ctx.closePath(); ctx.fillStyle = '#c87a52'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#3e2723'; ctx.stroke();
  ctx.beginPath(); ctx.arc(-5, -5, r * 0.56, 0, Math.PI * 2); ctx.fillStyle = '#e0966e'; ctx.fill();
  ctx.beginPath(); ctx.arc(9, 8, r * 0.34, 0, Math.PI * 2); ctx.fillStyle = '#a15a38'; ctx.fill();
  ctx.restore();
}

function drawDryBush(ctx, x, y, r, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(4, 5, r * 0.85, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
  ctx.fillStyle = '#c5a86a'; ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a1 = (i/12)*Math.PI*2, a2 = ((i+0.5)/12)*Math.PI*2, a3 = ((i+1)/12)*Math.PI*2;
    if (i === 0) ctx.moveTo(Math.cos(a1)*r*0.72, Math.sin(a1)*r*0.72);
    ctx.quadraticCurveTo(Math.cos(a2)*r*0.98, Math.sin(a2)*r*0.98, Math.cos(a3)*r*0.72, Math.sin(a3)*r*0.72);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  for (let b = 0; b < 5; b++) { const ba = (b/5)*Math.PI*2 + 0.2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(ba)*r*0.85, Math.sin(ba)*r*0.85); ctx.stroke(); }
  ctx.restore();
}

function drawScorpion(ctx, t, attacking) {
  const legWave = Math.sin(t * 10) * 3.5, clawAngle = attacking ? 0.12 : 0.42;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(2, 6, 38, 24, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  ctx.strokeStyle = '#3e1810'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const lx = 10 - i * 9, shift = (i % 2 === 0 ? legWave : -legWave);
    ctx.beginPath(); ctx.moveTo(lx, -10); ctx.lineTo(lx - 4 + shift, -28); ctx.lineTo(lx - 10 + shift, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx, 10); ctx.lineTo(lx - 4 - shift, 28); ctx.lineTo(lx - 10 - shift, 34); ctx.stroke();
  }
  ctx.save(); ctx.translate(22, -14); ctx.rotate(-clawAngle); ctx.fillStyle = '#5d2418'; ctx.strokeStyle = '#260e08'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(16, 0, 15, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(22, 14); ctx.rotate(clawAngle); ctx.fillStyle = '#5d2418'; ctx.strokeStyle = '#260e08'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(16, 0, 15, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#4e1d13'; ctx.strokeStyle = '#260e08'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const tailReach = attacking ? 26 : 6;
  ctx.fillStyle = '#6d291b'; ctx.lineWidth = 2.8;
  new Array(-24, -16, -6, 4 + tailReach * 0.4).forEach((sx, idx) => { ctx.beginPath(); ctx.arc(sx, 0, 6.5 - idx * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  const tipX = 12 + tailReach * 0.6;
  ctx.fillStyle = '#76ff03'; ctx.beginPath(); ctx.moveTo(tipX - 4, -4); ctx.lineTo(tipX + 12, 0); ctx.lineTo(tipX - 4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawLeopard(ctx, t, pouncing) {
  const stride = pouncing ? 9 : Math.sin(t * 13) * 5, tailWave = Math.sin(t * 6) * 0.3;
  ctx.save();
  if (pouncing) { ctx.translate(14, -6); ctx.scale(1.12, 1.12); }
  ctx.beginPath(); ctx.ellipse(2, pouncing ? 14 : 6, 36, 18, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  ctx.save(); ctx.translate(-28, 0); ctx.rotate(tailWave); ctx.strokeStyle = '#e6a132'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-18, -6, -34, 4); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#d48d24'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(18 + stride, -16, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(18 - stride, 16, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-18 - stride, -15, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-18 + stride, 15, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5b041'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(-2, 0, 30, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  new Array({x:-16,y:-6},{x:-14,y:7},{x:-4,y:-8},{x:-2,y:6},{x:8,y:-7},{x:10,y:7},{x:-8,y:0}).forEach(sp => { ctx.fillStyle = '#4e342e'; ctx.beginPath(); ctx.arc(sp.x, sp.y, 3.6, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#f5b041'; ctx.beginPath(); ctx.arc(26, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3e2723'; ctx.beginPath(); ctx.arc(21, -12, 4.5, 0, Math.PI * 2); ctx.arc(21, 12, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#76ff03'; ctx.beginPath(); ctx.arc(30, -5.5, 2.4, 0, Math.PI * 2); ctx.arc(30, 5.5, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawVulture(ctx, t, flying) {
  const lift = flying ? 22 : 0, flap = flying ? Math.sin(t * 16) * 15 : 0;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(lift * 0.5, lift + 6, flying ? 18 : 20, flying ? 12 : 14, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
  ctx.translate(0, -lift * 0.45); if (flying) ctx.scale(1.18, 1.18);
  if (flying) {
    ctx.fillStyle = '#263238'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(4, -8); ctx.quadraticCurveTo(-6, -44 + flap, -22, -34 + flap * 0.7); ctx.lineTo(-12, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 8); ctx.quadraticCurveTo(-6, 44 - flap, -22, 34 - flap * 0.7); ctx.lineTo(-12, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#3e2723'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.ellipse(-2, 0, 18, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#eceff1'; ctx.beginPath(); ctx.arc(11, 0, 9.5, -1.2, 1.2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e57373'; ctx.beginPath(); ctx.arc(17, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.moveTo(22, -3.5); ctx.quadraticCurveTo(32, -2, 33, 3); ctx.lineTo(22, 3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
