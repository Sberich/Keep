const TARGET_MAX_BYTES = 300_000;
const HARD_MAX_BYTES = 380_000;
const MAX_SIDES = [1280, 960, 720];
const QUALITIES = [0.82, 0.68, 0.54, 0.42];

export async function compressImage(file: File): Promise<{ dataUrl: string; size: number }> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    let best: { dataUrl: string; size: number } | null = null;

    for (const maxSide of MAX_SIDES) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const mime of ['image/webp', 'image/jpeg'] as const) {
        for (const quality of QUALITIES) {
          const dataUrl = canvas.toDataURL(mime, quality);
          const size = Math.round((dataUrl.length * 3) / 4);
          if (!best || size < best.size) {
            best = { dataUrl, size };
          }
          if (size <= TARGET_MAX_BYTES) {
            return { dataUrl, size };
          }
        }
      }
    }

    if (best && best.size <= HARD_MAX_BYTES) {
      return best;
    }
    throw new Error('รูปภาพมีขนาดใหญ่เกินไปหลังบีบอัด กรุณาวางลิงก์รูปแทน');
  } finally {
    bitmap.close();
  }
}
