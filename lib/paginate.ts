/** Découpe une liste en pages (numérotées à partir de 1). Une page hors limites est ramenée dans la plage. */
export function paginate<T>(items: T[], page: number | string | undefined, perPage: number) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const n = Math.floor(Number(page) || 1);
  const current = Math.min(Math.max(1, n), pageCount);
  const start = (current - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    page: current,
    pageCount,
    total,
    from: total ? start + 1 : 0,
    to: Math.min(total, start + perPage),
  };
}

/** Numéros à afficher : 1 … 4 5 6 … 12 (null = points de suspension). */
export function pageNumbers(page: number, pageCount: number): (number | null)[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const set = new Set([1, pageCount, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((p) => set.add(p));
  if (page >= pageCount - 2) [pageCount - 3, pageCount - 2, pageCount - 1].forEach((p) => set.add(p));
  const nums = [...set].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  nums.forEach((p, i) => {
    if (i && p - nums[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}
