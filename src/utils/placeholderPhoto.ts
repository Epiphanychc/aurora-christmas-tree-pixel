import type { MemoryItem } from '../config/personal';

const cache = new Map<number, string>();

/**
 * Generates a refined fine-art silver-gelatin / Nordic midnight film print placeholder
 * (with organic 35mm grain & minimalist gallery registration marks — zero neon/AI gloss)
 * when real photos haven't been placed in public/photos/1.jpg ~ 9.jpg yet.
 */
export function getPlaceholderPhotoDataUrl(item: MemoryItem): string {
  const existing = cache.get(item.id);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 570;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Muted nocturnal archival silver-indigo palette (restrained, filmic, gallery-grade)
  const moodTones: Array<[string, string, string]> = [
    ['#151924', '#1f2536', '#2c2938'],
    ['#141c26', '#1e2c3a', '#2b2c3d'],
    ['#132024', '#1d3236', '#28363c'],
    ['#1b1824', '#2a2234', '#382a38'],
    ['#191b26', '#262538', '#352d3c'],
    ['#121d28', '#1b2c3d', '#293544'],
    ['#161b29', '#232940', '#333146'],
    ['#1c1822', '#2d2130', '#3c2b38'],
    ['#121d24', '#1b2e35', '#2a3342'],
  ];
  const [c1, c2, c3] = moodTones[(item.id - 1) % moodTones.length];

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, c1);
  bg.addColorStop(0.55, c2);
  bg.addColorStop(1, c3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Whisper-subtle misty aurora veil across the darkroom plate (very restrained!)
  const mist = ctx.createRadialGradient(
    canvas.width * 0.56,
    canvas.height * 0.36,
    20,
    canvas.width * 0.52,
    canvas.height * 0.44,
    canvas.width * 0.62
  );
  mist.addColorStop(0, 'rgba(222, 214, 198, 0.14)');
  mist.addColorStop(0.45, 'rgba(154, 186, 196, 0.08)');
  mist.addColorStop(1, 'rgba(18, 22, 34, 0.0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Deterministic PRNG for stars & authentic 35mm fine film grain
  let seed = item.id * 9973 + 131;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Delicate pinpoint archival stars (no giant blurry bokeh blobs)
  for (let i = 0; i < 42; i++) {
    const x = 44 + rand() * (canvas.width - 88);
    const y = 44 + rand() * (canvas.height - 120);
    const r = 0.6 + rand() * 1.15;
    const alpha = 0.18 + rand() * 0.45;
    ctx.fillStyle = `rgba(244, 238, 226, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle organic darkroom film grain
  for (let i = 0; i < 1800; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    const bright = rand() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${bright}, ${bright}, ${bright}, ${(0.015 + rand() * 0.025).toFixed(3)})`;
    ctx.fillRect(x, y, 1.3, 1.3);
  }

  // Minimalist fine-art gallery plate registration border & corner hairlines
  const pad = 28;
  ctx.strokeStyle = 'rgba(235, 225, 206, 0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, canvas.width - pad * 2, canvas.height - pad * 2);

  // Subtle Leica-style corner cross ticks
  const tick = 8;
  ctx.strokeStyle = 'rgba(235, 225, 206, 0.36)';
  [
    [pad, pad],
    [canvas.width - pad, pad],
    [pad, canvas.height - pad],
    [canvas.width - pad, canvas.height - pad],
  ].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx - tick, cy);
    ctx.lineTo(cx + tick, cy);
    ctx.moveTo(cx, cy - tick);
    ctx.lineTo(cx, cy + tick);
    ctx.stroke();
  });

  // Quiet editorial center plate typography (no neon shadow!)
  const padded = String(item.id).padStart(2, '0');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = 'rgba(222, 204, 174, 0.72)';
  ctx.font = '400 13px "Cinzel", "Cormorant Garamond", serif';
  ctx.fillText(`PLATE  NO. ${padded}`, canvas.width / 2, canvas.height / 2 - 44);

  // Hairline horizontal rule
  ctx.strokeStyle = 'rgba(222, 204, 174, 0.32)';
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 22, canvas.height / 2 - 22);
  ctx.lineTo(canvas.width / 2 + 22, canvas.height / 2 - 22);
  ctx.stroke();

  ctx.fillStyle = 'rgba(246, 240, 230, 0.92)';
  ctx.font = '400 24px "Noto Serif SC", serif';
  ctx.fillText(item.title, canvas.width / 2, canvas.height / 2 + 8);

  ctx.fillStyle = 'rgba(222, 204, 174, 0.62)';
  ctx.font = 'italic 400 16px "Cormorant Garamond", serif';
  ctx.fillText(item.date, canvas.width / 2, canvas.height / 2 + 44);

  // Quiet darkroom archive footnote
  ctx.fillStyle = 'rgba(232, 224, 212, 0.42)';
  ctx.font = '300 12px "Noto Serif SC", sans-serif';
  ctx.fillText(
    `放置照片至 public/photos/${item.id}.jpg 即可冲印替换`,
    canvas.width / 2,
    canvas.height - 52
  );

  // Soft analog lens edge vignette
  const vig = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    canvas.width * 0.25,
    canvas.width / 2,
    canvas.height / 2,
    canvas.width * 0.68
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(8, 10, 16, 0.46)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const dataUrl = canvas.toDataURL('image/png');
  cache.set(item.id, dataUrl);
  return dataUrl;
}
