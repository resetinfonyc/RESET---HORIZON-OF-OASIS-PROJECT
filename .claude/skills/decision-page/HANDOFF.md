# The Decisions page: what it is and how to set it up

## What it is

One private web page per project that holds every question your Claude needs you to decide. Claude keeps it current. You open it on your phone, read each question, and paste one answer line back into chat. It replaces long chat reports where the questions get buried.

I've used it daily across several projects. It means I can step away for days and still answer five pending decisions in about two minutes.

## What's on the page

- **Where things stand.** A few rows at the top: what's live, what's waiting, and anything that's your step. Each row has a green, amber or red tag.
- **Question cards.** One decision per card. Each card has:
  - **Catch me up:** a short reminder of the project and how the question came up, so it makes sense after a week away.
  - **Context:** two to four plain sentences, with the deciding fact in bold.
  - **Waiting since** and **Blocks:** how long it's been open and what it holds up.
  - **Lettered options (A, B, C):** each has pros and cons, a "Choose this if…" test you can check against what you know, and whether it's easy or hard to undo.
  - **Claude's pick:** already selected and marked "My pick". At least one option always goes a different direction from it, such as waiting, the opposite approach or a smaller version, so you're never just rubber-stamping.
- **Your answer line.** The page builds it from your selections and has a copy button. You paste it into chat. For example:
  `Acme · lead · decisions page of Wed Oct 14, 5:05 PM ET`
  `#58 merge A (approve merge #58 at 3f9a1c2) · trial length B`
- **Also waiting, no rush:** things you owe that aren't choices.
- **Decided:** your answers, newest first, with dates.

## The rules that make it work

1. **Approvals count only in chat.** Clicking on the page approves nothing, and neither do comments on it. Your pasted line or your own words in chat are the approval. This stops a page, a file or another session from ever approving something on your behalf.
2. **Claude republishes the same link** every time a question is added or answered, so your bookmark always shows the current state.
3. **One page per project, one Claude session writes it.** Other sessions make their own page.
4. **Options are never re-lettered once published,** because you might answer from an older copy. The first line of the answer line names the page version, so Claude can tell.
5. **A card you leave out of your answer line stays open.** Silence is never a yes.
6. **No secrets or personal records on the page:** no keys, passwords, customer or staff names, or phone numbers. It uses counts and roles instead. The included checker script flags anything that looks like private data.
7. **One phone ping when a new question lands,** and none for routine updates.

## How to set it up in your Claude (Claude Code)

1. Copy the `decision-page` folder from this kit into `~/.claude/skills/` so you have `~/.claude/skills/decision-page/SKILL.md`. Claude Code picks it up as a skill.
2. You need Node.js for the checker (`scripts/check-page.js`). Claude runs it before each publish.
3. You need the Artifact tool (claude.ai artifacts) available in your Claude, which is how the page is published privately.
4. In a project session, say **"set up a decisions page for this project"**. Claude copies the template, fills it, checks it, publishes it privately and gives you the link. Ask it to save that link in the project's memory so later sessions find it.
5. From then on, say **"what's waiting on me?"** or **"put it on the page"** whenever you like. When you're done choosing, paste the answer line.

## What's in the kit

- `decision-page/SKILL.md`: the full rules Claude follows, covering card fields, the answer line, each checkpoint and privacy.
- `decision-page/assets/template.html`: the page itself. All content lives in one data block at the top of its script, so Claude edits data, never markup.
- `decision-page/scripts/check-page.js`: a pre-publish check for missing fields, private-looking data and the answer line your picks produce.
