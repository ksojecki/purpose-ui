---
'@ksojecki/purpose-ui': minor
---

Drop the `cally` dependency by backing `DatePicker` with `Calendar` in a native popover, deriving the default first day of the week from `Intl.Locale`, and painting selected calendar days and time cells with `.purpose-picker-selected` (accent fill and Tactile raised shadow). Redesign `TimePicker` with side-by-side scrollable hour and minute columns, `min`, `minuteStep`, and roving-tabindex keyboard navigation. Add viewport-edge flip fallbacks to `Dropdown`.
