// Node and edge descriptions for each case study diagram. Every label uses wording from the resume only;
// the diagram shows the flow of the work, not the systems underneath it.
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
    desc: 'Reviews go through five Gemma 2 LLM classifiers and review images through Gemma 3 12B pipelines per product category. Both reach a publish decision in real time instead of 20 days, and the results feed weekly insights for category managers.',
    nodes: [
      { id: 'text', col: 0, row: 0, label: 'Reviews', sub: ['customer text'] },
      { id: 'images', col: 0, row: 1, label: 'Review images' },
      { id: 'cls', col: 1, row: 0, label: 'Gemma 2 classifiers', sub: ['five checks, JSON decisions'] },
      { id: 'img', col: 1, row: 1, label: 'Gemma 3 12B', sub: ['12 product categories'] },
      { id: 'decide', col: 2, row: 0.5, label: 'Publish or reject', sub: ['real time, was 20 days'], data: true },
      { id: 'insights', col: 3, row: 0.5, label: 'Weekly insights', sub: ['to category managers'] },
    ],
    edges: [
      ['text', 'cls'],
      ['images', 'img'],
      ['cls', 'decide'],
      ['img', 'decide'],
      ['decide', 'insights'],
    ],
  },
  'pnl-reporting': {
    title: 'P&L reporting pipeline',
    desc: 'Multi-source data goes through one automated pipeline, end to end, which generates 16 analytical templates every month for 842 stores across 93 cities.',
    nodes: [
      { id: 'src', col: 0, row: 0, label: 'Multi-source data' },
      { id: 'pipe', col: 1, row: 0, label: 'Automated pipeline', sub: ['Python and Excel', 'end to end'] },
      { id: 'tpl', col: 2, row: 0, label: '16 templates', sub: ['analytical'], data: true },
      { id: 'out', col: 3, row: 0, label: 'P&L reports', sub: ['842 stores, 93 cities', 'every month'], data: true },
    ],
    edges: [
      ['src', 'pipe'],
      ['pipe', 'tpl'],
      ['tpl', 'out'],
    ],
  },
  'merchandising-pipeline': {
    title: 'Merchandising pipeline and internal tools',
    desc: 'Inventory, sales and in-transit files, 9+ in all, are merged daily by Python notebooks into the master Stock & Sales Report, which feeds the replenishment system for every store. Separately, 6+ internal web apps, most on Cloudflare Workers, Pages, R2, D1 and KV, one in React, replaced manual spreadsheet workflows.',
    nodes: [
      { id: 'inv', col: 0, row: 0, label: 'Inventory', sub: ['raw sources'] },
      { id: 'sales', col: 0, row: 1, label: 'Sales', sub: ['raw sources'] },
      { id: 'transit', col: 0, row: 2, label: 'In-transit', sub: ['raw sources'] },
      { id: 'cons', col: 1, row: 1, label: 'Python notebooks', sub: ['9+ sources, daily'], data: true },
      { id: 'report', col: 2, row: 1, label: 'Stock & Sales Report', sub: ['master, daily'] },
      { id: 'repl', col: 3, row: 1, label: 'Replenishment', sub: ['every store'] },
      { id: 'teams', col: 0, row: 3.2, label: 'Team workflows', sub: ['merchandising, sales,', 'compliance'] },
      { id: 'apps', col: 1, row: 3.2, label: 'Cloudflare, React', sub: ['Workers, R2, D1, KV', '6+ apps'], data: true },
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
    desc: 'The same 20 buyer questions went to 7 AI assistants. The 6 external ones give a 95.8% brand-mention rate and 36.1% share of voice against 16.6% for the nearest rival; Claude was audited separately, from memory and with web search. The co-founders received one recommendation: a schema.org fact page.',
    nodes: [
      // The 6 external assistants feed the rates; Claude was audited separately (memory, then web search).
      ...['ChatGPT', 'Gemini', 'Perplexity', 'Copilot', 'Grok', 'Meta AI'].map((label, i) => ({
        id: `a${i}`,
        col: 0,
        row: i * 0.7,
        label,
      })),
      { id: 'claude', col: 0, row: 4.6, label: 'Claude', sub: ['audited separately'] },
      { id: 'score', col: 1, row: 2.1, label: 'Audit results' },
      { id: 'mention', col: 2, row: 1.3, label: 'Mention rate', sub: ['95.8%'], data: true },
      { id: 'sov', col: 2, row: 2.9, label: 'Share of voice', sub: ['36.1% against 16.6%'], data: true },
      { id: 'brief', col: 3, row: 2.1, label: 'Co-founder briefing', sub: ['schema.org fact page'] },
    ],
    edges: [
      ...Array.from({ length: 6 }, (_, i) => [`a${i}`, 'score'] as [string, string]),
      ['claude', 'brief'],
      ['score', 'mention'],
      ['score', 'sov'],
      ['mention', 'brief'],
      ['sov', 'brief'],
    ],
  },
};
