import { ApiRepository } from './apiRepository';
import { LocalRepository } from './localRepository';
import type { Repository } from './repository';

export const isDemoMode = import.meta.env.VITE_DEMO === '1';

export function createRepository(): Repository {
  return isDemoMode ? new LocalRepository() : new ApiRepository();
}
