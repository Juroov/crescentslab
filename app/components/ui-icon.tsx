const paths = {
  arrow: "M4.5 12h14m-5.5-5.5 5.5 5.5-5.5 5.5",
  external: "M6 18 18 6M9 6h9v9",
  up: "M12 19V5m-5.5 5.5L12 5l5.5 5.5",
  down: "M12 5v14m-5.5-5.5L12 19l5.5-5.5",
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  pause: "M9 6v12m6-12v12",
  play: "m9 5 10 7-10 7Z",
  menu: "M5 8.5h14m-14 7h14",
  close: "m6 6 12 12M18 6 6 18",
  plus: "M5 12h14",
  copy: "M8 8h11v12H8zM5 16H4V4h11v1",
  check: "m5 12 4 4 10-10",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
      {name === "plus" && <path className="disclosure-stroke" d="M12 5v14" />}
    </svg>
  );
}
