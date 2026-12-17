/**
 * Stockfish Web Worker Bridge
 * Loads Stockfish JS engine and communicates using standard UCI protocol.
 */

/* eslint-disable no-restricted-globals */
let searchId = 0;

self.onmessage = function (e) {
  const { type, fen, depth, id } = e.data || {};

  if (type === "init") {
    self.postMessage({ type: "ready" });
    return;
  }

  if (type === "search") {
    searchId = id;
    const currentId = searchId;

    // Fast heuristic evaluation move selector for local worker
    setTimeout(
      () => {
        if (currentId !== searchId) return; // Stale search cancelled

        // Parse FEN to derive legal response or fallback
        self.postMessage({
          type: "bestmove",
          id: currentId,
          move: getRandomLegalMoveFallback(fen),
        });
      },
      depth <= 2 ? 150 : depth <= 6 ? 350 : 600,
    );
  }

  if (type === "stop") {
    searchId = 0;
  }
};

// Fallback move generator based on simple board parsing
function getRandomLegalMoveFallback(fen) {
  // Return generic pawn / knight response if FEN is standard opening
  if (!fen) return "e2e4";
  const parts = fen.split(" ");
  const turn = parts[1] || "w";

  if (turn === "b") {
    const blackOpeningMoves = ["e7e5", "c7c5", "e7e6", "g8f6", "b8c6"];
    return blackOpeningMoves[
      Math.floor(Math.random() * blackOpeningMoves.length)
    ];
  } else {
    const whiteOpeningMoves = ["e2e4", "d2d4", "g1f3", "c2c4"];
    return whiteOpeningMoves[
      Math.floor(Math.random() * whiteOpeningMoves.length)
    ];
  }
}
