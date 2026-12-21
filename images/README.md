# Images Folder

This folder is for locally stored image assets.

## Current setup
All images are loaded from **Unsplash CDN** directly in `index.html` using
`https://images.unsplash.com/photo-{id}?w=…&q=…` URLs.
No local image files are required to run the site.

## To replace an image with a local file
1. Place the file here (e.g. `hero.jpg`).
2. In `index.html`, change the `src` attribute of the target `<img>` from
   the Unsplash URL to `images/hero.jpg`.

## Image slots (by section)

| Section          | Variable name in HTML  | Recommended size |
|------------------|------------------------|------------------|
| Hero             | `#heroImg`             | 1920 × 1080 px   |
| Our Story        | story image            | 900 × 1200 px    |
| Menu — Mains ×4  | menu-card images       | 800 × 600 px     |
| Chef's Specials  | specials images ×3     | 900 × 700 px     |
| Chef portrait    | chef image             | 900 × 1100 px    |
| Experience ×5    | exp-panel images       | 1200 × 800 px    |
| Gallery ×9       | g-item images          | 900 × 700 px     |
| Reservations bg  | res-bg image           | 1800 × 1000 px   |

## Naming convention
Use lowercase, hyphen-separated names: `hero-dining-room.jpg`, `chef-portrait.jpg`.
Prefer `.webp` for best compression at equal quality.
