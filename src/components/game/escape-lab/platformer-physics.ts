/** World-pixel movement values shared by the scene and route reachability checks. */
export const PLATFORMER_PHYSICS = {
  moveSpeed: 275,
  gravity: 1520,
  jumpVelocity: -565,
  doubleJumpVelocity: -525,
  springVelocity: -770,
  stompVelocity: -440,
} as const;
