# Proposal

## Why

Three Tactile changes in a row (`unify-tactile-surfaces`, `tactile-range-knob`, `tactile-polish`) settled conventions that only live in their archived designs: how a Tactile-only shape is switched without touching Default, why `theme.css` must not copy daisyUI declarations, and how to check a visual change. The next change should find them in the specs, the agent guide and a skill.

## What Changes

- `ui-themes` gains a requirement that every Tactile-only shape is switched by a depth token and falls back to daisyUI's own declarations.
- A development skill, `tactile-style`, holds the rules and a script that captures docs elements in each palette, scheme and style, before and after an injected CSS file.
- `AGENTS.md`, `openspec/config.yaml`, the `purpose-ui-component` skill and `CONTRIBUTING.md` point to it and record the release-PR CI step.

No package code changes; no release.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ui-themes`: Tactile-only shapes fall back to daisyUI.

## Impact

Docs and agent instructions only.
