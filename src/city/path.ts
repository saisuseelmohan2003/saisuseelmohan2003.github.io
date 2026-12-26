// The camera: one resting view per stop, written separately for wide and tall screens.
// target x y z, azimuth, elevation (degrees), distance, sideways shift, vertical shift (parts of the screen).
import { BOARD_B, BOARD_C, HALL, PLAZA, centre } from './layout';
const h = centre(HALL);
const p = centre(PLAZA);
export const WIDE = [
  [4, 0, 0, -31, 25, 128, 0.16, 0.2],
  [h.x, 1.7, h.z + 0.2, -20, 19, 47, 0.25, 0.04],
  [p.x, 2, p.z, 14, 33, 92, 0.2, 0.03],
  [BOARD_B.x + 1, 0, BOARD_B.z, -14, 37, 134, 0.2, 0.0],
  [BOARD_C.x, 5.2, BOARD_C.z, 18, 10, 56, 0.21, 0.02],
  [46, 0, 8, -20, 34, 238, 0.1, 0.2],
];
export const TALL = [
  [4, 0, 4, -31, 30, 156, 0.0, 0.35],
  [h.x, 1.8, h.z + 0.4, 26, 26, 78, 0.0, -0.2],
  [p.x, 2, p.z, 12, 40, 120, 0.0, -0.2],
  [BOARD_B.x - 0.5, 0, BOARD_B.z, -3, 50, 262, 0.0, -0.245],
  [BOARD_C.x, 5.4, BOARD_C.z, 18, 10, 62, 0.0, -0.2],
  [38, 0, 8, -20, 46, 345, 0.0, 0.2],
];
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const HOLD = 0.24; // the camera rests this far on each side of a stop

export function pose(at: number, portrait: boolean, out: number[] = []) {
  const S = portrait ? TALL : WIDE;
  const s = Math.min(Math.max(at, 0), S.length - 1);
  const i = Math.min(Math.floor(s), S.length - 2);
  const f = s - i;
  const t = ease(Math.min(1, Math.max(0, (f - HOLD) / (1 - 2 * HOLD))));
  const [a, b] = [S[i], S[i + 1]];
  for (let k = 0; k < 8; k++) out[k] = a[k] + (b[k] - a[k]) * t;
  // Rise a little between two stops, and drift slowly while resting.
  const up = Math.sin(Math.PI * t);
  out[5] += up * 26;
  if (i < 3) out[4] += up * 7; // the jar is always seen from the side, so its amber layer shows
  if (portrait && i > 0 && i < 3) out[7] += up * 0.3; // phones: the next subject fills the space the words leave
  out[3] += (Math.sin(2 * Math.PI * s) * 14) / (2 * Math.PI); // no jump halfway between two stops
  return out;
}
