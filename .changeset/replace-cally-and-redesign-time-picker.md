---
'@ksojecki/purpose-ui': minor
---

Drop the `cally` dependency by backing `DatePicker` with `Calendar` in a native popover, deriving the default first day of the week from `Intl.Locale`, and painting selected calendar days and time cells with `.purpose-picker-selected` (accent fill and Tactile raised shadow). Redesign `TimePicker` as a single-panel 6x4 hour grid and 6x2 minute grid with `min`, `minuteStep`, and roving-tabindex keyboard navigation.
