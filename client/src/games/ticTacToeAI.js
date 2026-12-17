import { checkWinner, checkDraw } from "./ticTacToeLogic";

/**
 * Minimax AI for Tic-Tac-Toe
 * Supports: Easy (random), Medium (mixed), Hard (unbeatable minimax)
 */

export const getTicTacToeAIMove = (board, aiPlayer, difficulty = "hard") => {
  const humanPlayer = aiPlayer === "X" ? "O" : "X";
  const emptyIndices = getEmptyIndices(board);

  if (emptyIndices.length === 0) return -1;

  // 1. Easy Mode: Random legal move
  if (difficulty === "easy") {
    const randomIndex = Math.floor(Math.random() * emptyIndices.length);
    return emptyIndices[randomIndex];
  }

  // 2. Medium Mode: 60% optimal move, 40% random move
  if (difficulty === "medium") {
    if (Math.random() < 0.4) {
      const randomIndex = Math.floor(Math.random() * emptyIndices.length);
      return emptyIndices[randomIndex];
    }
  }

  // 3. Hard Mode (Minimax - Unbeatable)
  let bestScore = -Infinity;
  let bestMove = emptyIndices[0];

  for (const index of emptyIndices) {
    const tempBoard = [...board];
    tempBoard[index] = aiPlayer;
    const score = minimax(tempBoard, 0, false, aiPlayer, humanPlayer);
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  }

  return bestMove;
};

const getEmptyIndices = (board) => {
  const indices = [];
  board.forEach((cell, idx) => {
    if (cell === null) indices.push(idx);
  });
  return indices;
};

const minimax = (board, depth, isMaximizing, aiPlayer, humanPlayer) => {
  const winResult = checkWinner(board);

  if (winResult) {
    if (winResult.winner === aiPlayer) return 10 - depth;
    if (winResult.winner === humanPlayer) return depth - 10;
  }

  if (checkDraw(board, winResult)) {
    return 0;
  }

  const emptyIndices = getEmptyIndices(board);

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const index of emptyIndices) {
      board[index] = aiPlayer;
      const evaluation = minimax(
        board,
        depth + 1,
        false,
        aiPlayer,
        humanPlayer,
      );
      board[index] = null;
      maxEval = Math.max(maxEval, evaluation);
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const index of emptyIndices) {
      board[index] = humanPlayer;
      const evaluation = minimax(board, depth + 1, true, aiPlayer, humanPlayer);
      board[index] = null;
      minEval = Math.min(minEval, evaluation);
    }
    return minEval;
  }
};
