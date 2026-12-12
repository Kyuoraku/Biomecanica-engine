export const ACTOR_COLORS = {
  a: 0x0e7a70,
  b: 0xcf5f26,
} as const;

export type ActorSlot = keyof typeof ACTOR_COLORS;
