# Removed: Web3Forms contact form (2026-11-28)

Removed on branch portfolio-upgrade because the owner declined a third-party form service.
Contact is now mailto, a copy-email button, LinkedIn, GitHub and the resume.
To restore: put each piece back where its heading says, set the WEB3FORMS_KEY repository variable, and rebuild.

## src/pages/index.astro (frontmatter)
```ts
// The Web3Forms public access key. The placeholder must keep its REPLACE_ prefix: chrome.ts shows "not connected" on it.
const accessKey =
  import.meta.env.PUBLIC_WEB3FORMS_KEY || process.env.PUBLIC_WEB3FORMS_KEY || 'REPLACE_WITH_WEB3FORMS_ACCESS_KEY';
```

## src/pages/index.astro (inside .contact, after .contact__main)
```astro
      <form class="contact__form" action="https://api.web3forms.com/submit" method="POST" data-form data-email={person.email}>
        <input type="hidden" name="access_key" value={accessKey} />
        <input type="hidden" name="subject" value="Message from the portfolio site" />
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <p class="mono muted">All fields are required.</p>
        <div class="field">
          <label class="mono" for="f-name">Name</label>
          <input id="f-name" name="name" type="text" autocomplete="name" required />
        </div>
        <div class="field">
          <label class="mono" for="f-email">Email</label>
          <input id="f-email" name="email" type="email" autocomplete="email" required />
        </div>
        <div class="field">
          <label class="mono" for="f-msg">Message</label>
          <textarea id="f-msg" name="message" required></textarea>
        </div>
        <div><button class="btn mono" type="submit">Send message</button></div>
        <p class="form__status mono" data-form-status aria-live="polite"></p>
      </form>
```

## src/scripts/chrome.ts (call initForm() from init())
```ts
function initForm() {
  const form = document.querySelector<HTMLFormElement>('[data-form]');
  if (!form) return;
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const set = (state: string, text: string) => {
    if (!status) return;
    status.dataset.state = state;
    status.textContent = text;
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // aria-disabled, not disabled: the button keeps keyboard focus while a message is sending.
    if (submit?.getAttribute('aria-disabled') === 'true') return;
    const data = Object.fromEntries(new FormData(form).entries());
    if (String(data.access_key ?? '').startsWith('REPLACE_')) {
      set('error', `The form is not connected yet. Email ${form.dataset.email} directly.`);
      return;
    }
    submit?.setAttribute('aria-disabled', 'true');
    set('pending', 'Sending…');
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15_000),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (res.ok && json.success) {
        form.reset();
        set('success', 'Sent. Thank you.');
      } else {
        set('error', `Not sent: ${json.message ?? `server returned ${res.status}`}. Email ${form.dataset.email} instead.`);
      }
    } catch (err) {
      const timedOut = err instanceof DOMException && err.name === 'TimeoutError';
      set(
        'error',
        timedOut
          ? `Not sent: no reply after 15 seconds. Email ${form.dataset.email} instead.`
          : `Not sent: the network request failed. Email ${form.dataset.email} instead.`,
      );
    } finally {
      submit?.removeAttribute('aria-disabled');
    }
  });
}

```

## src/styles/global.css (contact section)
```css
/* aria-disabled, not disabled: the button keeps focus while a message is sending. */
.btn[aria-disabled="true"] { opacity: 0.6; cursor: progress; }
.contact__form { grid-column: 1 / -1; display: grid; gap: 1rem; align-content: start; }
.field label { display: block; color: var(--muted); margin-bottom: 0.35rem; }
.field input, .field textarea {
  width: 100%; font: inherit; color: var(--ink); background: var(--s2);
  border: 1px solid var(--muted); border-radius: 2px; padding: 0.65rem 0.75rem;
}
.field textarea { min-height: 8rem; resize: vertical; }
.field input:focus-visible, .field textarea:focus-visible { outline-offset: 1px; }
.form__status { min-height: 1.35em; }
.form__status[data-state="error"] { color: var(--ink); }
.hp { position: absolute; left: -9999px; }
```

## .github/workflows/deploy.yml (build job, before the build step; also pass PUBLIC_WEB3FORMS_KEY to `npm run build`)
```yaml
      # The contact form key lives under Settings > Secrets and variables > Actions > Variables,
      # in a variable named WEB3FORMS_KEY. A Web3Forms access key is public by design, so a variable is fine.
      - name: Warn when the contact form key is missing
        env:
          WEB3FORMS_KEY: ${{ vars.WEB3FORMS_KEY }}
        run: |
          if [ -z "$WEB3FORMS_KEY" ]; then
            echo "::warning title=Contact form not connected::The WEB3FORMS_KEY variable is empty, so the form will say it is not connected. Add it under Settings > Secrets and variables > Actions > Variables, then re-run this workflow."
          fi
```
