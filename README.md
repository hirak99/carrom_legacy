# Carrom — browser port

Open **index.html** in a modern desktop browser. No server, build step or network connection needed. The board starts ready for a break. Use **F2** to change names or restart.

## First shot

Press **T** to see the predicted paths. Hold **S** and move the mouse to position the yellow striker. Hold **A** and move sideways to aim up the board. Hold **V** and move up to increase power. Press **Space** to play exactly the tracked shot.

For the original flick control, hold **D**, move down to draw back, then flick up past the tip of the arrow. The speed comes from the last five mouse samples within 100 ms. Release D before crossing the tip to cancel. This works without tracking.

Click the board for continuous relative mouse movement (Esc releases it). Without capture, lift the control key to reposition the mouse. **Help** lists all controls.

| Key | Action |
| --- | --- |
| R | Hold and move horizontally to rotate the opening rack. After the break, replay the last shot or restart the current one. |
| Z | Skip to end of shot or replay |
| Comma / period | Halve / double replay speed, from ⅛× to 1×; also changes current playback |
| Q / W | Hold and move the first / second piece returned after a fine |
| 1–9, 0 | Successively finer mouse sensitivity; Backspace resets |
| F2 / F3 | Start game / pause or resume |
| Alt+Enter | Toggle full screen |

## What was ported

- `board.js` follows `Board.cpp`: 400-unit board, 20 pieces, constant deceleration, restitution 0.95, one-pixel maximum steps and rollback with step halving near contact. `Shot` keeps the initial state, impact checkpoints and final state. Tracking and replay use the same simulation, independent of display frame rate.
- `game.js` follows `Game.cpp` and `CRule1`. Four human seats alternate white and black. Pocket your colour or red to keep the turn; otherwise the board rotates 90°. A pocketed striker returns a piece if available, or two when you also pocket your colour. Red is returned first if pocketed with the striker.
- `renderer.js` draws the original 640×480 play area in Canvas. `main.js` replaces the Windows event loop, cursor recentering and timer. The icon and collision WAV are from the original `res/` directory. The browser plays at most one impact sound per animation frame.

The original setup dialog advertised two-player and computer modes, but its selections were not wired into the game. This port implements the actual four-seat loop, not those placeholders. The original rules have no automatic winner or match end; use F2 to reset. The browser adds a turn indicator, help, a sensitivity reset and optional pointer capture. Canvas rasterization, mouse sampling and floating-point rounding can differ from the Windows version.

## Tests

With a recent Node.js, run `node --test test.cjs`. Node is not required to play.

Original game © Arnab Bose, September 2001 — Arnab’s Factory.
