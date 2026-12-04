# open-slide — Agent Guide

You are authoring **slides** in this repo. Every slide is arbitrary React code that you write.

## Hard rules

- Put your slide under `slides/<kebab-case-id>/`.
- The entry is `slides/<id>/index.tsx`.
- Put slide-specific images/videos/fonts under `slides/<id>/assets/`. For assets reused across decks or themes (logos, avatars), use the global `assets/` folder and import via `@assets/...`.
- Do **not** touch `package.json`, `open-slide.config.ts`, or other slides.
- Do not add dependencies. Use only `react` and standard web APIs.

## Which skill to use

- **Drafting a new deck** — use the `create-slide` skill. It walks through scoping questions, structure, and hand-off.
- **Applying inspector comments** (`@slide-comment` markers in a page) — use the `apply-comments` skill.
- **Creating or extracting a theme** — use the `create-theme` skill. Themes live as markdown under `themes/<id>.md` and are read by `create-slide` before authoring.
- **Resolving "this page" / "this element"** — when the user references the current slide or selection without naming it, consult the `current-slide` skill. It reads the dev server's `node_modules/.open-slide/current.json` to find which slide, page, and inspector-picked element they mean.
- **Writing a speech script / speaker notes** — use the framework's built-in feature: the `notes` export in the slide's `index.tsx`, index-aligned with the page array and shown in the presenter view. See the **Speaker notes** section of the `slide-authoring` skill. Never deliver a script as a markdown or text file.
- **Any other slide edit** — read the `slide-authoring` skill before writing. It is the technical reference for everything inside `slides/<id>/`: file contract, the 1920×1080 canvas, type scale, palette, layout, assets, self-review checklist, and anti-patterns. `create-slide` and `apply-comments` both defer to it for the *how*.

Keep this file short: hard rules only. All deeper guidance lives in the skills above.

## Updating skills

The skills above are managed by `@open-slide/core`. Do not edit them in place. To pull the latest versions:

```
pnpm up @open-slide/core
pnpm sync:skills
```

`pnpm dev` will also detect drift on startup and offer to sync. `pnpm sync:skills --dry-run` (via `pnpm exec open-slide sync:skills --dry-run`) previews changes without writing.

## Kit dùng chung của khoá học (`kit/`)

Khác với mặc định của open-slide, workspace này có `kit/` (ngoài `slides/`) chứa bộ thành phần, cảnh minh hoạ SVG và CSS dùng chung cho mọi deck của khoá System Design. Deck vẫn là `slides/<id>/index.tsx` + `assets/`, nhưng **import kit bằng `../../kit`** thay vì tự viết lại thành phần/phong cách. Đọc `docs/slide-guide.md` ở gốc repo (phong cách, API kit, quy ước, quy trình) và xem deck mẫu `slides/kit-demo/` trước khi viết. Không sửa `kit/` khi chỉ làm một deck; muốn đổi giao diện chung thì sửa kit rồi chụp lại các deck.

## Taste-skill

Dự án có plugin `taste-skill` (skill `design-taste-frontend`, khai báo ở `.claude/settings.json` ở gốc repo). Đó là skill thiết kế **website**: với slide chỉ lấy nguyên tắc và các tham chiếu về sơ đồ, chuyển động, nền, bố cục (xem mục "Taste-skill" trong `docs/slide-guide.md` ở gốc repo để biết phần nào dùng, phần nào không). Không dùng quy trình trang web của nó (`starter.html`, `gate.mjs`).
