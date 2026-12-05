# coven-design

<img src="https://raw.githubusercontent.com/OpenCoven/.github/93d44fab673718401cf8374d1a579813c163db1b/profile/assets/readme-kit/craft.svg" width="100%" alt="" />

The shared visual foundation for **OpenCoven** surfaces: canonical design tokens, CSS foundations, component primitives, and agent guidance.

A coven works by shared craft — many familiars, one recognizable hand. `coven-design` is that shared hand: a durable surface language that keeps CastCodes, Coven, the harness cockpits, docs, and integration surfaces visually coherent while each app keeps its own behavior.

## Provenance

This design system is **our own, authored start-to-finish.** Its architecture was produced by running the `double-blind` skill (see `~/.coven/skills/double-blind/`) against a design system we found useful as a reference. The method deliberately isolates *what the reference does* (evidence) from *what we build* (synthesis), so `coven-design` inherits proven structure without inheriting another project's identity, tokens, or naming.

- Token prefix: `--cv-` (Coven)
- Component class prefix: `.cv-`
- Reference lineage and full evidence→synthesis trace live in `PROVENANCE.md`.

## Structure

```
src/
  tokens.css        canonical design tokens (radius, spacing, type, color, elevation, motion, layout)
  themes.css        light/dark and product themes
  typography.css    type ramp and text roles
  base.css          resets and element defaults
  components.css    framework-neutral primitives (sections, cards, actions, pills, controls)
  candidate/        additive, opt-in, not-yet-canonical primitives
  themes/           product-specific theme adapters
  compat/           transitional compatibility shims
```

## Install

Distributed through immutable Git tags, not npm:

```sh
bun add "git+https://github.com/OpenCoven/coven-design-system.git#v0.1.0"
```

## Import

```css
@import "@opencoven/coven-design-system";              /* complete contract */
@import "@opencoven/coven-design-system/tokens.css";   /* focused entry points */
@import "@opencoven/coven-design-system/typography.css";
@import "@opencoven/coven-design-system/components.css";
```

## Boundaries

`coven-design` supplies tokens, foundations, and framework-neutral primitives. It does **not** own:

- routes, data, persistence, or framework state
- product-specific layout or navigation
- font binaries, logos, or mascot artwork (consumers load licensed assets locally)

## Status

`v0.1.0` — seed scaffold. Token layer authored; theme/typography/base/component layers and the double-blind synthesis output land next. See `PROVENANCE.md` for the running trace.
