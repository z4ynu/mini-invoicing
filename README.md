# Mini Invoicing: take-home challenge

Mini Invoicing is a small app that service businesses use to bill their customers. Several businesses share the same system, and each one should only ever see its own data.

You're taking over the code. It works, mostly.

## Ground rules

- **Spend 3 hours at most.** We don't expect everyone to finish. Unfinished work with a clear note is fine.
- **AI tools are allowed**, including Claude Code. You're responsible for everything you submit, and we'll ask you to explain it and change it on a call.
- **Ask questions.** If something is unclear, email us. If you'd rather not wait, make a decision and write it down.
- Keep the existing API response fields working. You can add new ones.

## Getting started

You need Node.js 22.12 or newer. There is no database to install: the app runs Postgres in memory.

```bash
npm install
git init && git add -A && git commit -m "Starter code"
npm run dev         # app on http://localhost:5173, API on http://localhost:3001
npm test
npm run typecheck
```

Restarting the API resets the data. The "Signed in as" menu stands in for a real login, so you can ignore the demo tokens.

| Folder | Contents |
|---|---|
| `server/src` | Express API, database schema and seed data |
| `server/tests` | API tests |
| `client/src` | React app |

## Your tasks

### 1. Fix a bug

This came in from support:

> Some customers say their totals are wrong. A couple of them swear they've paid in full and we're still chasing them.

Find out what's going on. Write a test that fails because of the bug, then fix it.

### 2. Review access control

Check that a business can't see or change another business's data. Fix anything you find, and add a test for it.

### 3. Add refunds

Let users record a refund on an invoice.

- API: `POST /api/invoices/:id/refunds` with a body like `{ "amount": 25.50 }`. Return the updated invoice, as the payments endpoint does.
- App: add a way to record a refund, and show refunds on the invoice.

### 4. Write `NOTES.md` (one page at most)

- What caused the bug in task 1, and how you confirmed it
- What you found in task 2
- Any decisions or assumptions you made in task 3
- Something your AI tool got wrong or that you chose not to accept, if you used one
- What you'd do next with another day

## Submitting

Commit as you go. Then send us a private repository link, or a zip that includes the `.git` folder but not `node_modules`.

Afterwards we'll have a 45-minute call. You'll walk us through your code, make a small change to it, and review a short piece of code with us. You can use your AI tools on the call too.
