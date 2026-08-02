// Port of the morProgress directive: .mor-progress > .progress-background >
// .progress-handle with a percentage width.
export function MorProgress({ value, max }: { value: number; max: number }) {
  const width = !max || !value || value > max ? 0 : (100 / max) * value;
  return (
    <div className="mor-progress">
      <div className="progress-background">
        <div className="progress-handle" style={{ width: `${width}%` }}></div>
      </div>
    </div>
  );
}
