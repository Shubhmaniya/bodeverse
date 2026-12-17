// Tic Tac Toe game logic helper functions

export const WINNING_COMBINATIONS = [
  [0, 1, 2], // rows
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6], // columns
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8], // diagonals
  [2, 4, 6],
];

/**
 * Checks if there is a winner on the 3x3 board.
 * @param {Array} board - Array of 9 cells ('X', 'O', or null)
 * @returns {Object|null} - { winner: 'X' | 'O', line: number[] } or null
 */
export const checkWinner = (board) => {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        line: combo,
      };
    }
  }
  return null;
};

/**
 * Checks if the game ended in a draw.
 * @param {Array} board - Array of 9 cells
 * @param {Object|null} winner - Current winner object or null
 * @returns {boolean}
 */
export const checkDraw = (board, winner) => {
  if (winner) return false;
  return board.every((cell) => cell !== null);
};
