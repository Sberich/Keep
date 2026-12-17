export const MAX_NON_IMAGE_BYTES = 1_000_000; // 1 MB

export function uploadDecision(file: {
  type: string;
  size: number;
}): 'compress' | 'meta' | 'reject' {
  if (file.type.startsWith('image/')) {
    return 'compress';
  }
  if (file.size > MAX_NON_IMAGE_BYTES) {
    return 'reject';
  }
  return 'meta';
}
