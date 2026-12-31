const cloud = "M19 58a14 14 0 0 1-2-28 21 21 0 0 1 40-3A16 16 0 0 1 58 58Z";
const shapes = [
  `<path d="${cloud}" fill="url(#g)"/><path d="M43 29q10 7 20 8-1 19-20 26-18-7-19-26 10-1 19-8" fill="#fafaff" stroke="#accfff" stroke-width="1.5"/><path d="m34 45 6 6 12-12" fill="none" stroke="#5689fc" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`,
  '<path d="M43 6A29 29 0 1 0 69 43 25 25 0 0 1 43 6" fill="url(#g)"/><path d="M53 9q1 11 11 12-10 1-11 12-1-11-11-12 10-1 11-12" fill="#ffaf72"/><path d="M19 37C-24 79 78 38 71 23Q70 19 60 23" fill="none" stroke="#a97af8" stroke-width="3.5"/>',
  '<path d="M2 33C23 -3 41 36 70 9 51 49 30 13 2 33 M3 47C22 14 46 55 76 24 59 65 32 27 3 47 M12 58C33 31 48 67 69 45 57 78 28 48 12 58" fill="url(#g)"/>',
  '<path d="M12 39Q8 23 14 8Q29 10 36 19L47 19Q54 11 65 9L65 37Q83 59 53 60H20Q-5 58 12 39" fill="url(#g)"/><path d="M20 25 19 16 28 22M52 22 60 16 59 26" fill="#ffe1ef"/><path d="M27 38v4m23-4v4m-16 4q2 5 5 0 2 5 5 0" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>',
  `<path d="${cloud}" fill="url(#g)"/><path d="M39 25h16L43 39h12L30 65l5-19H24Z" fill="#fffdf1"/>`,
];
const colors = [
  ["#88eaff", "#3967f8"],
  ["#ffb2e9", "#7246ee"],
  ["#64eacc", "#0797ab"],
  ["#ffbdd5", "#fa5e93"],
  ["#ffd782", "#ff7638"],
];
export function brandSvg(name, i) {
  const [a, b] = colors[i] || [
    "hsl(" + ((i * 67) % 360) + ",85%,80%)",
    "hsl(" + ((i * 67 + 42) % 360) + ",66%,48%)",
  ];
  const shape =
    shapes[i] ||
    `<rect x="10" y="5" width="58" height="58" rx="${11 + (i % 17)}" transform="rotate(${i % 2 ? 8 : -8} 39 34)" fill="url(#g)"/><text x="39" y="46" text-anchor="middle" font-size="34" font-family="sans-serif" font-weight="700" fill="white">${name[0]}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 78 70"><defs><linearGradient id="g" x2=".4" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${shape}</svg>`;
}
