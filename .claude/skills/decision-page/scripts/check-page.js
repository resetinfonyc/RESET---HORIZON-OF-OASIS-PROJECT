// Checks a decision page before publishing, using the page's own checks.
// Usage: node check-page.js <page.html> [--names <file>]
//   --names: a local text file, one name per line (staff, guests, clients), never published.
//            Any of those names found in the page data is reported.
// Prints the title, the problems, possible private data, and the answer line with the picks.
// Exits 1 if anything needs a look.
const fs = require("fs");
const vm = require("vm");

const args = process.argv.slice(2);
const file = args[0];
const namesAt = args.indexOf("--names");
if (!file) { console.error("Usage: node check-page.js <page.html> [--names <file>]"); process.exit(2); }
const html = fs.readFileSync(file, "utf8");

const opens = (html.match(/<script>/g) || []).length, closes = (html.match(/<\/script>/gi) || []).length;
if (opens !== 1 || closes !== 1) {
  console.error("Expected one <script> block, found " + opens + " opening and " + closes + " closing tags. A text field probably contains a closing script tag; reword it.");
  process.exit(1);
}
const start = html.indexOf("<script>") + "<script>".length;
const script = html.slice(start, html.indexOf("</script>"));
if (!/function checkPage/.test(script)) { console.error("No decision-page script found in " + file + ". Rebuild it from the template."); process.exit(2); }

const ctx = {};
vm.createContext(ctx);
try {
  new vm.Script(script, { filename: file, lineOffset: html.slice(0, start).split("\n").length - 1 }).runInContext(ctx);
} catch (e) {
  const where = (String(e.stack).match(/:(\d+)\s*$/m) || String(e.stack).match(/:(\d+)/) || [])[1];
  console.error("The page data does not parse" + (where ? " (line " + where + ")" : "") + ": " + e.message);
  console.error("Usual causes: a straight \" inside a text, a lone \\ in a path, a missing comma or bracket.");
  process.exit(1);
}

const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
const c = ctx.checkPage(ctx.PAGE);
const titleBad = !title || /^Example /.test(title);

// A lone backslash before a letter (a Windows path) silently disappears from the page.
const dataStart = html.indexOf("var PAGE"), dataEnd = html.indexOf("END OF PAGE DATA");
const firstLine = html.slice(0, dataStart).split("\n").length;
html.slice(dataStart, dataEnd).split("\n").forEach((l, i) => {
  if (/\\(?!u[0-9a-fA-F]{4})[A-Za-z]/.test(l)) c.problems.push("Line " + (firstLine + i) + ": a backslash before a letter disappears on the page; write paths with /.");
});

if (namesAt > -1) {
  const text = JSON.stringify(ctx.PAGE).toLowerCase();
  fs.readFileSync(args[namesAt + 1], "utf8").split(/\r?\n/).map(s => s.trim()).filter(s => s.length >= 3).forEach(name => {
    const re = new RegExp("\\b" + name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
    if (re.test(text)) c.hits.push("Name from your list: " + name);
  });
}

console.log("Title: " + (title || "(missing)") + (titleBad ? "   <- set it to \"<Project> Decisions\"" : ""));
console.log("Open questions: " + c.count);
console.log("Problems: " + (c.problems.length ? "\n  - " + c.problems.join("\n  - ") : "none"));
console.log("Possible private data: " + (c.hits.length ? "\n  - " + c.hits.join("\n  - ") + "\n  Remove it, or reword it if it is not private." : "none"));
if (c.count) console.log("Answer line with your picks:\n" + ctx.answerLine(ctx.PAGE, function (q) { return q.pick; }));
process.exit(c.problems.length || c.hits.length || titleBad ? 1 : 0);
