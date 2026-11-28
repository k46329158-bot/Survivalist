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
  ctx.restore();
}
function drawCabinBaseAndWalls(ctx, c) {
  const hw = c.width / 2, hh = c.height / 2, t = c.wallThick, sw = (c.width - c.doorWidth) / 2, prog = c.woodCurrent / c.woodRequired;
  ctx.save();
  if (prog < 1) {
    ctx.fillStyle = 'rgba(0, 229, 255, 0.14)'; ctx.fillRect(c.x - hw, c.y - hh, c.width, c.height);
    ctx.fillRect(c.x - c.doorWidth / 2 - 8, c.y + hh, c.doorWidth + 16, 28);
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.strokeRect(c.x - hw, c.y - hh, c.width, c.height); ctx.strokeRect(c.x - c.doorWidth / 2 - 8, c.y + hh, c.doorWidth + 16, 28); ctx.setLineDash([]);
    if (prog > 0) { ctx.fillStyle = 'rgba(121, 85, 72, 0.78)'; for (let i = 0; i < Math.floor(prog * 8); i++) ctx.fillRect(c.x - hw + 14, c.y - hh + 15 + i * 26, c.width - 28, 16); }
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.beginPath(); ctx.roundRect(c.x - 95, c.y - 26, 190, 52, 8); ctx.fill();
    ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Plano: Cabaña (Entrada ↓)', c.x, c.y - 6);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('Madera: ' + c.woodCurrent + ' / ' + c.woodRequired + ' [F: -1]', c.x, c.y + 15);
    ctx.restore(); return;
  }
  const pw = c.doorWidth + 20, ph = 34;
  ctx.fillStyle = '#8d6e63'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3.5;
  ctx.fillRect(c.x - pw / 2, c.y + hh - 4, pw, ph); ctx.strokeRect(c.x - pw / 2, c.y + hh - 4, pw, ph);
  ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.moveTo(c.x, c.y + hh + 16); ctx.lineTo(c.x - 10, c.y + hh + 26); ctx.lineTo(c.x + 10, c.y + hh + 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a1887f'; ctx.fillRect(c.x - hw, c.y - hh, c.width, c.height);
  ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#261815'; ctx.lineWidth = 3.5;
  [{x:c.x-hw,y:c.y-hh,w:c.width,h:t},{x:c.x-hw,y:c.y-hh,w:t,h:c.height},{x:c.x+hw-t,y:c.y-hh,w:t,h:c.height},{x:c.x-hw,y:c.y+hh-t,w:sw,h:t},{x:c.x+hw-sw,y:c.y+hh-t,w:sw,h:t}].forEach(w => { ctx.fillRect(w.x, w.y, w.w, w.h); ctx.strokeRect(w.x, w.y, w.w, w.h); });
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
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(c.doorOpen ? '[E] Cerrar puerta' : '[E] Abrir puerta', c.x, c.y + c.height / 2 + 54); ctx.restore();
  }
}
