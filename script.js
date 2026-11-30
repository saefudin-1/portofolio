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

const contactSection = document.querySelector(".contact");
const contactCanvas = document.querySelector(".contact-particles");
const contactContext = contactCanvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const supportsHover = window.matchMedia("(hover: hover)").matches;

if (!contactContext) {
  console.error("Canvas 2D context is unavailable for the contact background.");
} else {
  const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, active: false };
  let particles = [];
  let canvasWidth = 0;
  let canvasHeight = 0;
  let pixelRatio = 1;
  let animationFrame;

  const resizeCanvas = () => {
    const bounds = contactSection.getBoundingClientRect();
    canvasWidth = bounds.width;
    canvasHeight = bounds.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    contactCanvas.width = Math.round(canvasWidth * pixelRatio);
    contactCanvas.height = Math.round(canvasHeight * pixelRatio);
    contactContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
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
    contactContext.clearRect(0, 0, canvasWidth, canvasHeight);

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
          contactContext.strokeStyle = `rgba(197, 245, 100, ${opacity})`;
          contactContext.lineWidth = 0.7;
          contactContext.beginPath();
          contactContext.moveTo(point.x, point.y);
          contactContext.lineTo(neighbor.x, neighbor.y);
          contactContext.stroke();
        }
      }
    }

    if (pointer.active) {
      const pointerX = pointer.x * canvasWidth;
      const pointerY = pointer.y * canvasHeight;
      positions.forEach((point) => {
        const distance = Math.hypot(point.x - pointerX, point.y - pointerY);
        if (distance < 190) {
          contactContext.strokeStyle = `rgba(197, 245, 100, ${(1 - distance / 190) * 0.3})`;
          contactContext.beginPath();
          contactContext.moveTo(pointerX, pointerY);
          contactContext.lineTo(point.x, point.y);
          contactContext.stroke();
        }
      });
    }

    positions.forEach((point) => {
      contactContext.fillStyle = point.depth > 0.9 ? "#f1f2ea" : "#c5f564";
      contactContext.globalAlpha = 0.22 + point.depth * 0.48;
      contactContext.beginPath();
      contactContext.arc(point.x, point.y, 0.7 + point.depth * 1.1, 0, Math.PI * 2);
      contactContext.fill();
    });
    contactContext.globalAlpha = 1;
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
    contactSection.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const bounds = contactSection.getBoundingClientRect();
      pointer.targetX = (event.clientX - bounds.left) / bounds.width;
      pointer.targetY = (event.clientY - bounds.top) / bounds.height;
      pointer.active = true;
      contactSection.style.setProperty("--pointer-x", `${pointer.targetX * 100}%`);
      contactSection.style.setProperty("--pointer-y", `${pointer.targetY * 100}%`);
    });

    contactSection.addEventListener("pointerleave", () => {
      pointer.targetX = 0.5;
      pointer.targetY = 0.5;
      pointer.active = false;
      contactSection.style.removeProperty("--pointer-x");
      contactSection.style.removeProperty("--pointer-y");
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
}
