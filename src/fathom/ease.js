// The shelf's ease table (packages/fathom/film/film.js), copied so the stage carries no film code.
export const EASE = {
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  inOut: (t) => t * t * (3 - 2 * t),
};
