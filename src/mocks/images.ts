/**
 * Mock images exported from Figma. In production these will be remote URLs from the API.
 * `require()` returns a numeric asset id that <Image source> and expo-image accept.
 * We keep them in a map so mock data can refer to them by key.
 */
export const mockImages = {
  programHealth: require('@assets/images/mock/program-health.png'),
  programWater: require('@assets/images/mock/program-water.png'),
  programTrees: require('@assets/images/mock/program-trees.png'),
  programBooks: require('@assets/images/mock/program-books.png'),
  logoGates: require('@assets/images/mock/logo-gates.png'),
  logoHopeSpring: require('@assets/images/mock/logo-hopespring.png'),
  logoGreenheart: require('@assets/images/mock/logo-greenheart.png'),
  logoIvoluntia: require('@assets/images/onboarding/logo.png'),
  avatarUser: require('@assets/images/mock/avatar-user.png'),
  avatar1: require('@assets/images/mock/avatar-1.png'),
  avatar2: require('@assets/images/mock/avatar-2.png'),
  avatar3: require('@assets/images/mock/avatar-3.png'),
} as const;

export type MockImageKey = keyof typeof mockImages;

/** Mock data stores image refs as "mock:<key>" strings so the model types stay `string` (URLs). */
export const mockImageUri = (key: MockImageKey) => `mock:${key}`;
