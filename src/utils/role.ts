const ROLE_RANK: Record<string, number> = {
  operador: 1,
  supervisor: 2,
  admin: 3,
};

export type AppRole = "operador" | "supervisor" | "admin";

export function highestRole(roles: string[]): AppRole | null {
  let best: AppRole | null = null;
  let bestRank = 0;
  for (const r of roles) {
    const rank = ROLE_RANK[r];
    if (rank && rank > bestRank) {
      bestRank = rank;
      best = r as AppRole;
    }
  }
  return best;
}
