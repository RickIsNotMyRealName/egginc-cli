export type PathPart = string | number;

export function parsePathExpr(expr: string): PathPart[] {
  const parts: PathPart[] = [];
  let i = 0;
  while (i < expr.length) {
    if (expr[i] === ".") { i++; continue; }
    if (expr[i] === "[") {
      const j = expr.indexOf("]", i);
      if (j === -1) throw new Error(`Bad path (missing ]): ${expr}`);
      const n = Number(expr.slice(i + 1, j));
      if (!Number.isInteger(n)) throw new Error(`Bad index: ${expr.slice(i, j + 1)}`);
      parts.push(n);
      i = j + 1;
      continue;
    }
    let j = i;
    while (j < expr.length && expr[j] !== "." && expr[j] !== "[") j++;
    parts.push(expr.slice(i, j));
    i = j;
  }
  return parts;
}

export function getByPath(obj: any, expr: string): any {
  if (!expr || expr === ".") return obj;
  const parts = parsePathExpr(expr);
  let cur: any = obj;
  for (const p of parts) {
    if (cur === null || cur === undefined) return undefined;
    cur = cur[p as any];
  }
  return cur;
}
