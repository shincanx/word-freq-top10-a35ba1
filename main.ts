const { readFileSync, writeFileSync, readdirSync } = require('node:fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = readdirSync(inDir);
let name = '';
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith('.in')) { name = names[i]; break; }
}
const buf = readFileSync(inDir + '/' + name);
const n = buf.length;

let cap = 1024;
while (cap < 262144 && cap * 3 < n) cap <<= 1;
let mask = cap - 1;
let hashes = new Int32Array(cap);
let starts = new Int32Array(cap);
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);
let slots = new Int32Array(cap);
let distinct = 0;

function grow() {
  const oldHashes = hashes, oldStarts = starts, oldLens = lens, oldCounts = counts, oldSlots = slots;
  cap <<= 1;
  mask = cap - 1;
  hashes = new Int32Array(cap);
  starts = new Int32Array(cap);
  lens = new Int32Array(cap);
  counts = new Int32Array(cap);
  slots = new Int32Array(cap);
  for (let s = 0; s < distinct; s++) {
    const o = oldSlots[s];
    let idx = oldHashes[o] & mask;
    while (counts[idx] !== 0) idx = (idx + 1) & mask;
    hashes[idx] = oldHashes[o];
    starts[idx] = oldStarts[o];
    lens[idx] = oldLens[o];
    counts[idx] = oldCounts[o];
    slots[s] = idx;
  }
}

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) { i++; continue; }
  const start = i;
  let h = 5381;
  do {
    h = (((h << 5) + h) ^ c) | 0;
    i++;
    if (i >= n) break;
    c = buf[i];
  } while (c >= 97 && c <= 122);
  const len = i - start;
  let idx = h & mask;
  for (;;) {
    const cnt = counts[idx];
    if (cnt === 0) {
      hashes[idx] = h;
      starts[idx] = start;
      lens[idx] = len;
      counts[idx] = 1;
      slots[distinct++] = idx;
      if (distinct * 10 > cap * 7) grow();
      break;
    }
    if (hashes[idx] === h && lens[idx] === len) {
      const s0 = starts[idx];
      let j = 0;
      while (j < len && buf[s0 + j] === buf[start + j]) j++;
      if (j === len) { counts[idx] = cnt + 1; break; }
    }
    idx = (idx + 1) & mask;
  }
}

// Top 10, kept sorted best first: count desc, then word bytes asc.
const top = new Int32Array(10);
let topLen = 0;
for (let s = 0; s < distinct; s++) {
  const idx = slots[s];
  const cnt = counts[idx];
  if (topLen === 10) {
    const worst = top[9];
    const wc = counts[worst];
    if (cnt < wc) continue;
    if (cnt === wc) {
      // candidate must be lexicographically before the current worst
      const a = starts[idx], al = lens[idx];
      const b = starts[worst], bl = lens[worst];
      const m = al < bl ? al : bl;
      let j = 0;
      while (j < m && buf[a + j] === buf[b + j]) j++;
      const before = j < m ? buf[a + j] < buf[b + j] : al < bl;
      if (!before) continue;
    }
  }
  let pos = topLen < 10 ? topLen : 9;
  while (pos > 0) {
    const other = top[pos - 1];
    const oc = counts[other];
    if (cnt < oc) break;
    if (cnt === oc) {
      const a = starts[idx], al = lens[idx];
      const b = starts[other], bl = lens[other];
      const m = al < bl ? al : bl;
      let j = 0;
      while (j < m && buf[a + j] === buf[b + j]) j++;
      const before = j < m ? buf[a + j] < buf[b + j] : al < bl;
      if (!before) break;
    }
    if (pos < 10) top[pos] = other;
    pos--;
  }
  top[pos] = idx;
  if (topLen < 10) topLen++;
}

let out = '';
for (let t = 0; t < topLen; t++) {
  const idx = top[t];
  out += buf.toString('latin1', starts[idx], starts[idx] + lens[idx]) + ' ' + counts[idx] + '\n';
}
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out);
process.exit(0);
