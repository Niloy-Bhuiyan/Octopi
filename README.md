# Confidence X-Ray landing page

Use these files for the existing HighLevel AI Studio project's home route, `/`.

- Take the body of `index.html`, keeping the existing markup and classes. Use the supplied `app.css` styles on this route only so they do not affect checkout or intake.
- Run `landing.js` after the landing markup is mounted. The script contains the landing interactions and uses ordinary anchor links for checkout. If the project uses React routing, remove its listeners and observers when the home route unmounts.
- Serve the included images and fonts at `/media/`, or point those URLs to the same uploaded files. The exact glove and Next Play image is `media/next-play-baseball.webp`.
- Preserve the project's existing /checkout implementation and payment, questionnaire, and booking routes. All supplied checkout links target /checkout. The countdown is a preview countdown and its deadline is in index.html.
- Check at 390px and 1440px. The video placeholder is at the top of the hero, under the headline, the mobile checkout bar appears after the hero button leaves the top of the viewport, the six pressure areas are selectable, and primary buttons use the white square fill on hover.

For a local visual preview, run `python -m http.server 8991` from this directory and open http://localhost:8991/. Checkout links rely on the destination project's checkout route.
