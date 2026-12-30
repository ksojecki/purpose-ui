## ADDED Requirements

### Requirement: MarkdownEditor edits plain Markdown strings

`MarkdownEditor` SHALL edit plain Markdown strings in controlled (`value` and `onChange`) and uncontrolled (`defaultValue`) modes. Typing or applying a toolbar action SHALL update the text and call `onChange` with the next Markdown string.

#### Scenario: Controlled editing

- **WHEN** `MarkdownEditor` is rendered with `value="Hello"` and `onChange` and the user types `" world"`
- **THEN** `onChange` is called with `"Hello world"`

#### Scenario: Uncontrolled editing

- **WHEN** `MarkdownEditor` is rendered with `defaultValue="Draft"` and the user edits the text
- **THEN** the editor shows the updated text without requiring a `value` prop

### Requirement: MarkdownEditor provides a formatting toolbar and keyboard shortcuts

`MarkdownEditor` SHALL provide a toolbar with actions for heading, bold, italic, link, inline code, code block, bullet list, numbered list, and blockquote. Activating an action SHALL wrap the current selection or insert syntax at the cursor. Pressing `Ctrl`/`Cmd` + `B` (bold), `I` (italic), or `K` (link) while writing SHALL apply the matching format without running during IME composition, and edits SHALL keep browser undo and redo working where supported.

#### Scenario: Wrap selected text with bold

- **WHEN** the user selects `"important"` in the text area and activates the bold action or presses `Ctrl+B`
- **THEN** the value updates to `"**important**"`

#### Scenario: Ignore shortcut during IME composition

- **WHEN** an input method is composing text and `Ctrl+B` is pressed
- **THEN** the editor does not insert bold syntax

#### Scenario: Disabled or readOnly prevents formatting

- **WHEN** `disabled` or `readOnly` is set
- **THEN** toolbar actions and formatting shortcuts do not modify the value

### Requirement: MarkdownEditor switches between Write, Preview, and Split modes

`MarkdownEditor` SHALL let the user switch between Write and Preview modes, and SHALL offer a side-by-side Split mode on wide screens unless `allowSplit` is `false`. Preview SHALL render the Markdown inside `Prose` using the built-in sanitising renderer by default, or `renderPreview` when provided. When the value is blank, Preview SHALL show the empty-preview text.

#### Scenario: Switch to Preview

- **WHEN** the value is `"# Title\n\n**Bold**"` and the user chooses Preview
- **THEN** the editor renders a level-1 heading `"Title"` and bold `"Bold"` inside `Prose`

#### Scenario: Custom preview renderer

- **WHEN** `renderPreview` is passed and the user switches to Preview
- **THEN** the editor renders the result of `renderPreview(value)` inside the preview pane

#### Scenario: Empty preview state

- **WHEN** the value is empty or whitespace and the user switches to Preview
- **THEN** the preview pane shows the `emptyPreview` label

### Requirement: MarkdownEditor integrates with Field and exposes translatable labels

`MarkdownEditor` SHALL support `label`, `hint`, `error`, `disabled`, `readOnly`, `placeholder`, `id`, `name`, `rows`, `controlSize`, and `fullWidth` matching `Textarea`, wiring `aria-describedby` and `aria-invalid` on the `<textarea>`. Every visible and accessible UI string SHALL be overridable through `labels?: Partial<MarkdownEditorLabels>` with English defaults and no i18n dependency.

#### Scenario: Labelled field with error

- **WHEN** `MarkdownEditor` is rendered with `label="Notes"`, `hint="Markdown supported"`, and `error="Required"`
- **THEN** the text area is named `"Notes"`, marked `aria-invalid="true"`, and described by both the hint and error

#### Scenario: Custom labels

- **WHEN** `labels` overrides `write`, `preview`, and `bold`
- **THEN** the mode switcher and toolbar button use those strings instead of the English defaults

### Requirement: MarkdownEditor toolbar is keyboard operable and touch friendly

The formatting toolbar SHALL have `role="toolbar"`, a single Tab stop using roving `tabIndex`, and `ArrowLeft`, `ArrowRight`, `Home`, and `End` navigation between buttons. Interactive controls in the header SHALL meet at least a 44px touch target at 375px width. `MarkdownEditor` SHALL render cleanly with `react-dom/server` without touching `window` or `document`.

#### Scenario: Roving tabindex in toolbar

- **WHEN** the user tabs to the toolbar and presses `ArrowRight`
- **THEN** focus moves to the next toolbar button and pressing `Tab` moves focus out of the toolbar to the next control

#### Scenario: Server-side rendering

- **WHEN** `MarkdownEditor` is rendered with `renderToStaticMarkup`
- **THEN** it returns HTML without throwing
