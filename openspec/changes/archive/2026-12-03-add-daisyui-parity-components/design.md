# Design

## Context

Components wrap daisyUI classes and expose semantic `purpose` props (`src/internal/purpose.ts`). Related behaviour already exists that the new work must reuse rather than copy:

- `Field` renders a `<fieldset>` with a legend when no `controlId` is passed.
- `Popover` and `useControlledPopover` handle open state, outside click and Escape. `NativeDialog` and `ModalWindow` wrap `<dialog>`.
- `BottomSheet` is a collapsible docked panel, not an overlay.
- `SegmentedControl` is a bordered single-select group built from `Button`.
- `DatePicker` uses a dropdown with native inputs and has no month grid.
- `Badge` has `purpose` and `size` but is a text label, not a dot.

See proposal.md for motivation and scope.

## Goals / Non-Goals

**Goals:**

- One component per daisyUI pattern, named without the daisyUI vocabulary where Purpose UI already has a term (`FloatingActionButton`, `FilterGroup`).
- Keyboard and screen reader behaviour specified per component and tested.
- Unboxed by default; frame only where the box carries meaning.

**Non-Goals:**

- Decorative daisyUI items 13 to 21 (Chat, Countdown, Diff, Mask, Mockup, Stack, Swap, hover effects, text rotate).
- Animated page transitions, virtualised carousels, date range selection.
- Replacing `DatePicker`; `Calendar` only adds a visible month grid beside it.

## Decisions

**Placement.** Drawer in `overlays`, Timeline in `data`, Rating, FilterGroup and Calendar in `forms`, Status in `feedback`, FloatingActionButton in `actions`, Dock in `navigation`, Indicator, Carousel and Hero in `layout`. This follows the existing group for each behaviour. A new `ui-layout` spec holds the layout group.

**Drawer on native `<dialog>`.** It reuses `NativeDialog` so focus trap, Escape and inert background come from the platform. Props: `open`, `onOpenChange`, `side` (`start` | `end`), `title`. Alternative: daisyUI's checkbox-toggle drawer. Rejected because it has no focus management and no accessible name.

**Fieldset is not a new component.** `Field` without `controlId` is already a fieldset with legend. A second component would duplicate it. Alternative: export `Fieldset` as an alias. Rejected to keep one way to do it.

**Rating as a radio group.** Native radios named per instance give arrow-key navigation and form submission for free. Props: `value`, `onValueChange`, `max` (default 5), `label`, `readOnly`. Read-only mode renders an `img` role with a text value, such as "4 out of 5". Half stars are a non-goal.

**FilterGroup versus SegmentedControl.** SegmentedControl always has one selection. FilterGroup allows none and shows a reset control, which matches daisyUI's filter. It shares option typing with SegmentedControl instead of extending it, so SegmentedControl keeps simple props.

**Calendar from first principles.** A `role="grid"` month view with roving tabindex and arrow, Home, End, PageUp and PageDown keys, using `Intl.DateTimeFormat` for month and weekday names. Props: `value`, `onValueChange`, `month`, `onMonthChange`, `min`, `max`, `locale`. Values are ISO `YYYY-MM-DD` strings, matching `DatePicker`. Alternative: wrap daisyUI's cally web component. Rejected: a custom element needs a polyfill story and has weaker React and test support.

**Status as a dot plus text alternative.** A decorative dot is hidden from assistive technology unless `label` is given, in which case it renders `role="img"` with that name. Colour is never the only signal in docs examples.

**Indicator and Carousel.** Indicator wraps a child and pins `content` to a corner via `placement`. Carousel is a scroll-snap list with previous and next buttons and `role="region"` with `aria-roledescription="carousel"`. Autoplay is out of scope.

**Hero.** An unboxed section with `title`, `children` and optional `media`. Its `appearance` is `plain` by default, with `filled` as the opt-in background, per the repository's layout rule.

**FloatingActionButton.** A fixed-position `IconButton` wrapper with a required `label`; no speed-dial in this change.

**Colour.** Components with colour use `purpose` mapped through existing helpers. No fixed colours; each docs example is checked in light and dark in every palette.

## Risks / Trade-offs

- Calendar is the largest piece and the likeliest to be incomplete for accessibility → build it last, test the keyboard map first.
- Twelve components in one change make a large pull request → land them as separate commits per component and review per group.
- `FilterGroup` and `SegmentedControl` overlap in purpose → the docs page for each states when to pick the other.
- Hero and Carousel lean towards marketing layouts → keep them generic and free of app-specific copy or behaviour.

## Open Questions

- Whether `Calendar` should later replace the popup in `DatePicker`. Not needed to ship this change.
