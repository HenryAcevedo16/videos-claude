// Personajes secundarios de la historia de Onoda (mismo molde que base.js).
//  · SUZUKI: el joven aventurero. Se reconoce por el sombrero de explorador con barbijo, la bufanda roja y la mochila enorme.
//  · COMANDANTE: el viejo oficial que ahora es librero. Se reconoce por la gorra militar plana, el bigote blanco y los anteojos.
//    comandante('libro') lleva un libro; comandante('orden') lleva el pergamino con sello rojo.
const K = 'stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const TORSO = 'M80 112 Q80 104 92 104 L128 104 Q140 104 140 112 L140 196 Q140 202 134 202 L86 202 Q80 202 80 196 Z';
const puntadas = (d, col = '#e8e0b8') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>`;

// ===================== SUZUKI =====================
const mangaSuzuki = (d) => `<path d="${d}" stroke="#111" stroke-width="13" stroke-linecap="round"/><path d="${d}" stroke="url(#camisaS)" stroke-width="8" stroke-linecap="round"/><path d="${d}" stroke="url(#tejidoS)" stroke-width="8" stroke-linecap="round"/>`;

export const suzuki = {
  nombre: 'Suzuki',
  defs: `<linearGradient id="camisaS" x1="0" x2="1"><stop offset="0" stop-color="#7fc4e8"/><stop offset="1" stop-color="#3f8dbd"/></linearGradient>
<linearGradient id="chalecoS" x1="0" x2="1"><stop offset="0" stop-color="#e0a24a"/><stop offset=".6" stop-color="#c98530"/><stop offset="1" stop-color="#a06820"/></linearGradient>
<linearGradient id="mochilaS" x1="0" x2="1"><stop offset="0" stop-color="#6b8f3a"/><stop offset="1" stop-color="#46661f"/></linearGradient>
<linearGradient id="luzS" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<pattern id="tejidoS" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 1 L5 1" stroke="#1d3a52" stroke-width=".8" opacity=".25"/><path d="M1 0 L1 5" stroke="#fff" stroke-width=".6" opacity=".2"/></pattern>`,
  manga: mangaSuzuki,
  // La mochila se dibuja primero: asoma por los lados y por encima de los hombros.
  cuerpo: `<rect x="66" y="98" width="88" height="96" rx="16" fill="url(#mochilaS)" ${K}/><rect x="66" y="98" width="88" height="96" rx="16" fill="#000" opacity=".22" filter="url(#grano)"/>
<rect x="72" y="150" width="20" height="30" rx="5" fill="#3d5a1a" stroke="#111" stroke-width="2"/><rect x="128" y="150" width="20" height="30" rx="5" fill="#3d5a1a" stroke="#111" stroke-width="2"/>
<rect x="74" y="82" width="72" height="22" rx="11" fill="#d9573b" ${K}/><path d="M84 84 L84 102 M96 83 L96 103 M108 83 L108 103 M120 83 L120 103 M132 83 L132 102" stroke="#8a2a18" stroke-width="1.4"/>
<path d="M86 92 L134 92" stroke="#f1a08a" stroke-width="1.4" opacity=".6"/>
<g transform="translate(150 150)"><path d="M0 0 Q12 0 12 14 Q12 26 0 26 Z" fill="#b9b9bf" ${K}/><path d="M2 4 Q9 5 9 14" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/><rect x="-3" y="-4" width="6" height="6" fill="#444" stroke="#111" stroke-width="1.4"/></g>
<path d="${TORSO}" fill="url(#camisaS)" ${K}/><path d="${TORSO}" fill="url(#tejidoS)"/><path d="${TORSO}" fill="#000" opacity=".18" filter="url(#grano)"/>
<path d="M80 112 Q80 104 92 104 L102 104 L98 200 L86 202 Q80 202 80 196 Z" fill="url(#chalecoS)" ${K}/><path d="M140 112 Q140 104 128 104 L118 104 L122 200 L134 202 Q140 202 140 196 Z" fill="url(#chalecoS)" ${K}/>
<path d="${TORSO}" fill="url(#luzS)"/>
<rect x="84" y="140" width="13" height="16" rx="2" fill="#b87a28" stroke="#111" stroke-width="1.8"/><rect x="123" y="140" width="13" height="16" rx="2" fill="#b87a28" stroke="#111" stroke-width="1.8"/><circle cx="90.5" cy="145" r="1.8" fill="#4a3a1e"/><circle cx="129.5" cy="145" r="1.8" fill="#4a3a1e"/>
<rect x="84" y="168" width="13" height="16" rx="2" fill="#b87a28" stroke="#111" stroke-width="1.8"/><rect x="123" y="168" width="13" height="16" rx="2" fill="#b87a28" stroke="#111" stroke-width="1.8"/>
${puntadas('M86 142 L95 142 M125 142 L134 142 M86 170 L95 170 M125 170 L134 170', '#f3d79a')}
<path d="M100 104 L110 120 L120 104" fill="#f6f6f2" ${K}/><path d="M104 108 L110 118 L116 108" fill="none" stroke="#c9c9c0" stroke-width="1.2"/>
<path d="M96 104 Q110 124 124 104 L122 114 Q110 130 98 114 Z" fill="#d6352b" ${K}/><path d="M100 108 Q110 120 120 108" fill="none" stroke="#f08a7a" stroke-width="1.2" opacity=".7"/>
<path d="M107 118 L103 142 L110 138 L114 144 L113 118 Z" fill="#c42b22" ${K}/><path d="M106 124 L104 138 M111 124 L111 138" stroke="#8a1810" stroke-width="1"/>
<path d="M110 126 L110 200" stroke="#7a4e14" stroke-width="1.6" opacity=".5"/>
<circle cx="110" cy="190" r="2.4" fill="#e8d48a" stroke="#111" stroke-width="1.2"/><circle cx="110" cy="174" r="2.4" fill="#e8d48a" stroke="#111" stroke-width="1.2"/>
<path d="M84 112 Q92 150 90 196 M136 112 Q128 150 130 196" fill="none" stroke="#6b4a1a" stroke-width="6" stroke-linecap="round" opacity=".9"/><path d="M84 112 Q92 150 90 196 M136 112 Q128 150 130 196" fill="none" stroke="#a5742e" stroke-width="2" stroke-dasharray="3 3"/>
<rect x="95" y="180" width="30" height="7" rx="2" fill="#4a3320" stroke="#111" stroke-width="1.6"/>`,
  // Prismáticos en la mano.
  enLaMano: `<g transform="translate(176 146) rotate(-14)"><rect x="-17" y="-22" width="14" height="34" rx="5" fill="#2e3036" ${K}/><rect x="3" y="-22" width="14" height="34" rx="5" fill="#2e3036" ${K}/><rect x="-6" y="-12" width="12" height="14" fill="#3d4047" stroke="#111" stroke-width="2"/>
<ellipse cx="-10" cy="-23" rx="7.5" ry="3.4" fill="#8fc7e8" stroke="#111" stroke-width="2"/><ellipse cx="10" cy="-23" rx="7.5" ry="3.4" fill="#8fc7e8" stroke="#111" stroke-width="2"/>
<path d="M-14 -16 L-14 6 M6 -16 L6 6" stroke="#fff" stroke-width="1.4" opacity=".35"/><path d="M-12 12 Q0 30 12 12" fill="none" stroke="#6b4a1a" stroke-width="2.5"/></g>`,
  cabeza: `<ellipse cx="0" cy="-17" rx="50" ry="11" fill="#d9b570" ${K}/><ellipse cx="0" cy="-17" rx="50" ry="11" fill="url(#tejidoS)" opacity=".5"/><ellipse cx="0" cy="-17" rx="50" ry="11" fill="#000" opacity=".12" filter="url(#grano)"/>
<path d="M-27 -19 Q-28 -50 0 -52 Q28 -50 27 -19 Z" fill="#e3c283" ${K}/><path d="M-27 -19 Q-28 -50 0 -52 Q28 -50 27 -19 Z" fill="#000" opacity=".1" filter="url(#grano)"/>
<path d="M-26 -23 L26 -23 L27 -17 L-27 -17 Z" fill="#8a3a2a" stroke="#111" stroke-width="2"/><path d="M-24 -20 L24 -20" stroke="#f0b8a0" stroke-width="1" stroke-dasharray="3 2.4" opacity=".7"/>
<path d="M-16 -46 Q-4 -50 8 -47" fill="none" stroke="#fff" stroke-width="1.6" opacity=".4"/><circle cx="0" cy="-52" r="3" fill="#c9a460" stroke="#111" stroke-width="1.6"/>
<path d="M-46 -14 Q-52 6 -34 24 M46 -14 Q52 6 34 24" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round"/><path d="M-46 -14 Q-52 6 -34 24 M46 -14 Q52 6 34 24" fill="none" stroke="#6b4a1a" stroke-width="1.2"/>
<path d="M-30 14 Q0 40 30 14" fill="none" stroke="#6b4a1a" stroke-width="2" opacity=".0"/>
<path d="M-27 -2 q-3 8 0 16 M27 -2 q3 8 0 16" fill="none" stroke="#2a1a0a" stroke-width="3.2" stroke-linecap="round"/>
<path d="M-24 -26 Q-18 -32 -12 -27" fill="none" stroke="#b8935a" stroke-width="1.2" opacity=".6"/>`,
};

// ===================== COMANDANTE =====================
const mangaCmd = (d) => `<path d="${d}" stroke="#111" stroke-width="13" stroke-linecap="round"/><path d="${d}" stroke="url(#abrigoC)" stroke-width="8" stroke-linecap="round"/><path d="${d}" stroke="url(#tejidoC)" stroke-width="8" stroke-linecap="round"/>`;
const libro = `<g transform="translate(176 148) rotate(-12)"><rect x="-17" y="-24" width="34" height="42" rx="3" fill="#a8302a" ${K}/><rect x="-14" y="-21" width="5" height="36" fill="#7c1f1a"/><rect x="-17" y="14" width="34" height="5" rx="1" fill="#f3ead2" stroke="#111" stroke-width="2"/>
<rect x="-6" y="-15" width="18" height="12" rx="1.5" fill="#e8c86a" stroke="#111" stroke-width="1.5"/><path d="M-3 -10 L9 -10 M-3 -7 L6 -7" stroke="#7a5a10" stroke-width="1.2"/><path d="M-15 -23 L15 -23" stroke="#e08a82" stroke-width="1.4" opacity=".6"/></g>`;
const orden = `<g transform="translate(176 148) rotate(-20)"><rect x="-8" y="-28" width="16" height="50" rx="8" fill="url(#papelC)" ${K}/><ellipse cx="0" cy="-28" rx="8" ry="4" fill="#d9c58f" ${K}/><path d="M-5 -16 L5 -16 M-5 -10 L5 -10 M-5 -4 L5 -4" stroke="#8a7440" stroke-width="1.2"/>
<path d="M-8 4 L8 4 M-8 9 L8 9" stroke="#c0392b" stroke-width="2.6"/><circle cx="6" cy="8" r="5" fill="#a8232f" stroke="#111" stroke-width="1.6"/><circle cx="6" cy="8" r="2.2" fill="none" stroke="#e05a66" stroke-width="1.1"/></g>`;

export function comandante(objeto = 'libro') {
  return {
    nombre: 'Comandante',
    anteojos: true,
    defs: `<linearGradient id="abrigoC" x1="0" x2="1"><stop offset="0" stop-color="#8e9488"/><stop offset=".55" stop-color="#6f766a"/><stop offset="1" stop-color="#505649"/></linearGradient>
<linearGradient id="papelC" x1="0" x2="1"><stop offset="0" stop-color="#f7ecc6"/><stop offset=".6" stop-color="#efe0b0"/><stop offset="1" stop-color="#cdb880"/></linearGradient>
<linearGradient id="luzC" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<pattern id="tejidoC" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 1 L5 1" stroke="#262a22" stroke-width=".9" opacity=".3"/><path d="M1 0 L1 5" stroke="#cfd6c4" stroke-width=".6" opacity=".25"/></pattern>`,
    manga: mangaCmd,
    cuerpo: `<path d="${TORSO}" fill="url(#abrigoC)" ${K}/><path d="${TORSO}" fill="url(#tejidoC)"/><path d="${TORSO}" fill="#000" opacity=".2" filter="url(#grano)"/><path d="${TORSO}" fill="url(#luzC)"/>
<path d="M98 104 L110 122 L122 104 L121 112 L110 130 L99 112 Z" fill="#f6f6f2" ${K}/>
<path d="M107 116 L113 116 L115 126 L110 154 L105 126 Z" fill="#26262c" ${K}/><path d="M108 120 L111 122" stroke="#6a6a74" stroke-width="1.2"/>
<path d="M92 104 L104 104 L110 126 L97 142 Z" fill="#5f6659" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/><path d="M128 104 L116 104 L110 126 L123 142 Z" fill="#555c4f" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M110 130 L110 200" stroke="#3a4033" stroke-width="2"/>
<circle cx="102" cy="150" r="3.2" fill="#dcb84a" stroke="#111" stroke-width="1.4"/><circle cx="118" cy="150" r="3.2" fill="#dcb84a" stroke="#111" stroke-width="1.4"/><circle cx="102" cy="168" r="3.2" fill="#dcb84a" stroke="#111" stroke-width="1.4"/><circle cx="118" cy="168" r="3.2" fill="#dcb84a" stroke="#111" stroke-width="1.4"/><circle cx="102" cy="186" r="3.2" fill="#dcb84a" stroke="#111" stroke-width="1.4"/><circle cx="118" cy="186" r="3.2" fill="#dcb84a" stroke="#111" stroke-width="1.4"/>
<circle cx="101" cy="149" r="1" fill="#fff7c8"/><circle cx="117" cy="149" r="1" fill="#fff7c8"/>
<rect x="84" y="126" width="9" height="5" fill="#c0392b" stroke="#111" stroke-width="1"/><rect x="84" y="131" width="9" height="5" fill="#2c5aa0" stroke="#111" stroke-width="1"/><rect x="84" y="136" width="9" height="5" fill="#e8b92f" stroke="#111" stroke-width="1"/>
<path d="M82 112 L96 106 L100 112 L88 120 Z M138 112 L124 106 L120 112 L132 120 Z" fill="#5f6659" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/><path d="M85 112 L96 108 M135 112 L124 108" stroke="#dcb84a" stroke-width="1.6"/>
<rect x="84" y="170" width="14" height="16" rx="2" fill="#5a6155" stroke="#111" stroke-width="1.8"/><rect x="122" y="170" width="14" height="16" rx="2" fill="#5a6155" stroke="#111" stroke-width="1.8"/>
${puntadas('M86 172 L96 172 M124 172 L134 172', '#cfd6c4')}
<path d="M120 122 Q128 126 130 140" fill="none" stroke="#dcb84a" stroke-width="1.6"/><circle cx="130" cy="142" r="3.6" fill="#dcb84a" stroke="#111" stroke-width="1.4"/>
<path d="M82 150 Q90 160 86 176 M138 140 Q130 152 134 166" fill="none" stroke="#2c3128" stroke-width="1.5" opacity=".5"/>`,
    enLaMano: objeto === 'orden' ? orden : libro,
    // Bigote y anteojos (los anteojos los pone el molde); abajo, nada: la barba no hace falta.
    bajoOjos: `<path d="M-30 -2 Q-36 -10 -31 -20 Q-27 -12 -27 -6 M30 -2 Q36 -10 31 -20 Q27 -12 27 -6" fill="#f3f3f0" stroke="#111" stroke-width="2.2"/>`,
    cabeza: `<path d="M-15 11 Q-9 7 0 10 Q9 7 15 11 Q11 16 0 13.5 Q-11 16 -15 11 Z" fill="#f6f6f2" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/><path d="M-9 11 L-4 12 M9 11 L4 12" stroke="#bdbdb4" stroke-width="1.2"/>
<path d="M-26 -22 L26 -22 L24 -33 Q0 -37 -24 -33 Z" fill="#6a7064" ${K}/><path d="M-26 -22 L26 -22 L24 -33 Q0 -37 -24 -33 Z" fill="url(#tejidoC)"/>
<path d="M-24 -33 Q-23 -44 0 -45 Q23 -44 24 -33 Z" fill="#7a8074" ${K}/><path d="M-24 -33 Q-23 -44 0 -45 Q23 -44 24 -33 Z" fill="url(#tejidoC)"/><path d="M-24 -33 Q-23 -44 0 -45 Q23 -44 24 -33 Z" fill="#000" opacity=".15" filter="url(#grano)"/>
<path d="M-27 -22 L-26 -26 L26 -26 L27 -22 Z" fill="#dcb84a" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/><path d="M-22 -24.5 L22 -24.5" stroke="#fff4b8" stroke-width="1" opacity=".7"/>
<path d="M-32 -21 Q0 -14 32 -21 L30 -18 Q0 -10 -30 -18 Z" fill="#2c2e28" ${K}/>
<circle cx="0" cy="-36" r="6" fill="#dcb84a" stroke="#111" stroke-width="1.6"/><path d="M-3 -36 l3 -4 l3 4 l-3 4 Z" fill="#a8232f" stroke="#111" stroke-width="1"/>
<path d="M-20 -39 Q-8 -43 6 -41" fill="none" stroke="#fff" stroke-width="1.3" opacity=".35"/>
<path d="M-24 -4 Q-30 -2 -30 4 M24 -4 Q30 -2 30 4" fill="none" stroke="#c9c9c0" stroke-width="1" opacity=".0"/>
`,
  };
}
export const comandanteLibro = comandante('libro');
export const comandanteOrden = comandante('orden');

// ===================== COMPAÑEROS DE ONODA =====================
// Tres soldados limpios y descansados (se ven al principio, antes de quedarse solo Onoda). Se distinguen por el pañuelo del cuello y lo que llevan:
//   companero(0) casco de acero + fusil · companero(1) gorra con cubrenuca + olla · companero(2) sombrero de ala + mapa
const PANUELOS = ['#d6352b', '#2c6fb5', '#e8b92f'];
export function companero(n = 0, id = 'a') {
  const pan = PANUELOS[n % 3], g = `uniC${id}`, t = `tejC${id}`;
  const manga = (d) => `<path d="${d}" stroke="#111" stroke-width="13" stroke-linecap="round"/><path d="${d}" stroke="url(#${g})" stroke-width="8" stroke-linecap="round"/><path d="${d}" stroke="url(#${t})" stroke-width="8" stroke-linecap="round"/>`;
  const sombrero = [
    // 0: casco de acero con red de ramas
    `<path d="M-30 -8 Q-34 -46 0 -46 Q34 -46 30 -8 Z" fill="#6a7048" ${K}/><path d="M-30 -8 Q-34 -46 0 -46 Q34 -46 30 -8 Z" fill="#000" opacity=".2" filter="url(#grano)"/>
<path d="M-34 -10 Q0 0 34 -10 L32 -16 Q0 -8 -32 -16 Z" fill="#555a38" ${K}/><path d="M-20 -40 L-8 -24 M-4 -44 L4 -26 M14 -42 L20 -26 M-26 -26 L-12 -14 M10 -26 L26 -16" stroke="#3a4a24" stroke-width="2.4"/>
<path d="M-14 -36 Q-4 -48 8 -40 Q2 -30 -14 -36 Z" fill="#4f8a3a" stroke="#111" stroke-width="1.4"/><path d="M-8 -43 Q-2 -46 6 -43" fill="none" stroke="#fff" stroke-width="1.6" opacity=".4"/>`,
    // 1: gorra caqui con cubrenuca (limpia, sin hojas)
    `<path d="M-30 -10 Q-32 -42 0 -44 Q32 -42 30 -10 Z" fill="#9aa45a" ${K}/><path d="M-30 -10 Q-32 -42 0 -44 Q32 -42 30 -10 Z" fill="#000" opacity=".14" filter="url(#grano)"/>
<path d="M-31 -12 Q0 -3 34 -10 L30 -18 Q0 -12 -29 -18 Z" fill="#6b7636" ${K}/>
<path d="M-28 -16 Q-40 -8 -38 22 L-30 24 Q-28 4 -26 -8 Z" fill="#b8c26a" ${K}/><path d="M28 -16 Q40 -8 38 22 L30 24 Q28 4 26 -8 Z" fill="#9aa45a" ${K}/>
<path d="M0 -40 l3.6 7 l7.4 1 l-5.4 5 l1.4 7.4 l-7 -3.8 l-7 3.8 l1.4 -7.4 l-5.4 -5 l7.4 -1 Z" transform="translate(0 4) scale(.85)" fill="#ffd23f" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/>`,
    // 2: sombrero de ala ancha
    `<ellipse cx="0" cy="-14" rx="46" ry="10" fill="#b89a58" ${K}/><path d="M-26 -16 Q-28 -46 0 -48 Q28 -46 26 -16 Z" fill="#cdb070" ${K}/><path d="M-26 -20 L26 -20 L27 -14 L-27 -14 Z" fill="#7a4a2a" stroke="#111" stroke-width="2"/>
<path d="M-14 -42 Q-4 -46 8 -43" fill="none" stroke="#fff" stroke-width="1.5" opacity=".4"/><ellipse cx="0" cy="-14" rx="46" ry="10" fill="#000" opacity=".1" filter="url(#grano)"/>`,
  ][n % 3];
  const mano = [
    // fusil limpio
    `<g transform="translate(176 148) rotate(8)"><rect x="-4" y="-60" width="8" height="114" rx="3" fill="#8a5a30" ${K}/><rect x="-3" y="-76" width="6" height="22" rx="2" fill="#6a6f76" ${K}/><rect x="-7" y="-36" width="14" height="18" rx="3" fill="#3a3a3e" stroke="#111" stroke-width="2"/><path d="M-4 30 L-8 54 L8 54 L4 30" fill="#8a5a30" ${K}/></g>`,
    // olla con asa
    `<g transform="translate(176 150)"><path d="M-16 -16 Q0 -34 16 -16" fill="none" stroke="#111" stroke-width="3"/><path d="M-18 -12 L18 -12 L16 16 Q0 22 -16 16 Z" fill="#8a8f96" ${K}/><path d="M-18 -12 L18 -12 L16 -6 L-16 -6 Z" fill="#a8adb4" stroke="#111" stroke-width="2"/><path d="M-12 -2 L-11 12" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M-2 -20 q3 -6 0 -10 M5 -20 q3 -6 0 -10" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/></g>`,
    // mapa enrollado y abierto
    `<g transform="translate(176 146) rotate(-14)"><path d="M-20 -22 L20 -22 L20 20 L-20 20 Z" fill="#efe0b0" ${K}/><path d="M-14 -12 Q-4 -4 6 -12 Q12 -2 4 6 M-16 6 L10 12" fill="none" stroke="#8a7440" stroke-width="1.6"/><path d="M-20 -22 Q-24 -22 -24 -18 L-24 16 Q-24 20 -20 20" fill="#d9c58f" stroke="#111" stroke-width="2"/><circle cx="8" cy="-4" r="2.4" fill="#c0392b"/></g>`,
  ][n % 3];
  return {
    nombre: `Compañero ${n + 1}`,
    defs: `<linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#90a050"/><stop offset=".55" stop-color="#7a8a42"/><stop offset="1" stop-color="#5d6c30"/></linearGradient>
<pattern id="${t}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 1 L5 1" stroke="#2c3216" stroke-width=".9" opacity=".3"/><path d="M1 0 L1 5" stroke="#d3da95" stroke-width=".6" opacity=".25"/></pattern>`,
    manga,
    cuerpo: `<path d="${TORSO}" fill="url(#${g})" ${K}/><path d="${TORSO}" fill="url(#${t})"/><path d="${TORSO}" fill="#000" opacity=".2" filter="url(#grano)"/>
<path d="M92 104 L104 104 L110 122 L100 134 Z" fill="#6b7636" stroke="#111" stroke-width="2" stroke-linejoin="round"/><path d="M128 104 L116 104 L110 122 L120 134 Z" fill="#5f6a30" stroke="#111" stroke-width="2" stroke-linejoin="round"/>
<path d="M97 104 Q110 128 123 104 L121 112 Q110 134 99 112 Z" fill="${pan}" ${K}/><path d="M104 118 L110 142 L116 118" fill="${pan}" ${K}/><path d="M102 112 Q110 122 118 112" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/>
<path d="M110 142 L110 200" stroke="#4a5424" stroke-width="2"/><circle cx="110" cy="156" r="3" fill="#d9c26a" stroke="#111" stroke-width="1.4"/><circle cx="110" cy="174" r="3" fill="#d9c26a" stroke="#111" stroke-width="1.4"/>
<rect x="86" y="140" width="18" height="16" rx="2" fill="#a2ac5e" stroke="#111" stroke-width="2"/><rect x="116" y="162" width="18" height="16" rx="2" fill="#a2ac5e" stroke="#111" stroke-width="2"/>${puntadas('M88 142 L102 142 M118 164 L132 164', '#e8ecb8')}
<rect x="80" y="186" width="60" height="9" fill="#4a3320" stroke="#111" stroke-width="2"/><rect x="104" y="184" width="12" height="13" rx="2" fill="#c9a43a" stroke="#111" stroke-width="1.5"/>
<rect x="86" y="182" width="9" height="13" rx="2" fill="#6b4a2a" stroke="#111" stroke-width="1.5"/><rect x="96" y="182" width="9" height="13" rx="2" fill="#6b4a2a" stroke="#111" stroke-width="1.5"/>
<path d="M84 126 Q92 134 90 150" fill="none" stroke="#2c3216" stroke-width="1.4" opacity=".45"/>`,
    enLaMano: mano,
    cabeza: sombrero,
  };
}

// ===================== PANDA =====================
// Un panda de dibujo: orejas negras, manchas negras en los ojos, nariz negra y un bambú en la mano.
export const panda = {
  nombre: 'Panda',
  defs: `<linearGradient id="barrigaP" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9dde6"/></linearGradient>
<linearGradient id="bambuP" x1="0" x2="1"><stop offset="0" stop-color="#9ccc5a"/><stop offset="1" stop-color="#5f9a32"/></linearGradient>`,
  cuerpo: `<path d="M82 112 Q76 150 82 188 Q96 206 110 206 Q124 206 138 188 Q144 150 138 112 Q130 104 110 104 Q90 104 82 112 Z" fill="url(#barrigaP)" ${K}/>
<path d="M82 112 Q76 150 82 188 Q96 206 110 206 Q124 206 138 188 Q144 150 138 112 Q130 104 110 104 Q90 104 82 112 Z" fill="#000" opacity=".06" filter="url(#grano)"/>
<path d="M80 112 Q110 132 140 112 L140 124 Q110 144 80 124 Z" fill="#1d1d22" ${K}/>
<ellipse cx="110" cy="164" rx="22" ry="28" fill="#fff" opacity=".7"/>
<path d="M92 150 q3 5 6 0 M104 160 q3 5 6 0 M116 150 q3 5 6 0 M98 176 q3 5 6 0 M110 184 q3 5 6 0" fill="none" stroke="#b9bfcb" stroke-width="1.4" stroke-linecap="round"/>
<path d="M82 188 Q96 206 110 206 Q124 206 138 188" fill="none" stroke="#cdd2dc" stroke-width="2" opacity=".6"/>`,
  enLaMano: `<g transform="translate(176 140) rotate(6)"><rect x="-5" y="-70" width="10" height="130" rx="4" fill="url(#bambuP)" ${K}/>
<path d="M-5 -40 L5 -40 M-5 -4 L5 -4 M-5 32 L5 32" stroke="#3e6a1e" stroke-width="3"/><path d="M-3 -66 L-3 -44" stroke="#e1f2b8" stroke-width="1.6" opacity=".7"/>
<path d="M5 -40 Q22 -50 30 -38 Q16 -32 5 -40 Z" fill="#5fa83a" stroke="#111" stroke-width="2"/><path d="M-5 -4 Q-24 -16 -32 -4 Q-18 4 -5 -4 Z" fill="#6fb544" stroke="#111" stroke-width="2"/><path d="M5 -70 Q20 -84 28 -72 Q16 -66 5 -70 Z" fill="#5fa83a" stroke="#111" stroke-width="2"/></g>`,
  bajoOjos: `<ellipse cx="-12" cy="-1" rx="10.5" ry="12.5" transform="rotate(-22 -12 -1)" fill="#16161a"/><ellipse cx="12" cy="-1" rx="10.5" ry="12.5" transform="rotate(22 12 -1)" fill="#16161a"/>
<circle cx="-10" cy="-2" r="6.4" fill="#fff"/><circle cx="10" cy="-2" r="6.4" fill="#fff"/>`,
  cabeza: `<circle cx="-25" cy="-24" r="11.5" fill="#16161a" ${K}/><circle cx="25" cy="-24" r="11.5" fill="#16161a" ${K}/><circle cx="-25" cy="-24" r="5.5" fill="#3a3a44"/><circle cx="25" cy="-24" r="5.5" fill="#3a3a44"/>
<path d="M-6 6 Q0 3 6 6 Q4 12 0 12 Q-4 12 -6 6 Z" fill="#16161a" stroke="#111" stroke-width="2" stroke-linejoin="round"/><path d="M-3 7 Q-1 6 1 7" fill="none" stroke="#6a6a74" stroke-width="1.2"/>
<path d="M-20 10 q-4 2 -6 6 M20 10 q4 2 6 6" fill="none" stroke="#c9ced8" stroke-width="1.4" opacity=".7"/>`,
};

// ===================== YETI =====================
// El Yeti de dibujo: pelaje blanco azulado y desordenado, cara azul claro, ceño peludo y dos colmillitos. Lleva una bola de nieve.
const PELO = 'M80 112 L74 124 L82 130 L72 146 L82 152 L74 170 L84 174 L78 192 L90 192 L96 208 L106 198 L112 210 L122 198 L130 208 L134 192 L144 192 L138 174 L148 170 L138 152 L148 146 L138 130 L146 124 L140 112 Q130 104 110 104 Q90 104 80 112 Z';
export const yeti = {
  nombre: 'Yeti',
  defs: `<linearGradient id="pelajeY" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dfeefa"/><stop offset="1" stop-color="#a9c6e0"/></linearGradient>
<linearGradient id="nieveY" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b6d2ea"/></linearGradient>`,
  manga: (d) => `<path d="${d}" stroke="#111" stroke-width="15" stroke-linecap="round"/><path d="${d}" stroke="url(#pelajeY)" stroke-width="10.5" stroke-linecap="round"/><path d="${d}" stroke="#9fbcd6" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 4" opacity=".6"/>`,
  cuerpo: `<path d="${PELO}" fill="url(#pelajeY)" ${K}/><path d="${PELO}" fill="#000" opacity=".1" filter="url(#grano)"/>
<path d="M92 128 L96 138 L102 130 L106 142 L112 130 L118 142 L124 130 L128 138 L132 126" fill="none" stroke="#9fbcd6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M88 152 L94 162 L100 154 L106 166 L112 154 L118 166 L124 154 L130 162 L134 150 M90 176 L96 186 L102 178 L108 190 L114 178 L120 190 L126 178 L132 186" fill="none" stroke="#9fbcd6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
<path d="M82 128 L88 140 M138 128 L132 140 M84 162 L92 170 M136 162 L128 170" stroke="#b4cde4" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="110" cy="160" rx="18" ry="24" fill="#fff" opacity=".5"/>`,
  enLaMano: `<g transform="translate(176 150)"><circle cx="0" cy="-6" r="17" fill="url(#nieveY)" ${K}/><path d="M-9 -14 Q-4 -20 2 -18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M6 -2 q3 4 8 2" fill="none" stroke="#9fbcd6" stroke-width="1.6" stroke-linecap="round"/><circle cx="-3" cy="4" r="1.2" fill="#9fbcd6"/><circle cx="7" cy="-12" r="1.2" fill="#9fbcd6"/></g>`,
  bajoOjos: `<path d="M-23 -12 Q0 -20 23 -12 Q28 6 14 22 Q0 28 -14 22 Q-28 6 -23 -12 Z" fill="#b6dcef" stroke="#111" stroke-width="1.5"/><path d="M-20 -4 Q-14 -10 -7 -6 M7 -6 Q14 -10 20 -4" fill="none" stroke="#8fc2dc" stroke-width="2" opacity=".7"/>`,
  cabeza: `<path d="M-32 -6 L-38 -14 L-30 -18 L-36 -28 L-24 -30 L-24 -42 L-14 -36 L-8 -48 L0 -38 L8 -48 L14 -36 L24 -42 L24 -30 L36 -28 L30 -18 L38 -14 L32 -6 Q0 -22 -32 -6 Z" fill="url(#pelajeY)" ${K}/>
<path d="M-24 -26 L-18 -34 L-12 -26 M-4 -30 L2 -40 L8 -30 M14 -28 L22 -36 L24 -26" fill="none" stroke="#9fbcd6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-34 -2 L-44 4 L-36 8 L-44 16 L-34 18 L-34 30 L-24 22 Z M34 -2 L44 4 L36 8 L44 16 L34 18 L34 30 L24 22 Z" fill="url(#pelajeY)" ${K}/>
<path d="M-24 30 L-20 40 L-12 32 L-6 42 L0 32 L6 42 L12 32 L20 40 L24 30 Q0 36 -24 30 Z" fill="url(#pelajeY)" ${K}/>
<path d="M-6 13 L-2 22 L2 13 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 13 L6 22 L10 13 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M-12 -14 Q-2 -22 -4 -8 M12 -14 Q2 -22 4 -8" fill="none" stroke="#7aa8c6" stroke-width="0"/>
<ellipse cx="0" cy="6" rx="5" ry="3.4" fill="#4a7a9a" stroke="#111" stroke-width="1.6"/>`,
};
