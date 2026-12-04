# Design

Keep the change inside `tactileTokens` and the existing CSS hooks. Default themes never set the depth tokens, so every new rule falls back to the current Default value.

- Dark rim: add `0 0 0 1px rgb(255 255 255 / 0.05)` to the dark `paper-shadow` and `panel-shadow`. Light keeps its values.
- Recessed: in dark, use a 2px inner shadow at higher opacity and a lower lip from `--surface-highlight`. Light keeps its values.
- Hover: register `action-hover-shadow` with the other depth tokens, reset it on `[data-theme]` like them, and use it for enabled filled actions on hover when they are not pressed. daisyUI already transitions `box-shadow` for 0.2s and the reduced-motion rule already shortens it, so add no new transition.
- Table frame: give `.data-table-frame` the box radius. In Default the frame has no background or shadow, so the radius changes nothing visible.
