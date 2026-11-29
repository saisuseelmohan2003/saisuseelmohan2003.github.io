// Every word and figure on the site. Sources: the resume (public/resume.pdf, built from resume/*.tex, Nov 2026),
// the owner's detailed project notes, and, for Aukera depth, the owner's Resume_Metrics_Explained.docx (Part 1 only;
// its Reliance part is a template, not facts). Every figure shown here is in the CONTENT.md NUMBERS table.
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
  lede: '2+ years building LLM moderation, data pipelines and internal tools at Reliance Retail and Aukera Jewellery.',
  email: 'saisuseelmohan@gmail.com',
  linkedin: 'https://www.linkedin.com/in/sai-suseel-mohan-saride/',
  linkedinLabel: 'linkedin.com/in/sai-suseel-mohan-saride',
  github: 'https://github.com/saisuseelmohan2003',
  githubLabel: 'github.com/saisuseelmohan2003',
  city: 'Bengaluru',
  availability: 'Open to AI, analytics and data roles, in India or remote.',
  description:
    'Sai Suseel Mohan Saride, AI Solutions and Business Analyst in Bengaluru: LLM classifiers, data pipelines and internal tools for Reliance Retail (JioMart) and Aukera Jewellery.',
};

export const hero = {
  latest: { role: 'AI Solutions and Business Analyst', org: 'Aukera Jewellery', dates: 'Feb 2026 – Sep 2026' },
  before: { role: 'Data Analyst', org: 'Reliance Retail', dates: 'Aug 2024 – Feb 2026' },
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
    line: 'A store-reputation monitor across 7 cities, run every morning on the official Google Places API: Gemini sorts each review into one of 13 categories, and alerts flag low-star reviews and weekly rating drops, with a reply link for each.',
    org: 'aukera',
    kind: 'AI classification',
    plate: 'store-reputation-monitor',
    units: { count: 31, label: '31 marks, one per store' },
  },
  {
    fig: '70%+',
    unit: 'fewer vague reviews.',
    line: 'A Gemma 2 tool that suggests product-specific keywords while a customer writes a review: “Battery Life”, “Camera Quality” and “Performance” for a smartphone.',
    org: 'reliance',
    kind: 'LLM feature',
    plate: 'keyword-suggestion',
  },
  {
    fig: '40%',
    unit: 'accuracy improvement.',
    line: 'A product Q&A system from the internship: web scraping and RAG ground Llama 3 answers, run on Ollama, in a MySQL table, with JSON output and rules that reject foul language, prohibited content, personal details and non-English scripts. Accuracy was scored against human-graded answers.',
    org: 'reliance',
    kind: 'RAG, internship',
    plate: 'rag-qa',
    href: 'https://github.com/saisuseelmohan2003/Automated-Question-Answering-System-Using-Web-Scraping-RAG-and-Llama-3-with-Ollama',
  },
  {
    fig: '86+',
    unit: 'verified data points.',
    line: 'A pricing tracker against two competitors’ rings, earrings and pendants, each price captured live from the brand’s own site, with 16 metrics, each with a written formula. The widest gap, 742%, is a pendant median: 18K gold against lower karats, so it shows price position, not like-for-like value. A live re-audit changed what the tool measures: one competitor’s pages showed a lower promo price than its product feed.',
    org: 'aukera',
    kind: 'Competitive intelligence',
    plate: 'pricing-tracker',
    units: { count: 86, label: '86 marks, one per verified data point; the plus means at least 86' },
  },
  {
    fig: '28',
    unit: 'pages audited.',
    line: 'An SEO audit of 28 pages that found 67 issues, scored by severity, and a gap analysis of 55 real buyer searches in 7 topic clusters: Aukera ranked in Google India’s top 10 for 4 of them, the benchmark competitor for 16. It fed a prioritized 12-article content plan for the next 90 days.',
    org: 'aukera',
    kind: 'SEO and GEO',
    plate: 'seo-audit',
    units: { count: 28, label: '28 marks, one per page audited' },
  },
  {
    fig: 'Rs. 175 Cr',
    unit: 'of vendor billing a month.',
    line: 'Automated invoice validation in Python and Jupyter over 7 GB a month of delivery-partner billing, checking multi-component invoices for base-price discrepancies. Projection: Rs. 0.96 Cr to 1.2 Cr in annual savings.',
    org: 'reliance',
    kind: 'Automation, Finance team',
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
      'validated automatically for base-price discrepancies at Reliance Retail: 7 GB of billing data a month. Projection, not a realised saving: Rs. 0.96 Cr to 1.2 Cr a year.',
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
  // Tools and methods named in the resume or the owner's project notes.
  tools: string[];
  // Optional: one row per classifier, drawn to scale (100 ticks a row, lit to the accuracy).
  stack?: Array<{ name: string; dates: string; acc: number; accTo?: number; fig: string; note: string }>;
};

export const cases: CaseStudy[] = [
  {
    slug: 'review-moderation',
    title: 'Review and image moderation',
    org: 'reliance',
    dates: 'Aug 2024 – Sep 2025',
    role: 'Data Analyst, JioMart Product & Program Analytics',
    anchor: { fig: '20x', unit: 'moderation capacity' },
    tldr: 'Five Gemma 2 classifiers and a Gemma 3 12B image pipeline took moderation from 20 days to real time: 20x capacity, 83% lower cost and 2,400+ hours a month saved.',
    line: 'Moderation went from 20 days to real time, at 83% lower cost, with Gemma LLM classifiers screening reviews and images.',
    plateCap: 'Plate: two fields of 1,000 marks each, drawn to scale. Left field lit to 96.2%, the classifier’s accuracy. Right field lit to 60%, manual moderation.',
    summary: 'From 20 days to real time.',
    problem:
      'JioMart’s customer reviews and review images were moderated by hand. A review waited 20 days for a decision, and manual filtering was 60% accurate.',
    did: [
      'Built five Gemma 2 LLM classifiers, one per check, each returning a structured decision: product relevance, inappropriate content, unclear reviews, seller and service issues, and non-English text.',
      'Combined them into one text-moderation pipeline that reaches 96.2% accuracy, against 60% for manual moderation, and delivered weekly insights to category managers.',
      'Added keyword suggestions with Gemma 2: while a customer writes a review, the tool suggests product-specific keywords, such as “Battery Life”, “Camera Quality” and “Performance” for a smartphone.',
      'In the next phase, moved review images onto Gemma 3 12B pipelines across 12 product categories, with adaptive prompts and rejection logic per category for PII, nudity and violence, screenshots and packaging photos.',
    ],
    stack: [
      { name: 'Review relevance', dates: 'Aug – Oct 2024', acc: 95, fig: '95%', note: 'Rejects reviews about a different product: “Peanut butter was too salty” on an almond-butter page.' },
      { name: 'Inappropriate content', dates: 'Aug – Oct 2024', acc: 94, fig: '94%', note: 'Rule-based prompts; every decision comes back with a justification.' },
      { name: 'Unclear reviews', dates: 'Oct – Dec 2024', acc: 92, fig: '92%', note: 'Spam, gibberish, repetition and vague text, judged in structured JSON, on 3,000+ reviews.' },
      { name: 'Non-English', dates: 'Oct – Dec 2024', acc: 86, fig: '86%', note: 'Transliterated Hindi and mixed-language reviews, with typos, brand names and slang, on 1,600+ reviews.' },
      { name: 'Seller and service', dates: 'Dec 2024 – Jan 2025', acc: 90, fig: '90%', note: '“Box was damaged” is rejected; “Battery drains fast” is kept. Tested on 3,000+ reviews.' },
      { name: 'Review images', dates: 'Feb – Sep 2025', acc: 90, accTo: 97.5, fig: '90–97.5%', note: 'Gemma 3 12B across 12 product categories, from groceries and electronics to fashion and beauty.' },
    ],
    result: [
      { fig: '20x', label: 'moderation capacity, now in real time' },
      { fig: '83%', label: 'lower moderation cost' },
      { fig: '2,400+', label: 'hours a month saved' },
      { fig: '96.2%', label: 'text-moderation accuracy, against 60% manual' },
      { fig: '40%', label: 'lift in high-quality published reviews' },
      { fig: '70%+', label: 'fewer vague reviews after keyword suggestions' },
    ],
    tools: [
      'Gemma 2 LLM classifiers for review text',
      'Gemma 3 12B pipelines for review images',
      'Prompt engineering with structured JSON output',
      'Adaptive prompts and rejection logic per product category',
      'Python',
    ],
  },
  {
    slug: 'pnl-reporting',
    title: 'P&L reporting automation',
    org: 'reliance',
    dates: 'Dec 2025 – Jan 2026',
    role: 'Data Analyst, JioMart Finance team',
    anchor: { fig: '95%', unit: 'less monthly reporting time' },
    tldr: 'One automated pipeline produces the monthly P&L reports for 842 stores across 93 cities: a cycle that took weeks now delivers in real time, in 95% less time.',
    line: 'One automated pipeline produces the monthly P&L reports for 842 stores across 93 cities.',
    plateCap: 'Plate: one continuous line through 842 marks, one per store reported every month.',
    summary: '842 stores, one monthly pipeline.',
    problem:
      'Every month, P&L reports for 842 stores across 93 cities were put together from multi-source data. The cycle took weeks, and manual steps let errors into the financial analysis and reconciliation.',
    did: [
      'Automated the P&L reporting pipeline end to end in Python and Excel, from the multi-source data to the finished reports.',
      'Consolidated the data into 16 standardised analytical templates, generated every month.',
      'Removed the manual errors from the financial analysis and the reconciliation.',
    ],
    result: [
      { fig: '95%', label: 'less monthly reporting time' },
      { fig: '842', label: 'stores reported every month' },
      { fig: '93', label: 'cities covered' },
      { fig: '16', label: 'analytical templates generated' },
    ],
    tools: ['Python', 'Microsoft Excel', 'Multi-source data consolidation', 'Standardised analytical templates, generated monthly', 'Financial reconciliation'],
  },
  {
    slug: 'merchandising-pipeline',
    title: 'Merchandising pipeline and internal apps',
    org: 'aukera',
    dates: 'Feb 2026 – Sep 2026',
    role: 'AI Solutions and Business Analyst',
    anchor: { fig: '9+', unit: 'sources merged daily' },
    tldr: 'Every day, 9+ raw sources merge into one master Stock & Sales Report that feeds replenishment for every store, saving Rs. 1 Cr a month and 5 hours of manual work a day; 6+ internal apps replaced spreadsheet workflows.',
    line: 'A master Stock & Sales Report, built daily, feeds replenishment for every store; 6+ internal apps replaced spreadsheets.',
    plateCap: 'Plate: nine source lines merge into one daily report that fans out to all 31 stores; the six squares are the internal apps.',
    summary: '9+ sources into one daily report.',
    problem:
      'Replenishment for every store depends on inventory, sales and in-transit data held in 9+ separate files: exports from the retail ERP, manually kept reference files, and the previous day’s report. They were merged by hand, column by column, in Excel. Meanwhile the merchandising, sales and compliance teams worked in spreadsheets.',
    did: [
      'Owned the merchandising data pipeline end to end and rebuilt the manual Excel merge as Python notebooks: a stock sheet builder, a sales sheet builder, an in-transit sheet builder and a final combiner. They join the files on label number, design code and branch into one master Stock & Sales Report.',
      'Generated the two upload files the replenishment platform reads, a status file and a transactions file, so it decides what stock moves to which store. Each day’s report is checked against the previous day’s for row counts and value drift. The download from the ERP is still manual; everything after it runs in Python. The automation saved Rs. 1 Cr a month and 5 hours of manual work a day.',
      'Designed and shipped 6+ internal web apps, most on Cloudflare: National One View (React), where store consultants search national stock by vendor code, label or design code; a global stock dashboard with vendor-code search, product images, Excel and PDF export, and named users including the co-founders; a compliance tracker for per-store document expiry with PDF upload and an automatic backup on every edit; and two product recommenders, the second synced every morning with the live Shopify catalogue.',
    ],
    result: [
      { fig: 'Rs. 1 Cr', label: 'saved a month by the automated pipeline' },
      { fig: '5', label: 'hours of manual work saved a day' },
      { fig: '9+', label: 'raw sources consolidated every day' },
      { fig: '6+', label: 'internal apps shipped for three teams' },
    ],
    tools: ['Python and Jupyter notebooks', 'Cloudflare Workers and Pages', 'R2, D1 and KV storage', 'React', 'Shopify catalogue sync'],
  },
  {
    slug: 'ai-share-of-voice',
    title: 'AI share-of-voice audit',
    org: 'aukera',
    dates: 'Feb 2026 – Sep 2026',
    role: 'AI Solutions and Business Analyst',
    anchor: { fig: '36.1%', unit: 'AI share of voice' },
    tldr: 'Asked the same 20 buyer questions, 6 AI assistants mentioned Aukera in 95.8% of answers and gave it 36.1% share of voice, against 16.6% for the nearest rival.',
    line: 'A brand audit of AI assistants: asked the same 20 buyer questions, the 6 external ones mentioned Aukera in 95.8% of answers; the nearest rival held a 16.6% share of voice.',
    plateCap: 'Plate: 1,000 dots, scale only. The amber share is Aukera’s 36.1% share of voice; the light share is the nearest rival’s 16.6%.',
    summary: '7 AI assistants audited.',
    problem: 'Buyers now ask an AI assistant for the best lab-grown diamond brand before they search Google. If the assistant leaves Aukera out, or states a wrong fact, the customer is lost with no click to measure. How visible is Aukera there, and how accurate?',
    did: [
      'Wrote 20 questions a lab-grown diamond buyer in India might ask, in four groups: the brand, the category, head-to-head comparisons, and purchase by city, two of them in Hindi.',
      'Ran the same 20 through ChatGPT, Copilot, Gemini, Grok, Meta AI and Perplexity, and audited Claude separately, once from memory and once with web search, to see how much visibility depends on search.',
      'Coded every answer against facts checked live that day: mentioned or not, recommended or not, which competitors appeared, sentiment, and whether each claim about Aukera was correct. A small script does only the arithmetic, so every rate can be reproduced from the yes/no grid.',
      'Flagged the headline’s own bias: some questions name Aukera, which inflates its share; on the 10 questions that never name it, the share is 24.0%, a close race with two rivals.',
      'Recommended to the co-founders a canonical, machine-readable fact page (schema.org markup for stores, head office, founders and certification), after assistants denied a Pune store that exists and placed the head office in Mumbai instead of Bengaluru.',
    ],
    result: [
      { fig: '95.8%', label: 'brand-mention rate across 6 external assistants' },
      { fig: '91.7%', label: 'of answers recommended Aukera, not just named it' },
      { fig: '36.1%', label: 'AI share of voice, all 20 questions' },
      { fig: '16.6%', label: 'share of voice for the nearest rival' },
      { fig: '24.0%', label: 'share of voice on questions that never name Aukera' },
      { fig: '89.6%', label: 'of checkable facts about Aukera stated correctly' },
    ],
    tools: ['ChatGPT', 'Gemini', 'Claude', 'Perplexity', 'Copilot', 'Grok', 'Meta AI'],
  },
];

// How the evidence maps to the kinds of work in the target roles. Evidence links to the proof; skills are the resume's own lists.
export const fit: Array<{ kind: string; roles: string; evidence: Array<{ text: string; href?: string }>; skills: string }> = [
  {
    kind: 'AI, LLMs and prompt engineering',
    roles: 'GenAI, LLM and AI engineering roles',
    evidence: [
      { text: 'Gemma LLM review and image moderation in production', href: '/work/review-moderation/' },
      { text: 'Keyword suggestions for review writers', href: '#also' },
      { text: 'RAG Q&A system on Llama and Ollama', href: '#also' },
      { text: 'Brand audit across AI assistants', href: '/work/ai-share-of-voice/' },
    ],
    skills: 'Gemma, Llama, GPT, Claude, Gemini, RAG, LangChain, Ollama, prompt engineering, structured JSON output, AI agents',
  },
  {
    kind: 'Machine learning and data science',
    roles: 'Data scientist roles, NLP and LLM',
    evidence: [
      { text: 'Five NLP review classifiers, each measured for accuracy', href: '/work/review-moderation/#stack' },
      { text: 'Multimodal image classification by product category', href: '/work/review-moderation/#stack' },
    ],
    skills: 'Python (Pandas, NumPy, Scikit-learn), text and image classification, model evaluation, regression, clustering, time-series forecasting, A/B testing, statistical analysis',
  },
  {
    kind: 'Business and data analysis',
    roles: 'Business and data analyst roles',
    evidence: [
      { text: 'Monthly P&L reporting pipeline', href: '/work/pnl-reporting/' },
      { text: 'Pricing and SEO intelligence dashboards', href: '#also' },
      { text: 'Growth reports for the co-founder', href: '/archive/#growth-reports' },
    ],
    skills: 'SQL (PostgreSQL, MySQL), Excel (Power Query, VBA), Tableau, Power BI, Plotly, Streamlit, data visualization',
  },
  {
    kind: 'Automation and internal tools',
    roles: 'AI solutions roles',
    evidence: [
      { text: 'Daily merchandising pipeline and internal apps', href: '/work/merchandising-pipeline/' },
      { text: 'Invoice validation and delivery-incentive pipelines', href: '/archive/#invoice-validation' },
    ],
    skills: 'Python, Jupyter, Cloudflare Workers, Pages, D1, R2 and KV, Google Places API, JavaScript and React, Git, ETL and workflow automation',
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
  { id: 'internal-apps', year: '2026', project: 'Internal web applications', org: 'aukera', stack: 'Cloudflare Workers, Pages, R2, D1, KV; React', outcome: '6+ apps, including a national stock lookup, a compliance tracker and a product recommender synced with the live Shopify catalogue', href: '/work/merchandising-pipeline/' },
  { id: 'store-reputation-monitor', year: '2026', project: 'Store-reputation monitor', org: 'aukera', stack: 'Google Places API, Gemini, Python', outcome: '31 stores across 7 cities, run daily; 13 review categories; alerts on low-star reviews and weekly rating drops' },
  { id: 'ai-share-of-voice', year: '2026', project: 'AI share-of-voice audit', org: 'aukera', stack: 'ChatGPT, Gemini, Perplexity, Copilot, Grok, Meta AI; Claude audited separately', outcome: 'Across the 6 external assistants: 95.8% brand-mention rate; 36.1% AI share of voice against 16.6% for the nearest rival; a schema.org fact page recommended', href: '/work/ai-share-of-voice/' },
  { id: 'pricing-tracker', year: '2026', project: 'Pricing tracker dashboard', org: 'aukera', stack: 'Live price capture, two competitors', outcome: '86+ verified data points, 16 metrics, gaps up to 742% (a pendant median, 18K against lower karats)' },
  { id: 'seo-audit', year: '2026', project: 'SEO audit dashboard', org: 'aukera', stack: 'Live page audit, Google India checks', outcome: '28 pages, 67 issues; a gap analysis of 55 buyer searches in 7 topic clusters; Google India top 10 for 4 of them, against 16 for the benchmark competitor; a 12-article content plan' },
  { id: 'growth-reports', year: '2026', project: 'Strategic growth reports', org: 'aukera', stack: 'Pricing, retail expansion and operations analysis', outcome: 'Two reports for the co-founder, the second updated for the 23 stores the network then had, benchmarked against a Rs. 1,000 Cr revenue target' },
  { id: 'invoice-validation', year: 'Jan 2026', project: 'Invoice validation', org: 'reliance', stack: 'Python, Jupyter; Finance team', outcome: '7 GB a month of delivery-partner billing (Rs. 175 Cr a month) checked for base-price discrepancies; projected annual savings of Rs. 0.96 Cr to 1.2 Cr (a projection)' },
  { id: 'pnl-reporting', year: 'Dec 2025 – Jan 2026', project: 'P&L reporting pipeline', org: 'reliance', stack: 'Python, Excel; Finance team', outcome: '842 stores, 93 cities, 16 analytical templates; a cycle of weeks now delivers in real time, with 95% less reporting time', href: '/work/pnl-reporting/' },
  { id: 'delivery-incentives', year: '2024 – 2026', project: 'Delivery-incentive pipeline', org: 'reliance', stack: 'Chunk processing', outcome: '19.8M delivery records, Rs. 26.2 Cr in distance-based incentives, 3,240 stores' },
  { id: 'review-moderation', year: 'Aug 2024 – Sep 2025', project: 'Review and image moderation', org: 'reliance', stack: 'Gemma 2 and Gemma 3 12B LLM pipelines', outcome: '96.2% accuracy against 60% manual; 20 days to real time, 20x capacity, 83% lower cost, 2,400+ hours a month saved', href: '/work/review-moderation/' },
  { id: 'image-moderation', year: 'Feb – Sep 2025', project: 'Image review moderation', org: 'reliance', stack: 'Gemma 3 12B, adaptive prompts, rejection logic', outcome: '90–97.5% accuracy across 12 product categories; flags PII, nudity and violence, screenshots and packaging photos', href: '/work/review-moderation/#stack' },
  { id: 'keyword-suggestion', year: 'Jan – Mar 2025', project: 'Keyword suggestion for reviews', org: 'reliance', stack: 'Gemma 2, prompt engineering', outcome: '70%+ fewer vague reviews; 40% more high-quality, keyword-rich reviews' },
  { id: 'seller-service-filter', year: 'Dec 2024 – Jan 2025', project: 'Seller and service review filter', org: 'reliance', stack: 'LLM classifier, Python', outcome: '90% accuracy on 3,000+ reviews; keeps delivery, packaging and seller complaints out of product feedback', href: '/work/review-moderation/#stack' },
  { id: 'unclear-review-detector', year: 'Oct – Dec 2024', project: 'Unclear review detector', org: 'reliance', stack: 'LLM, structured JSON output', outcome: '92% accuracy on 3,000+ reviews: spam, gibberish, repetition and vague text', href: '/work/review-moderation/#stack' },
  { id: 'non-english-filter', year: 'Oct – Dec 2024', project: 'Non-English review filter', org: 'reliance', stack: 'LLM classification, Python', outcome: '86% accuracy on 1,600+ reviews, including transliterated Hindi and mixed-language text', href: '/work/review-moderation/#stack' },
  { id: 'inappropriate-content', year: 'Aug – Oct 2024', project: 'Inappropriate content detector', org: 'reliance', stack: 'LLM, rule-based prompts', outcome: '94% accuracy; every decision returned with a justification', href: '/work/review-moderation/#stack' },
  { id: 'relevance-classifier', year: 'Aug – Oct 2024', project: 'Review relevance classifier', org: 'reliance', stack: 'Gemma 2, structured prompt logic', outcome: '95% accuracy; rejects reviews written about a different product', href: '/work/review-moderation/#stack' },
  { id: 'rag-qa', year: 'May – Jul 2024', project: 'RAG Q&A system (internship)', org: 'reliance', stack: 'Web scraping, RAG, Llama 3, Ollama, MySQL', outcome: 'Answer accuracy improved by 40%, scored against human-graded answers; JSON output; rejects foul language, prohibited content, personal details and non-English scripts', href: 'https://github.com/saisuseelmohan2003/Automated-Question-Answering-System-Using-Web-Scraping-RAG-and-Llama-3-with-Ollama' },
];

export const experience = [
  {
    org: 'aukera' as const,
    name: 'Aukera Jewellery',
    role: 'AI Solutions and Business Analyst',
    dates: 'Feb 2026 – Sep 2026',
    place: 'Bengaluru',
    scope: 'A lab-grown diamond jewellery brand. Owned analytics, automation and AI initiatives across merchandising, growth and competitive intelligence, with briefings for the co-founders.',
    work: ['merchandising-pipeline', 'internal-apps', 'store-reputation-monitor', 'ai-share-of-voice', 'pricing-tracker', 'seo-audit', 'growth-reports'],
  },
  {
    org: 'reliance' as const,
    name: 'Reliance Retail',
    role: 'Data Analyst, JioMart (Aug 2024 – Feb 2026); Summer Intern (May – Aug 2024)',
    dates: 'May 2024 – Feb 2026',
    place: 'Bengaluru',
    scope: 'Product & Program Analytics team: LLM review and image moderation. Finance team: P&L and invoice automation. Started as a Summer Intern doing data science work.',
    work: ['review-moderation', 'image-moderation', 'keyword-suggestion', 'pnl-reporting', 'invoice-validation', 'delivery-incentives', 'rag-qa'],
  },
];

export const education = {
  degree: 'B.Tech, Artificial Intelligence & Data Science',
  school: 'Ramachandra College of Engineering, Eluru',
  dates: '2020 – 2024',
  certs: [
    { issuer: 'DeepLearning.AI', name: 'ChatGPT Prompt Engineering for Developers' },
    { issuer: 'DeepLearning.AI', name: 'Fast Prototyping of GenAI Apps with Streamlit' },
  ],
};

// Footer index and palette: plain names, no developer paths.
export const tree: Array<{ href: string; label: string; note: string; org: Org; file?: boolean }> = [
  ...cases.map((c) => ({ href: `/work/${c.slug}/`, label: c.title, note: `Case study, ${orgName[c.org]}`, org: c.org as Org })),
  { href: '/archive/', label: 'All projects', note: 'Every project on the resume, in one table.', org: 'general' },
  { href: '/resume.pdf', label: 'Resume (PDF)', note: 'The source of every figure on this site.', org: 'general', file: true },
];
