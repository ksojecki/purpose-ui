export type InlineNode =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'emphasis'; children: InlineNode[] }
  | { type: 'strikethrough'; children: InlineNode[] }
  | { type: 'code'; value: string }
  | { type: 'link'; href: string; children: InlineNode[] }
  | { type: 'break' };

export type TableAlign = 'left' | 'center' | 'right' | null;

export interface ListBlockNode {
  type: 'list';
  ordered: boolean;
  start: number;
  items: ListItemNode[];
}

export interface ListItemNode {
  children: InlineNode[];
  checked?: boolean;
  nestedLists?: ListBlockNode[];
}

export type BlockNode =
  | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] }
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'codeBlock'; language: string; code: string }
  | { type: 'blockquote'; blocks: BlockNode[] }
  | ListBlockNode
  | { type: 'rule' }
  | {
      type: 'table';
      alignments: TableAlign[];
      headers: InlineNode[][];
      rows: InlineNode[][][];
    };
