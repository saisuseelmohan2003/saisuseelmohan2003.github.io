import type { APIRoute } from 'astro';
import { person, cases, archive, orgName, hero } from '../data/site';

export const GET: APIRoute = ({ site }) => {
  const u = (p: string) => new URL(p, site).href;
  const body = `# ${person.name}

> ${person.title}, ${person.city}, India. ${person.availability}. Every figure on this site is taken from his resume (${person.resumeLabel.replace(/^Updated/, 'updated')}).

Latest role: ${hero.latest.role}, ${hero.latest.org}, ${hero.latest.dates}.
Before: ${hero.before.role}, ${hero.before.org}, ${hero.before.dates}.
Thesis: ${person.thesis.join(' ')}

## Case studies

${cases.map((c) => `- [${c.title}](${u(`/work/${c.slug}/`)}) (${orgName[c.org]}): ${c.tldr}`).join('\n')}

## All projects

${archive.map((a) => `- ${a.project}, ${orgName[a.org]}, ${a.year}. Method: ${a.stack}. Outcome: ${a.outcome}.`).join('\n')}

## Files

- [Resume PDF](${u('/resume.pdf')}): ${person.resumeLabel}
- [Archive](${u('/archive/')}): every project in one table
- [Sitemap](${u('/sitemap-index.xml')})

## Contact

- Email: ${person.email}
- LinkedIn: ${person.linkedin}
- GitHub: ${person.github}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
