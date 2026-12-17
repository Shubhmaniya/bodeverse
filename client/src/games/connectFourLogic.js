// Connect Four game logic helper functions

export const ROWS = 6;
export const COLS = 7;

/**
 * Creates an empty 6x7 board grid.
 * @returns {Array<Array<string|null>>}
 */
export const createInitialBoard = () => {
  return Array(ROWS)
    .fill(null)
    .map(() => Array(COLS).fill(null));
};

/**
 * Finds the lowest available row index in a given column.
 * @param {Array<Array<string|null>>} board
 * @param {number} col
 * @returns {number} row index (0-5) or -1 if column is full
 */
export const findLowestEmptyRow = (board, col) => {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (!board[row][col]) {
      return row;
    }
  }
  return -1;
};

/**
 * Checks the entire board for 4 in a row.
 * @param {Array<Array<string|null>>} board
 * @returns {Object|null} { winner: 'Red' | 'Yellow', winningCells: [[r, c], ...] } or null
 */
export const checkWinner = (board) => {
  // 1. Check Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const player = board[r][c];
      if (
        player &&
        player === board[r][c + 1] &&
        player === board[r][c + 2] &&
        player === board[r][c + 3]
      ) {
        return {
          winner: player,
          winningCells: [
            [r, c],
            [r, c + 1],
            [r, c + 2],
            [r, c + 3],
          ],
        };
      }
    }
  }

  // 2. Check Vertical
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c < COLS; c++) {
      const player = board[r][c];
      if (
        player &&
        player === board[r + 1][c] &&
        player === board[r + 2][c] &&
        player === board[r + 3][c]
      ) {
        return {
          winner: player,
          winningCells: [
            [r, c],
            [r + 1, c],
            [r + 2, c],
            [r + 3, c],
          ],
        };
      }
    }
  }

  // 3. Check Diagonal (top-left to bottom-right \)
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const player = board[r][c];
      if (
        player &&
        player === board[r + 1][c + 1] &&
        player === board[r + 2][c + 2] &&
        player === board[r + 3][c + 3]
      ) {
        return {
          winner: player,
          winningCells: [
            [r, c],
            [r + 1, c + 1],
            [r + 2, c + 2],
            [r + 3, c + 3],
          ],
        };
      }
    }
  }

  // 4. Check Diagonal (bottom-left to top-right /)
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const player = board[r][c];
      if (
        player &&
        player === board[r - 1][c + 1] &&
        player === board[r - 2][c + 2] &&
        player === board[r - 3][c + 3]
      ) {
        return {
          winner: player,
          winningCells: [
            [r, c],
            [r - 1, c + 1],
            [r - 2, c + 2],
            [r - 3, c + 3],
          ],
        };
      }
    }
  }

  return null;
};

/**
 * Checks if the board is completely full without any winner.
 * @param {Array<Array<string|null>>} board
 * @param {Object|null} winner
 * @returns {boolean}
 */
export const checkDraw = (board, winner) => {
  if (winner) return false;
  return board[0].every((cell) => cell !== null);
};
