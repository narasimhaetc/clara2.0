export function contributions(m: { risk: number; type: number }) {
  const bad = m.type === 1 || m.type === 2,
    unsure = m.type === 3,
    fraud = m.type === 2;
  return bad
    ? [34, 22, fraud ? 20 : 12, fraud ? 8 : 2, -4]
    : unsure
      ? [0, -5, 23, 15, -3]
      : [-6, -4, m.risk, -2, -4];
}
