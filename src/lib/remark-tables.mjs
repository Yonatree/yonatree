// Makes Markdown tables readable on phones. Each body cell gets its column
// heading as a data-label, so prose.css can stack a row into a labelled card
// below 600px instead of squeezing or cutting off columns. Explicit ARIA roles
// keep the table announced as a table once CSS changes its display.
import { visit } from 'unist-util-visit';

const toText = (node) =>
  node.type === 'text' || node.type === 'inlineCode' ? node.value : (node.children ?? []).map(toText).join('');

const props = (node, add) => {
  node.data = { ...node.data, hProperties: { ...node.data?.hProperties, ...add } };
};

export function remarkTables() {
  return (tree) => {
    visit(tree, 'table', (table) => {
      const [head, ...rows] = table.children;
      if (!head) return;
      const labels = head.children.map((cell) => toText(cell).trim());
      props(table, { role: 'table' });
      props(head, { role: 'row' });
      head.children.forEach((cell) => props(cell, { role: 'columnheader' }));
      for (const row of rows) {
        props(row, { role: 'row' });
        row.children.forEach((cell, i) => props(cell, { role: 'cell', ...(labels[i] ? { 'data-label': labels[i] } : {}) }));
      }
    });
  };
}
