# Dastan Karbuzov · TSIS #01 Portfolio

A personal KBTU portfolio in English, Kazakh and Russian. The centerpiece is a procedural Canvas2D sphere that can rotate automatically, be dragged or be turned with the arrow keys. The rotation button and system reduced-motion preference control both the sphere and its orbiting point.

## Preview

Open `site/index.html` in a browser. The preview works without an Internet connection. For HTTP testing, run `python3 -m http.server 8000 --directory site` and open `http://localhost:8000`.

## Edit

- `source/profile.mjs` holds public biography, projects, experience and contact links.
- `source/content.mjs` holds translated interface text and page metadata.
- `source/build.mjs` renders the three HTML routes.
- `site/assets/` holds the shared stylesheet, sphere and navigation script, and original icon.
- `docs/` holds the requirements, design, editable Mermaid diagrams and asset information.

Run `node source/build.mjs` after editing the source or translations. No dependency installation is needed. Node is only used at build time.

## Hosting

For the assignment’s InfinityFree deployment, upload the contents of `site/` into the hosting account’s `htdocs` directory. Keep the `kk/`, `ru/` and `assets/` folders intact. Verify HTTPS, the three language URLs and section anchors on the public subdomain. The release is live at https://dastan-karbuzov.freedev.app/.

The browser script and visual assets were written for this project. There are no runtime dependencies, external fonts or copied photos. The student’s résumé supplied the public profile facts, GitHub and LinkedIn links. The website does not include the résumé, email address or phone number.

