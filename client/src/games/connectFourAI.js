import {
  ROWS,
  COLS,
  findLowestEmptyRow,
  checkWinner,
} from "./connectFourLogic";

/**
 * Connect Four AI using Minimax with Alpha-Beta Pruning
 * & Heuristic Board Evaluation
 */

export const getConnectFourAIMove = (board, aiPlayer, difficulty = "hard") => {
  const humanPlayer = aiPlayer === "Red" ? "Yellow" : "Red";

  // Available column moves
  const validCols = getValidColumns(board);
  if (validCols.length === 0) return -1;

  // Easy: Random legal drop
  if (difficulty === "easy") {
    const rand = Math.floor(Math.random() * validCols.length);
    return validCols[rand];
  }

  // Medium: Depth 3
  // Hard: Depth 5 with Alpha-Beta
  const maxDepth = difficulty === "medium" ? 3 : 5;

  let bestScore = -Infinity;
  let bestCol = validCols[Math.floor(validCols.length / 2)];

  // Order columns from center outwards for optimal alpha-beta pruning
  const orderedCols = orderColumns(validCols);

  for (const col of orderedCols) {
    const row = findLowestEmptyRow(board, col);
    if (row === -1) continue;

    // Make move
    board[row][col] = aiPlayer;
    const score = minimax(
      board,
      maxDepth - 1,
      -Infinity,
      Infinity,
      false,
      aiPlayer,
      humanPlayer,
    );
    board[row][col] = null; // Undo move

    if (score > bestScore) {
      bestScore = score;
      bestCol = col;
    }
  }

  return bestCol;
};

const orderColumns = (validCols) => {
  const center = Math.floor(COLS / 2);
  return [...validCols].sort(
    (a, b) => Math.abs(a - center) - Math.abs(b - center),
  );
};

const getValidColumns = (board) => {
  const cols = [];
  for (let c = 0; c < COLS; c++) {
    if (board[0][c] === null) {
      cols.push(c);
    }
  }
  return cols;
};

const minimax = (
  board,
  depth,
  alpha,
  beta,
  isMaximizing,
  aiPlayer,
  humanPlayer,
) => {
  const winResult = checkWinner(board);
  if (winResult) {
    if (winResult.winner === aiPlayer) return 100000 + depth;
    if (winResult.winner === humanPlayer) return -100000 - depth;
  }

  const validCols = getValidColumns(board);
  if (validCols.length === 0 || depth === 0) {
    return evaluateBoard(board, aiPlayer, humanPlayer);
  }

  const orderedCols = orderColumns(validCols);

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const col of orderedCols) {
      const row = findLowestEmptyRow(board, col);
      if (row === -1) continue;

      board[row][col] = aiPlayer;
      const evalScore = minimax(
        board,
        depth - 1,
        alpha,
        beta,
        false,
        aiPlayer,
        humanPlayer,
      );
      board[row][col] = null;

      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const col of orderedCols) {
      const row = findLowestEmptyRow(board, col);
      if (row === -1) continue;

      board[row][col] = humanPlayer;
      const evalScore = minimax(
        board,
        depth - 1,
        alpha,
        beta,
        true,
        aiPlayer,
        humanPlayer,
      );
      board[row][col] = null;

      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
};

const evaluateBoard = (board, aiPlayer, humanPlayer) => {
  let score = 0;

  // Center column preference
  const centerCol = Math.floor(COLS / 2);
  let centerCount = 0;
  for (let r = 0; r < ROWS; r++) {
    if (board[r][centerCol] === aiPlayer) centerCount++;
  }
  score += centerCount * 6;

  // Evaluate windows of length 4
  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [
        board[r][c],
        board[r][c + 1],
        board[r][c + 2],
        board[r][c + 3],
      ];
      score += evaluateWindow(window, aiPlayer, humanPlayer);
    }
  }

  // Vertical
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c < COLS; c++) {
      const window = [
        board[r][c],
        board[r + 1][c],
        board[r + 2][c],
        board[r + 3][c],
      ];
      score += evaluateWindow(window, aiPlayer, humanPlayer);
    }
  }

  // Diagonal \
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [
        board[r][c],
        board[r + 1][c + 1],
        board[r + 2][c + 2],
        board[r + 3][c + 3],
      ];
      score += evaluateWindow(window, aiPlayer, humanPlayer);
    }
  }

  // Diagonal /
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const window = [
        board[r][c],
        board[r - 1][c + 1],
        board[r - 2][c + 2],
        board[r - 3][c + 3],
      ];
      score += evaluateWindow(window, aiPlayer, humanPlayer);
    }
  }

  return score;
};

const evaluateWindow = (window, aiPlayer, humanPlayer) => {
  let score = 0;
  let aiCount = 0;
  let humanCount = 0;
  let emptyCount = 0;

  for (const cell of window) {
    if (cell === aiPlayer) aiCount++;
    else if (cell === humanPlayer) humanCount++;
    else emptyCount++;
  }

  if (aiCount === 4) score += 5000;
  else if (aiCount === 3 && emptyCount === 1) score += 50;
  else if (aiCount === 2 && emptyCount === 2) score += 10;

  if (humanCount === 3 && emptyCount === 1) score -= 80;

  return score;
};
