import sharp from 'sharp';

// Прибирає чорний фон, пов'язаний із краями зображення (flood fill), робить його прозорим
export async function cutoutBlack(file, threshold = 12) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  const isDark = (i) =>
    data[i * 4] <= threshold && data[i * 4 + 1] <= threshold && data[i * 4 + 2] <= threshold;

  const seen = new Uint8Array(width * height);
  const stack = [];
  const push = (x, y) => {
    const i = y * width + x;
    if (!seen[i] && isDark(i)) {
      seen[i] = 1;
      stack.push(i);
    }
  };

  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }

  while (stack.length) {
    const i = stack.pop();
    const x = i % width;
    const y = (i - x) / width;
    if (x > 0) push(x - 1, y);
    if (x < width - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < height - 1) push(x, y + 1);
  }

  for (let i = 0; i < seen.length; i++) {
    if (seen[i]) data[i * 4 + 3] = 0;
  }

  return sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();
}
