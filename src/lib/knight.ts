/**
 * The chess puzzle inside the Offbook Chess picture. Squares are numbered the way they are drawn in
 * ProjectArt.astro: from 0 at the top left, row by row.
 */

const COLUMNS = 4;
const ROWS = 3;

/** Where the pieces stand in the drawing. */
export const KNIGHT = 7;
export const PAWN = 5;

export const squares = Array.from({ length: COLUMNS * ROWS }, (_, square) => square);
export const columnOf = (square: number) => square % COLUMNS;
export const rowOf = (square: number) => Math.floor(square / COLUMNS);

/** The square in this column and row, or undefined when that is off the board. */
export const squareAt = (column: number, row: number) =>
  column >= 0 && column < COLUMNS && row >= 0 && row < ROWS ? row * COLUMNS + column : undefined;

/** The name chess players use. The bottom left square is a1. */
export const nameOf = (square: number) => 'abcd'[columnOf(square)]! + (ROWS - rowOf(square));

/** Two squares one way and one to the side: only then do the two distances multiply to 2. */
export const isKnightMove = (from: number, to: number) =>
  Math.abs((columnOf(from) - columnOf(to)) * (rowOf(from) - rowOf(to))) === 2;

/** Tries every route one move at a time, so the first one to arrive is the shortest. */
export function fewestMoves(from: number, to: number): number {
  const seen = new Set([from]);
  let reached = [from];
  for (let moves = 0; reached.length > 0; moves++) {
    if (reached.includes(to)) return moves;
    reached = squares.filter((square) => !seen.has(square) && reached.some((other) => isKnightMove(other, square)));
    for (const square of reached) seen.add(square);
  }
  return Infinity;
}
