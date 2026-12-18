// Keeper portraits: distinct faces from skin, hair style, and accessories.
export function drawFace(ctx, keeper, cx, cy, r, mood = 0) {
  // mood: 0 calm, 1 haggling, 2 furious (brows angle down, mouth tightens)
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
  ctx.fillStyle = keeper.hue; ctx.fill();
  ctx.clip();
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.2, cx, cy, r * 1.3);
  grad.addColorStop(0, 'rgba(255,255,255,0.35)'); grad.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = grad; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // shoulders / coat
  ctx.fillStyle = '#292524';
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 1.25, r * 0.95, r * 0.75, 0, 0, 7); ctx.fill();
  ctx.fillStyle = keeper.hue;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.32, cy + r * 0.62); ctx.lineTo(cx, cy + r * 1.05);
  ctx.lineTo(cx + r * 0.32, cy + r * 0.62); ctx.lineTo(cx + r * 0.18, cy + r * 0.55);
  ctx.lineTo(cx - r * 0.18, cy + r * 0.55); ctx.closePath(); ctx.fill();
  // neck + head
  ctx.fillStyle = keeper.skin;
  ctx.fillRect(cx - r * 0.16, cy + r * 0.38, r * 0.32, r * 0.34);
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.05, r * 0.52, r * 0.62, 0, 0, 7); ctx.fill();
  // ears
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + s * r * 0.52, cy, r * 0.11, r * 0.16, 0, 0, 7); ctx.fill();
  }
  // hair styles
  ctx.fillStyle = keeper.hairColor;
  if (keeper.hair === 'bun') {
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.78, r * 0.30, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.52, r * 0.55, r * 0.30, 0, Math.PI, 0); ctx.fill();
  } else if (keeper.hair === 'cap') {
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.48, r * 0.56, r * 0.34, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(cx - r * 0.62, cy - r * 0.52, r * 1.24, r * 0.10);
  } else if (keeper.hair === 'long') {
    ctx.fillRect(cx - r * 0.66, cy - r * 0.62, r * 0.30, r * 1.35);
    ctx.fillRect(cx + r * 0.36, cy - r * 0.62, r * 0.30, r * 1.35);
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.50, r * 0.56, r * 0.32, 0, Math.PI, 0); ctx.fill();
  } else if (keeper.hair === 'wrap') {
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.52, r * 0.58, r * 0.36, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.42, cy - r * 0.72, r * 0.20, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = r * 0.07;
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.50, r * 0.56, r * 0.30, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  } else if (keeper.hair === 'beard') {
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.34, r * 0.50, r * 0.44, 0, 0, Math.PI); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.54, r * 0.54, r * 0.28, 0, Math.PI, 0); ctx.fill();
  } else if (keeper.hair === 'wild') {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + i * Math.PI / 8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.42, cy - r * 0.18 + Math.sin(a) * r * 0.42);
      ctx.lineTo(cx + Math.cos(a) * r * 0.78, cy - r * 0.30 + Math.sin(a) * r * 0.78);
      ctx.lineTo(cx + Math.cos(a + 0.3) * r * 0.42, cy - r * 0.18 + Math.sin(a + 0.3) * r * 0.42);
      ctx.closePath(); ctx.fill();
    }
  } else if (keeper.hair === 'hood') {
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.10, r * 0.72, r * 0.82, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillRect(cx - r * 0.72, cy - r * 0.20, r * 0.22, r * 0.95);
    ctx.fillRect(cx + r * 0.50, cy - r * 0.20, r * 0.22, r * 0.95);
  }
  // brows, eyes, nose, mouth
  ctx.strokeStyle = '#1c1917'; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.lineWidth = r * 0.07;
    ctx.beginPath();
    ctx.moveTo(cx + s * r * 0.34, cy - r * 0.26 - mood * r * 0.02);
    ctx.lineTo(cx + s * r * 0.12, cy - r * 0.26 + mood * r * 0.07);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(cx + s * r * 0.23, cy - r * 0.10, r * 0.11, r * 0.085, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath(); ctx.arc(cx + s * r * 0.23, cy - r * 0.10, r * 0.045, 0, 7); ctx.fill();
  }
  ctx.lineWidth = r * 0.045; ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.02); ctx.lineTo(cx - r * 0.06, cy + r * 0.16); ctx.stroke();
  ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = r * 0.06;
  ctx.beginPath();
  if (mood === 2) { ctx.moveTo(cx - r * 0.18, cy + r * 0.36); ctx.lineTo(cx + r * 0.18, cy + r * 0.36); }
  else ctx.arc(cx, cy + r * 0.24, r * 0.20, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // cheeks
  ctx.fillStyle = 'rgba(244,114,182,0.35)';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * r * 0.36, cy + r * 0.16, r * 0.10, 0, 7); ctx.fill(); }
  // accessories
  if (keeper.extra === 'glasses') {
    ctx.strokeStyle = '#111827'; ctx.lineWidth = r * 0.045;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * r * 0.23, cy - r * 0.10, r * 0.16, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - r * 0.07, cy - r * 0.12); ctx.lineTo(cx + r * 0.07, cy - r * 0.12); ctx.stroke();
  }
  if (keeper.extra === 'earring') {
    ctx.fillStyle = '#facc15';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * r * 0.55, cy + r * 0.20, r * 0.06, 0, 7); ctx.fill(); }
  }
  if (keeper.extra === 'hat') {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(cx - r * 0.66, cy - r * 0.62, r * 1.32, r * 0.12);
    ctx.fillRect(cx - r * 0.40, cy - r * 0.98, r * 0.80, r * 0.38);
    ctx.fillStyle = '#facc15'; ctx.fillRect(cx - r * 0.40, cy - r * 0.68, r * 0.80, r * 0.08);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(3, r * 0.06); ctx.stroke();
}
