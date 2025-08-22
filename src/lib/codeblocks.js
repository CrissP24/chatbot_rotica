export function extractCodeBlocks(md) {
  const regex = /```(\w+)?\n([\s\S]*?)```/g;
  const blocks = [];
  let m;
  while ((m = regex.exec(md)) !== null) {
    const lang = (m[1] || '').trim();
    const code = (m[2] || '').trim();
    blocks.push({ lang, code });
  }
  return blocks;
}
