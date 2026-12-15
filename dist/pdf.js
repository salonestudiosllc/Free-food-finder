// Minimal, dependency-free PDF writer (text only, US Letter, Helvetica, WinAnsi/Latin-1).
// blocks: [{text, size?, bold?, gap?}] — long lines wrap automatically; pages break automatically.
const map = { '≈': '~', '·': '-', '—': '-', '–': '-', '’': "'", '‘': "'", '“': '"', '”': '"', '↗': '', '♥': '', '♡': '', '◷': '', '✓': '', '…': '...', '•': '-' };
export function toLatin1(s) {
  return String(s ?? '').replace(/[^\x00-\xff]/g, c => map[c] ?? '?').replace(/[\x00-\x08\x0b-\x1f]/g, ' ');
}
const esc = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
function wrap(text, size) {
  const max = Math.floor(500 / (size * 0.5)); // approx chars per line for Helvetica
  const out = [];
  for (const para of toLatin1(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/)) {
      if (!word) continue;
      if ((line + ' ' + word).trim().length > max) { if (line) out.push(line); line = word.length > max ? word.slice(0, max) : word; }
      else line = (line + ' ' + word).trim();
    }
    out.push(line);
  }
  return out;
}
export function makePDF(blocks) {
  const pages = []; let ops = []; let y = 742;
  const newPage = () => { pages.push(ops); ops = []; y = 742; };
  for (const b of blocks) {
    const size = b.size || 10, lead = size * 1.35;
    y -= b.gap ?? 4;
    for (const line of wrap(b.text, size)) {
      if (y < 56) newPage();
      ops.push(`BT /${b.bold ? 'F2' : 'F1'} ${size} Tf 56 ${y.toFixed(1)} Td (${esc(line)}) Tj ET`);
      y -= lead;
    }
  }
  pages.push(ops);
  const objs = [];
  const add = s => { objs.push(s); return objs.length; };
  const catalog = add(''), pagesObj = add('');
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids = [];
  pages.forEach((p, i) => {
    const footer = `BT /F1 8 Tf 56 30 Td (${esc(toLatin1('Around Thee Table - page ' + (i + 1) + ' of ' + pages.length + ' - Always call providers before visiting.'))}) Tj ET`;
    const content = [...p, footer].join('\n');
    const stream = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${stream} 0 R >>`));
  });
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objs[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n'; const offsets = [];
  objs.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return bytes;
}
