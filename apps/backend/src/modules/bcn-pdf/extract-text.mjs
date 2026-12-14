// Runs in its own process (see pdf-text.extractor.ts): reads a PDF from stdin
// and writes its lines to stdout. A PDF that hangs or eats the memory only
// kills this process.
import { Worker } from 'node:worker_threads';
import { getDocumentProxy } from 'unpdf';

const MAX_MEMORY_MB = 400; // a real document uses about 100

const LINE_TOLERANCE = 4; // rows are 12 points apart; cells of a row, up to 2

// A small compressed page can expand to gigabytes. Node's heap limit does not
// count that data, and pdf.js blocks this thread, so another thread watches.
new Worker(
  `setInterval(() => {
    if (process.memoryUsage.rss() > ${MAX_MEMORY_MB} * 1024 * 1024) {
      process.kill(process.pid, 'SIGKILL');
    }
  }, 20)`,
  { eval: true },
).unref();

// The app shows this text as the reason of the failure.
process.on('uncaughtException', (error) => {
  process.stderr.write(error.message);
  process.exit(1);
});

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);

const data = new Uint8Array(Buffer.concat(chunks));
const pdf = await getDocumentProxy(data, { verbosity: 0 }); // 0: no warnings
if (pdf.numPages !== 1) throw new Error(`Expected 1 page, got ${pdf.numPages}`);

const page = await pdf.getPage(1);
const { items } = await page.getTextContent();
const cells = items
  .filter((item) => item.str?.trim())
  .map((item) => ({
    text: item.str.trim(),
    x: item.transform[4],
    y: item.transform[5],
  }))
  .sort((a, b) => b.y - a.y);

const lines = [];
for (const cell of cells) {
  const line = lines.at(-1);
  if (line && line[0].y - cell.y <= LINE_TOLERANCE) line.push(cell);
  else lines.push([cell]);
}

process.stdout.write(
  lines
    .map((line) =>
      line
        .sort((a, b) => a.x - b.x)
        .map((cell) => cell.text)
        .join(' '),
    )
    .join('\n'),
);
