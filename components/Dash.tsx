/** Shows a value, or a muted dash when it wasn't published. */
export default function Dash({ v }: { v: string | number | null | undefined }) {
  return v === null || v === undefined || v === "" ? <span className="mute">—</span> : <>{v}</>;
}
