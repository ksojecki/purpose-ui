import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ReactRouterProvider } from '../react-router/ReactRouterProvider';
import { ACTION_PURPOSES, type ActionPurpose } from '../internal/purpose';
import { Link } from '../navigation/Link';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { TbPlus } from 'react-icons/tb';

const TONE_AND_VARIANT_CLASS =
  /^btn-(default|primary|secondary|accent|ghost|neutral|info|success|warning|error|soft|outline)$/;

function styleClasses(element: HTMLElement) {
  return new Set([...element.classList].filter((name) => TONE_AND_VARIANT_CLASS.test(name)));
}

const purposes = Object.keys(ACTION_PURPOSES) as ActionPurpose[];

describe('action purpose mapping', () => {
  it.each(purposes)('renders %s the same on Button, IconButton and Link asButton', (purpose) => {
    render(
      <ReactRouterProvider>
        <MemoryRouter>
          <Button purpose={purpose}>Button</Button>
          <IconButton icon={<TbPlus />} label="Icon" purpose={purpose} />
          <Link asButton purpose={purpose} to="/somewhere">
            Link
          </Link>
        </MemoryRouter>
      </ReactRouterProvider>,
    );

    const expected = styleClasses(screen.getByRole('button', { name: 'Button' }));
    const { tone, variant } = ACTION_PURPOSES[purpose];
    const variantClasses = variant === 'solid' ? [] : [`btn-${variant}`];
    expect(expected).toEqual(new Set([`btn-${tone}`, ...variantClasses]));
    expect(styleClasses(screen.getByRole('button', { name: 'Icon' }))).toEqual(expected);
    expect(styleClasses(screen.getByRole('link', { name: 'Link' }))).toEqual(expected);
  });

  it('does not give any purpose but delete a status colour', () => {
    const statusTones = ['info', 'success', 'warning', 'error'];
    const withStatusTone = purposes.filter((purpose) =>
      statusTones.includes(ACTION_PURPOSES[purpose].tone),
    );

    expect(withStatusTone).toEqual(['delete']);
  });
});
