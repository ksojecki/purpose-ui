## ADDED Requirements

### Requirement: Shared stylesheet defines entry and exit motion

`theme.css` SHALL define `--motion-ease-exit` next to the existing duration tokens and `--motion-ease`, and the utilities `animate-fade-in`, `animate-slide-up`, `animate-scale-in`, `animate-pop-in`, `animate-toast-out`, `animate-drawer-start` and `animate-drawer-end`, each built from those tokens. Under `prefers-reduced-motion: reduce` every `animate-*` utility and every component transition listed below SHALL stop.

#### Scenario: Reduced motion

- **WHEN** the user prefers reduced motion and opens a Popover, a Drawer and a Combobox list
- **THEN** each appears in its final state without movement

### Requirement: Components animate their entry and exit

Popover, Dropdown and the desktop NavMenu panels SHALL fade and grow from 98% when they open and reverse when they close. The Combobox list SHALL pop in and close at once. The selected Tabs panel and the expanded BottomSheet body SHALL fade in each time they are shown. ConsentBanner SHALL slide up, ConfirmDeletePanel SHALL fade in, and CopyButton SHALL pop in its result icon.

#### Scenario: Tab switch

- **WHEN** the user selects another tab
- **THEN** its panel fades in

#### Scenario: Combobox choice

- **WHEN** the user chooses an option
- **THEN** the list is removed in the same frame
