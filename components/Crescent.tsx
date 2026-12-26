/** Loading screen: a crescent that grows to a full disc as the textures arrive. */
export function Crescent({ value, done }: { value: number; done: boolean }) {
  const r = 46;
  const bulge = Math.abs(1 - 2 * value) * r;
  const lit = `M50 ${50 - r} A${r} ${r} 0 0 1 50 ${50 + r} A${bulge} ${r} 0 0 ${value < 0.5 ? 0 : 1} 50 ${50 - r}Z`;
  const percent = Math.round(value * 100);
  return (
    <div className={`loader${done ? " is-done" : ""}`}>
      <div
        role="progressbar"
        aria-label="Loading Earth"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <svg viewBox="0 0 100 100" width="132" height="132" aria-hidden="true">
          <circle cx="50" cy="50" r={r} fill="#1b1d22" />
          <path d={lit} fill="#e4dfd4" />
        </svg>
        <p>Loading Earth, {percent}%</p>
      </div>
    </div>
  );
}
