import { useEffect, useState } from 'react';
import { Alert } from '@ksojecki/purpose-ui/feedback';
import { Link } from '@ksojecki/purpose-ui/navigation';
import { isNewerVersion } from './isNewerVersion';

export interface PreviewNoticeProps {
  stableUrl: string;
  version: string;
}

/** Shown on every page of the dev docs. */
export function PreviewNotice({ stableUrl, version }: PreviewNoticeProps) {
  return (
    <Alert announce={false} className="justify-center rounded-none" purpose="info" variant="soft">
      <span>
        You are reading the docs for the unreleased next version, {version}.{' '}
        <Link to={stableUrl}>Read the stable docs</Link>
      </span>
    </Alert>
  );
}

export interface NextVersionLinkProps {
  currentVersion: string;
  /** Path of the next docs, such as `/ui/next/`; its `version.json` is fetched in the browser. */
  nextBase: string;
}

/** Links stable pages to the dev docs while those describe a newer version. */
export function NextVersionLink({ currentVersion, nextBase }: NextVersionLinkProps) {
  const [nextUrl, setNextUrl] = useState<string>();
  useEffect(() => {
    const controller = new AbortController();
    async function findNextDocs() {
      const response = await fetch(`${nextBase}version.json`, { signal: controller.signal });
      const data = response.ok ? ((await response.json()) as { version?: unknown }) : null;
      const version = data?.version;
      if (typeof version === 'string' && isNewerVersion(version, currentVersion)) {
        setNextUrl(new URL(nextBase, window.location.href).href);
      }
    }
    findNextDocs().catch(() => undefined);
    return () => {
      controller.abort();
    };
  }, [currentVersion, nextBase]);
  return nextUrl === undefined ? null : (
    <Link
      asButton
      onClick={(event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        // The next docs are a separate app below this router's basename, so load them as a document.
        event.preventDefault();
        window.location.assign(nextUrl);
      }}
      size="xs"
      to={nextUrl}
    >
      Next version
    </Link>
  );
}
