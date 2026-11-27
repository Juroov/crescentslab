const paths = {
  arrow: "M4.5 12h14m-5.5-5.5 5.5 5.5-5.5 5.5",
  up: "M12 19V5m-5.5 5.5L12 5l5.5 5.5",
  down: "M12 5v14m-5.5-5.5L12 19l5.5-5.5",
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  menu: "M5 8.5h14m-14 7h14",
  close: "m6 6 12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  copy: "M8 8h11v12H8zM5 16H4V4h11v1",
  check: "m5 12 4 4 10-10",
  search: "M16 16l4 4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
