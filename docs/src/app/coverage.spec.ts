import { componentPages } from './content/manifest';
import { documentedComponents, componentDoc } from './props/propsData';

/** Exported components of the installed package with no docs page listing them. */
export function undocumented(pages: { components: string[]; group: string }[]) {
  return documentedComponents.filter(
    (name) =>
      !pages.some(
        (page) => page.group === componentDoc(name).subpath && page.components.includes(name),
      ),
  );
}

describe('docs coverage', () => {
  it('documents every component the installed purpose-ui exports', () => {
    expect(undocumented(componentPages)).toEqual([]);
  });

  it('fails when a page is removed', () => {
    const withoutButton = componentPages.filter((page) => page.id !== 'button');
    expect(undocumented(withoutButton)).toEqual(expect.arrayContaining(['Button']));
  });

  it('lists only components that the page group exports', () => {
    const unknown = componentPages.flatMap((page) =>
      page.components
        .filter(
          (name) =>
            !documentedComponents.includes(name) || componentDoc(name).subpath !== page.group,
        )
        .map((name) => `${page.id}: ${name}`),
    );
    expect(unknown).toEqual([]);
  });
});
