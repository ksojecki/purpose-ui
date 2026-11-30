## Context

daisyUI 5 ships `avatar` and `avatar-placeholder` classes, and `react-icons/tb` is already a dependency. The `data` group holds display components (`Metric`, `Table`, `DataTable`). The library has no image-loading state anywhere yet.

## Goals / Non-Goals

**Goals:**

- One component that covers the photo, initials and icon cases, so consumers never branch on whether a photo exists.

**Non-Goals:**

- Uploading, cropping or resizing images. The consumer (web-platform) owns that.
- Avatar groups, status dots and square shapes. Add them when a consumer needs them.

## Decisions

- **API:** `Avatar({ name, src?, size = 'md', decorative = false, className })`, a `span` root. `name` is required because it drives both the initials and the accessible name. Alternative considered: separate `alt` and `initials` props. Rejected because the consumer would have to compute initials and keep them in step with the name.
- **Markup:** the root is `span.avatar` with `role="img"` and `aria-label={name}`. The inner `img` has `alt=""` and the initials are `aria-hidden`, so a screen reader announces one image whichever case renders. `decorative`, or a `name` with no letters, swaps the role and label for `aria-hidden="true"`, so there is never an unnamed image.
- **Fallback state:** `useState` tracks the `src` that failed, so a new `src` retries without the consumer remounting the component. The image is hidden until `onLoad` fires, so no broken-image marker flashes.
- **Initials:** split `name` on whitespace and keep words that contain a letter (`\p{L}`). Take the first letter of the first word, and of the last word when there are two or more, then uppercase each with `toLocaleUpperCase` and keep the original letter when the result is longer than one character (`ß` → `SS`). Logic lives in `src/internal/initials.ts` with its own test.
- **Colours:** use `bg-neutral text-neutral-content`, the theme's neutral pair, which every palette already defines with readable contrast. Alternative considered: a colour hashed from the name. Rejected because it needs fixed colours outside the theme.
- **Sizes:** literal Tailwind classes per size (`size-6`, `size-8`, `size-10`, `size-16`, `size-24`) with matching text sizes, written as static strings so the Tailwind scanner picks them up. This follows `Badge` and `Card`.
- **Icon:** `TbUser` from `react-icons/tb`, sized at 60% of the frame.

## Risks / Trade-offs

- [`neutral` looks heavy next to soft UI] → Check it in the budget, generic, roadsign and traffic palettes, light and dark, during the docs check. If it does not fit, switch to `bg-base-300 text-base-content` before release.
- [Cached images may fire `load` before React attaches the handler] → On mount, check `img.complete && img.naturalWidth > 0`.
