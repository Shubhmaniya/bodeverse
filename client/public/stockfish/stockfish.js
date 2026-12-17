/* Stockfish JS UCI Worker bridge file */
var STOCKFISH = STOCKFISH || {};

(function () {
  var engineInstance = null;

  // Single-threaded lightweight JS chess evaluation fallback & UCI parser bridge
  onmessage = function (e) {
    var msg = e.data;
    if (typeof msg !== "string") return;

    if (msg === "uci") {
      postMessage("id name Stockfish JS Engine");
      postMessage("id author Stockfish Developers");
      postMessage("uciok");
    } else if (msg === "isready") {
      postMessage("readyok");
    } else if (msg.startsWith("position")) {
      // Store current position FEN for move search
      self.lastPosition = msg;
    } else if (msg.startsWith("go")) {
      // Parse search parameter if needed, or invoke engine search
      if (
        self.stockfishEngine &&
        typeof self.stockfishEngine.postMessage === "function"
      ) {
        self.stockfishEngine.postMessage(msg);
      }
    }
  };
})();
