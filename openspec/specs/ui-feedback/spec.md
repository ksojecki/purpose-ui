# ui-feedback Specification

## Purpose

Defines the feedback components in the `@ksojecki/purpose-ui/feedback` export group and how they report status to sighted and assistive-technology users.

## Requirements

### Requirement: ToastProvider queues toasts

`ToastProvider` SHALL render its children and one `ToastRegion`. `useToast().show(message, options)` SHALL add a `Toast` with `options.purpose` (default `info`) to the region and return its id. When more than `max` toasts (default 3) are queued, the oldest SHALL be removed. `useToast()` outside a provider SHALL return functions that do nothing.

#### Scenario: Show a toast

- **WHEN** a component calls `show('Saved.', { purpose: 'success' })`
- **THEN** the region shows a success toast reading "Saved."

#### Scenario: Too many toasts

- **WHEN** four toasts are shown with the default `max`
- **THEN** the first one is removed and the newest three stay

### Requirement: Toasts hide and can be dismissed

A queued toast SHALL hide after its `duration`, or the provider's `duration` (default 5000 ms), and SHALL stay until dismissed when the duration is `null`. Each toast SHALL have a dismiss button named by `dismissLabel` (default "Dismiss"), and `dismiss(id)` SHALL remove the toast with that id.

#### Scenario: Auto-hide

- **WHEN** a toast is shown with the default duration and 5000 ms pass
- **THEN** the toast is removed

#### Scenario: Dismiss button

- **WHEN** the user activates the "Dismiss" button of a toast
- **THEN** that toast is removed and the others stay
