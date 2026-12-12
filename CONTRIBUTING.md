# Contributing to DeckFlow

Thanks for your interest in making DeckFlow better.

## Ways to contribute

- **Bug reports & ideas:** open an issue with clear steps/repro or a concrete proposal.
- **Code improvements:** UI polish, bug fixes, new actions/widgets, docs.
- **Custom CSS themes:** share your theme (see below).

## Development

```bash
npm install
npm run dev
```

Before opening a PR:

```bash
npm run build
```

Please keep PRs focused and include a short description of what changed and why.

## Submit a custom CSS theme (Community Theme Gallery)

DeckFlow themes are powered by `--df-*` CSS tokens. The easiest way to create one:

1. Open DeckFlow → **Theme → Custom CSS**
2. Click **Download CSS template** (or start from a Gallery preset)
3. Tweak tokens (colors, surfaces, radius, fonts, borders)
4. Export/copy your CSS

To propose your theme for the built-in Gallery:

1. Fork the repo and create a branch
2. Add your preset to `src/lib/themeGallery.ts` (`THEME_GALLERY` array)
   - use a unique `id`
   - pick a clear `name` and short `description`
   - include 3 `swatches` (background, surface, accent)
   - provide complete `css` that overrides the `--df-*` tokens
3. Test it locally (`npm run dev`) and make sure it looks good in Deck + Edit mode
4. Run `npm run build`
5. Open a Pull Request with:
   - theme name
   - a screenshot
   - the CSS (or a note that it's in `themeGallery.ts`)

### Theme quality guidelines

- Keep contrast readable (text vs. background/surfaces).
- Prefer subtle borders and surfaces over heavy glows.
- Make accent color intentional (not random neon everywhere).
- Ensure buttons, modals, inputs, and the editor remain usable.
- Respect the token architecture (`--df-*`) so the theme applies consistently.

## License / attribution

By contributing, you agree that your contributions will be licensed under the repository's Apache-2.0 license.
Please keep attribution and the link to the original repository: https://github.com/silasnetwin/deckflow
