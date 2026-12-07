// CHISPA · la historiadora (ropa opción B: levita turquesa, pañuelo, pluma y pergamino).
// Rasgo único: el mechón amarillo en forma de rayo.
const K = 'stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const LEVITA = 'M80 112 Q80 104 92 104 L128 104 Q140 104 140 112 L142 206 L112 196 L78 206 Z';
const boton = (y) => `<circle cx="110" cy="${y}" r="3.4" fill="#e8b92f" stroke="#111" stroke-width="1.5"/><circle cx="109" cy="${y - 1}" r="1" fill="#fff8d0"/>`;
const manga = (d) => `<path d="${d}" stroke="#111" stroke-width="13" stroke-linecap="round"/><path d="${d}" stroke="url(#levitaG)" stroke-width="8" stroke-linecap="round"/>`;

export const chispa = {
  nombre: 'Chispa',
  anteojos: true,
  defs: `<linearGradient id="levitaG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#3cc9c9"/><stop offset=".55" stop-color="#1fa7a8"/><stop offset="1" stop-color="#137a7b"/></linearGradient>
<linearGradient id="papelG" x1="0" x2="1"><stop offset="0" stop-color="#f7ecc6"/><stop offset=".6" stop-color="#efe0b0"/><stop offset="1" stop-color="#cdb880"/></linearGradient>`,
  manga,
  cuerpo: `<path d="${LEVITA}" fill="url(#levitaG)" ${K}/>
<path d="${LEVITA}" fill="#000" opacity=".22" filter="url(#grano)"/>
<path d="M110 128 L112 195" stroke="#0e6566" stroke-width="2"/>
<path d="M82 200 L112 191 L140 200" fill="none" stroke="#0d5f60" stroke-width="1.5" stroke-dasharray="3 3"/>
<path d="M92 104 L104 104 L110 128 L99 141 Z" fill="#178a8b" stroke="#111" stroke-width="2" stroke-linejoin="round"/>
<path d="M128 104 L116 104 L110 128 L121 141 Z" fill="#137a7b" stroke="#111" stroke-width="2" stroke-linejoin="round"/>
<path d="M98 104 L110 126 L122 104" fill="#fff" ${K}/><path d="M102 112 q4 8 8 0 q4 8 8 0" fill="none" stroke="#111" stroke-width="2"/>
<path d="M104 118 q6 5 12 0" fill="none" stroke="#c9c9c9" stroke-width="1.5"/>
<path d="M86 158 l3 -7 l3 7 l3 -6 l3 6" fill="#ffd23f" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/>
<rect x="84" y="157" width="18" height="11" rx="2" fill="#178a8b" stroke="#111" stroke-width="2"/>
<rect x="119" y="172" width="16" height="10" rx="2" fill="#137a7b" stroke="#111" stroke-width="2"/>
<path d="M121 175 L133 175" stroke="#0d5f60" stroke-width="1" stroke-dasharray="2 2"/>
${boton(146)}${boton(164)}${boton(182)}`,
  enLaMano: `<g transform="translate(176 148) rotate(-20)"><rect x="-6" y="-24" width="12" height="46" rx="6" fill="url(#papelG)" ${K}/>
<rect x="-6" y="-24" width="12" height="46" rx="6" fill="#5a4020" opacity=".25" filter="url(#grano)"/>
<path d="M-3 -14 L3 -14 M-3 -9 L3 -9 M-3 12 L3 12" stroke="#9a8450" stroke-width="1"/>
<ellipse cx="0" cy="-24" rx="6" ry="3.5" fill="#d9c58f" ${K}/><path d="M-2 -24 q2 -2 4 0" fill="none" stroke="#8a7440" stroke-width="1"/>
<path d="M-6 -2 L6 -2 M-6 4 L6 4" stroke="#c0392b" stroke-width="2.5"/>
<circle cx="5" cy="1" r="4" fill="#a8232f" stroke="#111" stroke-width="1.5"/><circle cx="5" cy="1" r="1.8" fill="none" stroke="#e05a66" stroke-width="1"/></g>`,
  cabeza: `<path d="M-4 -28 L9 -50 L3 -41 L16 -48 L0 -25 L4 -33 Z" fill="#ffd23f" ${K}/>
<path d="M3 -36 L8 -45" stroke="#fff6b0" stroke-width="2" stroke-linecap="round"/>
<path d="M30 -4 Q44 -14 50 -38 Q38 -34 31 -16 Z" fill="#fff" ${K}/>
<path d="M30 -4 L46 -32" stroke="#111" stroke-width="1.8"/>
<path d="M36 -14 L41 -15 M38 -19 L44 -21 M41 -24 L46 -27 M35 -12 L33 -18 M38 -18 L36 -24 M41 -23 L40 -29" stroke="#9aa7b5" stroke-width="1.2"/>`,
};
