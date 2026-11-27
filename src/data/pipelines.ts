// Node and edge descriptions for each case study diagram. Every label uses wording from the resume or the CONTENT.md
// Supplementary facts; the diagram shows the flow of the work, not the systems underneath it.
// col = stage (left to right), row = lane (top to bottom). Rows may be fractional to centre a node.
export type PNode = {
  id: string;
  col: number;
  row: number;
  label: string;
  sub?: string[];
  data?: boolean; // node carries a measured figure; drawn with the data stroke
};

export type Pipeline = {
  title: string;
  desc: string;
  nodes: PNode[];
  edges: Array<[string, string]>;
};

export const pipelines: Record<string, Pipeline> = {
  'review-moderation': {
    title: 'Review and image moderation pipeline',
    desc: 'Review text goes through Gemma LLM text classifiers; review images go through image checks and category rules. Both reach a real-time publish or reject decision, which feeds weekly insights for category managers.',
    nodes: [
      { id: 'text', col: 0, row: 0, label: 'Review text', sub: ['customer reviews'] },
      { id: 'images', col: 0, row: 1, label: 'Review images', sub: ['per product category'] },
      { id: 'cls', col: 1, row: 0, label: 'Text classifiers', sub: ['Gemma LLM', 'relevance, offence,', 'language, keywords'] },
      { id: 'img', col: 1, row: 1, label: 'Image checks', sub: ['Gemma LLM', 'PII, nudity, violence,', 'screenshots, packaging'] },
      { id: 'rules', col: 2, row: 1, label: 'Category rules', sub: ['adaptive prompts,', 'rejection logic'] },
      { id: 'decide', col: 3, row: 0.5, label: 'Publish or reject', sub: ['real time, was 20 days'], data: true },
      { id: 'insights', col: 4, row: 0.5, label: 'Weekly insights', sub: ['to category managers'] },
    ],
    edges: [
      ['text', 'cls'],
      ['images', 'img'],
      ['img', 'rules'],
      ['cls', 'decide'],
      ['rules', 'decide'],
      ['decide', 'insights'],
    ],
  },
  'pnl-reporting': {
    title: 'P&L reporting pipeline',
    desc: 'Multi-source store data is consolidated, P&L is computed per store, and 16 analytical templates are generated every month for 842 stores across 93 cities.',
    nodes: [
      { id: 'src', col: 0, row: 0, label: 'Multi-source data', sub: ['store-level figures'] },
      { id: 'cons', col: 1, row: 0, label: 'Consolidate', sub: ['one dataset'] },
      { id: 'pnl', col: 2, row: 0, label: 'Compute P&L', sub: ['per store, monthly'] },
      { id: 'tpl', col: 3, row: 0, label: '16 templates', sub: ['analytical reports'], data: true },
      { id: 'out', col: 4, row: 0, label: '842 stores', sub: ['93 cities, monthly'], data: true },
    ],
    edges: [
      ['src', 'cons'],
      ['cons', 'pnl'],
      ['pnl', 'tpl'],
      ['tpl', 'out'],
    ],
  },
  'merchandising-pipeline': {
    title: 'Merchandising pipeline and internal tools',
    desc: 'Inventory, sales and in-transit sources, 9+ in all, are consolidated daily into the master Stock and Sales Report, which feeds the replenishment system for every store. Separately, 6+ full-stack internal web applications were built on Cloudflare Workers, Pages, R2 and D1, with React, replacing manual spreadsheet workflows.',
    nodes: [
      { id: 'inv', col: 0, row: 0, label: 'Inventory', sub: ['raw sources'] },
      { id: 'sales', col: 0, row: 1, label: 'Sales', sub: ['raw sources'] },
      { id: 'transit', col: 0, row: 2, label: 'In-transit', sub: ['raw sources'] },
      { id: 'cons', col: 1, row: 1, label: 'Daily consolidation', sub: ['9+ sources'], data: true },
      { id: 'report', col: 2, row: 1, label: 'Stock and Sales Report', sub: ['master, daily'] },
      { id: 'repl', col: 3, row: 1, label: 'Replenishment', sub: ['every store'] },
      { id: 'teams', col: 0, row: 3.2, label: 'Team workflows', sub: ['merchandising, sales,', 'compliance'] },
      { id: 'apps', col: 1, row: 3.2, label: 'Cloudflare, React', sub: ['Workers, Pages, R2, D1', '6+ apps'], data: true },
    ],
    edges: [
      ['inv', 'cons'],
      ['sales', 'cons'],
      ['transit', 'cons'],
      ['cons', 'report'],
      ['report', 'repl'],
      ['teams', 'apps'],
    ],
  },
  'ai-share-of-voice': {
    title: 'AI share-of-voice audit',
    desc: 'Results from auditing 7 AI assistants give a 95.8% brand-mention rate and 36.1% share of voice against 16.6% for the nearest rival, briefed to the co-founders with corrective actions.',
    nodes: [
      ...['ChatGPT', 'Gemini', 'Claude', 'Perplexity', 'Copilot', 'Grok', 'Meta AI'].map((label, i) => ({
        id: `a${i}`,
        col: 0,
        row: i * 0.7,
        label,
      })),
      { id: 'score', col: 1, row: 2.1, label: 'Audit results' },
      { id: 'mention', col: 2, row: 1.3, label: 'Mention rate', sub: ['95.8%'], data: true },
      { id: 'sov', col: 2, row: 2.9, label: 'Share of voice', sub: ['36.1% against 16.6%'], data: true },
      { id: 'brief', col: 3, row: 2.1, label: 'Co-founder briefing', sub: ['corrective actions'] },
    ],
    edges: [
      ...Array.from({ length: 7 }, (_, i) => [`a${i}`, 'score'] as [string, string]),
      ['score', 'mention'],
      ['score', 'sov'],
      ['mention', 'brief'],
      ['sov', 'brief'],
    ],
  },
};
