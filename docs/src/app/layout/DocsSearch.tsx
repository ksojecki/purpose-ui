import { IconButton } from '@ksojecki/purpose-ui/actions';
import { Combobox, type ComboboxOption } from '@ksojecki/purpose-ui/forms';
import { TbSearch, TbX } from 'react-icons/tb';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { componentPages, guides } from '../content/manifest';
import { componentDoc, documentedComponents } from '../props/propsData';
import { buildSearchIndex, searchPages, withPageText, type SearchResult } from './searchPages';

/** Prop names of a documented component; a name without a props table contributes nothing. */
function propNamesOf(component: string): string[] {
  if (!documentedComponents.includes(component)) {
    return [];
  }
  return componentDoc(component).props.map((prop) => prop.name);
}

const SEARCH_ENTRIES = buildSearchIndex(guides, componentPages, propNamesOf);

// Below `md` the field is hidden until the toggle opens it over the bar.
const COLLAPSED_CLASS_NAME = 'hidden items-center gap-2 md:flex md:w-48 lg:w-72';
const EXPANDED_CLASS_NAME =
  'absolute inset-0 z-20 flex items-center gap-2 bg-(--navbar-bg) px-4 md:static md:w-48 md:bg-transparent md:px-0 lg:w-72';

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  return (
    target.matches('input, textarea, select') ||
    target.closest('[contenteditable]:not([contenteditable="false"])') !== null
  );
}

/** `/` focuses the field unless the user is typing; Ctrl or Cmd with K always does. Keys pressed in an open dialog never do, since the field is behind it. */
function isSearchShortcut(event: KeyboardEvent) {
  if (event.defaultPrevented) {
    return false;
  }
  if (event.target instanceof Element && event.target.closest('dialog[open]') !== null) {
    return false;
  }
  if (event.metaKey || event.ctrlKey) {
    return event.key.toLowerCase() === 'k';
  }
  return event.key === '/' && !isEditableTarget(event.target);
}

/** Text-only matches share one "Page text" heading, so they sit apart from title and group matches. */
function toOption(entry: SearchResult): ComboboxOption {
  return {
    description: entry.groupLabel,
    group: entry.matchedText ? 'Page text' : undefined,
    label: entry.title,
    value: entry.path,
  };
}

/**
 * Open state of the field and the focus moves around it: the shortcuts and the toggle open it,
 * and closing it can return focus to the toggle while the toggle is still visible.
 */
function useSearchOpening() {
  const [expanded, setExpanded] = useState(false);
  const [focusRequests, setFocusRequests] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleSlotRef = useRef<HTMLDivElement>(null);

  const open = useCallback(() => {
    setExpanded(true);
    setFocusRequests((count) => count + 1);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isSearchShortcut(event)) {
        event.preventDefault();
        open();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  // Runs after the render that shows the field, so a collapsed field can take focus.
  useEffect(() => {
    if (focusRequests > 0) {
      inputRef.current?.focus();
    }
  }, [focusRequests]);

  /** `returnFocus` moves focus to the toggle first. A hidden toggle (desktop) takes no focus, so the field keeps it. */
  const collapse = useCallback((returnFocus: boolean) => {
    if (returnFocus) {
      toggleSlotRef.current?.querySelector('button')?.focus();
    }
    setExpanded(false);
  }, []);

  return { collapse, expanded, inputRef, open, toggleSlotRef };
}

/**
 * Header search for the docs, built from the library `Combobox`. Titles and groups match at once;
 * the page text loads on the first focus. Picking a match opens the page and clears the field.
 * Below `md` a button opens the field over the bar.
 */
export function DocsSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [searchEntries, setSearchEntries] = useState(SEARCH_ENTRIES);
  const textRequested = useRef(false);
  const { collapse, expanded, inputRef, open, toggleSlotRef } = useSearchOpening();
  const results = searchPages(query, searchEntries);

  function loadPageText() {
    if (textRequested.current) {
      return;
    }
    textRequested.current = true;
    void import('virtual:search-index').then(
      ({ default: pageTexts }) => setSearchEntries(withPageText(SEARCH_ENTRIES, pageTexts)),
      // A failed chunk load leaves title search working and retries on the next focus.
      () => {
        textRequested.current = false;
      },
    );
  }

  function choose(option: ComboboxOption) {
    setQuery('');
    collapse(true);
    navigate(option.value);
  }

  return (
    <>
      <div className="md:hidden" ref={toggleSlotRef}>
        <IconButton
          icon={<TbSearch aria-hidden="true" className="size-5" />}
          label="Search docs"
          onClick={open}
          size="sm"
        />
      </div>
      <div
        className={expanded ? EXPANDED_CLASS_NAME : COLLAPSED_CLASS_NAME}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            collapse(false);
          }
        }}
      >
        <Combobox
          aria-keyshortcuts="/ Control+K Meta+K"
          aria-label="Search docs"
          controlSize="sm"
          emptyText="No results"
          inputValue={query}
          onFocus={loadPageText}
          onInputChange={setQuery}
          onKeyDown={(event) => {
            // Escape ends an IME composition first; the combobox keeps that Escape too.
            if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
              collapse(true);
            }
          }}
          onSelect={choose}
          onSubmit={() => {
            const first = results[0];
            if (first) {
              choose(toOption(first));
            }
          }}
          options={results.map(toOption)}
          placeholder="Search docs"
          ref={inputRef}
        />
        <IconButton
          className="md:hidden"
          icon={<TbX aria-hidden="true" className="size-5" />}
          label="Close search"
          onClick={() => collapse(true)}
          size="sm"
        />
      </div>
    </>
  );
}
