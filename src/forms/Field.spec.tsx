import { render, screen } from '@testing-library/react';
import { Field } from './Field';
import { Radio } from './Radio';

describe('Field', () => {
  it('names a group of radios by its legend when there is no controlId', () => {
    render(
      <Field hint="You can change it later." label="Plan">
        <Radio label="Free" name="plan" value="free" />
        <Radio label="Team" name="plan" value="team" />
        <Radio label="Business" name="plan" value="business" />
      </Field>,
    );

    const group = screen.getByRole('group', { name: 'Plan' });

    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(group.contains(screen.getByRole('radio', { name: 'Team' }))).toBe(true);
    expect(group.getAttribute('aria-describedby')).toBeTruthy();
  });

  it('labels the single control through the legend when controlId is set', () => {
    render(
      <Field controlId="sku" label="Product code">
        <input id="sku" />
      </Field>,
    );

    expect(screen.getByRole('textbox', { name: 'Product code' })).toBeTruthy();
  });

  it('drops bottom padding on the fieldset so adjacent buttons align with the control', () => {
    const { container } = render(
      <Field controlId="search" label="Search">
        <input id="search" />
      </Field>,
    );

    expect(container.querySelector('fieldset')?.className).toContain('pb-0');
  });
});
