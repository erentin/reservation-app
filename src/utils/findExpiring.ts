export function findExpiring(
  products: { id: string; expiry: string; stock: number }[],
  days: number
): string[] {
  if (days < 0) return [];

  const now = new Date();
  const limit = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  return products
    .filter((p) => p.stock > 0)
    .filter((p) => {
      if (!p.expiry) return false;
      const exp = new Date(p.expiry);
      if (Number.isNaN(exp.getTime())) return false;
      return exp >= now && exp <= limit; 
    })
    .map((p) => p.id);
}
