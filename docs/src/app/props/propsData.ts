import props from '../../generated/props.json';

export interface PropDoc {
  default?: string;
  /** What to use instead, from the `@deprecated` tag. Empty when the tag has no text. */
  deprecated?: string;
  description: string;
  name: string;
  required: boolean;
  type: string;
}

export interface ComponentPropsDoc {
  /** Native element whose attributes the component also accepts, such as `button`. */
  element?: string;
  /** Native attributes the component does not accept, such as `type` on `Checkbox`. */
  excludedAttributes: string[];
  /** Source file in the purpose-ui repository, such as `src/actions/Button.tsx`. */
  file: string;
  /** `Omit<...>` base types, written as in the declaration. */
  omitted: string[];
  props: PropDoc[];
  subpath: string;
}

const docs: Record<string, ComponentPropsDoc> = props;

export const documentedComponents = Object.keys(docs);

export function componentDoc(name: string): ComponentPropsDoc {
  const doc = docs[name];
  if (doc === undefined) {
    throw new Error(`No props for ${name} in src/generated/props.json`);
  }
  return doc;
}
