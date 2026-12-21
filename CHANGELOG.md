# Changelog

All notable changes to this package. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [semver](https://semver.org/).

## [2.1.1] - 2026-12-21

### Fixed

- Read HTML excerpts in one forward pass and discard unfinished comments and raw element bodies.
- Resolve CommonJS imports to CommonJS declarations in TypeScript node16 and node18 modes.

## [2.1.0] - 2026-11-27

### Added

- A "Framework integrations" guide with React, Vue, Svelte, Astro and plain HTML/CDN usage.

### Changed

- `data-string-fit` keeps the full text in the DOM, in a visually hidden `<span>`, and draws the shortened text in an `aria-hidden` `<span>` while truncated, so screen readers, find-in-page and copying see the whole text. The element holds these two child spans only while truncated; `destroy()` restores the original nodes.
- Documentation and examples set `aria-live="off"` on the live character count and show how to announce only `near` and `over` from `string:count`.
- The documented copy-button CSS now also shows the failure ("Copy failed" for `data-string-copy-state="error"`), and the docs point to the `string:copy` event for announcing the result.

## [2.0.1] - 2026-11-17

### Fixed

- `data-string-copy` and `copy()` fall back to copying a hidden selection when the Clipboard API is missing (plain HTTP, restrictive iframes) or refuses, and give focus back to the button. `error` now means that no copy succeeded.

## [2.0.0] - 2026-11-15

### Changed

- **Breaking:** the browser bundle defines `window.Strings` instead of `window.SamlineString`, so the global carries the package's own name like every other @samline package (`window.String` is JavaScript's built-in constructor). In pages that load the CDN script, replace `SamlineString` with `Strings`, for example `Strings.auto()` and `Strings.controller`. ESM and CommonJS imports are unchanged.

## [1.5.0] - 2026-11-15

### Added

- `count` / `autoCount` and `data-string-count`: characters (graphemes) or words in a field, the remaining count from `maxlength` or `max`, a `{count}`/`{max}`/`{remaining}` template, `ok`/`near`/`over` states and a `string:count` event.
- `fit` / `autoFit` and `data-string-fit`: text cut in the middle (or at the end or start) to fit its box, fitted again on resize and when fonts load, with the full text in `title`.
- `copy` / `autoCopy` and `data-string-copy`: copy a field's or element's text to the clipboard, optionally converted with `data-string-copy-as`, with `copied`/`error` states and a `string:copy` event.
- `hashColor(text)` and `data-string-color` (`color` option): a stable `--string-color` per name for avatar backgrounds, dark enough for white text at 4.5:1 by default.
- The browser bundle starts every behavior; `SamlineString.auto()` takes per-behavior options under `search`, `count`, `fit` and `copy`.

## [1.4.0] - 2026-11-15

### Added

- `graphemes(text)`: user-perceived characters with `Intl.Segmenter` (code points as the fallback).
- `wordCount` and `readingTime`, with locale-aware word boundaries.
- `pluralize(count, forms, { locale, ordinal })` with `Intl.PluralRules`, a formatted `#` count and an explicit `zero` form.
- `template(text, values, { missing })` with nested paths and `{{ }}` for literal braces.
- `escapeHtml`, `unescapeHtml` and `stripTags`.
- `closest` `partial` option (on by default): compares the input with the start of each word of longer candidates, so `horchatta` finds `Horchata de arroz`.

### Fixed

- `truncate` and `initials` count graphemes instead of code points, so emoji sequences (👨‍👩‍👧, flags) and letters with combining accents are never split.
- `words` (and every case function) and `titleCase` keep combining accents inside their word: decomposed `é` no longer splits `élan` into two words.

## [1.3.0] - 2026-11-15

### Added

- `uniqueSlug(text, taken, options)`: the first free slug (`hola-3`), with the number kept inside `maxLength`; `taken` is a list, a `Set` or a function. `convert(text, 'slug', { taken })` uses it.
- Transliteration presets `CYRILLIC`, `GREEK` and `GERMAN` (plus `CHAR_MAPS`), and a `charMap` option for `slugify`, `removeAccents` and `convert`.
- `slugify` `preserve` option to keep characters such as `.` or `_`, and replacement pairs with regular expressions.
- `data-string-taken`, `data-string-transliterate` and `data-string-preserve` attributes. A slug field moves to a free slug on blur, not while the user types.

## [1.2.0] - 2026-11-15

### Added

- Search and comparison: `fold` (case, accents, full-width), `contains` (every query word, accent-insensitive), `highlight` (matching pieces of the original text, without HTML), `compareNatural` (numeric, locale-aware, accent-insensitive sorting), `distance`, `similarity` and `closest` for typo suggestions.
- `search(target, options)` and `autoSearch(options)` in `@samline/string/vanilla`: `data-string-search="#q"` filters a list as the user types, wraps matches in `<mark>`, shows a `data-string-search-empty` message, reports `data-string-search-state` and a `string:search` event, and restores the markup on `destroy()`.
- The browser bundle also starts `[data-string-search]` lists; `SamlineString.auto({ search })` takes search-only options.

## [1.1.0] - 2026-11-15

### Added

- HTML layer in `@samline/string/vanilla`: `string(target, options)` and `autoString(options)` convert any element with `data-string="<conversion>"` and restore the original markup on `destroy()`. Inputs and textareas convert while the user types (keeping a just-typed separator and the caret, skipping IME composition) and finalize on blur.
- `data-string-source`: a field or preview follows another one. A slug field follows the title until the user edits it and follows again when emptied; sources chain. State in `data-string-state` (`ready`, `following`, `edited`) and a bubbling `string:change` event.
- Every option as a `data-string-*` attribute, the locale taken from the closest `lang`, `title` on truncated text and an accessible label on initials.
- The browser bundle converts `[data-string]` on load and for elements added later; `data-manual` on the script tag waits for `SamlineString.auto()`.
- `convert(text, to, options)`, `CONVERSIONS` and `isConversion` to run any conversion by name.
- `pathCase` (`hello/world`) and `trainCase` (`Content-Type`).
- `truncate` `position` option: `'middle'` keeps both ends of file names and IDs, `'start'` keeps the ending.

### Changed

- The package moved from the `samline/utils` monorepo to its own repository, [samline/string](https://github.com/samline/string). Homepage, repository and documentation links point to the package's own site.

## [1.0.0] - 2026-11-13

### Added

- First release: case conversion (camel, Pascal, kebab, snake, dot, constant, title and sentence case, capitalize and uncapitalize), `slugify` with replacements, `maxLength` and a typing-friendly `trim: false`, `removeAccents` with transliteration, `truncate`, `initials` and the shared `words` splitter. ESM, CommonJS and a browser global (`window.SamlineString`).
