export const MAX_INLINE_FILE_BYTES = 150_000; // 150 KB (stored directly in D1 as data URL)
export const MAX_NON_IMAGE_BYTES = 1_000_000; // 1 MB

export function uploadDecision(file: {
  type: string;
  size: number;
}): 'compress' | 'inline' | 'meta' | 'reject' {
  if (file.type.startsWith('image/')) {
    return 'compress';
  }
  if (file.size <= MAX_INLINE_FILE_BYTES) {
    return 'inline';
  }
  if (file.size > MAX_NON_IMAGE_BYTES) {
    return 'reject';
  }
  return 'meta';
}
