# Design

## Context

Tactile is a set of depth tokens (`tactileTokens.ts`) read by hooks in `theme.css`. Default never sets the Tactile-only tokens, and each hook falls back to the Default value, which keeps generated Default CSS the same. The hooks cover `.btn`, `.input`, `.select`, `.textarea`, the choice controls, `.card`, `.data-table-frame`, `.segmented-track`, `.modal-box` and `.paper-navbar`.

Everything else styles depth in its own class list: Section and PageHeader use `shadow-(--elevation-1)`, Dropdown and NavMenu add the `--surface-highlight` gradient while Popover and ComboboxList do not, and Drawer, BottomSheet, ConsentBanner, FloatingActionButton and Footer use Tailwind's fixed scale. The unlayered `.btn` shadow rule in `theme.css` beats the layered `shadow-lg` utility, so FloatingActionButton gets no lift, and `shadow` in `CARD_BASE_CLASS_NAME` loses to `.card` the same way.

## Goals / Non-Goals

**Goals:**

- Two shared classes in `theme.css`, one for framed panels and one for floating surfaces, used by every component of that kind.
- One documented rule for selected and current states, applied through existing ARIA attributes and daisyUI classes.
- No new theme token, theme config field or component prop.

**Non-Goals:**

- Alert (inline, tinted) and Badge stay flat in both styles.
- Tooltip keeps daisyUI's look: it is text on a tip, not a surface.
- Ghost and soft buttons stay flat at rest, as today.
- No change to colours, radii, spacing or motion durations.

## Decisions

### Shared surface classes instead of a new token

`.paper-panel` joins the existing `.card` rule in `theme.css`: hairline border, `base-100`, box radius and `--paper-shadow`. Framed Section, framed PageHeader and bordered Disclosure use it. DataTable keeps `--panel-shadow`, which draws the same edge as an inset hairline because the frame has no border.

`paper-overlay` is a Tailwind `@utility` in `theme.css`: the `--surface-highlight` gradient and `--elevation-3`. It is a utility so responsive variants work (NavMenu uses `max-md:paper-overlay` and `md:paper-overlay`), and component utilities next to it keep working. Components keep their own border, radius and padding utilities. `.modal-box` gets the same gradient in its existing rule. Toast takes `shadow-(--elevation-3)` without the gradient, which would lighten the top of a solid purpose fill.

Alternative: an `--overlay-shadow` token. `--elevation-3` already exists in both styles and every palette, so a new token would add a schema entry and an override with no case that needs it.

Alternative for panels: keep `--elevation-1` on framed Section and PageHeader in Default through a private fallback variable. That keeps two panel depths in Default, which is the inconsistency this change removes, so Default takes the Card shadow too and the changeset says so.

### Selected and current states

The rule in the spec maps to the physical model already in Tactile: a knob sits on a track and is raised, a pressed key is recessed, a marker is printed and flat.

- Already correct today: Switch knob, Radio dot, SegmentedControl option, pressed buttons, Navbar current link.
- Add `box-shadow: var(--recessed-shadow, revert-layer)` to `.menu li > :is(.menu-active, [aria-current])`. NavMenu links render through `MenuNavLink`, so the same rule covers them, inside and outside the navbar.
- Add `box-shadow: var(--choice-shadow, revert-layer)` to `.cally ::part(selected)`.
- Tabs and SideNav are left as they are.

Alternative: recess every selected state, SegmentedControl included. That flips a control that already reads well and goes against the switch and radio knobs next to it.

### Brand navbar

Add `paper-navbar` to `BRAND_HEADER_CLASS` and set `--navbar-bg`, `--navbar-content` and a new private `--navbar-border` on the element, so the paper navbar rules draw the primary bar with its darker edge. `.paper-navbar` reads `box-shadow: var(--navbar-shadow, revert-layer)`, so the brand bar's inset highlight utility still applies in Default and Tactile replaces it with the navbar shadow.

### FloatingActionButton

Add a `.floating-action` class in `theme.css`, unlayered and after the filled-action rule, that sets `--filled-shadow: inset 0 1px 0 var(--surface-highlight), var(--elevation-3)` at rest and on hover (`--surface-highlight` is transparent in Default, so Default gets the plain elevation), and keeps `--action-pressed-shadow` when pressed. Drop `shadow-lg` from the component.

### Range, Progress and Kbd

- daisyUI paints the Range fill and the thumb face with `box-shadow` on the thumb, inset shadows included, so a thumb `background-image` would never show. The thumb keeps daisyUI's look, which already follows `--depth`. The track takes `--recessed-shadow` on `::-webkit-slider-runnable-track` and `::-moz-range-track`.
- Progress takes `--recessed-shadow` on the element; the value bar keeps its colour.
- Kbd takes `var(--choice-shadow, revert-layer)`: a small raised cap in Tactile, daisyUI's bottom border alone in Default. It gets no gradient or hover, since it is not a control.

### Light recess

Change light `recessed-shadow` from `inset 0 1px 3px ink(0.15)` to `inset 0 1px 2px ink(0.22)`, keeping the lower lip. Fields and the small choice controls share the token, so both get checked in the screenshots. Dark stays as it is.

### Guard test

Add `src/depthTokens.spec.ts`, which reads every non-spec `.tsx` under `src/` and fails on the class names `shadow`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl` and `shadow-inner`, with their responsive and state prefixes. `shadow-none` and `shadow-(--token)` stay allowed.

## Risks / Trade-offs

- [Default changes visually for framed Section, PageHeader and Disclosure, FloatingActionButton, Drawer, BottomSheet, ConsentBanner, Toast, the ColorWheel handle and Footer] → List them in the changeset and capture Default before and after screenshots.
- [A deeper light recess makes inputs heavier] → Compare Input, Checkbox and Radio side by side in light before choosing the final alpha.
- [Consumers style `.menu-active` themselves] → The recess applies only through `--recessed-shadow`, so it shows only in Tactile, and an app's own `box-shadow` still wins.
