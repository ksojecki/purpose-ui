## ADDED Requirements

### Requirement: Leaving toasts play an exit

A toast that hides or is dismissed SHALL play its exit animation before the provider removes it. While it leaves it SHALL be inert, hidden from assistive technology and not counted toward `max`. With no running animation, such as under reduced motion, it SHALL be removed at once.

#### Scenario: Exit animation

- **WHEN** the user dismisses a toast while its exit animation runs
- **THEN** the toast stays, hidden from assistive technology and not focusable, until the animation ends, and then it is removed

#### Scenario: Reduced motion

- **WHEN** the user prefers reduced motion and dismisses a toast
- **THEN** the toast is removed in the same frame

### Requirement: Toast region stacks above page content

`ToastRegion` SHALL sit at `z-index` 1100, above positioned page content and below the ConsentBanner at 1200.

#### Scenario: Toast over a code block

- **WHEN** a toast shows over a positioned element in the page
- **THEN** the toast is drawn on top and receives the pointer
