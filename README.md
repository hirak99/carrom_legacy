# Carrom

**[▶ Play in browser](https://hirak99.github.io/carrom_legacy/)**

**Works on desktop and phones.** Desktop keeps the original keyboard and mouse controls. Phones and tablets get a [touch layout](#on-a-phone-or-tablet).

I wrote this carrom game in 2001 using Visual C++ 6.0 and MFC, under the name *Arnab’s Factory*. About 25 years later, I used an AI coding assistant to port it to JavaScript and HTML Canvas. The idea was to play the old game again, right down to the yellow striker and the way you flick the mouse to take a shot.

**To play offline**, download or clone this repository, then open `index.html` in a desktop browser. No installation or server is required.

![Carrom in Firefox, with the pieces arranged for the opening break](docs/carrom.png)

## Take your first shot

1. Press **T** to see where the pieces will go.
2. Hold **S** and move the mouse to position the striker along the baseline.
3. Hold **A** and move sideways to aim at the centre of the rack.
4. Hold **V** and move up to increase power or down to reduce it.
5. Press **Space** to take the shot. Press **R** afterward to watch it again.

For the original **flick control**, hold **D**, pull the mouse down, then flick it up past the tip of the arrow. The speed of that last movement determines the force of the shot. Release **D** before crossing the tip to cancel. You can play this way with tracking off.

Click the board to capture the mouse so you don’t run out of space at the edge of the window. **Esc** releases it.

## On a phone or tablet

1. Slide along the strip below the board, or drag the striker, to position it.
2. Drag anywhere else on the board to aim. Tap **Fine** for smaller adjustments.
3. Set **Power** and tap **Shoot**.

Before the break, tap **Rotate rack** and drag sideways to turn the pieces; tap it again to go back to aiming. Afterward the same button replays the last shot. After a fine, drag a returned piece to move it. The flick control is desktop only.

To try this layout with a mouse, add `?touch` to the address.

## Playing with friends

Four players share one computer. Players 1 and 3 play white, and players 2 and 4 play black. Pocket your colour or the red piece to keep your turn. Otherwise the board rotates 90° for the next player. Pocketing the striker costs you a piece if you have one to return, or two if you also pocketed your own colour and have enough to return.

The original Windows setup dialog offered computer opponents and a two-player option, but neither was connected to the game logic. The port keeps the four-player rules as written. There’s no automatic winner or end screen. Press **F2** to start over or change player names.

| Other controls | Action |
| --- | --- |
| **R** before the break | Hold and move sideways to rotate the rack |
| **R** during a shot | Restart playback from the beginning |
| **,** / **.** | Halve or double replay speed, from ⅛× to 1× |
| **Z** | Skip to the end of a shot or replay |
| **Q** / **W** + mouse | Move the first or second piece returned after a fine |
| **1** through **9**, then **0** | Progressively reduce mouse sensitivity |
| **Backspace** | Reset mouse sensitivity |
| **F3** | Pause or resume |
| **Alt+Enter** | Toggle full screen |

## How the physics works

The game computes the whole shot **before the first frame plays**. That’s why you can see the paths of all 20 pieces before you strike, then watch the same collisions in slow motion.

The simulation chooses a time step small enough that the fastest piece moves at most one pixel. When it detects an overlap, it backs up and halves the step to narrow down the instant of contact. It then resolves the collision and saves a checkpoint. Between checkpoints, pieces coast to a stop under constant friction.

The original [derivation in PHYSICS.TXT](original/PHYSICS.TXT) explains how two pieces exchange momentum along the line joining their centres. The port keeps the original masses, friction values and coefficient of restitution (0.95). Floating-point rounding and mouse sampling can differ from the Windows version.

## Explore the source

The [original Windows project](original/) sits alongside the browser version. The Visual C++ workspace is [Carrom.dsw](original/Carrom.dsw). The browser still uses the original [icon](res/Carrom.ico) and [collision sound](res/Collide.wav).

| Component | Visual C++ | Browser |
| --- | --- | --- |
| Physics, checkpoints and trajectories | [Board.cpp](original/Board.cpp) | [board.js](board.js) |
| Turns, fines and aiming | [Game.cpp](original/Game.cpp) | [game.js](game.js) |
| Board drawing | [Board.cpp](original/Board.cpp) | [renderer.js](renderer.js) |
| Mouse, keyboard, touch and playback | [MainFrm.cpp](original/MainFrm.cpp) | [main.js](main.js) |

To run the [regression tests](test.cjs) with a recent version of Node.js:

```sh
node --test test.cjs
```

## License

This project is licensed under the [MIT License](LICENSE).

© 2001–2026 Arnab Bose.
