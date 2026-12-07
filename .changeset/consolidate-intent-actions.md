---
'@ksojecki/purpose-ui': minor
---

Intent behaviour is now available as hooks, so a menu item or a dock entry can share, copy or download like the buttons do.

- `Button` takes `icon`. Write `icon` alone to use the purpose's default icon, the one `IconButton` shows, or pass an element.
- New hooks in `actions`: `useGoBack`, `usePrint`, `useShare`, `useCopy` and `useDownload`. `useShare`, `useCopy` and `useDownload` return `liveRegion`, which announces the result; render it once.
- `CopyButton` takes `iconOnly`, `emphasis` and the button `size` scale. It stays icon-only by default; `iconOnly={false}` shows the label.
- Deprecated, removed in the next breaking release:
  - `CloseButton`: use `<IconButton label="Close" purpose="dismiss" />`.
  - `RetryButton`: use `<Button icon purpose="retry">Retry</Button>`.
  - `RefreshButton`: use `<Button icon={<TbRefresh />} purpose="utility">Refresh</Button>`.
  - `BackButton`: use `useGoBack` with `<Button icon purpose="back">`.
  - `PrintButton`: use `usePrint` with a `utility` `Button`.
  - `ShareButton`: use `useShare` with a `utility` `Button`.
- `ModalWindow`, `Drawer` and `ErrorState` no longer use the deprecated buttons. They look and behave as before.
