// Every word and figure on the site. The only source is the resume PDF (public/resume.pdf).
// No figure, tool or claim appears here unless a resume line states it.
export type Org = 'reliance' | 'aukera' | 'general';

export const orgName: Record<Exclude<Org, 'general'>, string> = {
  reliance: 'Reliance Retail',
  aukera: 'Aukera Jewellery',
};

export const person = {
  name: 'Sai Suseel Mohan Saride',
  title: 'AI Solutions and Business Analyst',
  // The value proposition: an outcome, in under ten words.
  thesis: ['I turn manual retail work', 'into systems that run.'],
  // Resume summary, condensed: "2+ years building automated data pipelines, BI dashboards, and AI/LLM-powered tools for retail and D2C brands".
  lede: '2+ years building data pipelines, BI dashboards and AI/LLM tools at Reliance Retail and Aukera Jewellery.',
  email: 'saisuseelmohan@gmail.com',
  linkedin: 'https://www.linkedin.com/in/sai-suseel-mohan-saride/',
  linkedinLabel: 'linkedin.com/in/sai-suseel-mohan-saride',
  github: 'https://github.com/saisuseelmohan2003',
  githubLabel: 'github.com/saisuseelmohan2003',
  city: 'Bengaluru',
  availability: 'Open to AI, analytics and data roles, in India or remote.',
  description:
    'Sai Suseel Mohan Saride, AI Solutions and Business Analyst in Bengaluru: data pipelines, ML classifiers and LLM tools for Reliance Retail and Aukera Jewellery.',
};

export const hero = {
  latest: { role: 'AI Solutions and Business Analyst', org: 'Aukera Jewellery', dates: 'Feb 2026 – Sep 2026' },
  before: { role: 'Data Analyst', org: 'Reliance Retail', dates: 'May 2024 – Feb 2026' },
  field: {
    dataset: 'A chunk-processing pipeline over 19.8M delivery records',
    use: 'Rs. 26.2 Cr in distance-based incentives computed across 3,240 stores',
    mapping: '1 mark = 1,000 records',
    count: '19,800 marks',
    order: 'Hilbert curve, processing order, dim first.',
    loupe: 'The last mark, opened: 1,000 records',
  },
};

// "Also built": resume projects that are not case studies. `units` draws one mark per real thing, at one pitch.
export const record: Array<{
  fig: string;
  unit: string;
  line: string;
  org: Exclude<Org, 'general'>;
  kind: string;
  plate?: string;
  href?: string;
  units?: { count: number; label: string };
}> = [
  {
    fig: '31',
    unit: 'stores watched every day.',
    line: 'A store-reputation monitor across 7 cities: daily Google-review ingestion, AI-based complaint classification into 13 categories, and same-day alerts on rating drops.',
    org: 'aukera',
    kind: 'AI classification',
    plate: 'store-reputation-monitor',
    units: { count: 31, label: '31 marks, one per store' },
  },
  {
    fig: '40%',
    unit: 'accuracy improvement.',
    line: 'A RAG-based Q&A system built on LLaMA 3 and Ollama.',
    org: 'reliance',
    kind: 'RAG',
    plate: 'rag-qa',
  },
  {
    fig: '86+',
    unit: 'verified data points.',
    line: 'A competitive pricing tracker with 16 metrics that found price gaps up to 742% and informed Aukera’s pricing strategy.',
    org: 'aukera',
    kind: 'Competitive intelligence',
    plate: 'pricing-tracker',
    units: { count: 86, label: '86 marks, one per verified data point; the plus means at least 86' },
  },
  {
    fig: '28',
    unit: 'pages audited.',
    line: 'An SEO audit dashboard with a 55-query gap analysis and 4-vs-16 visibility that informed Aukera’s content strategy.',
    org: 'aukera',
    kind: 'SEO and GEO',
    plate: 'seo-audit',
    units: { count: 28, label: '28 marks, one per page audited' },
  },
  {
    fig: 'Rs. 175 Cr',
    unit: 'of vendor billing a month.',
    line: 'An automated invoice-validation system over 7 GB of monthly billing data, checking for base-price discrepancies. Projection: Rs. 96 Lakh to 1.2 Cr in annual savings.',
    org: 'reliance',
    kind: 'Automation',
    plate: 'invoice-validation',
  },
];

export const monuments = {
  hours: {
    fig: '2,400+',
    unit: 'hours a month',
    caption: 'saved by automating review and image moderation at Reliance Retail.',
    org: 'reliance' as Org,
    href: '/work/review-moderation/',
    hrefLabel: 'Read the moderation case',
  },
  billing: {
    pre: 'Rs.',
    fig: '175',
    post: 'Cr',
    unit: 'of vendor billing a month',
    caption:
      'validated automatically for base-price discrepancies at Reliance Retail: 7 GB of billing data a month. Projection, not a realised saving: Rs. 96 Lakh to 1.2 Cr a year.',
    org: 'reliance' as Org,
    href: '/archive/#invoice-validation',
    hrefLabel: 'See it in the archive',
  },
};

export type CaseStudy = {
  slug: string;
  title: string;
  org: Exclude<Org, 'general'>;
  dates: string;
  role: string;
  anchor: { fig: string; unit: string };
  // One sentence: the measured result.
  tldr: string;
  // Home row: the result in one line, without repeating the anchor figure shown beside it.
  line: string;
  plateCap: string;
  summary: string;
  problem: string;
  did: string[];
  result: Array<{ fig: string; label: string }>;
  // Only tools or methods the resume line itself names (see AUDIT.md TODOs for the missing tool names).
  tools: string[];
};

export const cases: CaseStudy[] = [
  {
    slug: 'review-moderation',
    title: 'Review and image moderation',
    org: 'reliance',
    dates: 'May 2024 – Feb 2026',
    role: 'Data Analyst',
    anchor: { fig: '20x', unit: 'moderation capacity' },
    tldr: 'Moderation went from 20 days to real time: 20x capacity, 83% lower cost and 2,400+ hours a month saved.',
    line: 'Moderation went from 20 days to real time, at 83% lower cost, with Gemma LLM classifiers screening reviews and images.',
    plateCap: 'Plate: two fields of 1,000 marks each, drawn to scale. Left field lit to 96.2%, the classifier’s accuracy. Right field lit to 60%, manual moderation.',
    summary: 'From 20 days to real time.',
    problem:
      'Customer reviews and review images were moderated by hand. Moderation took 20 days, and manual review filtering was 60% accurate.',
    did: [
      'Designed and deployed automated review-moderation and image-moderation systems.',
      'Built ML classifiers for review filtering that reach 96.2% accuracy, against 60% for manual moderation.',
      'Delivered weekly insights to category managers.',
    ],
    result: [
      { fig: '20x', label: 'moderation capacity, now in real time' },
      { fig: '83%', label: 'lower moderation cost' },
      { fig: '2,400+', label: 'hours a month saved' },
      { fig: '96.2%', label: 'classifier accuracy, against 60% manual' },
      { fig: '40%', label: 'lift in high-quality published reviews' },
    ],
    tools: [
      'Gemma LLM classifiers for text reviews',
      'Separate models for relevance, inappropriate content, language and keyword enrichment',
      'Gemma LLM image pipelines per product category: PII, nudity and violence, screenshots, packaging photos',
      'Adaptive prompts and rejection logic per category',
    ],
  },
  {
    slug: 'pnl-reporting',
    title: 'P&L reporting automation',
    org: 'reliance',
    dates: 'May 2024 – Feb 2026',
    role: 'Data Analyst',
    anchor: { fig: '95%', unit: 'less monthly reporting time' },
    tldr: 'One automated pipeline produces the monthly P&L reports for 842 stores across 93 cities, in 95% less time.',
    line: 'One automated pipeline produces the monthly P&L reports for 842 stores across 93 cities.',
    plateCap: 'Plate: one continuous line through 842 marks, one per store reported every month.',
    summary: '842 stores, one monthly pipeline.',
    problem:
      'Every month, P&L reports for 842 stores across 93 cities had to be put together from multi-source data.',
    did: [
      'Automated the P&L reporting pipeline end to end, from the multi-source data to the finished reports.',
      'Generated 16 analytical templates from that data, every month.',
    ],
    result: [
      { fig: '95%', label: 'less monthly reporting time' },
      { fig: '842', label: 'stores reported every month' },
      { fig: '93', label: 'cities covered' },
      { fig: '16', label: 'analytical templates generated' },
    ],
    tools: [
      'End-to-end pipeline automation, no manual steps',
      'Multi-source data consolidation',
      'Templated analytical reports, generated monthly',
      'Removing manual errors from financial analysis',
    ],
  },
  {
    slug: 'merchandising-pipeline',
    title: 'Merchandising pipeline and internal apps',
    org: 'aukera',
    dates: 'Feb 2026 – Sep 2026',
    role: 'AI Solutions and Business Analyst',
    anchor: { fig: '9+', unit: 'sources merged daily' },
    tldr: 'Every day, 9+ raw sources merge into one master Stock & Sales Report that feeds replenishment for every store, and 6+ internal apps replaced spreadsheet workflows.',
    line: 'A master Stock & Sales Report, built daily, feeds replenishment for every store; 6+ internal apps replaced spreadsheets.',
    plateCap: 'Plate: nine source lines merge into one daily report that fans out to all 31 stores; the six squares are the internal apps.',
    summary: '9+ sources into one daily report.',
    problem:
      'Replenishment for every store depends on inventory, sales and in-transit data held in 9+ raw sources, while the merchandising, sales and compliance teams worked in manual spreadsheets.',
    did: [
      'Owned the merchandising data pipeline end to end: it consolidates 9+ raw inventory, sales and in-transit sources daily into a master Stock & Sales Report.',
      'The report feeds the company’s inventory-replenishment system across every store.',
      'Designed and shipped 6+ full-stack internal web apps, including a national stock lookup, a product recommender and a compliance tracker, replacing the spreadsheet workflows.',
    ],
    result: [
      { fig: '9+', label: 'raw sources consolidated every day' },
      { fig: '6+', label: 'internal apps shipped for three teams' },
    ],
    tools: ['Cloudflare Workers', 'Cloudflare Pages', 'R2', 'D1', 'React'],
  },
  {
    slug: 'ai-share-of-voice',
    title: 'AI share-of-voice audit',
    org: 'aukera',
    dates: 'Feb 2026 – Sep 2026',
    role: 'AI Solutions and Business Analyst',
    anchor: { fig: '36.1%', unit: 'AI share of voice' },
    tldr: 'Across 7 AI assistants, Aukera had a 95.8% brand-mention rate and 36.1% share of voice, against 16.6% for the nearest rival.',
    line: 'A brand audit across 7 AI assistants: a 95.8% brand-mention rate, against a 16.6% share of voice for the nearest rival.',
    plateCap: 'Plate: 1,000 dots, scale only. The amber share is Aukera’s 36.1% share of voice; the light share is the nearest rival’s 16.6%.',
    summary: '7 AI assistants audited.',
    problem: 'How visible is Aukera when people ask AI assistants, and how does it compare with its nearest rival?',
    did: [
      'Audited Aukera’s presence across 7 AI assistants.',
      'Quantified two measures: brand-mention rate, and AI share of voice against the nearest rival.',
      'Briefed corrective actions directly to the co-founders.',
    ],
    result: [
      { fig: '95.8%', label: 'brand-mention rate' },
      { fig: '36.1%', label: 'AI share of voice' },
      { fig: '16.6%', label: 'share of voice for the nearest rival' },
      { fig: '7', label: 'AI assistants audited' },
    ],
    tools: ['ChatGPT', 'Gemini', 'Claude', 'Perplexity', 'Copilot', 'Grok', 'Meta AI'],
  },
];

// How the evidence maps to the kinds of work in the target roles. Evidence links to the proof; skills are the resume's own lists.
export const fit: Array<{ kind: string; roles: string; evidence: Array<{ text: string; href?: string }>; skills: string }> = [
  {
    kind: 'AI, LLMs and prompt engineering',
    roles: 'LLM, prompt and AI roles',
    evidence: [
      { text: 'RAG-based Q&A system on LLaMA 3 and Ollama', href: '#also' },
      { text: 'AI-based complaint classification of Google reviews', href: '#also' },
      { text: 'Brand audit across 7 AI assistants', href: '/work/ai-share-of-voice/' },
    ],
    skills: 'Claude, GPT, Gemini, LLaMA, RAG, LangChain, prompt engineering, AI agents',
  },
  {
    kind: 'Machine learning and data science',
    roles: 'Data scientist roles',
    evidence: [{ text: 'ML classifiers for review filtering', href: '/work/review-moderation/' }],
    skills: 'Python (Pandas, NumPy, Scikit-learn), regression, random forest, XGBoost, clustering, time-series forecasting, NLP, A/B testing, statistical analysis',
  },
  {
    kind: 'Business and data analysis',
    roles: 'Business and data analyst roles',
    evidence: [
      { text: 'Monthly P&L reporting pipeline', href: '/work/pnl-reporting/' },
      { text: 'Pricing and SEO intelligence dashboards', href: '#also' },
      { text: 'Growth reports for the co-founder', href: '/archive/#growth-reports' },
    ],
    skills: 'SQL (PostgreSQL, MySQL), R, Excel (Power Query, VBA), Tableau, Power BI, Plotly, Streamlit',
  },
  {
    kind: 'Automation and internal tools',
    roles: 'AI solutions roles',
    evidence: [
      { text: 'Daily merchandising pipeline and internal apps', href: '/work/merchandising-pipeline/' },
      { text: 'Invoice validation and delivery-incentive pipelines', href: '/archive/#invoice-validation' },
    ],
    skills: 'Cloudflare Workers, D1 and R2, JavaScript and React, Git, ETL and workflow automation',
  },
];

export const domain =
  'Domain: retail, D2C and e-commerce analytics, competitive intelligence, SEO and GEO, inventory and merchandising analytics, business strategy, content moderation.';

export const archive: Array<{
  id: string;
  year: string;
  project: string;
  org: Exclude<Org, 'general'>;
  stack: string;
  outcome: string;
  href?: string;
}> = [
  { id: 'merchandising-pipeline', year: '2026', project: 'Merchandising data pipeline', org: 'aukera', stack: 'Daily consolidation of raw sources', outcome: '9+ raw sources a day into one master Stock & Sales Report that feeds replenishment', href: '/work/merchandising-pipeline/' },
  { id: 'internal-apps', year: '2026', project: 'Internal web applications', org: 'aukera', stack: 'Cloudflare Workers, Pages, R2, D1, React', outcome: '6+ apps, including a national stock lookup, a product recommender and a compliance tracker', href: '/work/merchandising-pipeline/' },
  { id: 'store-reputation-monitor', year: '2026', project: 'Store-reputation monitor', org: 'aukera', stack: 'Google-review ingestion, AI-based classification, alerting', outcome: '31 stores across 7 cities, 13 complaint categories, same-day alerts on rating drops' },
  { id: 'ai-share-of-voice', year: '2026', project: 'AI share-of-voice audit', org: 'aukera', stack: 'ChatGPT, Gemini, Claude, Perplexity, Copilot, Grok, Meta AI', outcome: '95.8% brand-mention rate; 36.1% AI share of voice against 16.6% for the nearest rival', href: '/work/ai-share-of-voice/' },
  { id: 'pricing-tracker', year: '2026', project: 'Pricing tracker dashboard', org: 'aukera', stack: 'Competitive intelligence', outcome: '86+ verified data points, 16 metrics, gaps up to 742%' },
  { id: 'seo-audit', year: '2026', project: 'SEO audit dashboard', org: 'aukera', stack: 'Competitive intelligence', outcome: '28 pages, 55-query gap analysis, 4-vs-16 visibility' },
  { id: 'growth-reports', year: '2026', project: 'Strategic growth reports', org: 'aukera', stack: 'Pricing, retail expansion and operations analysis', outcome: 'Across the 23-store network, benchmarked against a Rs. 1,000 Cr revenue target' },
  { id: 'review-moderation', year: '2024 – 2026', project: 'Review and image moderation', org: 'reliance', stack: 'Automated review and image moderation', outcome: '20 days to real time, 20x capacity, 83% lower cost, 2,400+ hours a month saved', href: '/work/review-moderation/' },
  { id: 'review-classifiers', year: '2024 – 2026', project: 'Review-filtering classifiers', org: 'reliance', stack: 'ML classifiers', outcome: '96.2% accuracy against 60% manual; 40% lift in high-quality published reviews', href: '/work/review-moderation/' },
  { id: 'pnl-reporting', year: '2024 – 2026', project: 'P&L reporting pipeline', org: 'reliance', stack: 'End-to-end pipeline, multi-source data', outcome: '842 stores, 93 cities, 16 analytical templates, 95% less reporting time', href: '/work/pnl-reporting/' },
  { id: 'invoice-validation', year: '2024 – 2026', project: 'Invoice validation', org: 'reliance', stack: 'Automated validation', outcome: '7 GB a month of vendor billing (Rs. 175 Cr a month); projected annual savings of Rs. 96 Lakh to 1.2 Cr (a projection)' },
  { id: 'delivery-incentives', year: '2024 – 2026', project: 'Delivery-incentive pipeline', org: 'reliance', stack: 'Chunk processing', outcome: '19.8M delivery records, Rs. 26.2 Cr in distance-based incentives, 3,240 stores' },
  { id: 'rag-qa', year: '2024 – 2026', project: 'RAG Q&A system', org: 'reliance', stack: 'LLaMA 3, Ollama, RAG', outcome: 'Accuracy improved by 40%' },
];

export const experience = [
  {
    org: 'aukera' as const,
    name: 'Aukera Jewellery',
    role: 'AI Solutions and Business Analyst',
    dates: 'Feb 2026 – Sep 2026',
    place: 'Bengaluru',
    scope: 'Owned analytics, automation and AI initiatives across merchandising, growth and competitive intelligence.',
    work: ['merchandising-pipeline', 'internal-apps', 'store-reputation-monitor', 'ai-share-of-voice', 'pricing-tracker', 'seo-audit', 'growth-reports'],
  },
  {
    org: 'reliance' as const,
    name: 'Reliance Retail',
    role: 'Data Analyst, previously Data Science Intern (May – Aug 2024)',
    dates: 'May 2024 – Feb 2026',
    place: 'Bengaluru',
    scope: 'Automated review-moderation and financial-reporting systems.',
    work: ['review-moderation', 'review-classifiers', 'pnl-reporting', 'invoice-validation', 'delivery-incentives', 'rag-qa'],
  },
];

export const education = {
  degree: 'B.Tech, Artificial Intelligence & Data Science',
  school: 'Ramachandra College of Engineering, Eluru',
  dates: '2020 – 2024',
  certs: [
    { issuer: 'DeepLearning.AI', name: 'ChatGPT Prompt Engineering for Developers' },
    { issuer: 'DeepLearning.AI', name: 'Fast Prototyping of GenAI Apps with Streamlit' },
    { issuer: 'DeepLearning.AI', name: 'Generative AI for Everyone' },
    { issuer: 'Google', name: 'Crash Course on Python' },
  ],
};

// Footer index and palette: plain names, no developer paths.
export const tree: Array<{ href: string; label: string; note: string; org: Org; file?: boolean }> = [
  ...cases.map((c) => ({ href: `/work/${c.slug}/`, label: c.title, note: `Case study, ${orgName[c.org]}`, org: c.org as Org })),
  { href: '/archive/', label: 'All projects', note: 'Every project on the resume, in one table.', org: 'general' },
  { href: '/resume.pdf', label: 'Resume (PDF)', note: 'The source of every figure on this site.', org: 'general', file: true },
];
