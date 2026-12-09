
(() => {
  const canvas = document.getElementById("petal-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!ctx || reduceMotion) return;

  // Cherry blossom PNG images
  const PETAL_IMAGES = [
    "Petals/petalone.png",
    "Petals/petaltwo.png",
    "Petals/petalthree.png",
    "Petals/petalfour.png",
    "Petals/petalfive.png"
  ];

  // Preload all five images
  const petalImages = PETAL_IMAGES.map(src => {
    const image = new Image();
    image.src = src;
    return image;
  });

  let width = 0;
  let height = 0;
  let petals = [];

  // Three times the previous particle count
  const count = () =>
    Math.min(102, Math.max(36, Math.floor(window.innerWidth / 8)));

  const interaction = {
    x: -1000,
    y: -1000,
    active: false
  };

  function randomImage() {
    return Math.floor(Math.random() * petalImages.length);
  }

  function makePetal(x = Math.random() * width, y = -30) {
    return {
      x,
      y,

      vx: (Math.random() - 0.5) * 0.7,
      vy: 0.45 + Math.random() * 1.15,

      size: 18 + Math.random() * 18,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.035,

      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.012,
      swayAmount: 0.4 + Math.random() * 0.8,

      opacity: 0.55 + Math.random() * 0.35,
      imageIndex: randomImage(),

      // Additional velocity from interactions
      pushX: 0,
      pushY: 0
    };
  }


let canvasInitialized = false;

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * ratio;
  canvas.height = height * ratio;

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  // Only create the petals on the initial page load.
  // Subsequent viewport changes must preserve their positions.
  if (!canvasInitialized) {
    petals = Array.from(
      { length: count() },
      () => makePetal(
        Math.random() * width,
        Math.random() * height
      )
    );

    canvasInitialized = true;
    return;
  }

  // Adjust the particle count only if the screen width changes.
  const targetCount = count();

  while (petals.length < targetCount) {
    petals.push(makePetal());
  }

  if (petals.length > targetCount) {
    petals.length = targetCount;
  }
}


  // Scatter petals away from a click or touch
  function scatterPetals(x, y) {
    const radius = 285;

    interaction.x = x;
    interaction.y = y;
    interaction.active = true;

    for (const p of petals) {
      const dx = p.x - x;
      const dy = p.y - y;
      const distance = Math.hypot(dx, dy);

      if (distance < radius) {
        const direction = distance > 0
          ? { x: dx / distance, y: dy / distance }
          : { x: Math.random() - 0.5, y: Math.random() - 0.5 };

        const force = (1 - distance / radius) * 15;

        p.pushX += direction.x * force;
        p.pushY += direction.y * force;
      }
    }
  }

  // Pointer interaction works for mouse, touchscreen and stylus
  window.addEventListener("pointerdown", event => {
    scatterPetals(event.clientX, event.clientY);
  }, { passive: true });

  window.addEventListener("resize", resize, { passive: true });

  function drawPetal(p) {
    const image = petalImages[p.imageIndex];

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = p.opacity;

    if (image.complete && image.naturalWidth > 0) {
      // Preserve the original image proportions
      const aspectRatio = image.naturalWidth / image.naturalHeight;

      let drawWidth = p.size;
      let drawHeight = p.size;

      if (aspectRatio > 1) {
        drawHeight = p.size / aspectRatio;
      } else {
        drawWidth = p.size * aspectRatio;
      }

      ctx.drawImage(
        image,
        -drawWidth / 2,
        -drawHeight / 2,
        drawWidth,
        drawHeight
      );
    } else {
      // Fallback if an image cannot be loaded
      ctx.fillStyle = "#e7aebd";
      ctx.beginPath();
      ctx.ellipse(
        0, 0,
        p.size * 0.35,
        p.size * 0.7,
        0, 0, Math.PI * 2
      );
      ctx.fill();
    }

    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (const p of petals) {
      // Gentle natural breeze
      p.sway += p.swaySpeed;

      const breeze =
        Math.sin(p.sway) * p.swayAmount;

      // Apply movement and scattering velocity
      p.x += p.vx + breeze + p.pushX;
      p.y += p.vy + p.pushY;

      p.angle += p.spin;

      // Gradually reduce the force of a scattering burst
      p.pushX *= 0.96;
      p.pushY *= 0.96;

      // Keep velocity from growing excessively
      p.pushX = Math.max(-18, Math.min(18, p.pushX));
      p.pushY = Math.max(-18, Math.min(18, p.pushY));

      // Recycle petals after they leave the screen
      if (
        p.y > height + 50 ||
        p.x < -60 ||
        p.x > width + 60
      ) {
        Object.assign(
          p,
          makePetal(Math.random() * width, -40)
        );
      }

      drawPetal(p);
    }

    requestAnimationFrame(animate);
  }

  resize();
  animate();
})();
