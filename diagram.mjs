// The front-page picture, drawn twice: one row for wide screens, a column for phones.
import { packages } from "./packages.mjs";

const drawings = {
  "masthead.html": { note: "One site header", art: '<rect x="4" y="8" width="56" height="48" rx="5"/><path d="M4 22H60M11 15H24M42 15H45M50 15H53"/><path class="faint" d="M12 32H52M12 40H52M12 48H36"/>' },
  "data-json.html": { note: "Named JSON documents", art: '<path d="M22 8C14 8 16 26 8 32C16 38 14 56 22 56M42 8C50 8 48 26 56 32C48 38 50 56 42 56"/><path d="M24 32H24.1M32 32H32.1M40 32H40.1"/>' },
  "service-contract.html": { note: "Agreement between products", art: '<rect x="3" y="20" width="20" height="24" rx="4"/><rect x="41" y="20" width="20" height="24" rx="4"/><path d="M23 32H41M29 26L23 32L29 38M35 26L41 32L35 38"/>' },
  "plugin-kit.html": { note: "Hosting and writing plugins", art: '<path d="M22 6V18M42 6V18M14 18H50V28C50 39 42 46 32 46C22 46 14 39 14 28ZM32 46V58"/>' },
  "platform-updater.html": { note: "Updates for Windows apps", art: '<path d="M55 30A23 23 0 1 0 50 47M55 14V30H40M32 20V42M24 34L32 42L40 34"/>' },
};

const icon = (file, x, y) => `<g class="ink" transform="translate(${x} ${y})">${drawings[file].art}</g>`;
const label = (x, y, anchor, name, note) =>
  `<text class="name" x="${x}" y="${y}" text-anchor="${anchor}">${name}</text><text class="small" x="${x}" y="${y + 26}" text-anchor="${anchor}">${note}</text>`;

const wide = () => {
  const tiles = packages.map(({ file, name }, i) => {
    const x = i * 244;
    return `<rect class="tile" x="${x + 2}" y="2" width="224" height="206" rx="12"/>${icon(file, x + 82, 34)}${label(x + 114, 144, "middle", name, "")}<text class="small" x="${x + 114}" y="176" text-anchor="middle">${drawings[file].note}</text>`;
  });
  return `<svg class="wide" viewBox="0 0 1204 210" aria-hidden="true">${tiles.join("")}</svg>`;
};

const narrow = () => {
  const rows = packages.map(({ file, name }, i) => {
    const y = i * 96;
    return `<rect class="tile" x="2" y="${y + 2}" width="356" height="84" rx="12"/>${icon(file, 16, y + 12)}${label(100, y + 38, "start", name, drawings[file].note)}`;
  });
  return `<svg class="narrow" viewBox="0 0 360 ${packages.length * 96 - 8}" aria-hidden="true">${rows.join("")}</svg>`;
};

export const diagram = () =>
  `<figure class="picture" role="img" aria-label="The five packages: ${packages.map(({ file, name }) => `${name}, ${drawings[file].note.toLowerCase()}`).join("; ")}">${wide()}${narrow()}</figure>`;
