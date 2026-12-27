const ivory = "#fff3d8";
const navy = "#101d36";
const blue = "#1557e8";

// The hotspot is specified in CSS pixels relative to each SVG's top left.
function cursor(size: number, x: number, y: number, shapes: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" stroke-linejoin="round" stroke-linecap="round">${shapes}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${x} ${y}`;
}

const arrow = "M2 2L27 17L17 18.5L22 27L16 30L11 21L3 28Z";
const seam = cursor(26, 2, 2, `
  <path d="${arrow}" fill="#991c29" stroke="${navy}" stroke-width="3.4"/>
  <path d="${arrow}" fill="#991c29" stroke="${ivory}" stroke-width="1.9"/>
  <path d="M4 15Q10 14 14 10M4 19Q13 17 17 12" stroke="${ivory}" stroke-width="1.35" stroke-dasharray="1.45 2.1" fill="none"/>
`);

const glove = cursor(30, 11, 2, `
  <g stroke="${navy}" stroke-width="1.1" fill="${ivory}">
    <path d="M9 26L2 17Q1 13 5 14L9 18V4Q9 0 13 2L14 4V12Q16 8 19 11Q22 9 24 13Q29 11 29 16L27 23L25 26Z"/>
    <path d="M9 12Q11 10 14 12L15 17L10 18Z M14 12Q17 10 19 11L20 17L15 17Z M19 12L24 12L25 17L20 17Z M24 13Q28 11 29 15L28 18L25 18Z" fill="${blue}"/>
    <path d="M10 7H13M9 18L7 20M15 17L16 23M20 17L20 23M25 17L24 23" stroke-width=".85"/>
    <rect x="9" y="25" width="17" height="6" rx="1.5" fill="${blue}"/>
    <path d="M21 27H25V29H21Z" fill="#d63335" stroke="none"/>
  </g>
`);

const corners = "M3 10V3H10M22 3H29V10M29 22V29H22M10 29H3V22";
const hawkEye = cursor(32, 16, 16, `
  <path d="${corners}" fill="none" stroke="${ivory}" stroke-width="3.7"/>
  <path d="${corners}" fill="none" stroke="${blue}" stroke-width="2.5"/>
  <circle cx="16" cy="16" r="6.4" fill="#bc2633" stroke="${ivory}" stroke-width="1.1"/>
  <path d="M11 18Q16 16 18 11M14 21Q19 18 21 14" stroke="${ivory}" fill="none" stroke-dasharray="1.3 1.7"/>
`);

// Use native cursor inheritance so nested SVGs keep their control's cursor.
// Escaped Tailwind group/card identifies the shared grid and list card root.
const styles = `
  @media (hover: hover) and (pointer: fine) and (forced-colors: none) {
    html, body { cursor: ${seam}, auto; }
    :is(a[href], button, summary, [role="button"], [role="link"], [data-cursor="pointer"], .cursor-pointer, label[for], select, input:is([type="submit"], [type="button"], [type="checkbox"], [type="radio"])) {
      cursor: ${glove}, pointer;
    }
    .group\\/card, .group\\/card :is(a[href], [data-cursor="pointer"]):not([aria-label]) {
      cursor: ${hawkEye}, crosshair;
    }
    :is(input:not([type]),input[type="text"],input[type="email"],input[type="search"],input[type="password"],input[type="tel"],input[type="url"],input[type="number"],textarea,[contenteditable="true"],[contenteditable="true"] *) {
      cursor: text;
    }
    :disabled, [aria-disabled="true"] { cursor: not-allowed !important; }
  }
`;

export function CustomCursor() {
  return <style>{styles}</style>;
}
