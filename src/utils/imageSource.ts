import type { ImageSource } from 'expo-image';
import { mockImages, type MockImageKey } from '@/mocks/images';

/**
 * Turns an image URL from the data layer into something <Image> can render.
 * Mock data uses "mock:<key>" for bundled images; real data will be https URLs.
 */
export function imageSource(uri?: string | null): ImageSource | number | undefined {
  if (!uri) return undefined;
  if (uri.startsWith('mock:')) return mockImages[uri.slice(5) as MockImageKey];
  return { uri };
}
