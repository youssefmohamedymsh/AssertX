// node check-report.mjs   (reads the secret names below from the environment, prints only yes or no)
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
try { await import('dotenv/config'); } catch { /* no .env support here: use the shell's variables */ }
const secrets = ['TEST_PASSWORD'].map((n) => process.env[n]).filter(Boolean);
if (!secrets.length) { console.error('No secret is set in the environment, so nothing was checked'); process.exit(2); }
const html = readFileSync('playwright-report/index.html', 'utf8');
const packed = html.match(/data:application\/zip;base64,([A-Za-z0-9+/=]+)/);
if (!packed) { console.error('No packed data found in the report, so nothing was checked'); process.exit(2); }
const z = Buffer.from(packed[1], 'base64');
let text = html;
for (let p = z.indexOf('PK\x01\x02', 0, 'latin1'); p >= 0 && z.readUInt32LE(p) === 0x02014b50; ) {
  const [method, size, name, extra, comment, at] = [z.readUInt16LE(p + 10), z.readUInt32LE(p + 20), z.readUInt16LE(p + 28), z.readUInt16LE(p + 30), z.readUInt16LE(p + 32), z.readUInt32LE(p + 42)];
  const start = at + 30 + z.readUInt16LE(at + 26) + z.readUInt16LE(at + 28);
  const data = z.subarray(start, start + size);
  text += (method === 8 ? inflateRawSync(data) : data).toString('utf8');
  p += 46 + name + extra + comment;
}
const found = secrets.some((s) => text.includes(s)) || /Authorization: Bearer [\w.-]{8,}/i.test(text);
console.log(found ? 'YES: the report holds a password or token. Do not share it.' : 'No password or token found in the report.');
process.exit(found ? 1 : 0);
