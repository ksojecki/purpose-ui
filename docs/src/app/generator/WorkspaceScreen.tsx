import { Avatar, Legend } from '@ksojecki/purpose-ui/data';
import { Alert, Badge, StepList, Tooltip } from '@ksojecki/purpose-ui/feedback';
import { DatePicker } from '@ksojecki/purpose-ui/forms';
import { Breadcrumbs, SideNav, SideNavLink, SideNavSection } from '@ksojecki/purpose-ui/navigation';
import { Heading } from '@ksojecki/purpose-ui/typography';
import { useId, useState } from 'react';
import { useLocation } from 'react-router';
import { RoleLabel } from './RoleLabel';

const PEOPLE = ['Ada Nowak', 'Jan Kowalski', 'Ola Wiśniewska'];

function WorkspaceNav({ scheme }: { scheme: string }) {
  const { pathname } = useLocation();
  return (
    <>
      {/* Inert: the links are samples; following one would leave the generator. */}
      <div inert>
        <RoleLabel token="primary-soft">
          <SideNav label={`${scheme} preview sections`} openLabel="Sections">
            <SideNavSection title="Project">
              <SideNavLink to={pathname}>Board</SideNavLink>
              <SideNavLink to="#files">Files</SideNavLink>
              <SideNavLink to="#people">People</SideNavLink>
            </SideNavSection>
          </SideNav>
        </RoleLabel>
      </div>
    </>
  );
}

/** Tag badges, a highlight and the team's avatars. */
function TeamRow() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <RoleLabel token="secondary-soft">
        <Badge purpose="tag" variant="soft">
          Design
        </Badge>
      </RoleLabel>
      <Badge purpose="tag" variant="soft">
        Content
      </Badge>
      <RoleLabel token="accent">
        <Badge purpose="highlight">New</Badge>
      </RoleLabel>
      <RoleLabel token="chart-n">
        <span className="flex -space-x-2 ps-2">
          {PEOPLE.map((name) => (
            <Avatar key={name} name={name} size="sm" />
          ))}
        </span>
      </RoleLabel>
    </div>
  );
}

/** A project workspace: side navigation, tags, avatars, steps, a date, a chart key, an alert and a tooltip. */
export function WorkspaceScreen({ scheme }: { scheme: string }) {
  const [due, setDue] = useState('2026-03-14');
  const id = useId();
  return (
    <div className="grid gap-4 p-4 @xl:grid-cols-[9rem_minmax(0,1fr)]">
      <WorkspaceNav scheme={scheme} />
      <div className="flex min-w-0 flex-col gap-4">
        <div inert>
          <Breadcrumbs items={[{ label: 'Projects', to: '#' }, { label: 'Website' }]} />
        </div>
        <Heading level={3}>Website refresh</Heading>
        <TeamRow />
        <div className="grid gap-4 @2xl:grid-cols-2">
          <RoleLabel token="accent-ink">
            <StepList
              items={[
                { label: 'Brief', status: 'done' },
                { label: 'Wireframes', status: 'active' },
                { label: 'Build', status: 'pending' },
              ]}
              label="Project steps"
            />
          </RoleLabel>
          <RoleLabel token="chart-1…6">
            <Legend
              items={[
                { label: 'Design', share: 40, value: '16 h' },
                { label: 'Content', share: 25, value: '10 h' },
                { label: 'Build', share: 35, value: '14 h' },
              ]}
              label="Hours by stream"
            />
          </RoleLabel>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <RoleLabel token="accent">
            <DatePicker
              id={`${id}-due`}
              locale="en-GB"
              nextLabel="Next month"
              onChange={setDue}
              previousLabel="Previous month"
              value={due}
            />
          </RoleLabel>
          <RoleLabel token="neutral">
            <Tooltip text="Shared with 3 people">
              <span className="text-sm underline decoration-dotted" tabIndex={0}>
                Shared
              </span>
            </Tooltip>
          </RoleLabel>
        </div>
        <Alert purpose="info" variant="soft">
          Previews use the generated tokens only; the site keeps its palette.
        </Alert>
      </div>
    </div>
  );
}
