// Drawings: a front door for each host, and a scene for each home without photos.
function doorArt(shape, c) {
  const dark = "rgba(20,6,24,.28)", light = "rgba(255,255,255,.22)", frame = "#fff4ea";
  const arch = "M18 200V62a42 42 0 0 1 84 0v138z";
  const rect = "M18 200V24h84v176z";
  const curved = shape === "arch" || shape === "carved";
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${dark}"/><path d="M${x} ${y + h}h${w}v-${h}" fill="none" stroke="${light}" stroke-width="2"/>`;
  const inside = {
    arch: `<path d="M28 74V62a32 32 0 0 1 64 0v12z" fill="#ffe3a3"/><path d="M60 30v44M36 41l24 33 24-33" stroke="${c}" stroke-width="4" fill="none"/>${box(30, 86, 25, 44)}${box(65, 86, 25, 44)}${box(30, 142, 60, 44)}`,
    panel: `${box(30, 36, 26, 42)}${box(64, 36, 26, 42)}${box(30, 90, 26, 34)}${box(64, 90, 26, 34)}${box(30, 138, 60, 48)}`,
    double: `<path d="M60 24v176" stroke="${dark}" stroke-width="4"/>${box(26, 36, 26, 64)}${box(68, 36, 26, 64)}${box(26, 114, 26, 72)}${box(68, 114, 26, 72)}<circle cx="55" cy="107" r="3" fill="#fff4ea"/>`,
    glass: `<rect x="30" y="36" width="60" height="112" fill="#bfe3ea"/><path d="M30 104 74 36h16L30 128z" fill="#fff" opacity=".5"/><path d="M60 36v112M30 74h60M30 111h60" stroke="${c}" stroke-width="5"/>${box(30, 158, 60, 28)}`,
    stable: `<path d="M18 112h84" stroke="${dark}" stroke-width="5"/><rect x="38" y="38" width="44" height="44" fill="#ffe3a3"/><path d="M60 38v44M38 60h44" stroke="${c}" stroke-width="5"/><path d="M24 122l72 70M96 122l-72 70" stroke="${dark}" stroke-width="7"/>`,
    carved: `<path d="M18 82h84" stroke="#e9b44c" stroke-width="7"/><path d="M60 82v118" stroke="#e9b44c" stroke-width="6"/><g fill="none" stroke="#e9b44c" stroke-width="3"><circle cx="60" cy="58" r="15"/><circle cx="60" cy="58" r="6"/></g><g fill="#e9b44c">${[102, 126, 150, 174].map(y => [32, 46, 74, 88].map(x => `<circle cx="${x}" cy="${y}" r="3.6"/>`).join("")).join("")}</g>`
  }[shape];
  return `<svg viewBox="0 0 120 206" aria-hidden="true">
    <path d="${curved ? "M8 200V62a52 52 0 0 1 104 0v138z" : "M8 200V14h104v186z"}" fill="${frame}"/>
    <path d="${curved ? arch : rect}" fill="${c}"/>${inside}
    ${shape === "double" ? "" : `<circle cx="${shape === "carved" ? 68 : 95}" cy="134" r="4" fill="#fff4ea"/>`}
    <path d="M2 200h116v6H2z" fill="#fff4ea"/></svg>`;
}

function sceneArt(scene, c, seed = 0) {
  const flip = seed % 2 ? ` transform="translate(400) scale(-1 1)"` : "";
  const win = (x, y, w = 26, h = 30) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffe3a3"/><path d="M${x} ${y}h${w}v6H${x}z" fill="#2b1230" opacity=".25"/><path d="M${x + w / 2} ${y}v${h}" stroke="#fff4ea" stroke-width="3"/>`;
  const door = (x, y, w = 28, h = 56) => `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 4}" fill="#fff4ea"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><circle cx="${x + w - 6}" cy="${y + h / 2}" r="2.5" fill="#fff4ea"/>`;
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0C-2-50 4-80 16-112l7 3C12-76 8-46 7 0z" fill="#7a4a2b"/><g fill="#1f7a5a"><path d="M18-110c-30-22-56-14-66 10 22-12 42-14 66-10z"/><path d="M18-110c28-24 58-16 66 8-22-11-42-13-66-8z"/><path d="M18-110c-26 0-42 18-42 42 12-20 24-32 42-42z"/></g><g fill="#2f9a70"><path d="M18-110c26 2 42 20 40 44-10-20-22-34-40-44z"/><path d="M18-110c-10-26-2-44 18-52-6 18-8 34-18 52z"/></g></g>`;
  const acacia = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0c2-30 0-44-22-66l5-3C-8-56-2-50 2-42c6-14 14-24 28-30l3 5C12-54 6-34 6 0z" fill="#4a2b22"/><path d="M-66-66c4-22 34-34 66-34s64 10 70 30c-40 8-96 10-136 4z" fill="#5d7a35"/><path d="M-50-84c14-11 30-16 50-16s42 4 56 15c-34-6-70-6-106 1z" fill="#7f9c49"/></g>`;
  const body = {
    beach: `<rect width="400" height="260" fill="#8fdbe0"/><circle cx="318" cy="58" r="24" fill="#fff4c9"/><path d="M0 128h400v60H0z" fill="#17919c"/><path d="M0 146h130M210 140h190M40 164h170" stroke="#8fdbe0" stroke-width="3"/><path d="M0 188c90-24 260-18 400-4v76H0z" fill="#f6d9a4"/><path d="M96 216l200-4 40 14H130z" fill="#cfa867"/>${palm(322, 222, 1.15)}
      <path d="M112 130h164v88H112z" fill="#fff7ee"/><path d="M226 130h50v88h-50z" fill="#ecd3c4"/><path d="M86 138 142 68h106l54 70z" fill="#b98545"/><path d="M212 68h36l54 70h-64z" fill="#8f6230"/><path d="M100 121h154M116 101h126M130 83h104" stroke="#8f6230" stroke-width="3" opacity=".7"/>${win(128, 154)}${door(174, 162)}${win(238, 154)}${palm(66, 232, .8)}`,
    city: `<rect width="400" height="260" fill="#ffc7a8"/><circle cx="84" cy="66" r="26" fill="#fff4c9"/><path d="M0 130h44V96h40v44h36V80h36v180H0zM290 110h42V72h34v60h34v128H290z" fill="#ec9c88"/><path d="M0 226h400v34H0z" fill="#6c4a66"/><path d="M0 226h400v7H0z" fill="#fff4ea"/>
      <path d="M130 36h150v190H130z" fill="#fff4ea"/><path d="M236 36h44v190h-44z" fill="#e3c3bd"/><path d="M122 28h166v12H122z" fill="${c}"/>${[54, 98, 142].map(y => win(146, y) + win(190, y) + win(245, y) + `<path d="M140 ${y + 32}h84v7h-84z" fill="${c}"/>`).join("")}${door(178, 178, 28, 48)}<g fill="#2f7a55"><circle cx="322" cy="198" r="26"/><circle cx="344" cy="206" r="19"/></g><path d="M322 200h6v28h-6z" fill="#4a2b22"/>`,
    cottage: `<rect width="400" height="260" fill="#bfe0ea"/><path d="M0 150c70-60 120-62 190-20 60-50 130-56 210-6v136H0z" fill="#7fb0a2"/><path d="M0 184c120-30 260-28 400-6v82H0z" fill="#5f9350"/><path d="M0 220c140-18 270-14 400 0v40H0z" fill="#4c7d43"/><path d="M178 226h38l26 34h-84z" fill="#f0d3a4"/>
      <path d="M262 62h22v50h-22z" fill="#8a3d36"/><path d="M96 128h208v98H96z" fill="#fff4ea"/><path d="M236 128h68v98h-68z" fill="#e6cbbd"/><path d="M76 134 126 74h154l44 60z" fill="#8a2f3a"/><path d="M216 74h64l44 60h-82z" fill="#6b2130"/>${win(116, 154, 40, 34)}${door(182, 168, 30, 58)}${win(248, 154, 40, 34)}<g fill="#3a6b3a"><circle cx="44" cy="180" r="32"/><circle cx="68" cy="196" r="24"/><circle cx="352" cy="190" r="28"/></g><path d="M44 190h7v38h-7zM350 198h6v32h-6z" fill="#4a2b22"/>`,
    savannah: `<rect width="400" height="260" fill="#ffd79a"/><circle cx="292" cy="84" r="30" fill="#fff4c9"/><path d="M0 150 78 104l44 20 62-52 78 62 60-24 78 40v110H0z" fill="#c58a86"/><path d="M0 172c130-22 270-20 400-2v90H0z" fill="#dfa04f"/><path d="M0 214c130-14 270-12 400 0v46H0z" fill="#c07f38"/>${acacia(330, 208, 1)}
      <path d="M100 132h150v88H100z" fill="#fff0dc"/><path d="M206 132h44v88h-44z" fill="#e5bd9b"/><path d="M84 124h182v12H84z" fill="${c}"/><path d="M76 136h60v5H76zM80 141h5v79h-5z" fill="#4a2b22"/>${win(112, 152)}${door(154, 164)}${win(214, 152)}${acacia(38, 232, .6)}`
  }[scene];
  return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g${flip}>${body}</g></svg>`;
}
