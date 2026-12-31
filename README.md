# GLACIER APERTURE

A complete 2D HTML5 Canvas platformer built with vanilla HTML, CSS, and JavaScript—no external libraries or build steps required.

## Files

- `index.html` — Game shell, Canvas element, HUD, overlays, and touch controls.
- `style.css` — Responsive 16:9 viewport scaling, glacial UI theme, and overlay/HUD styling.
- `game.js` — Platformer engine, physics, 3 sectors, enemies, hazards, particles, and Web Audio SFX.
- `README.md` — Project documentation.

## Controls

| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or `←` / `→` |
| Jump / Double Jump | `W` / `Space` / `↑` |
| Aperture Dash | `Shift` / `K` |
| Pause / Resume | `P` / `Esc` |
| Mute / Unmute | `M` |

On touch-enabled devices, on-screen controls appear automatically during gameplay.

## Gameplay & Mechanics

- **Solid & Ice Platforms**: Ice shelves have low friction, preserving horizontal momentum.
- **Moving & Crumbling Platforms**: Moving platforms oscillate smoothly; crumbling platforms break shortly after landing and respawn after a brief delay.
- **Aperture Dash**: Grants a burst of horizontal speed with brief invulnerability and afterimage trails.
- **Cryo-Crystals & Extraction Portal**: Collect crystals for bonus score and reach the glowing Extraction Portal to advance through all 3 sectors.

## Running Locally

Open `index.html` directly in any modern web browser.
