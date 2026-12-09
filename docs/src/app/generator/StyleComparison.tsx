import { Button, FloatingActionButton, IconButton } from '@ksojecki/purpose-ui/actions';
import { DataTable } from '@ksojecki/purpose-ui/data';
import { Progress } from '@ksojecki/purpose-ui/feedback';
import {
  Checkbox,
  Input,
  Radio,
  Range,
  SegmentedControl,
  Select,
  Switch,
} from '@ksojecki/purpose-ui/forms';
import { TbPlus, TbSettings } from '@ksojecki/purpose-ui/icons';
import { Card, Navbar, PageHeader, ScreenOnly, Section } from '@ksojecki/purpose-ui/layout';
import { Dropdown, Menu, MenuButton, MenuItem } from '@ksojecki/purpose-ui/navigation';
import { ModalWindow, type ModalWindowApi } from '@ksojecki/purpose-ui/overlays';
import {
  defaultThemeConfig,
  generateTheme,
  type Scheme,
} from '@ksojecki/purpose-ui/theme-generator';
import { Heading, Kbd } from '@ksojecki/purpose-ui/typography';
import { useId, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { previewStyle } from './generatorConfig';

const styles = [
  { label: 'Default', theme: generateTheme(defaultThemeConfig) },
  { label: 'Tactile', theme: generateTheme({ ...defaultThemeConfig, style: 'tactile' }) },
];
const schemes = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];
const views = [
  { value: 'all', label: 'All' },
  { value: 'mine', label: 'Mine' },
];
const rows = [
  { id: 1, title: 'Update the guide', status: 'In progress' },
  { id: 2, title: 'Review the samples', status: 'Ready' },
  { id: 3, title: 'Draft the release notes', status: 'Draft' },
];

interface Filters {
  view: string;
  showDrafts: boolean;
  newestFirst: boolean;
}

function ProjectFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  const statusId = useId();
  const sortName = useId();
  return (
    <Card>
      <div className="flex flex-col gap-3">
        <Input className="w-36" controlSize="sm" label="Search" placeholder="Find a task" />
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold" htmlFor={statusId}>
            Status
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <Select controlSize="sm" fullWidth={false} id={statusId}>
              <option>Any status</option>
              <option>Ready</option>
            </Select>
            <SegmentedControl
              label="Tasks to show"
              onChange={(view) => onChange({ ...filters, view })}
              options={views}
              size="sm"
              value={filters.view}
            />
            <Switch defaultChecked label="Assigned" />
          </div>
        </div>
        <Checkbox
          checked={filters.showDrafts}
          controlSize="sm"
          label="Include drafts"
          onChange={(event) => onChange({ ...filters, showDrafts: event.target.checked })}
        />
        <fieldset className="flex flex-wrap gap-3">
          <legend className="text-xs font-semibold">Sort order</legend>
          <Radio
            checked={filters.newestFirst}
            controlSize="sm"
            label="Newest"
            name={sortName}
            onChange={() => onChange({ ...filters, newestFirst: true })}
            value="newest"
          />
          <Radio
            checked={!filters.newestFirst}
            controlSize="sm"
            label="Oldest"
            name={sortName}
            onChange={() => onChange({ ...filters, newestFirst: false })}
            value="oldest"
          />
        </fieldset>
      </div>
    </Card>
  );
}

function ProjectProgress({ onQuickAdd }: { onQuickAdd: () => void }) {
  const [effort, setEffort] = useState(60);
  return (
    <Section title="This week">
      <div className="flex flex-wrap items-start gap-4">
        <Menu className="w-36" size="sm">
          <MenuItem active>
            <MenuButton aria-current="true">Overview</MenuButton>
          </MenuItem>
          <MenuItem>
            <MenuButton>Releases</MenuButton>
          </MenuItem>
        </Menu>
        <div className="flex min-w-40 grow flex-col gap-3">
          <Progress label="Tasks done" value={45} />
          <Range
            label="Planned effort"
            max={100}
            min={0}
            onChange={setEffort}
            size="sm"
            value={effort}
          />
          <p className="text-xs">
            In the task dialog, <Kbd size="sm">Esc</Kbd> closes without saving.
          </p>
        </div>
      </div>
      <FloatingActionButton
        className="static! self-end"
        icon={<TbPlus />}
        label="Quick add"
        onClick={onQuickAdd}
      />
    </Section>
  );
}

function ProjectSettings() {
  return (
    <Dropdown
      align="end"
      trigger={<TbSettings aria-hidden />}
      triggerLabel="Settings"
      triggerSize="sm"
      triggerSquare
    >
      <div className="p-2">Project settings</div>
    </Dropdown>
  );
}

function ProjectScreen() {
  const { pathname } = useLocation();
  const dialog = useRef<ModalWindowApi>(null);
  const [filters, setFilters] = useState<Filters>({
    view: 'all',
    showDrafts: false,
    newestFirst: true,
  });
  const visibleRows = rows.filter((row) => {
    return (
      (filters.showDrafts || row.status !== 'Draft') && (filters.view === 'all' || row.id === 1)
    );
  });
  if (!filters.newestFirst) {
    visibleRows.reverse();
  }

  return (
    <>
      <Navbar
        brandLabel="Studio"
        brandTo="#theme-styles"
        end={<ProjectSettings />}
        items={[
          { label: 'Work', to: pathname },
          { label: 'Team', onClick: () => undefined },
        ]}
      />
      <div className="flex flex-col gap-4 p-4">
        <PageHeader
          actions={
            <Button onClick={() => dialog.current?.show()} purpose="save">
              New task
            </Button>
          }
          appearance="plain"
          title="Projects"
        />
        <ProjectFilters filters={filters} onChange={setFilters} />
        <ProjectProgress onQuickAdd={() => dialog.current?.show()} />
        <DataTable
          columns={[
            { key: 'title', header: 'Task' },
            { key: 'status', header: 'Status' },
          ]}
          label="Project tasks"
          rows={visibleRows}
        />
        <div className="flex flex-wrap items-center gap-2">
          <IconButton
            emphasis="high"
            label="Add a task"
            onClick={() => dialog.current?.show()}
            purpose="create"
            size="sm"
          />
          <Button disabled purpose="save" size="sm">
            Archived
          </Button>
        </div>
      </div>
      <ModalWindow
        actions={
          <Button onClick={() => dialog.current?.close()} purpose="save">
            Save task
          </Button>
        }
        api={dialog}
        size="sm"
        title="New task"
      >
        <Input label="Task name" placeholder="Write a title" />
      </ModalWindow>
    </>
  );
}

export function StyleComparison() {
  const [scheme, setScheme] = useState<Scheme>('light');
  return (
    <div className="flex flex-col items-start gap-4">
      <ScreenOnly>
        <SegmentedControl
          label="Comparison scheme"
          onChange={(value) => setScheme(value === 'dark' ? 'dark' : 'light')}
          options={schemes}
          size="sm"
          value={scheme}
        />
      </ScreenOnly>
      <div className="grid w-full gap-4 xl:grid-cols-2">
        {styles.map(({ label, theme }) => (
          <section aria-label={label} className="flex min-w-0 flex-col gap-2" key={label}>
            <Heading level={3}>{label}</Heading>
            <div
              className="overflow-hidden rounded-box border border-(--hairline) bg-base-100 text-base-content print:grayscale"
              style={previewStyle(theme[scheme], scheme)}
            >
              <ProjectScreen />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
