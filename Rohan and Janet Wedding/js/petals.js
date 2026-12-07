(() => {
  const canvas = document.getElementById("petal-canvas");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!ctx || reduceMotion) return;

  let width = 0, height = 0, petals = [];
  const pointer = { x: -1000, y: -1000, active: false };
  const petalColors = ["#f3cbd5", "#e7aebd", "#d98b9e", "#f7e0e8", "#d7b0a0"];
  const count = () => Math.min(34, Math.max(12, Math.floor(window.innerWidth / 24)));

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    canvas.style.width = width + "px"; canvas.style.height = height + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    petals = Array.from({ length: count() }, () => makePetal(Math.random() * width, Math.random() * height));
  }
  function makePetal(x = Math.random() * width, y = -20) {
    return { x, y, vx: (Math.random() - .5) * .5, vy: .35 + Math.random() * .8,
      size: 4 + Math.random() * 6, angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - .5) * .018, sway: Math.random() * 1.5,
      color: petalColors[Math.floor(Math.random() * petalColors.length)] };
  }
  function movePointer(x, y) {
    pointer.x = x; pointer.y = y; pointer.active = true;
    window.setTimeout(() => { pointer.active = false; }, 180);
  }
  window.addEventListener("pointermove", e => movePointer(e.clientX, e.clientY), { passive: true });
  window.addEventListener("pointerdown", e => movePointer(e.clientX, e.clientY), { passive: true });
  window.addEventListener("resize", resize, { passive: true });

  function drawPetal(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
    ctx.fillStyle = p.color; ctx.globalAlpha = .76;
    ctx.beginPath(); ctx.ellipse(0, 0, p.size * .65, p.size * 1.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (const p of petals) {
      p.x += p.vx + Math.sin(p.y * .012 + p.sway) * .45;
      p.y += p.vy; p.angle += p.spin;
      if (pointer.active) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 95 && distance > 0) {
          const force = (95 - distance) / 95;
          p.x += (dx / distance) * force * 5;
          p.y += (dy / distance) * force * 5;
        }
      }
      if (p.y > height + 25 || p.x < -30 || p.x > width + 30) Object.assign(p, makePetal(Math.random() * width, -20));
      drawPetal(p);
    }
    requestAnimationFrame(animate);
  }
  resize(); animate();
})();
