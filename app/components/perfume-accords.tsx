export function PerfumeAccords({ accords }: { accords: readonly string[] }) {
  return (
    <div className="perfume-accords">
      <p>Main accords</p>
      <ul aria-label="Main accords" role="list">
        {accords.map((accord) => <li key={accord}>{accord}</li>)}
      </ul>
    </div>
  );
}
