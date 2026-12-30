import { Fragment, type ReactNode } from 'react';
import { parseMarkdown } from './parseMarkdown';
import type { BlockNode, InlineNode, ListItemNode, TableAlign } from './types';

const SAFE_PROTOCOL_PATTERN = /^(?:https?:|mailto:)/i;
const SAFE_RELATIVE_PATTERN = /^(?:#|\/(?!\/)|\.\/|\.\.\/)/;

function stripControlChars(input: string): string {
  return [...input]
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code > 31 && code !== 127;
    })
    .join('')
    .trim();
}

/**
 * Allows only `http:`, `https:`, `mailto:`, `#` fragments, and single-slash or dot-relative paths.
 * Strips ASCII control characters before checking so obfuscated `javascript:` URLs are rejected.
 */
export function sanitizeMarkdownUrl(rawUrl: string): string | null {
  const cleaned = stripControlChars(rawUrl);
  if (cleaned.length === 0) {
    return null;
  }
  if (SAFE_PROTOCOL_PATTERN.test(cleaned) || SAFE_RELATIVE_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function renderMarkdownNodes(source: string): ReactNode[] {
  const blocks = parseMarkdown(source);
  return blocks.map((block, index) => renderBlock(block, `block-${index}`));
}

function renderBlock(block: BlockNode, key: string): ReactNode {
  switch (block.type) {
    case 'heading':
      return renderHeading(block.level, block.children, key);
    case 'paragraph':
      return <p key={key}>{renderInline(block.children, key)}</p>;
    case 'codeBlock':
      return (
        <pre key={key}>
          <code className={block.language ? `language-${block.language}` : undefined}>
            {block.code}
          </code>
        </pre>
      );
    case 'blockquote':
      return (
        <blockquote key={key}>
          {block.blocks.map((child, index) => renderBlock(child, `${key}-quote-${index}`))}
        </blockquote>
      );
    case 'list':
      return renderList(block.ordered, block.start, block.items, key);
    case 'rule':
      return <hr key={key} />;
    case 'table':
      return renderTable(block.alignments, block.headers, block.rows, key);
  }
}

function renderHeading(
  level: 1 | 2 | 3 | 4 | 5 | 6,
  children: InlineNode[],
  key: string,
): ReactNode {
  const content = renderInline(children, key);
  switch (level) {
    case 1:
      return <h1 key={key}>{content}</h1>;
    case 2:
      return <h2 key={key}>{content}</h2>;
    case 3:
      return <h3 key={key}>{content}</h3>;
    case 4:
      return <h4 key={key}>{content}</h4>;
    case 5:
      return <h5 key={key}>{content}</h5>;
    case 6:
      return <h6 key={key}>{content}</h6>;
  }
}

function renderList(
  ordered: boolean,
  start: number,
  items: ListItemNode[],
  key: string,
): ReactNode {
  const renderedItems = items.map((item, index) => {
    const itemKey = `${key}-item-${index}`;
    const nested = item.nestedLists?.map((sublist, subIndex) =>
      renderList(sublist.ordered, sublist.start, sublist.items, `${itemKey}-sub-${subIndex}`),
    );
    if (item.checked !== undefined) {
      return (
        <li className="list-none -ml-6" key={itemKey}>
          <div className="flex items-baseline gap-2">
            <input
              aria-hidden="true"
              checked={item.checked}
              className="checkbox checkbox-xs pointer-events-none translate-y-0.5"
              disabled
              readOnly
              tabIndex={-1}
              type="checkbox"
            />
            <span>{renderInline(item.children, itemKey)}</span>
          </div>
          {nested}
        </li>
      );
    }
    return (
      <li key={itemKey}>
        {renderInline(item.children, itemKey)}
        {nested}
      </li>
    );
  });

  if (ordered) {
    return (
      <ol key={key} role="list" start={start !== 1 ? start : undefined}>
        {renderedItems}
      </ol>
    );
  }

  return (
    <ul key={key} role="list">
      {renderedItems}
    </ul>
  );
}

function alignmentClassName(align: TableAlign | undefined): string | undefined {
  switch (align) {
    case 'center':
      return 'text-center';
    case 'right':
      return 'text-right';
    case 'left':
      return 'text-left';
    default:
      return undefined;
  }
}

function renderTable(
  alignments: TableAlign[],
  headers: InlineNode[][],
  rows: InlineNode[][][],
  key: string,
): ReactNode {
  return (
    <div className="overflow-x-auto" key={key}>
      <table>
        <thead>
          <tr>
            {headers.map((cell, columnIndex) => (
              <th
                className={alignmentClassName(alignments[columnIndex])}
                key={`${key}-head-${columnIndex}`}
              >
                {renderInline(cell, `${key}-head-${columnIndex}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={`${key}-row-${rowIndex}`}>
              {row.map((cell, columnIndex) => (
                <td
                  className={alignmentClassName(alignments[columnIndex])}
                  key={`${key}-cell-${rowIndex}-${columnIndex}`}
                >
                  {renderInline(cell, `${key}-cell-${rowIndex}-${columnIndex}`)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderInline(nodes: InlineNode[], keyPrefix: string): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-inline-${index}`;
    switch (node.type) {
      case 'text':
        return <Fragment key={key}>{node.value}</Fragment>;
      case 'strong':
        return <strong key={key}>{renderInline(node.children, key)}</strong>;
      case 'emphasis':
        return <em key={key}>{renderInline(node.children, key)}</em>;
      case 'strikethrough':
        return <del key={key}>{renderInline(node.children, key)}</del>;
      case 'code':
        return <code key={key}>{node.value}</code>;
      case 'break':
        return <br key={key} />;
      case 'link': {
        const safeHref = sanitizeMarkdownUrl(node.href);
        if (safeHref === null) {
          return <span key={key}>{renderInline(node.children, key)}</span>;
        }
        return (
          <a href={safeHref} key={key}>
            {renderInline(node.children, key)}
          </a>
        );
      }
    }
  });
}
