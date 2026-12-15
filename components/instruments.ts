/*
 * Every instrument is a small SVG string drawn in its own box (w x h) with its base on y = h.
 * The station scene, the thumbnails and the tables all use the same drawing.
 */
const R = (x: number, y: number, w: number, h: number, f: string, rx = 0, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
const C = (x: number, y: number, r: number, f: string, o = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const E = (x: number, y: number, rx: number, ry: number, f: string, o = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const P = (d: string, f: string, o = "") => `<path d="${d}" fill="${f}" ${o}/>`;
const L = (d: string, s: string, w = 2, o = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const T = (x: number, y: number, t: string, f: string, s = 8, o = "") => `<text x="${x}" y="${y}" fill="${f}" font-size="${s}" font-family="ui-monospace,Consolas,monospace" font-weight="600" ${o}>${t}</text>`;
const rep = (n: number, fn: (i: number) => string) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const knob = (x: number, y: number, r: number) => C(x, y, r, "url(#iDark)") + C(x, y, r * 0.68, "#4a5057") + L(`M${x} ${y - r * 0.6}V${y - r * 0.15}`, "#f4f4f2", 1.6);
const feet = (a: number, b: number, h: number) => R(a, h - 5, 16, 5, "#22262a", 2) + R(b, h - 5, 16, 5, "#22262a", 2);
const OUT = `stroke="#17191c" stroke-opacity=".14"`;
const GL = `stroke="#5f7f8c" stroke-opacity=".55" stroke-width="1.5"`;

/** Shared gradients. Rendered once per page. */
export const DEFS = `<defs>
${[["iWhite", "#ffffff", "#dfe3e5"], ["iGrey", "#d3d8db", "#a4acb1"], ["iDark", "#454b52", "#1b1e22"], ["iBlack", "#2c3035", "#0f1113"], ["iScreen", "#123447", "#071620"], ["iBlue", "#3f78ab", "#234d73"], ["iYellow", "#f6c445", "#d99a1c"], ["iOrange", "#ee8a3c", "#c9601a"], ["iGreen", "#3d8a67", "#1f5b41"], ["iGlass", "#ffffff", "#cfe3ea"], ["iRed", "#cf4a4a", "#9c2a2f"], ["iWood", "#f3ece0", "#d9cbb3"]]
  .map(([id, a, b]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join("")}
<linearGradient id="iSteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa3a9"/><stop offset=".3" stop-color="#f3f5f6"/><stop offset=".7" stop-color="#c4cbcf"/><stop offset="1" stop-color="#87919a"/></linearGradient>
<radialGradient id="iShadow"><stop offset="0" stop-color="#111" stop-opacity=".26"/><stop offset="1" stop-color="#111" stop-opacity="0"/></radialGradient>
<radialGradient id="iLens"><stop offset="0" stop-color="#6d8fb0"/><stop offset=".45" stop-color="#1b2a3c"/><stop offset="1" stop-color="#0a0d11"/></radialGradient>
</defs>`;

export interface Art { w: number; h: number; art: string }
const A = (w: number, h: number, ...parts: string[]): Art => ({ w, h, art: parts.join("") });

export const ART: Record<string, Art> = {
  pi: A(190, 112,
    R(4, 10, 92, 70, "url(#iBlack)", 6), R(10, 16, 80, 56, "url(#iScreen)", 3), L("M18 56l12-14 10 8 14-22 12 16 16-10", "#5fd0a8", 2), T(18, 28, "AI KIT", "#9fd8ee", 7),
    P("M36 80h28l8 26H28z", "url(#iDark)"), R(18, 104, 64, 8, "url(#iDark)", 3),
    R(104, 74, 82, 34, "#eef6f2", 5, `fill-opacity=".6" ${GL}`), R(109, 84, 72, 18, "url(#iGreen)", 2), R(122, 78, 18, 12, "url(#iSteel)", 1), R(116, 92, 8, 6, "#111"), R(152, 82, 14, 14, "url(#iBlack)", 1),
    rep(9, (i) => R(112 + i * 4, 86, 2, 3, "#e8c45a")), R(168, 88, 14, 10, "url(#iSteel)", 1), C(176, 80, 1.6, "#4be08f"), L("M96 94c4 0 4 2 8 2", "#c0392b", 2), feet(106, 168, 112)),
  rack: A(180, 178,
    R(8, 2, 164, 172, "url(#iBlack)", 6), R(18, 12, 144, 150, "#0b0d0f", 2),
    rep(4, (u) => { const y = 18 + u * 36; return R(22, y, 136, 28, u === 3 ? "url(#iGrey)" : "url(#iDark)", 2) + (u === 3 ? rep(8, (i) => R(34 + i * 14, y + 7, 8, 14, "#8d969c", 2)) : rep(12, (i) => R(40 + i * 9, y + 6, 7, 7, "#0b0d0f", 1) + R(40 + i * 9, y + 15, 7, 7, "#0b0d0f", 1) + (((i * 7 + u * 3) % 4) ? C(43.5 + i * 9, y + 25, 1, "#57e39a") : "")) + C(30, y + 10, 2, "#57e39a") + C(30, y + 18, 2, "#f0b53d")); }),
    L("M58 48C60 62 78 60 76 70", "#4a90c9", 2.4), L("M94 48c0 12 18 10 18 22", "#e0a030", 2.4), L("M130 48c4 12-8 14-6 22", "#4a90c9", 2.4), L("M67 84c2 12 20 10 18 22", "#4a90c9", 2.4), L("M121 84c0 12 8 12 8 22", "#d05a4a", 2.4), feet(18, 146, 178)),
  fpga: A(190, 96,
    P("M14 92L34 8h132l14 84z", "url(#iBlue)", OUT), P("M18 88l1-5h158l1 5z", "#17324c"), R(78, 30, 40, 34, "url(#iBlack)", 2), T(84, 50, "ARTIX", "#b9c4cc", 8),
    rep(8, (i) => R(40 + i * 14, 72, 8, 9, "url(#iWhite)", 1) + R(42 + i * 14, i % 3 ? 73 : 77, 4, 3, "#222")), rep(8, (i) => C(44 + i * 14, 67, 1.8, i % 3 ? "#6df0a0" : "#35506a")),
    R(44, 14, 34, 11, "#101214", 1), T(47, 23, "2026", "#ff6b4a", 9), R(124, 14, 30, 12, "url(#iSteel)", 1), R(132, 34, 22, 22, "url(#iGrey)", 1), rep(5, (i) => R(52 + (i % 2) * 8, 32 + i * 6, 5, 3, "#e8c45a")), feet(20, 154, 96)),
  vr: A(190, 104,
    P("M52 32C62 4 128 4 138 32", "none", `stroke="#cfd4d7" stroke-width="9"`), R(34, 28, 122, 56, "url(#iWhite)", 26, OUT), R(42, 35, 106, 42, "url(#iBlack)", 20),
    C(66, 56, 9, "url(#iLens)"), C(124, 56, 9, "url(#iLens)"), R(88, 44, 14, 24, "#2c3035", 6), C(95, 51, 2.4, "#6d8fb0"), C(95, 61, 2.4, "#6d8fb0"), R(84, 80, 22, 12, "#d4d9dc", 6),
    R(6, 78, 24, 24, "url(#iWhite)", 9, OUT), C(18, 86, 5, "#22262a"), R(160, 78, 24, 24, "url(#iWhite)", 9, OUT), C(172, 86, 5, "#22262a"), R(56, 92, 78, 12, "url(#iDark)", 5)),
  scope: A(232, 140,
    L("M86 10C92-4 140-4 146 10", "#5a6168", 7), R(4, 8, 224, 126, "url(#iWhite)", 9, OUT), R(14, 18, 126, 86, "url(#iBlack)", 5), R(20, 24, 114, 74, "url(#iScreen)", 2),
    rep(5, (i) => L(`M${39 + i * 19} 24v74`, "#3b6a80", 0.6)) + rep(4, (i) => L(`M20 ${39 + i * 15}h114`, "#3b6a80", 0.6)),
    L("M20 50c8-26 14-26 22 0s14 26 22 0 14-26 22 0 14 26 22 0 14-26 26-4", "#ffd34d", 2.2), L("M20 84h14V70h16v14h16V70h16v14h16V70h16v14h20", "#4fd6e8", 2),
    knob(160, 34, 11), knob(188, 34, 8), knob(212, 34, 8), rep(8, (i) => R(150 + (i % 4) * 18, 54 + Math.floor(i / 4) * 12, 13, 7, i === 0 ? "#3fb27f" : "#b9c0c4", 2)),
    rep(4, (i) => knob(157 + i * 18, 92, 7)), rep(4, (i) => C(157 + i * 18, 116, 7, "url(#iSteel)", OUT) + C(157 + i * 18, 116, 3, "#22262a")),
    R(16, 110, 18, 12, "#c9cfd2", 3), T(44, 119, "100 MHz", "#59636a", 8), L("M157 122c0 22-40 6-52 16", "#33383d", 3), feet(20, 196, 140)),
  psu: A(172, 126,
    R(4, 4, 164, 118, "url(#iGrey)", 7, OUT), R(12, 12, 148, 102, "url(#iWhite)", 4), R(20, 20, 64, 30, "#131619", 3), R(90, 20, 62, 30, "#131619", 3),
    T(26, 41, "12.00", "#ff6a55", 17), T(96, 41, "05.00", "#62e59a", 17), knob(38, 72, 11), knob(68, 72, 11), knob(106, 72, 11), knob(136, 72, 11),
    rep(6, (i) => C(30 + i * 22, 100, 5.5, ["#c0392b", "#1b1e22", "#2e7d52"][i % 3]) + C(30 + i * 22, 100, 2, "#f4f4f2")), feet(14, 140, 126)),
  funcgen: A(204, 104,
    R(4, 4, 196, 96, "url(#iDark)", 7), R(12, 12, 92, 62, "url(#iScreen)", 3), L("M18 44c7-26 13-26 20 0s13 26 20 0 13-26 20 0 13 26 20 0", "#ffd34d", 2), T(18, 68, "1.000 kHz", "#9fd8ee", 9),
    rep(9, (i) => R(114 + (i % 3) * 14, 14 + Math.floor(i / 3) * 13, 11, 9, "#c9cfd2", 2)), knob(178, 33, 14), C(122, 80, 7, "url(#iSteel)"), C(122, 80, 3, "#111"), C(150, 80, 7, "url(#iSteel)"), C(150, 80, 3, "#111"),
    C(178, 80, 7, "url(#iSteel)"), C(178, 80, 3, "#111"), R(14, 82, 20, 9, "#3fb27f", 2), rep(3, (i) => R(42 + i * 20, 82, 15, 9, "#6b737a", 2)), feet(16, 172, 104)),
  meter: A(116, 164,
    R(10, 4, 78, 156, "url(#iYellow)", 14, OUT), R(18, 12, 62, 140, "url(#iBlack)", 9), R(24, 20, 50, 30, "#b9c8b4", 3), T(28, 42, "230.4", "#1b2418", 15), rep(4, (i) => R(25 + i * 13, 56, 10, 6, "#f0c24a", 2)),
    C(49, 92, 20, "#383e44"), C(49, 92, 14, "url(#iDark)"), L("M49 92V79", "#f6c445", 3), rep(9, (i) => { const a = ((-200 + i * 27.5) * Math.PI) / 180; return C(+(49 + 24 * Math.cos(a)).toFixed(1), +(92 + 24 * Math.sin(a)).toFixed(1), 1.3, "#f4f4f2"); }),
    C(32, 136, 5, "#c0392b"), C(49, 136, 5, "#0b0d0f", `stroke="#777"`), C(66, 136, 5, "#c0392b"), L("M66 136c20 8 34-14 34-44V60", "#c0392b", 3.5), L("M49 138c10 20 60 14 60-30V70", "#1b1e22", 3.5), R(97, 34, 6, 28, "#c0392b", 3), L("M100 34V22", "#9aa3a9", 2), R(106, 44, 6, 28, "#1b1e22", 3), L("M109 44V32", "#9aa3a9", 2)),
  spectro: A(240, 124,
    P("M4 118V50q0-12 12-12h82l14-26q3-6 10-6h98q16 0 16 16v96z", "url(#iWhite)", OUT), R(128, 18, 84, 46, "url(#iBlack)", 4), R(133, 23, 74, 36, "url(#iScreen)", 2), L("M138 54c12 0 12-24 20-24s8 18 16 18 8-12 14-12 8 18 14 18", "#6fe0b4", 2),
    R(14, 50, 94, 40, "url(#iDark)", 5), R(20, 56, 82, 28, "#23282d", 3), rep(2, (i) => R(38 + i * 26, 60, 12, 20, "url(#iGlass)", 1, `fill-opacity=".85"`) + R(39 + i * 26, 68, 10, 11, i ? "#8e7cc3" : "#79b6d8")),
    R(4, 98, 232, 4, "#3b7f86"), rep(4, (i) => R(134 + i * 18, 74, 13, 9, i ? "#b9c0c4" : "#3b7f86", 2)), T(16, 114, "UV-VIS", "#6b7880", 8), feet(16, 206, 124)),
  balance: A(146, 150,
    R(16, 6, 114, 98, "url(#iGlass)", 3, `fill-opacity=".5" ${GL}`), L("M73 8v94", "#5f7f8c", 1, `opacity=".4"`), R(12, 2, 122, 7, "url(#iGrey)", 3), E(73, 88, 30, 5, "url(#iSteel)"), R(69, 90, 8, 12, "#9aa3a9"),
    R(62, 70, 22, 17, "url(#iGlass)", 2, GL), R(64, 78, 18, 8, "#f1efe8"), R(6, 102, 134, 42, "url(#iWhite)", 7, OUT), R(34, 110, 78, 20, "#dbe6d6", 3), T(40, 125, "0.0000 g", "#26331f", 13), C(22, 120, 5, "#3b7f86"), C(125, 120, 5, "#b9c0c4"), feet(16, 114, 150)),
  centrifuge: A(190, 156,
    P("M22 52C24 12 166 12 168 52z", "url(#iDark)"), E(95, 36, 34, 12, "#6f8d99", `opacity=".55"`), P("M6 148V66q0-16 16-16h146q16 0 16 16v82z", "url(#iWhite)", OUT), R(18, 70, 154, 46, "url(#iBlack)", 5), R(26, 78, 62, 30, "url(#iScreen)", 3),
    T(32, 92, "15000", "#6fe0b4", 11), T(32, 103, "4 C", "#9fd8ee", 8), knob(112, 93, 12), knob(146, 93, 12), rep(7, (i) => L(`M${30 + i * 10} 126v12`, "#aab2b7", 3)), R(130, 124, 40, 14, "#3b7f86", 4), feet(18, 156, 156)),
  pipettes: A(176, 172,
    R(20, 164, 136, 8, "url(#iDark)", 4), R(84, 30, 8, 136, "url(#iSteel)"), R(22, 40, 132, 9, "url(#iGrey)", 4),
    rep(3, (i) => { const x = 28 + i * 46, c = ["#3b7f86", "#c4812c", "#6a5a94"][i]; return R(x + 8, 14, 12, 12, c, 3) + R(x + 3, 24, 22, 62, "url(#iWhite)", 9, OUT) + R(x + 8, 34, 12, 16, "#1b2a33", 2) + T(x + 9, 45, "100", "#9fe3c4", 6) + R(x - 3, 86, 34, 16, c, 4) + rep(6, (t) => P(`M${x - 1 + t * 5.4} 102h3.4l-.9 24h-1.6z`, "#e6edf0", GL)); })),
  arm: A(236, 284,
    E(84, 280, 60, 5, "#17191c", `opacity=".18"`), R(44, 262, 80, 20, "url(#iDark)", 5), P("M54 264l6-34h48l6 34z", "url(#iWhite)", OUT), C(84, 218, 27, "url(#iWhite)", OUT), C(84, 218, 14, "url(#iOrange)"), C(84, 218, 6, "#2c3035"),
    L("M84 218L66 104", "#c3cace", 35), L("M82 216L64 106", "#f5f7f8", 27), C(66, 98, 25, "url(#iWhite)", OUT), C(66, 98, 13, "url(#iOrange)"), C(66, 98, 5, "#2c3035"),
    L("M66 98L172 64", "#c3cace", 28), L("M68 96L170 62", "#f5f7f8", 21), C(176, 62, 20, "url(#iWhite)", OUT), C(176, 62, 10, "url(#iOrange)"), L("M178 66l10 42", "#e7ebed", 19), C(189, 112, 13, "url(#iDark)"),
    R(172, 122, 34, 9, "url(#iDark)", 3), L("M176 130l-5 18 7 13", "#33383d", 6), L("M202 130l5 18-7 13", "#33383d", 6), R(181, 151, 17, 17, "#c4812c", 2), L("M96 246c26 10 34 24 60 34", "#2c3035", 4)),
  printer: A(156, 188,
    R(4, 4, 148, 180, "url(#iDark)", 9), R(16, 34, 124, 118, "#101418", 4), R(20, 38, 116, 110, "#5f8291", 2, `opacity=".2"`), R(16, 58, 124, 5, "url(#iSteel)"), R(64, 50, 30, 24, "url(#iGrey)", 3), P("M74 74h10l-3 9h-4z", "#c9a13a"),
    R(30, 136, 96, 6, "url(#iSteel)", 2), P("M58 136l4-34q16-14 34 0l4 34z", "url(#iOrange)"), rep(5, (i) => L(`M${61 - i * 0.4 + 1} ${130 - i * 6}h${35 + i * 0.4}`, "#a84a10", 1, `opacity=".5"`)), L("M28 46l26 62", "#fff", 8, `opacity=".07"`),
    R(96, 12, 44, 16, "url(#iScreen)", 2), T(101, 23, "68%", "#9fe3c4", 8), C(26, 20, 5, "#57e39a"), R(16, 160, 124, 14, "#383e44", 3), feet(16, 124, 188)),
  plc: A(196, 160,
    P("M22 154h152l-10-12H32z", "url(#iGrey)"), R(6, 4, 184, 142, "url(#iWhite)", 6, OUT), R(14, 12, 168, 6, "#c4812c", 2), R(16, 26, 92, 50, "url(#iDark)", 4), R(22, 32, 30, 22, "#5b9aa6", 2), rep(7, (i) => C(62 + i * 6, 36, 1.8, i % 2 ? "#57e39a" : "#4a5057") + C(62 + i * 6, 44, 1.8, i % 3 ? "#f0b53d" : "#4a5057")), rep(11, (i) => R(22 + i * 7.4, 64, 5, 7, "#2e9a63", 1)),
    R(118, 26, 64, 50, "url(#iBlack)", 4), R(122, 30, 56, 42, "url(#iScreen)", 2), R(128, 50, 8, 16, "#57e39a"), R(140, 42, 8, 24, "#f0b53d"), R(152, 36, 8, 30, "#4fd6e8"), rep(4, (i) => C(30 + i * 24, 100, 8, ["#2e9a63", "#c0392b", "#f0b53d", "#3f78ab"][i], OUT) + C(30 + i * 24, 98, 4, "#fff", `opacity=".35"`)),
    rep(6, (i) => C(28 + i * 16, 126, 4, i % 2 ? "#1b1e22" : "#c0392b")), C(150, 108, 19, "#f0c24a"), C(150, 108, 12, "url(#iRed)")),
  rover: A(200, 102,
    R(66, 4, 34, 18, "url(#iBlack)", 8), R(68, 12, 30, 4, "#4fd6e8", 2, `opacity=".7"`), R(128, 2, 8, 30, "url(#iSteel)"), R(114, 4, 38, 14, "url(#iDark)", 4), C(124, 11, 4, "url(#iLens)"), C(142, 11, 4, "url(#iLens)"),
    R(34, 22, 124, 12, "url(#iWhite)", 4, OUT), R(44, 34, 6, 12, "#9aa3a9"), R(142, 34, 6, 12, "#9aa3a9"), R(16, 44, 168, 32, "url(#iDark)", 9), R(16, 58, 168, 4, "#c4812c"), R(82, 48, 34, 8, "#57e39a", 2, `opacity=".8"`),
    rep(3, (i) => C(44 + i * 56, 80, 20, "url(#iBlack)") + C(44 + i * 56, 80, 10, "url(#iSteel)") + C(44 + i * 56, 80, 3.5, "#22262a"))),
  burette: A(124, 244,
    R(8, 234, 108, 10, "url(#iWhite)", 3, OUT), R(22, 4, 6, 232, "url(#iSteel)", 3), R(24, 56, 46, 5, "#59636a", 2), R(24, 112, 46, 5, "#59636a", 2), R(64, 10, 12, 138, "url(#iGlass)", 4, GL), R(66, 44, 8, 100, "#8e7cc3", 2, `opacity=".75"`),
    rep(12, (i) => L(`M70 ${24 + i * 10}h5`, "#4b5a62", 0.9)), R(66, 148, 8, 8, "#e6edf0"), R(56, 150, 26, 7, "url(#iBlue)", 3), P("M67 157h6l-1.500 12h-3z", "#dfe9ed", GL), P("M62 178h16v14l20 38q2 4-3 4H45q-5 0-3-4l20-38z", "url(#iGlass)", `fill-opacity=".7" ${GL}`), P("M51 212h38l9 18q2 4-3 4H45q-5 0-3-4z", "#d58bb5", `opacity=".75"`), R(59, 174, 22, 5, "#eef4f6", 2, GL)),
  rotovap: A(212, 236,
    R(4, 224, 204, 12, "url(#iWhite)", 4, OUT), R(150, 70, 16, 156, "url(#iSteel)"), R(120, 84, 62, 40, "url(#iWhite)", 8, OUT), R(150, 92, 24, 14, "url(#iScreen)", 2), T(153, 102, "120", "#9fe3c4", 7), L("M122 106L86 138", "#d5e4ea", 14), L("M122 106L86 138", "#8fa9b4", 1.4),
    P("M14 176h104v40q0 8-8 8H22q-8 0-8-8z", "url(#iWhite)", OUT), E(66, 176, 52, 8, "#8cc3d6"), C(68, 164, 30, "url(#iGlass)", `fill-opacity=".75" ${GL}`), P("M39 170a30 30 0 0058 0z", "#e0a356", `opacity=".8"`), R(28, 194, 40, 16, "url(#iScreen)", 2), T(32, 206, "60 C", "#ffb36b", 9), knob(96, 202, 9),
    P("M106 90L92 14q0-8 8-8h22q8 0 8 8l-6 76z", "url(#iGlass)", `fill-opacity=".7" ${GL}`), L("M103 22q10-8 18 0t-16 12 14 12-12 12 10 12", "#5f9fb8", 3.4), L("M178 132c14 10 16 24 14 40", "#8fa9b4", 4), C(190, 194, 20, "url(#iGlass)", `fill-opacity=".75" ${GL}`), P("M171 200a20 20 0 0038 0z", "#f1d9a8")),
  hotplate: A(136, 178,
    P("M4 168l8-44h112l8 44q0 6-6 6H10q-6 0-6-6z", "url(#iWhite)", OUT), R(8, 114, 120, 11, "url(#iGrey)", 3), knob(36, 148, 13), knob(100, 148, 13), R(54, 140, 28, 16, "url(#iScreen)", 2), T(57, 152, "180", "#ffb36b", 10),
    P("M56 10h24v36l30 60q3 8-5 8H31q-8 0-5-8l30-60z", "url(#iGlass)", `fill-opacity=".7" ${GL}`), P("M40 76h56l14 30q3 8-5 8H31q-8 0-5-8z", "#4d9fb5", `opacity=".75"`), E(68, 76, 28, 4, "#7cc3d4"), P("M60 78q8 18 16 0z", "#2f7f95", `opacity=".6"`), R(58, 106, 20, 5, "#f4f4f2", 2.5), R(52, 5, 32, 7, "#eef4f6", 3, GL), C(54, 96, 2.5, "#d8f0f5"), C(84, 100, 2, "#d8f0f5"), feet(12, 108, 178)),
  ph: A(128, 138,
    P("M4 134l10-46h66l10 46z", "url(#iWhite)", OUT), P("M18 94h58l4 20H15z", "url(#iScreen)"), T(26, 110, "pH 7.02", "#9fe3c4", 11), rep(4, (i) => R(18 + i * 16, 120, 12, 7, i ? "#b9c0c4" : "#6a5a94", 2)), L("M76 92C76 30 84 12 98 10", "url(#iSteel)", 5), L("M76 92C76 30 84 12 98 10", "#9aa3a9", 4), R(92, 6, 18, 10, "#2c3035", 3),
    R(97, 16, 7, 74, "#2c3035", 3), R(98, 86, 5, 20, "url(#iGlass)", 2, GL), L("M100 8c12-10 24 6 10 18", "#33383d", 2), P("M84 76h36v54q0 6-6 6H90q-6 0-6-6z", "url(#iGlass)", `fill-opacity=".55" ${GL}`), R(86, 96, 32, 38, "#9cc7a0", 4, `opacity=".65"`)),
  utm: A(172, 272,
    R(6, 222, 160, 50, "url(#iGreen)", 5), R(14, 4, 144, 34, "url(#iGreen)", 6), R(24, 36, 18, 190, "url(#iSteel)"), R(130, 36, 18, 190, "url(#iSteel)"), R(66, 38, 40, 38, "url(#iGrey)", 3), R(54, 76, 64, 12, "url(#iDark)", 2), R(50, 206, 72, 16, "url(#iDark)", 2),
    R(60, 90, 52, 116, "#b8b4ab", 2), P("M60 90h52v8H60z", "#cbc7bd"), L("M78 92l6 24-8 18 10 22-4 48", "#7d7a72", 1.6), rep(9, (i) => C(66 + ((i * 17) % 42), 104 + i * 11, 1.8, "#9a968c")), R(18, 232, 66, 30, "url(#iScreen)", 3), T(24, 252, "1248 kN", "#9fe3c4", 12), C(104, 247, 8, "#3fb27f"), C(128, 247, 8, "url(#iRed)"), T(48, 25, "2000 kN", "#eaf3ee", 13)),
  sieve: A(128, 202,
    R(8, 162, 112, 38, "url(#iBlue)", 6), R(18, 172, 40, 18, "url(#iScreen)", 2), T(22, 185, "15:00", "#9fe3c4", 10), C(80, 181, 6, "#3fb27f"), C(102, 181, 6, "url(#iRed)"), R(18, 22, 6, 142, "url(#iSteel)"), R(104, 22, 6, 142, "url(#iSteel)"), R(12, 16, 104, 10, "url(#iDark)", 4), R(54, 4, 20, 14, "url(#iDark)", 4),
    rep(6, (i) => R(30, 30 + i * 21, 68, 19, "url(#iSteel)", 3, OUT) + R(30, 45 + i * 21, 68, 2, "#7c868d"))),
  station: A(148, 262,
    L("M70 112L22 256M78 112l48 144M74 112v140", "#d3a03a", 9), L("M74 180v74", "#b98420", 9), R(44, 102, 60, 14, "url(#iDark)", 4), R(52, 94, 44, 9, "url(#iSteel)", 2), P("M36 92V26q0-8 8-8h6v54h48V18h6q8 0 8 8v66z", "url(#iYellow)", OUT), R(54, 12, 40, 56, "url(#iWhite)", 8, OUT), C(74, 38, 15, "url(#iBlack)"), C(74, 38, 10, "url(#iLens)"), R(54, 74, 40, 15, "url(#iScreen)", 2), T(58, 85, "142.6", "#9fe3c4", 8), R(48, 4, 52, 7, "url(#iDark)", 3), C(117, 60, 6, "#2c3035")),
  hammer: A(204, 62,
    R(4, 22, 34, 14, "url(#iSteel)", 6), R(34, 8, 128, 42, "url(#iGrey)", 10, OUT), R(58, 16, 70, 18, "#f3efe2", 3, OUT), rep(9, (i) => L(`M${64 + i * 7} 18v${i % 2 ? 5 : 8}`, "#4b5157", 1.2)), L("M98 18v14", "#c0392b", 2), R(134, 8, 10, 42, "#8a6a45"), R(160, 14, 38, 30, "url(#iDark)", 8), R(38, 50, 120, 8, "url(#iWood)", 3), R(20, 56, 164, 6, "url(#iWood)", 2)),
  microscope: A(150, 176,
    P("M18 162h106q12 0 12 8v4H10v-4q0-8 8-8z", "url(#iDark)"), P("M96 164V66q0-30-30-30h-8v20h6q12 0 12 14v94z", "url(#iWhite)", OUT), R(22, 112, 72, 9, "url(#iBlack)", 2), R(34, 108, 40, 4, "url(#iGlass)", 1, GL), R(46, 122, 22, 14, "url(#iDark)", 2), E(57, 160, 16, 4, "#ffe9a8"), P("M50 160l2-24h10l2 24z", "#fff3cc", `opacity=".55"`),
    R(38, 30, 40, 26, "url(#iWhite)", 6, OUT), L("M46 34L26 8", "#2c3035", 13), L("M30 13l-7-9", "#59636a", 15), R(62, 4, 14, 28, "url(#iDark)", 3), C(57, 62, 15, "url(#iDark)"), R(52, 70, 11, 30, "url(#iSteel)", 2), R(52, 92, 11, 3, "#c0392b"), L("M46 68l-10 16", "#aab2b7", 9), L("M68 68l9 14", "#aab2b7", 9), C(98, 128, 13, "url(#iDark)"), C(98, 128, 8, "#59636a"), C(98, 98, 7, "url(#iDark)")),
  pcr: A(180, 122,
    P("M8 118V66q0-10 10-10h144q10 0 10 10v52z", "url(#iWhite)", OUT), P("M18 56q2-40 24-44h96q22 4 24 44z", "url(#iDark)"), P("M34 50q4-26 18-30h76q14 4 18 30z", "#383e44"), R(74, 12, 32, 8, "#9aa3a9", 4), R(18, 66, 82, 42, "url(#iBlack)", 4), R(22, 70, 74, 34, "url(#iScreen)", 2), L("M26 98V78h14v14h14V78h14v14h14V78h8", "#ff9d5c", 2), knob(122, 86, 11), rep(4, (i) => R(142 + (i % 2) * 14, 74 + Math.floor(i / 2) * 14, 10, 9, i ? "#b9c0c4" : "#4c7d4a", 2)), feet(18, 146, 122)),
  incubator: A(176, 176,
    R(4, 4, 168, 168, "url(#iWhite)", 8, OUT), R(14, 34, 148, 128, "#59636a", 5), R(20, 40, 136, 116, "#f6ead2", 3), rep(3, (i) => L(`M20 ${74 + i * 34}h136`, "#9aa3a9", 2.4)), rep(3, (r) => rep(5 - (r % 2), (i) => E(40 + i * 24, 68 + r * 34, 10, 3.4, ["#e0a356", "#d58b8b", "#b5c98a"][r], `stroke="#8b7b60" stroke-width=".8"`) + E(40 + i * 24, 63 + r * 34, 10, 3.4, "#f3efe4", `stroke="#8b7b60" stroke-width=".8"`))), R(20, 40, 136, 116, "#bcd9e2", 3, `opacity=".2"`), L("M34 48l34 96", "#fff", 12, `opacity=".25"`), R(150, 84, 6, 32, "url(#iDark)", 3), R(16, 11, 56, 17, "url(#iScreen)", 2), T(21, 24, "37.0 C", "#ffb36b", 11), C(140, 19, 5, "#4c7d4a"), C(154, 19, 5, "#b9c0c4"), feet(16, 144, 176)),
  autoclave: A(146, 182,
    P("M18 46Q20 14 73 14t55 32z", "url(#iSteel)"), L("M73 14V4M50 4h46", "#2c3035", 7), R(10, 42, 126, 14, "url(#iDark)", 5), rep(5, (i) => R(20 + i * 24, 36, 9, 24, "url(#iGrey)", 3)), R(16, 56, 114, 114, "url(#iSteel)", 4), C(50, 88, 17, "#f8f8f6", `stroke="#59636a" stroke-width="3"`), L("M50 88l8-9", "#c0392b", 2.4), rep(6, (i) => { const a = ((-210 + i * 48) * Math.PI) / 180; return C(+(50 + 12 * Math.cos(a)).toFixed(1), +(88 + 12 * Math.sin(a)).toFixed(1), 1, "#33383d"); }),
    R(76, 74, 46, 26, "url(#iScreen)", 3), T(81, 91, "121 C", "#ffb36b", 12), R(34, 122, 78, 34, "url(#iDark)", 4), rep(4, (i) => C(48 + i * 17, 139, 5, ["#3fb27f", "#f0b53d", "#b9c0c4", "#c0392b"][i])), feet(22, 108, 182)),
  sewing: A(226, 144,
    R(2, 126, 222, 16, "url(#iWood)", 3, OUT), P("M20 126v-12q0-6 6-6h120V56H66v30H34V34q0-14 14-14h124q18 0 18 18v70h12q6 0 6 6v12z", "url(#iWhite)", OUT), R(42, 8, 12, 14, "url(#iSteel)", 2), L("M49 86v28", "#59636a", 3), L("M49 108v10", "#9aa3a9", 1.6), R(38, 112, 24, 4, "url(#iSteel)", 1), P("M30 116h74l10 8H24z", "#a04f64"), C(196, 46, 19, "url(#iDark)"), C(196, 46, 9, "url(#iSteel)"), R(92, 28, 54, 19, "url(#iScreen)", 3), T(98, 41, "5000 spm", "#9fe3c4", 9),
    R(150, 2, 14, 18, "#a04f64", 2), R(170, 2, 14, 18, "#3f78ab", 2), L("M157 4C130-4 70 6 50 12", "#a04f64", 1.3), knob(158, 74, 9)),
  twist: A(226, 92,
    R(4, 74, 218, 14, "url(#iGrey)", 4, OUT), rep(19, (i) => L(`M${24 + i * 10} 76v${i % 5 ? 4 : 8}`, "#4b5157", 1)), R(12, 14, 74, 60, "url(#iWhite)", 6, OUT), R(20, 22, 50, 22, "url(#iScreen)", 2), T(25, 38, "T 845", "#9fe3c4", 12), C(28, 58, 5, "#3fb27f"), C(44, 58, 5, "#f0b53d"), C(60, 58, 5, "#c0392b"), R(86, 40, 16, 12, "url(#iSteel)", 2), R(168, 26, 34, 48, "url(#iBlue)", 5), R(154, 40, 14, 12, "url(#iSteel)", 2), L("M102 46q6-6 13 0t13 0 13 0 13 0", "#a04f64", 2.6), L("M102 46q6 6 13 0t13 0 13 0 13 0", "#d48a9b", 2.2), C(185, 46, 8, "url(#iDark)")),
  dyeing: A(190, 162,
    R(4, 4, 182, 154, "url(#iWhite)", 8, OUT), R(14, 14, 118, 118, "url(#iDark)", 8), C(73, 73, 51, "#101418"), C(73, 73, 51, "#7fa3b0", `opacity=".18"`), rep(8, (i) => { const a = (i * Math.PI) / 4, x = 73 + 35 * Math.cos(a), y = 73 + 35 * Math.sin(a); return C(+x.toFixed(1), +y.toFixed(1), 10.5, "url(#iSteel)") + C(+x.toFixed(1), +y.toFixed(1), 7, ["#a04f64", "#3f78ab", "#c4812c", "#4c7d4a", "#6a5a94", "#3b7f86", "#c0392b", "#d9a63a"][i]); }), C(73, 73, 12, "url(#iSteel)"),
    R(140, 20, 38, 30, "url(#iScreen)", 3), T(145, 39, "98 C", "#ffb36b", 10), knob(159, 72, 11), C(150, 100, 5, "#3fb27f"), C(168, 100, 5, "#c0392b"), R(14, 140, 160, 8, "#a04f64", 3), feet(16, 158, 162)),
  workstation: A(218, 170,
    R(4, 4, 210, 120, "url(#iBlack)", 6), R(10, 10, 198, 106, "url(#iScreen)", 2), R(16, 16, 126, 62, "#1f4a5c", 2), P("M16 78l34-32 24 20 22-28 46 40z", "#3f8a86"), C(118, 32, 8, "#ffd98a"), R(148, 16, 54, 28, "#17394a", 2), R(148, 50, 54, 28, "#17394a", 2), rep(3, (i) => R(16, 84 + i * 10, 186, 7, "#0d2430", 1) + R(22 + i * 24, 84 + i * 10, 80 + i * 22, 7, ["#c4812c", "#4fa7b8", "#8e7cc3"][i], 1)),
    P("M92 124h34l5 26H87z", "url(#iGrey)"), R(72, 148, 74, 7, "url(#iGrey)", 3), R(34, 160, 122, 10, "url(#iWhite)", 3, OUT), rep(14, (i) => R(39 + i * 8, 162, 6, 2.6, "#aab2b7", 1)), R(172, 158, 18, 12, "url(#iWhite)", 6, OUT)),
  camera: A(142, 254,
    L("M66 108L22 248M74 108l46 140M70 108v132", "#2c3035", 7), L("M46 176h50", "#59636a", 3), R(50, 92, 40, 18, "url(#iDark)", 4), R(60, 84, 20, 10, "#59636a", 2), P("M20 78V30q0-6 6-6h22l8-12h30l8 12h22q6 0 6 6v48q0 6-6 6H26q-6 0-6-6z", "url(#iBlack)"), R(28, 34, 14, 38, "#1c1f23", 5), C(72, 54, 27, "#33383d"), C(72, 54, 22, "url(#iLens)"), C(65, 47, 5, "#fff", `opacity=".35"`), R(100, 16, 14, 8, "#59636a", 2), C(110, 34, 3, "#c0392b"), R(26, 18, 14, 6, "#59636a", 2)),
  projector: A(170, 82,
    R(4, 10, 162, 62, "url(#iWhite)", 12, OUT), C(118, 41, 24, "url(#iGrey)"), C(118, 41, 19, "url(#iBlack)"), C(118, 41, 14, "url(#iLens)"), C(112, 35, 4, "#fff", `opacity=".5"`), rep(8, (i) => L(`M${20 + i * 7} 30v24`, "#b0b8bd", 2.6)), R(30, 4, 44, 7, "#c9cfd2", 3), C(152, 58, 2.5, "#57e39a"), R(16, 72, 16, 8, "#22262a", 2), R(136, 72, 16, 8, "#22262a", 2)),
  mic: A(92, 182,
    R(14, 172, 64, 10, "url(#iDark)", 5), R(43, 120, 6, 54, "url(#iSteel)"), C(46, 60, 37, "none", `stroke="#59636a" stroke-width="3.500"`), L("M12 46l16 10M80 46L64 56M12 76l16-10M80 76L64 66", "#c0392b", 1.8), R(28, 16, 36, 84, "url(#iGrey)", 18, OUT), R(28, 16, 36, 42, "#59636a", 18), rep(6, (i) => L(`M31 ${26 + i * 5}h30`, "#aab2b7", 1.3)), R(28, 56, 36, 5, "#c4a35a"), C(46, 78, 4, "#2c3035"), R(38, 98, 16, 24, "url(#iDark)", 4)),
};
export const artOf = (kind: string): Art => ART[kind] ?? ART.meter;
