// ONODA · el soldado que no se rindió (historia 1 de la ronda 2).
// Se reconoce por: gorra caqui con cubrenuca (la tela que cuelga atrás) y estrella amarilla, uniforme verde oliva
// con parches de tela cosidos, cinturón con cartucheras y un fusil largo.
// Rasgo único: el cubrenuca de la gorra (se ve a los dos lados de la cabeza) y los parches del uniforme.
// Textura: tejido de tela (patrón "tejido"), pliegues, costuras con puntadas, luz a la izquierda y sombra a la derecha,
// veta de madera en el fusil y brillos en el metal.
const K = 'stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
// Dobladillo roto: el borde de abajo está deshilachado, con picos y un jirón largo.
const TORSO = 'M80 112 Q80 104 92 104 L128 104 Q140 104 140 112 L142 198 L137 207 L132 200 L125 210 L118 201 L112 213 L105 202 L97 208 L90 200 L84 209 L78 198 Z';
// Manga: borde negro + tela + tejido encima + puño con puntadas.
const manga = (d) => `<path d="${d}" stroke="#111" stroke-width="13" stroke-linecap="round"/><path d="${d}" stroke="url(#onodaG)" stroke-width="8" stroke-linecap="round"/><path d="${d}" stroke="url(#tejido)" stroke-width="8" stroke-linecap="round" opacity=".9"/><path d="${d}" stroke="#2c3216" stroke-width="2.4" stroke-linecap="round" opacity=".3" transform="translate(1.6 2.2)"/>`;

export const onoda = {
  nombre: 'Onoda',
  defs: `<linearGradient id="onodaG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8f9a4e"/><stop offset=".55" stop-color="#7a8540"/><stop offset="1" stop-color="#5f6a30"/></linearGradient>
<linearGradient id="maderaG" x1="0" x2="1"><stop offset="0" stop-color="#a87444"/><stop offset=".5" stop-color="#855a30"/><stop offset="1" stop-color="#5a3a1c"/></linearGradient>
<linearGradient id="luzSombra" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
<linearGradient id="metalG" x1="0" x2="1"><stop offset="0" stop-color="#8d949c"/><stop offset=".35" stop-color="#e2e6ea"/><stop offset=".7" stop-color="#6b7178"/><stop offset="1" stop-color="#3f444a"/></linearGradient>
<pattern id="tejido" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="5" height="5" fill="none"/><path d="M0 1 L5 1" stroke="#2c3216" stroke-width=".9" opacity=".34"/><path d="M1 0 L1 5" stroke="#d3da95" stroke-width=".6" opacity=".26"/></pattern>
<pattern id="vetas" width="8" height="30" patternUnits="userSpaceOnUse"><path d="M2 0 Q4 8 2 16 Q0 24 2 30 M5.5 0 Q7 10 5.5 18 Q4 26 5.5 30" fill="none" stroke="#3f2810" stroke-width=".9" opacity=".5"/></pattern>`,
  manga,
  cuerpo: `<path d="${TORSO}" fill="url(#onodaG)" ${K}/>
<path d="${TORSO}" fill="url(#tejido)"/>
<path d="${TORSO}" fill="#000" opacity=".25" filter="url(#grano)"/>
<path d="${TORSO}" fill="url(#luzSombra)"/>
<path d="M92 104 L104 104 L110 122 L100 134 Z" fill="#6b7636" stroke="#111" stroke-width="2" stroke-linejoin="round"/><path d="M92 104 L104 104 L110 122 L100 134 Z" fill="url(#tejido)"/>
<path d="M128 104 L116 104 L110 122 L120 134 Z" fill="#5f6a30" stroke="#111" stroke-width="2" stroke-linejoin="round"/><path d="M128 104 L116 104 L110 122 L120 134 Z" fill="url(#tejido)"/>
<path d="M94 106 L102 106 L107 120 M126 106 L118 106 L113 120" fill="none" stroke="#d9dca0" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>
<path d="M110 122 L110 200" stroke="#4a5424" stroke-width="2"/><path d="M112 124 L112 198" stroke="#d3da95" stroke-width="1" stroke-dasharray="2 2.4" opacity=".55"/>
<path d="M81 114 L97 107 L103 113 L88 122 Z M139 114 L123 107 L117 113 L132 122 Z" fill="#6b7636" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/><path d="M84 114 L96 109 M136 114 L124 109" stroke="#d9dca0" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>
<circle cx="110" cy="140" r="3.2" fill="#d9c26a" stroke="#111" stroke-width="1.4"/><circle cx="109" cy="139" r="1" fill="#fff8d0"/><circle cx="110" cy="158" r="3.2" fill="#d9c26a" stroke="#111" stroke-width="1.4"/><circle cx="109" cy="157" r="1" fill="#fff8d0"/>
<rect x="87" y="132" width="18" height="16" rx="2" fill="#a58f58" stroke="#111" stroke-width="2"/><rect x="87" y="132" width="18" height="16" rx="2" fill="url(#tejido)"/><path d="M87 132 L105 148 M105 132 L87 148" stroke="#6e5b2e" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M89 134 L103 134" stroke="#e8d9a0" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>
<rect x="116" y="170" width="20" height="14" rx="2" fill="#9a7a4a" stroke="#111" stroke-width="2"/><rect x="116" y="170" width="20" height="14" rx="2" fill="url(#tejido)"/><path d="M118 174 L134 174 M118 180 L134 180" stroke="#6e5b2e" stroke-width="1.2" stroke-dasharray="3 2"/><circle cx="126" cy="177" r="1.8" fill="#d9c26a" stroke="#111" stroke-width="1"/>
<path d="M82 128 Q92 134 88 146 M138 128 Q128 134 132 146" fill="none" stroke="#2c3216" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>
<path d="M84 164 Q96 172 102 166 M118 150 Q128 158 138 152" fill="none" stroke="#2c3216" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>
<path d="M88 168 Q96 176 106 170" fill="none" stroke="#d3da95" stroke-width="1" opacity=".35"/>
<rect x="78" y="186" width="64" height="9" fill="#4a3320" stroke="#111" stroke-width="2"/><path d="M80 188 L140 188 M80 193 L140 193" stroke="#8a6238" stroke-width=".8" stroke-dasharray="3 2.4" opacity=".8"/>
<rect x="103" y="184" width="14" height="13" rx="2" fill="#c9a43a" stroke="#111" stroke-width="1.5"/><rect x="106" y="187" width="8" height="7" rx="1" fill="none" stroke="#7a5f18" stroke-width="1.2"/><path d="M105 185 L109 185" stroke="#fff3b0" stroke-width="1.2"/>
<rect x="84" y="182" width="9" height="13" rx="2" fill="#6b4a2a" stroke="#111" stroke-width="1.5"/><rect x="95" y="182" width="9" height="13" rx="2" fill="#6b4a2a" stroke="#111" stroke-width="1.5"/><path d="M88.5 183 L88.5 194 M99.5 183 L99.5 194" stroke="#3a2512" stroke-width="1"/><path d="M85 184 L92 184 M96 184 L103 184" stroke="#b58a58" stroke-width="1" opacity=".7"/>
<path d="M120 195 L130 195 L131 210 Q125 216 119 210 Z" fill="#7d7a52" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/><path d="M121 199 L129 199 M123 197 L123 211" stroke="#4a4a2a" stroke-width="1" opacity=".7"/><path d="M123 195 L123 192 M127 195 L127 192" stroke="#111" stroke-width="1.6"/>
<path d="M94 116 L100 128 M126 116 L120 128" stroke="#3a4220" stroke-width="1.4" opacity=".6"/>
<path d="M84 140 L92 152 L84 160 L92 168 L84 176 L98 172 L98 140 Z" fill="#9a8a58" stroke="#111" stroke-width="2" stroke-linejoin="round"/><path d="M84 140 L92 152 L84 160 L92 168 L84 176 L98 172 L98 140 Z" fill="url(#tejido)"/>
<path d="M88 146 L94 150 M88 164 L94 168" stroke="#5a4a28" stroke-width="1.2" stroke-dasharray="2 2"/>
<path d="M121 134 Q132 142 124 156 Q136 160 128 172 Q116 160 121 134 Z" fill="#3a3a1c" opacity=".38" filter="url(#grano)"/>
<path d="M102 118 Q110 132 118 118 Q112 140 102 118 Z" fill="#c9cf8e" opacity=".3"/>
<ellipse cx="90" cy="196" rx="9" ry="5" fill="#4a3a1e" opacity=".45" filter="url(#grano)"/><ellipse cx="128" cy="192" rx="11" ry="6" fill="#4a3a1e" opacity=".4" filter="url(#grano)"/>
<path d="M97 205 L99 214 M114 203 L112 216 M127 202 L129 212" stroke="#6b7636" stroke-width="1.6" stroke-linecap="round"/>`,
  // Barba de varios días: sombra gris en la parte baja de la cara, con puntitos.
  bajoOjos: `<path d="M-26 6 Q-22 34 0 38 Q22 34 26 6 Q14 14 0 12 Q-14 14 -26 6 Z" fill="#6a6a64" opacity=".55"/>
<path d="M-26 6 Q-22 34 0 38 Q22 34 26 6 Q14 14 0 12 Q-14 14 -26 6 Z" fill="#000" opacity=".25" filter="url(#grano)"/>
<path d="M-22 14 l1 3 M-16 22 l1 3 M-8 28 l1 3 M0 31 l1 3 M8 28 l1 3 M16 22 l1 3 M22 14 l1 3 M-12 18 l1 3 M4 20 l1 3 M12 17 l1 3 M-19 18 l1 3 M-4 24 l1 3 M19 19 l1 3 M-13 26 l1 3 M9 25 l1 3" stroke="#2a2a28" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
<path d="M-18 -9 Q-10 -12 -3 -9 M3 -9 Q10 -12 18 -9" fill="none" stroke="#8a8a84" stroke-width="1.2" opacity=".6"/>
<path d="M-15 7 Q-12 9 -9 7 M9 7 Q12 9 15 7" fill="none" stroke="#6a6a64" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`,
  enLaMano: `<g transform="translate(176 148) rotate(8)"><rect x="-4" y="-60" width="8" height="114" rx="3" fill="url(#maderaG)" ${K}/>
<rect x="-4" y="-60" width="8" height="114" rx="3" fill="url(#vetas)"/>
<rect x="-4" y="-60" width="8" height="114" rx="3" fill="#000" opacity=".18" filter="url(#grano)"/>
<path d="M-2 -52 L-2 50" stroke="#e0b078" stroke-width="1.2" opacity=".55" stroke-linecap="round"/>
<path d="M2 -20 l-3 4 M3 10 l-4 3 M-2 30 l3 5" stroke="#2a1808" stroke-width="1" stroke-linecap="round" opacity=".8"/>
<rect x="-3" y="-76" width="6" height="22" rx="2" fill="url(#metalG)" ${K}/><path d="M-1 -74 L-1 -56" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M0 -76 L0 -82" stroke="#111" stroke-width="3"/>
<path d="M-5 -66 L5 -66 M-5 -60 L5 -60" stroke="#111" stroke-width="1.6"/><path d="M-1 -83 L1 -83" stroke="#fff" stroke-width="1"/>
<rect x="-7" y="-36" width="14" height="18" rx="3" fill="url(#metalG)" stroke="#111" stroke-width="2"/><path d="M-5 -34 L-5 -20" stroke="#fff" stroke-width="1.2" opacity=".65"/><path d="M-7 -30 L7 -30 M-7 -24 L7 -24" stroke="#2a2d32" stroke-width="1" opacity=".7"/><circle cx="4" cy="-27" r="1.4" fill="#2a2d32"/>
<path d="M7 -22 L12 -18 L12 -14" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="-13" r="2" fill="#d9d9d9" stroke="#111" stroke-width="1.4"/>
<path d="M-4 -8 L4 -8 M-4 14 L4 14" stroke="#b58a58" stroke-width="2.6" opacity=".8"/>
<path d="M-4 30 L-8 54 L8 54 L4 30" fill="url(#maderaG)" ${K}/><path d="M-4 30 L-8 54 L8 54 L4 30" fill="url(#vetas)" opacity=".8"/><path d="M-6 52 L6 52" stroke="#2a1808" stroke-width="2"/></g>`,
  cabeza: `<path d="M-30 -10 Q-32 -42 0 -44 Q32 -42 30 -10 Z" fill="#8a9448" ${K}/>
<path d="M-30 -10 Q-32 -42 0 -44 Q32 -42 30 -10 Z" fill="url(#tejido)"/>
<path d="M-30 -10 Q-32 -42 0 -44 Q32 -42 30 -10 Z" fill="#000" opacity=".2" filter="url(#grano)"/>
<path d="M-30 -10 Q-32 -42 0 -44 Q32 -42 30 -10 Z" fill="url(#luzSombra)"/>
<path d="M0 -44 Q-6 -28 -4 -12 M0 -44 Q8 -28 6 -12" fill="none" stroke="#3c4420" stroke-width="1.4" opacity=".55"/><path d="M1.5 -43 Q-4 -28 -2.5 -13 M1.5 -43 Q10 -28 8 -13" fill="none" stroke="#d3da95" stroke-width=".9" stroke-dasharray="2 2" opacity=".55"/>
<path d="M-31 -12 Q0 -3 34 -10 L30 -18 Q0 -12 -29 -18 Z" fill="#5f6a30" ${K}/><path d="M-31 -12 Q0 -3 34 -10 L30 -18 Q0 -12 -29 -18 Z" fill="url(#tejido)"/>
<path d="M-27 -15 Q0 -9 28 -14" fill="none" stroke="#d3da95" stroke-width="1" stroke-dasharray="2.4 2.4" opacity=".6"/>
<path d="M-26 -17 Q-8 -14 14 -16 Q22 -17 28 -17 L28 -19 Q0 -13 -26 -19 Z" fill="#3a3a1c" opacity=".35" filter="url(#grano)"/>
<path d="M-28 -16 Q-40 -8 -38 22 L-30 24 Q-28 4 -26 -8 Z" fill="#a0aa5a" ${K}/><path d="M-28 -16 Q-40 -8 -38 22 L-30 24 Q-28 4 -26 -8 Z" fill="url(#tejido)"/>
<path d="M28 -16 Q40 -8 38 22 L30 24 Q28 4 26 -8 Z" fill="#8a9448" ${K}/><path d="M28 -16 Q40 -8 38 22 L30 24 Q28 4 26 -8 Z" fill="url(#tejido)"/><path d="M28 -16 Q40 -8 38 22 L30 24 Q28 4 26 -8 Z" fill="#000" opacity=".25" filter="url(#grano)"/>
<path d="M-35 -4 Q-37 8 -33 19 M35 -4 Q37 8 33 19" fill="none" stroke="#4a5424" stroke-width="1.2" stroke-dasharray="2.4 2.4"/>
<path d="M-36 8 L-31 9 M-35 15 L-30 16 M36 8 L31 9 M35 15 L30 16" stroke="#4a5424" stroke-width="1.4"/>
<path d="M0 -40 l3.6 7 l7.4 1 l-5.4 5 l1.4 7.4 l-7 -3.8 l-7 3.8 l1.4 -7.4 l-5.4 -5 l7.4 -1 Z" transform="translate(0 4) scale(.85)" fill="#ffd23f" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M-4 -32 L-1.5 -27 M2 -33 L1 -29" stroke="#fff6b0" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><path d="M-3 -24 L3 -24" stroke="#b98a10" stroke-width="1.1" opacity=".7"/>
<path d="M-10 -39 Q-2 -42 8 -38" fill="none" stroke="#fff" stroke-width="1.4" opacity=".35"/>
<path d="M-20 -28 Q-12 -36 -4 -30 Q-8 -22 -20 -28 Z" fill="#4f8a3a" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/><path d="M-19 -28 L-6 -30 M-15 -29 L-13 -33 M-11 -29.5 L-9 -33" stroke="#2f5a22" stroke-width="1.1"/>
<path d="M10 -36 Q20 -38 22 -28 Q14 -26 10 -36 Z" fill="#5a9a40" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 -35 L20 -30 M15 -35 L17 -31" stroke="#2f5a22" stroke-width="1.1"/>
<ellipse cx="-10" cy="-26" rx="8" ry="4" fill="#4a3a1e" opacity=".4" filter="url(#grano)"/><ellipse cx="12" cy="-16" rx="10" ry="4" fill="#4a3a1e" opacity=".35" filter="url(#grano)"/>
<path d="M-31 -12 L-26 -8 M31 -12 L26 -8" stroke="#111" stroke-width="1.4"/>
<path d="M-32 22 L-30 28 L-34 30 M33 22 L32 29 L36 28" fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round"/>
<path d="M-14 -6 Q-12 -2 -14 2" fill="none" stroke="#5ec8ff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M24 -2 q-3 5 0 6 q3 -1 0 -6z" fill="#5ec8ff" stroke="#111" stroke-width="1" opacity=".8"/>
<path d="M-14 12 L-4 14 M6 15 L15 12" stroke="#7a6a4a" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`,
};
