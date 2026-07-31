# RWERS — Asset Drop Folder

Drop your finished files here and the site uses them automatically.
Recommended filenames match the components below; any name works
if you update the `src` prop on the corresponding component.

──────────────────────────────────────────────
HERO
──────────────────────────────────────────────
  hero-watch.jpg     ← The cinematic hero image (emerald + rose gold)
  hero-watch.webp    ← WebP preferred for performance
  hero-video.mp4     ← Reference video (loop, muted, autoplay)

  Used by:  src/components/Hero.jsx
  Set:      const HERO_IMAGE = '/assets/hero-watch.jpg'
            const HERO_VIDEO = '/assets/hero-video.mp4'

──────────────────────────────────────────────
PRODUCT IMAGES
──────────────────────────────────────────────
  etoile.jpg         ← Étoile piece
  aurore.jpg         ← Aurore piece
  minuit.jpg         ← Minuit piece
  bespoken.jpg       ← Bespoke commission

  Used by:  src/components/Showcase.jsx
            (drop into the `image` field of each PIECE)

──────────────────────────────────────────────
LIFESTYLE / STORY
──────────────────────────────────────────────
  atelier-1.jpg      ← The Geneva bench
  atelier-2.jpg      ← Stone-setting close-up
  atelier-3.jpg      ← Finished piece
  story-poster.mp4   ← Brand film (loops muted)

  Used by:  src/components/Story.jsx (optional new section)

──────────────────────────────────────────────
VIDEO BEST PRACTICE
──────────────────────────────────────────────
  • H.264 MP4, ≤ 6 MB for hero (looping)
  • 1920×1080 or 2560×1440, 24fps, ~6–10 s loop
  • Keep audio muted (browsers won't autoplay sound anyway)

──────────────────────────────────────────────
FREE FALLBACK
──────────────────────────────────────────────
  If a file is missing, the component shows a luxury placeholder
  with the diamond glyph + a "drop file into /public" hint.
  Zero broken images, even before assets arrive.
