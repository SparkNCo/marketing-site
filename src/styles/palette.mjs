/**
 * Brand colors. Edit a value here to update it everywhere it is used.
 * Layouts publish these as CSS variables; Tailwind utilities use the same values.
 */
export const palette = {
  black: "#111111",
  text: "#24211E", // charcoal
  base: "#EFE8DC", // sand
  neutralOne: "#F8F5EF", // linen
  neutralTwo: "#E7D6C3", // clay
  accentOne: "#F98236", // spark orange
  accentTwo: "#B8602B", // rust
  accentThree: "#9A4414", // deep rust
};

const cssVariables = {
  "--black": palette.black,
  "--text": palette.text,
  "--base": palette.base,
  "--neutralOne": palette.neutralOne,
  "--neutralTwo": palette.neutralTwo,
  "--accentOne": palette.accentOne,
  "--accentTwo": palette.accentTwo,
  "--accentThree": palette.accentThree,
};

export function themeCss() {
  const declarations = Object.entries(cssVariables)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n");
  return `:root {\n${declarations}\n}`;
}

/** Tailwind color with opacity support, e.g. text-text/50. */
export function tailwindColor(hex) {
  const value = hex.slice(1);
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgb(${red} ${green} ${blue} / <alpha-value>)`;
}
