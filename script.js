const profileDialog = document.querySelector(".profile-dialog");

document.querySelectorAll(".profile-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => profileDialog.showModal());
});

profileDialog.querySelector(".profile-dialog-close").addEventListener("click", () => {
  profileDialog.close();
});

profileDialog.addEventListener("click", (event) => {
  if (event.target === profileDialog) profileDialog.close();
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const supportsHover = window.matchMedia("(hover: hover)").matches;

const setupParticleField = (section, canvas) => {
  const context = canvas.getContext("2d");
  if (!context) {
    console.error(`Canvas 2D context is unavailable for .${canvas.className}.`);
    return;
  }

  const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, active: false };
  let particles = [];
  let canvasWidth = 0;
  let canvasHeight = 0;
  let pixelRatio = 1;
  let animationFrame;

  const resizeCanvas = () => {
    const bounds = section.getBoundingClientRect();
    canvasWidth = bounds.width;
    canvasHeight = bounds.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(canvasWidth * pixelRatio);
    canvas.height = Math.round(canvasHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const particleCount = Math.min(92, Math.max(32, Math.round((canvasWidth * canvasHeight) / 9000)));
    particles = Array.from({ length: particleCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      depth: 0.2 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2
    }));
  };

  const drawParticles = (time) => {
    if (!canvasWidth || !canvasHeight) return;
    pointer.x += (pointer.targetX - pointer.x) * 0.08;
    pointer.y += (pointer.targetY - pointer.y) * 0.08;
    context.clearRect(0, 0, canvasWidth, canvasHeight);

    const offsetX = (pointer.x - 0.5) * 54;
    const offsetY = (pointer.y - 0.5) * 38;
    const positions = particles.map((particle) => {
      const depth = 0.25 + particle.depth * 0.9;
      const drift = time * 0.00015 + particle.phase;
      return {
        x: particle.x * canvasWidth + offsetX * depth + Math.sin(drift) * 3 * depth,
        y: particle.y * canvasHeight + offsetY * depth + Math.cos(drift * 0.8) * 3 * depth,
        depth
      };
    });

    for (let i = 0; i < positions.length; i++) {
      const point = positions[i];
      for (let j = i + 1; j < positions.length; j++) {
        const neighbor = positions[j];
        const distance = Math.hypot(point.x - neighbor.x, point.y - neighbor.y);
        if (distance < 145) {
          const opacity = (1 - distance / 145) * Math.min(point.depth, neighbor.depth) * 0.42;
          context.strokeStyle = `rgba(197, 245, 100, ${opacity})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(neighbor.x, neighbor.y);
          context.stroke();
        }
      }
    }

    if (pointer.active) {
      const pointerX = pointer.x * canvasWidth;
      const pointerY = pointer.y * canvasHeight;
      positions.forEach((point) => {
        const distance = Math.hypot(point.x - pointerX, point.y - pointerY);
        if (distance < 190) {
          context.strokeStyle = `rgba(197, 245, 100, ${(1 - distance / 190) * 0.3})`;
          context.beginPath();
          context.moveTo(pointerX, pointerY);
          context.lineTo(point.x, point.y);
          context.stroke();
        }
      });
    }

    positions.forEach((point) => {
      context.fillStyle = point.depth > 0.9 ? "#f1f2ea" : "#c5f564";
      context.globalAlpha = 0.22 + point.depth * 0.48;
      context.beginPath();
      context.arc(point.x, point.y, 0.7 + point.depth * 1.1, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  };

  const animate = (time) => {
    drawParticles(time);
    if (!reducedMotion.matches && supportsHover && document.visibilityState === "visible") {
      animationFrame = requestAnimationFrame(animate);
    }
  };

  const motionEnabled = !reducedMotion.matches && supportsHover;
  resizeCanvas();

  if (motionEnabled) {
    section.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const bounds = section.getBoundingClientRect();
      pointer.targetX = (event.clientX - bounds.left) / bounds.width;
      pointer.targetY = (event.clientY - bounds.top) / bounds.height;
      pointer.active = true;
      section.style.setProperty("--pointer-x", `${pointer.targetX * 100}%`);
      section.style.setProperty("--pointer-y", `${pointer.targetY * 100}%`);
    });

    section.addEventListener("pointerleave", () => {
      pointer.targetX = 0.5;
      pointer.targetY = 0.5;
      pointer.active = false;
      section.style.removeProperty("--pointer-x");
      section.style.removeProperty("--pointer-y");
    });
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    if (reducedMotion.matches || !supportsHover) drawParticles(performance.now());
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      cancelAnimationFrame(animationFrame);
    } else if (motionEnabled) {
      animationFrame = requestAnimationFrame(animate);
    }
  });

  if (motionEnabled) animationFrame = requestAnimationFrame(animate);
  else drawParticles(performance.now());
};

document.querySelectorAll(".hero-particles, .contact-particles").forEach((canvas) => {
  setupParticleField(canvas.closest("section"), canvas);
});
