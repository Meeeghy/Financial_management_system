import { useEffect, useRef } from 'react';

const MASK_SIZE = 320;
const MAX_PARTICLES = 4500;
const defaultShapes = ['coin', 'chart', 'dollar'];
const defaultTokens = ['--lp-accent', '--lp-amber', '--lp-teal'];
const MORPH_TIME = 1.4;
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

// The canvas masks use the path and circle coordinates from the matching Lucide icons.
const roleMarks = {
  person: { path: 'M20 21a8 8 0 0 0-16 0', circle: [12, 8, 5] },
  eye: { path: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0', circle: [12, 12, 3] },
  wrench: { path: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z' },
};

function drawRole(context, { path, circle }) {
  context.translate(40, 40);
  context.scale(10, 10);
  context.lineWidth = 2.6;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke(new Path2D(path));
  if (circle) {
    context.beginPath();
    context.arc(...circle, 0, Math.PI * 2);
    context.stroke();
  }
}

const drawings = {
  coin: drawCoin, chart: drawChart, dollar: drawDollar,
  person: (context) => drawRole(context, roleMarks.person),
  eye: (context) => drawRole(context, roleMarks.eye),
  wrench: (context) => drawRole(context, roleMarks.wrench),
};

function sampleShapes(names) {
  const mask = document.createElement('canvas');
  mask.width = mask.height = MASK_SIZE;
  const context = mask.getContext('2d', { willReadFrequently: true });
  if (!context) return null;

  return Object.fromEntries(names.map((name) => {
    context.clearRect(0, 0, MASK_SIZE, MASK_SIZE);
    context.save();
    drawings[name](context);
    context.restore();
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
        z: (Math.random() - 0.5) * (name === 'coin' ? 0.09 : 0.13),
      });
    }
    return [name, points];
  }));
}

export default function ParticleShape({
  shape,
  shapes: sequence = defaultShapes,
  colorTokens = defaultTokens,
  hold = 3.5,
  size = 1.13,
  className,
  section = '.landing-hero',
}) {
  const canvasRef = useRef(null);
  const update = useRef(null);
  const controlled = shape !== undefined;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const hero = canvas.closest(section);
    if (!context || !hero) return;

    const shapes = sampleShapes(sequence);
    if (!shapes) return;
    const particles = shapes[sequence[0]].map(() => {
      const tint = Math.random();
      return {
        tint: tint < 0.62 ? 0 : tint < 0.82 ? 1 : 2,
        phase: Math.random() * Math.PI * 2,
        size: 0.65 + Math.random() * 0.7,
        delay: Math.random() * 0.34,
        offsetX: 0, offsetY: 0, velocityX: 0, velocityY: 0,
      };
    });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 901px)');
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
    let light = false;
    let slowFor = 0;
    let density = 1;
    let fromName = sequence[0];
    let toName = sequence[0];
    let changeTime = -MORPH_TIME;
    let priorPoints = null;
    let tokens = defaultTokens;

    function paint(still = false) {
      const time = still ? 0 : elapsed;
      const stageTime = hold + MORPH_TIME;
      const stage = Math.floor(time / stageTime) % sequence.length;
      const transition = controlled ? elapsed - changeTime : time % stageTime - hold;
      const name = controlled ? toName : sequence[stage];
      const to = shapes[controlled ? toName : sequence[(stage + 1) % sequence.length]];
      const from = still && controlled ? to : controlled ? priorPoints || shapes[fromName] : shapes[name];
      const coin = name === 'coin';
      const angle = still ? 0.16 : (controlled ? Math.sin(time * 0.7) * 0.43 : time * Math.PI / 6) + tilt + scroll * 0.95;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const pitchCos = Math.cos(still ? 0 : pitch);
      const pitchSin = Math.sin(still ? 0 : pitch);
      const count = Math.floor((desktop.matches ? MAX_PARTICLES : 2200) * density);
      const pointScale = desktop.matches ? 2.45 : 1.9;
      const opacity = still ? 1 : 1 - scroll * 0.8;
      const radius = scale * 0.21;
      const brightnessLevels = light ? [0.17, 0.36, 0.72] : [0.27, 0.52, 1];

      context.globalCompositeOperation = 'source-over';
      context.clearRect(0, 0, width, height);
      if (light) {
        context.fillStyle = '#fff';
        context.fillRect(0, 0, width, height);
      }
      const centerX = width / 2;
      const centerY = height / 2;
      const glow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, scale * 0.55);
      glow.addColorStop(0, colors[coin ? 1 : 0]);
      glow.addColorStop(1, 'transparent');
      context.globalAlpha = opacity * (0.10 + 0.037 * Math.sin(time * 2.4));
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);
      if (coin && !still) {
        const wave = time % 2.15 / 2.15;
        context.globalAlpha = opacity * (1 - wave) * 0.36;
        context.strokeStyle = colors[1];
        context.beginPath();
        context.arc(centerX, centerY, scale * (0.23 + wave * 0.25), 0, Math.PI * 2);
        context.stroke();
      }
      context.globalCompositeOperation = light ? 'multiply' : 'lighter';
      // Batch triangles by color and brightness so each frame needs only nine fills.
      for (let tint = 0; tint < 3; tint++) {
        const paths = [new Path2D(), new Path2D(), new Path2D()];
        for (let index = 0; index < count; index++) {
          const particle = particles[index];
          if (particle.tint !== tint) continue;
          const progress = still && controlled ? 1 : clamp((transition - particle.delay) / (MORPH_TIME - 0.34));
          const blend = progress * progress * (3 - 2 * progress);
          const baseX = from[index].x + (to[index].x - from[index].x) * blend;
          const baseY = from[index].y + (to[index].y - from[index].y) * blend;
          const burst = Math.sin(progress * Math.PI);
          const swirl = burst * (1.1 + Math.sin(particle.phase) * 0.6);
          const x = (baseX * Math.cos(swirl) - baseY * Math.sin(swirl)) * (1 + burst * 0.27)
            + Math.cos(particle.phase) * burst * 0.12;
          const y = (baseY * Math.cos(swirl) + baseX * Math.sin(swirl)) * (1 + burst * 0.27)
            + Math.sin(particle.phase) * burst * 0.12;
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
          const size = particle.size * perspective * pointScale * (1 + Math.sin(time * 2 + particle.phase) * 0.12);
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
      if (last) {
        const gap = now - last;
        elapsed += Math.min(gap / 1000, 0.08);
        slowFor = gap > 25 ? slowFor + gap : 0;
        if (slowFor >= 2000) density = 0.7;
      }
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
        slowFor = 0;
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
      scale = Math.min(width, height) * size;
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
      light = document.documentElement.classList.contains('light');
      colors.splice(0, colors.length, ...tokens.map((name) => style.getPropertyValue(name).trim()));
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

    update.current = (next, nextTokens) => {
      if (next && next !== toName && shapes[next]) {
        const previous = priorPoints || shapes[fromName];
        const destination = shapes[toName];
        const progress = elapsed - changeTime;
        priorPoints = progress < MORPH_TIME ? previous.map((point, index) => {
          const fraction = clamp((progress - particles[index].delay) / (MORPH_TIME - 0.34));
          const blend = fraction * fraction * (3 - 2 * fraction);
          return {
            x: point.x + (destination[index].x - point.x) * blend,
            y: point.y + (destination[index].y - point.y) * blend,
            z: point.z + (destination[index].z - point.z) * blend,
          };
        }) : null;
        fromName = toName;
        toName = next;
        changeTime = elapsed;
      }
      tokens = nextTokens;
      updateColors();
    };

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncFrame();
    });
    const dimensions = new ResizeObserver(resize);
    const theme = new MutationObserver(updateColors);
    updateColors();
    resize();
    dimensions.observe(canvas);
    intersection.observe(canvas);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    canvas.addEventListener('pointermove', movePointer);
    canvas.addEventListener('pointerleave', clearPointer);
    document.addEventListener('visibilitychange', syncFrame);
    window.addEventListener('scroll', updateScroll, { passive: true });
    reduced.addEventListener('change', updatePreference);

    return () => {
      update.current = null;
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
  }, [controlled, hold, section, sequence, size]);

  useEffect(() => {
    update.current?.(shape, colorTokens);
  }, [shape, colorTokens, controlled, hold, section, sequence, size]);

  return <canvas className={className} ref={canvasRef} aria-hidden="true" />;
}
