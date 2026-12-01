import { useEffect, useRef } from 'react';

const MASK_SIZE = 320;
const MAX_PARTICLES = 2500;
const SHAPE_TIME = 6;
const MORPH_TIME = 1.65;
const SQRT_THREE_OVER_TWO = Math.sqrt(3) / 2;
const clamp = (value) => Math.min(1, Math.max(0, value));

function drawCoin(context) {
  context.globalAlpha = 0.055;
  context.beginPath();
  context.arc(160, 160, 118, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
  for (const [radius, width] of [[121, 9], [104, 4]]) {
    context.lineWidth = width;
    context.beginPath();
    context.arc(160, 160, radius, 0, Math.PI * 2);
    context.stroke();
  }
  drawDollar(context, 145);
}

function drawDollar(context, size = 278) {
  context.font = `900 ${size}px system-ui, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('$', 160, 160);
}

function drawChart(context) {
  const heights = [55, 81, 109, 145, 178];
  heights.forEach((height, index) => context.fillRect(44 + index * 47, 272 - height, 28, height));
  context.lineWidth = 8;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(41, 183);
  context.lineTo(91, 150);
  context.lineTo(142, 135);
  context.lineTo(187, 94);
  context.lineTo(262, 42);
  context.moveTo(231, 43);
  context.lineTo(262, 42);
  context.lineTo(254, 73);
  context.stroke();
}

function sampleShapes() {
  const mask = document.createElement('canvas');
  mask.width = mask.height = MASK_SIZE;
  const context = mask.getContext('2d', { willReadFrequently: true });
  if (!context) return [];

  return [drawCoin, drawChart, drawDollar].map((draw) => {
    context.clearRect(0, 0, MASK_SIZE, MASK_SIZE);
    draw(context);
    const pixels = context.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data;
    const points = [];
    while (points.length < MAX_PARTICLES) {
      const x = Math.random() * MASK_SIZE;
      const y = Math.random() * MASK_SIZE;
      const alpha = pixels[(Math.floor(y) * MASK_SIZE + Math.floor(x)) * 4 + 3];
      if (Math.random() * 255 >= alpha) continue;
      points.push({
        x: (x - MASK_SIZE / 2) / MASK_SIZE,
        y: (y - MASK_SIZE / 2) / MASK_SIZE,
        z: (Math.random() - 0.5) * (draw === drawCoin ? 0.09 : 0.13),
      });
    }
    return points;
  });
}

export default function FinanceParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const hero = canvas.closest('.landing-hero');
    if (!context || !hero) return;

    const shapes = sampleShapes();
    if (!shapes.length) return;
    const particles = shapes[0].map(() => {
      const tint = Math.random();
      return {
        tint: tint < 0.77 ? 0 : tint < 0.95 ? 1 : 2,
        phase: Math.random() * Math.PI * 2,
        size: 0.65 + Math.random() * 0.7,
        delay: Math.random() * 0.34,
        offsetX: 0, offsetY: 0, velocityX: 0, velocityY: 0,
      };
    });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 851px)');
    const hover = window.matchMedia('(any-hover: hover)');
    const colors = [];
    const pointer = { x: 0, y: 0, active: false };
    let width = 0;
    let height = 0;
    let scale = 0;
    let scroll = 0;
    let tilt = 0;
    let pitch = 0;
    let elapsed = 0;
    let last = 0;
    let frame = 0;
    let visible = false;

    function paint(still = false) {
      const time = still ? 0 : elapsed;
      const stage = Math.floor(time / SHAPE_TIME) % shapes.length;
      const transition = time % SHAPE_TIME - (SHAPE_TIME - MORPH_TIME);
      const from = shapes[stage];
      const to = shapes[(stage + 1) % shapes.length];
      const angle = still ? 0.16 : Math.sin(time * 0.53) * 0.47 + tilt + scroll * 0.95;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const pitchCos = Math.cos(still ? 0 : pitch);
      const pitchSin = Math.sin(still ? 0 : pitch);
      const count = desktop.matches ? MAX_PARTICLES : 1200;
      const pointScale = desktop.matches ? 1.8 : 1.25;
      const opacity = still ? 1 : 1 - scroll * 0.8;
      const radius = scale * 0.21;
      const brightnessLevels = [0.35, 0.63, 0.94];

      context.clearRect(0, 0, width, height);
      // Batch triangles by color and brightness so each frame needs only nine fills.
      for (let tint = 0; tint < 3; tint++) {
        const paths = [new Path2D(), new Path2D(), new Path2D()];
        for (let index = 0; index < count; index++) {
          const particle = particles[index];
          if (particle.tint !== tint) continue;
          const progress = clamp((transition - particle.delay) / (MORPH_TIME - 0.34));
          const blend = progress * progress * (3 - 2 * progress);
          const x = from[index].x + (to[index].x - from[index].x) * blend;
          const y = from[index].y + (to[index].y - from[index].y) * blend;
          const z = from[index].z + (to[index].z - from[index].z) * blend
            + Math.sin(progress * Math.PI) * Math.sin(particle.phase) * 0.18;
          const rotatedZ = x * sin + z * cos;
          const depth = rotatedZ * pitchCos + y * pitchSin;
          const perspective = 1 / (1 - 0.74 * depth);
          let screenX = width / 2 + (x * cos - z * sin) * scale * perspective;
          let screenY = height / 2 + (y * pitchCos - rotatedZ * pitchSin) * scale * perspective;

          if (!still) {
            const dx = screenX - pointer.x;
            const dy = screenY - pointer.y;
            const distance = pointer.active ? Math.hypot(dx, dy) : radius;
            const force = distance < radius ? (1 - distance / radius) * 2.8 / Math.max(distance, 1) : 0;
            particle.velocityX = (particle.velocityX - particle.offsetX * 0.065 + dx * force) * 0.78;
            particle.velocityY = (particle.velocityY - particle.offsetY * 0.065 + dy * force) * 0.78;
            particle.offsetX += particle.velocityX;
            particle.offsetY += particle.velocityY;
            screenX += particle.offsetX;
            screenY += particle.offsetY;
          }

          const rotation = particle.phase + time * 0.65;
          const size = particle.size * perspective * pointScale;
          const tipX = Math.cos(rotation) * size;
          const tipY = Math.sin(rotation) * size;
          const flicker = Math.sin(time * 3 + particle.phase) * 0.24;
          const brightness = Math.min(2, Math.floor(clamp(0.54 + depth * 2 + flicker) * 3));
          const path = paths[brightness];
          path.moveTo(screenX + tipX, screenY + tipY);
          path.lineTo(screenX - tipX / 2 - tipY * SQRT_THREE_OVER_TWO, screenY - tipY / 2 + tipX * SQRT_THREE_OVER_TWO);
          path.lineTo(screenX - tipX / 2 + tipY * SQRT_THREE_OVER_TWO, screenY - tipY / 2 - tipX * SQRT_THREE_OVER_TWO);
          path.closePath();
        }
        paths.forEach((path, level) => {
          context.globalAlpha = opacity * brightnessLevels[level];
          context.fillStyle = colors[tint];
          context.fill(path);
        });
      }
      context.globalAlpha = 1;
    }

    function tick(now) {
      frame = 0;
      if (last) elapsed += Math.min((now - last) / 1000, 0.05);
      last = now;
      tilt += ((pointer.active ? (pointer.x / width - 0.5) * 0.35 : 0) - tilt) * 0.055;
      pitch += ((pointer.active ? (0.5 - pointer.y / height) * 0.32 : 0) - pitch) * 0.055;
      paint();
      syncFrame();
    }

    function syncFrame() {
      if (visible && !document.hidden && !reduced.matches && width && height) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    }

    function updateScroll() {
      const bounds = hero.getBoundingClientRect();
      scroll = clamp(-bounds.top / Math.max(1, bounds.height));
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      scale = Math.min(width, height) * 1.13;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      updateScroll();
      paint(reduced.matches);
      syncFrame();
    }

    function updateColors() {
      const style = getComputedStyle(canvas);
      colors.splice(0, colors.length, ...['--finance-teal', '--accent-blue', '--accent-orange'].map((name) => style.getPropertyValue(name).trim()));
      if (width && height) paint(reduced.matches);
    }

    function movePointer(event) {
      if (event.pointerType !== 'mouse' || !hover.matches) return;
      const bounds = canvas.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      pointer.active = true;
    }

    function clearPointer() {
      pointer.active = false;
    }

    function updatePreference() {
      if (reduced.matches) paint(true);
      syncFrame();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncFrame();
    });
    const dimensions = new ResizeObserver(resize);
    const theme = new MutationObserver(updateColors);
    updateColors();
    resize();
    dimensions.observe(canvas);
    intersection.observe(hero);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    canvas.addEventListener('pointermove', movePointer);
    canvas.addEventListener('pointerleave', clearPointer);
    document.addEventListener('visibilitychange', syncFrame);
    window.addEventListener('scroll', updateScroll, { passive: true });
    reduced.addEventListener('change', updatePreference);

    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      dimensions.disconnect();
      theme.disconnect();
      canvas.removeEventListener('pointermove', movePointer);
      canvas.removeEventListener('pointerleave', clearPointer);
      document.removeEventListener('visibilitychange', syncFrame);
      window.removeEventListener('scroll', updateScroll);
      reduced.removeEventListener('change', updatePreference);
    };
  }, []);

  return <canvas className="landing-finance-particles" ref={canvasRef} aria-hidden="true" />;
}
