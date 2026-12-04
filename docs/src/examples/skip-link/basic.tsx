import { SkipLink } from '@ksojecki/purpose-ui/navigation';

export default function SkipLinkBasic() {
  return (
    <div className="flex flex-col gap-3">
      <SkipLink targetId="skip-link-example-main" />
      <nav aria-label="Example navigation" className="flex gap-4">
        <a className="link" href="#skip-link-example-main">
          Recipes
        </a>
        <a className="link" href="#skip-link-example-main">
          Shopping list
        </a>
      </nav>
      <main id="skip-link-example-main" tabIndex={-1}>
        Press Tab once to bring the skip link into view, then Enter to jump here.
      </main>
    </div>
  );
}
