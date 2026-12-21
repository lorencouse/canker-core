/** An estimated millimetre either way is within this tool's display tolerance. */
export function measurementChange(before: number, after: number) {
  const delta = after - before;
  return Math.abs(delta) <= 1 ? 'similar' : delta < 0 ? 'narrower' : 'wider';
}
