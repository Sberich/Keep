const MAX_SIDE = 1280;
const TARGET_MAX_BYTES = 300_000;

export async function compressImage(file: File): Promise<{ dataUrl: string; size: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.82, 0.68, 0.54, 0.42]) {
    const dataUrl = canvas.toDataURL('image/webp', quality);
    const bytes = Math.round((dataUrl.length * 3) / 4);
    if (bytes <= TARGET_MAX_BYTES || quality === 0.42) {
      return { dataUrl, size: bytes };
    }
  }

  const fallback = canvas.toDataURL('image/jpeg', 0.6);
  return { dataUrl: fallback, size: Math.round((fallback.length * 3) / 4) };
}
