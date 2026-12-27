# Project Rules
These apply to every person and AI tool working on this project. Read this and REQUIREMENTS.md first.

## Use
- TypeScript in strict mode
- The stack in REQUIREMENTS.md
- Environment variables or Cloudflare secrets for all keys
- Stable, maintained packages with a committed lockfile
- Design tokens for colours, type and spacing
- Small, focused files and clear names
- Zod validation for all outside data
- Motion and GSAP for every animation and transition
- Reduced-motion support for every animation

## Do not use
- API keys or secrets in frontend code (anything prefixed `VITE_` is public)
- `any`, unless explained in a comment
- `dangerouslySetInnerHTML` or `innerHTML` with AI or user text
- Multiple keys or accounts to bypass rate limits
- UI template kits or generic gradient "AI" styling
- CSS `transition`, `animation` or `@keyframes`, including those from third-party components
- Animation that is only decoration or delays the user
- New dependencies without a clear reason
- Logs containing keys, audio, transcripts or IP addresses

## GitHub and secrets
**Never upload sensitive information to GitHub. Put every sensitive file in `.gitignore` before the first commit.**

Sensitive: API keys, tokens, passwords, `.env` and `.dev.vars` files, private keys, certificates, service account files, database dumps, user recordings and transcripts, personal data.

Minimum `.gitignore`:

```gitignore
.env
.env.*
!.env.example
.dev.vars
.dev.vars.*
!.dev.vars.example
*.pem
*.key
*.p12
credentials*.json
service-account*.json
*.sqlite
*.db
*.sql.gz
recordings/
transcripts/
*.log
.wrangler/
node_modules/
dist/
coverage/
test-results/
playwright-report/
.DS_Store
```

- Commit only `.env.example` or `.dev.vars.example`, with empty values.
- Run `git status` and review `git diff --staged` before each commit.
- Turn on GitHub push protection and run a secret scanner (gitleaks) in CI.
- `.gitignore` does not remove files that are already tracked.
- If a secret is pushed: **revoke it and create a new one immediately**, then clean the history. Deleting the file is not enough.

## Before merging
- Type check, lint and tests pass
- Works on a phone and a desktop
- Keyboard and contrast checked
- Animations smooth on a mid-range phone and calm with reduced motion on
- Fallbacks tested by simulating provider failures
- No secrets in the diff
