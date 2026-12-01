import { useEffect, useRef, useState } from 'react';

const CYCLE = 5;
const SIZE = 160;
const ROOT_THREE_HALF = Math.sqrt(3) / 2;
const steps = ['Worker submits', 'Manager verifies', 'Client sees'];
const nodes = [
  { x: 0.50, y: 0.53, size: 0.36, tint: 0 },
  { x: 0.17, y: 0.79, size: 0.23, tint: 1 },
  { x: 0.50, y: 0.19, size: 0.23, tint: 1 },
  { x: 0.83, y: 0.79, size: 0.23, tint: 1 },
];
const routes = [
  { from: 1, to: 0, bend: [0.29, 0.59], start: 0, end: 1.65 },
  { from: 0, to: 2, bend: [0.55, 0.35], start: 1.65, end: 3.28 },
  { from: 0, to: 3, bend: [0.71, 0.59], start: 3.28, end: CYCLE },
];
const clamp = (value) => Math.max(0, Math.min(1, value));

function circle(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.stroke();
}

function drawSymbol(ctx, index) {
  ctx.lineWidth = index === 0 ? 6 : 5;
  circle(ctx, 80, 80, 70);
  if (index === 0) {
    ctx.globalAlpha = 0.20;
    circle(ctx, 80, 80, 59);
    ctx.beginPath();
    ctx.arc(80, 80, 56, 0, 2 * Math.PI);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = '800 102px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 80, 79);
    return;
  }
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (index === 1) {
    ctx.moveTo(98, 46);
    ctx.lineTo(86, 59);
    ctx.lineTo(94, 70);
    ctx.lineTo(111, 58);
    ctx.bezierCurveTo(119, 89, 93, 92, 83, 87);
    ctx.lineTo(57, 113);
    ctx.quadraticCurveTo(48, 119, 44, 109);
    ctx.lineTo(73, 78);
    ctx.bezierCurveTo(67, 63, 76, 44, 98, 46);
  } else if (index === 2) {
    ctx.arc(80, 61, 17, 0, 2 * Math.PI);
    ctx.moveTo(48, 109);
    ctx.bezierCurveTo(50, 75, 110, 75, 112, 109);
  } else {
    ctx.moveTo(39, 80);
    ctx.quadraticCurveTo(80, 29, 121, 80);
    ctx.quadraticCurveTo(80, 131, 39, 80);
    ctx.moveTo(93, 80);
    ctx.arc(80, 80, 13, 0, 2 * Math.PI);
  }
  ctx.stroke();
}

function sampleNodes() {
  const mask = document.createElement('canvas');
  mask.width = mask.height = SIZE;
  const ctx = mask.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  return nodes.map((node, index) => {
    ctx.clearRect(0, 0, SIZE, SIZE);
    drawSymbol(ctx, index);
    const pixels = ctx.getImageData(0, 0, SIZE, SIZE).data;
    const points = [];
    const count = index === 0 ? 1260 : 580;
    while (points.length < count) {
      const x = Math.random() * SIZE;
      const y = Math.random() * SIZE;
      const alpha = pixels[(Math.floor(y) * SIZE + Math.floor(x)) * 4 + 3];
      if (Math.random() * 255 >= alpha) continue;
      const tint = Math.random();
      points.push({
        x: (x / SIZE - 0.5) * node.size,
        y: (y / SIZE - 0.5) * node.size,
        z: (Math.random() - 0.5) * 0.048,
        spin: Math.random() * 2 * Math.PI,
        size: 0.55 + Math.random() * 0.8,
        tint: tint < 0.10 ? 3 : tint < 0.21 ? 2 : node.tint,
        dx: 0, dy: 0, vx: 0, vy: 0,
      });
    }
    return points;
  });
}

function triangle(path, x, y, size, angle) {
  const dx = Math.cos(angle) * size;
  const dy = Math.sin(angle) * size;
  path.moveTo(x + dx, y + dy);
  path.lineTo(x - dx / 2 - dy * ROOT_THREE_HALF, y - dy / 2 + dx * ROOT_THREE_HALF);
  path.lineTo(x - dx / 2 + dy * ROOT_THREE_HALF, y - dy / 2 - dx * ROOT_THREE_HALF);
  path.closePath();
}

function curve(route, progress) {
  const from = nodes[route.from];
  const to = nodes[route.to];
  const remain = 1 - progress;
  return [
    remain * remain * from.x + 2 * remain * progress * route.bend[0] + progress * progress * to.x,
    remain * remain * from.y + 2 * remain * progress * route.bend[1] + progress * progress * to.y,
  ];
}

const trails = routes.map((route) => Array.from({ length: 22 }, (_, index) => curve(route, index / 21)));

export default function FinanceNetwork() {
  const canvasRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas.closest('.landing-hero');
    const ctx = canvas.getContext('2d');
    if (!ctx || !hero) return;
    const particles = sampleNodes();
    if (!particles.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 901px)');
    const pointer = { x: 0, y: 0, active: false };
    let palette = [];
    let width = 0;
    let height = 0;
    let side = 0;
    let time = 0;
    let last = 0;
    let frame = 0;
    let scroll = 0;
    let tilt = 0;
    let pitch = 0;
    let stage = 0;
    let visible = false;

    function paint(still = false) {
      const seconds = still ? 0 : time;
      const phase = seconds % CYCLE;
      const next = phase < routes[0].end ? 0 : phase < routes[1].end ? 1 : 2;
      if (next !== stage) {
        stage = next;
        setActive(next);
      }
      const route = routes[stage];
      const motion = clamp((phase - route.start) / (route.end - route.start));
      const arrival = still ? 0 : Math.exp(-Math.pow((motion - 0.76) / 0.14, 2));
      const alpha = still ? 1 : 1 - scroll * 0.82;
      const rotation = still ? 0 : tilt + scroll * 0.92;
      const scale = desktop.matches ? 1.55 : 1.19;
      const horizontal = (width - side) / 2;
      const vertical = (height - side) / 2;
      const buckets = palette.map(() => [new Path2D(), new Path2D(), new Path2D()]);
      ctx.clearRect(0, 0, width, height);

      ctx.fillStyle = palette[2];
      ctx.globalAlpha = alpha * 0.35;
      trails.forEach((trail) => {
        for (const [x, y] of trail) ctx.fillRect(horizontal + x * side, vertical + y * side, 1.5, 1.5);
      });

      nodes.forEach((node, nodeIndex) => {
        const points = particles[nodeIndex];
        const count = desktop.matches ? points.length : nodeIndex === 0 ? 590 : 270;
        const glow = route.to === nodeIndex ? arrival : 0;
        const wobble = still ? 0 : Math.sin(seconds * 0.9 + nodeIndex) * 0.008;
        const nodeX = horizontal + node.x * side;
        const nodeY = vertical + (node.y + wobble) * side;
        const yaw = rotation + (nodeIndex === 0 ? Math.sin(seconds * 0.75) * 0.50 : 0);
        const cos = Math.cos(yaw);
        const sin = Math.sin(yaw);
        const pitchCos = Math.cos(still ? 0 : pitch);
        const pitchSin = Math.sin(still ? 0 : pitch);

        if (glow > 0.04) {
          ctx.globalAlpha = alpha * glow * 0.24;
          const halo = ctx.createRadialGradient(nodeX, nodeY, 0, nodeX, nodeY, side * node.size * 0.58);
          halo.addColorStop(0, palette[node.tint]);
          halo.addColorStop(1, 'transparent');
          ctx.fillStyle = halo;
          ctx.fillRect(0, 0, width, height);
        }

        for (let index = 0; index < count; index++) {
          const point = points[index];
          const z = point.x * sin + point.z * cos;
          const depth = z * pitchCos + point.y * pitchSin;
          const perspective = 1 / (1 - 1.45 * depth);
          const pulse = 1 + glow * 0.11;
          let x = nodeX + (point.x * cos - point.z * sin) * side * perspective * pulse;
          let y = nodeY + (point.y * pitchCos - z * pitchSin) * side * perspective * pulse;
          if (!still) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const radius = side * 0.15;
            const distance = pointer.active ? Math.hypot(dx, dy) : radius;
            const force = distance < radius ? (1 - distance / radius) * 2.5 / Math.max(distance, 1) : 0;
            point.vx = (point.vx - point.dx * 0.07 + dx * force) * 0.8;
            point.vy = (point.vy - point.dy * 0.07 + dy * force) * 0.8;
            point.dx += point.vx;
            point.dy += point.vy;
            x += point.dx;
            y += point.dy;
          }
          const light = clamp(0.52 + depth * 2.8 + glow * 0.30 + Math.sin(seconds * 2.7 + point.spin) * 0.23);
          const level = Math.min(2, Math.floor(light * 3));
          triangle(buckets[point.tint][level], x, y, point.size * perspective * scale, point.spin + seconds * 0.52);
        }
      });

      if (!still) {
        for (let index = 0; index < 80; index++) {
          const progress = motion * 1.55 - index / 147;
          if (progress <= 0 || progress >= 1) continue;
          const [x, y] = curve(route, progress);
          const spread = Math.sin(Math.PI * progress) * side * 0.022;
          const sway = index * 2.4 + seconds * 3;
          const tint = index % 10 === 0 ? 3 : index % 4 === 0 ? 0 : 2;
          triangle(buckets[tint][2], horizontal + x * side + Math.sin(sway) * spread,
            vertical + y * side + Math.cos(sway) * spread, scale * 1.25, sway);
        }
      }

      const brightness = [0.33, 0.58, 0.93];
      buckets.forEach((paths, tint) => {
        ctx.fillStyle = palette[tint];
        paths.forEach((path, level) => {
          ctx.globalAlpha = alpha * brightness[level];
          ctx.fill(path);
        });
      });
      ctx.globalAlpha = 1;
    }

    function tick(now) {
      frame = 0;
      if (last) time += Math.min((now - last) / 1000, 0.05);
      last = now;
      tilt += ((pointer.active ? (pointer.x / width - 0.5) * 0.42 : 0) - tilt) * 0.06;
      pitch += ((pointer.active ? (0.5 - pointer.y / height) * 0.35 : 0) - pitch) * 0.06;
      paint();
      syncFrame();
    }

    function syncFrame() {
      if (visible && !document.hidden && !reduced.matches && side) {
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
      side = Math.min(width, height * 1.08);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      updateScroll();
      paint(reduced.matches);
      syncFrame();
    }

    function updatePalette() {
      const style = getComputedStyle(canvas);
      palette = ['--lp-amber', '--lp-bone', '--lp-accent', '--lp-teal'].map((name) => style.getPropertyValue(name).trim());
      if (side) paint(reduced.matches);
    }

    function movePointer(event) {
      if (event.pointerType !== 'mouse') return;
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
    const theme = new MutationObserver(updatePalette);
    updatePalette();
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

  return (
    <figure className="landing-network">
      <canvas ref={canvasRef} aria-hidden="true" />
      <figcaption className="landing-network-caption">
        {steps.map((step, index) => (
          <span key={step} data-active={index === active}><b aria-hidden="true">0{index + 1}</b> {step}</span>
        ))}
      </figcaption>
    </figure>
  );
}
