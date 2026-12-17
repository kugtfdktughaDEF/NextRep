export const POSITION_AVATARS: Record<string, string> = {
  PG: '/src/assets/images/guard_avatar_1791995322429.jpg',
  SG: '/src/assets/images/guard_avatar_1791995322429.jpg',
  SF: '/src/assets/images/forward_avatar_1791995323787.jpg',
  PF: '/src/assets/images/forward_avatar_1791995323787.jpg',
  C: '/src/assets/images/center_avatar_1791995323552.jpg'
};

export function getPositionAvatar(position?: string): string {
  if (!position) return POSITION_AVATARS.PG;
  return POSITION_AVATARS[position.toUpperCase()] || POSITION_AVATARS.PG;
}
