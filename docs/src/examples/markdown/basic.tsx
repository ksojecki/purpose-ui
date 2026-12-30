import { Markdown } from '@ksojecki/purpose-ui/typography';

const SAMPLE = `## Deployment notes

- **Zero runtime parser dependencies**
- Works under SSR with \`react-dom/server\`
- [Purpose UI docs](https://sojecki.pl/ui/)

> Raw HTML like <script>alert(1)</script> renders as plain text.`;

export default function MarkdownBasic() {
  return <Markdown>{SAMPLE}</Markdown>;
}
