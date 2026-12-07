// Personajes secundarios hechos con el mismo molde (base.js).
const K = 'stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const TORSO = 'M80 112 Q80 104 92 104 L128 104 Q140 104 140 112 L140 196 Q140 202 134 202 L86 202 Q80 202 80 196 Z';

// LADRÓN · gorro de lana, antifaz, camiseta a rayas y un saco. colorGorro cambia para distinguirlos.
export function ladron(colorGorro = '#2a2a2a', id = 'a') {
  return {
    nombre: 'Ladrón',
    defs: `<pattern id="rayas${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#f3f0ea"/><rect width="16" height="8" fill="#1f1f24"/></pattern>`,
    cuerpo: `<path d="${TORSO}" fill="url(#rayas${id})" ${K}/><path d="${TORSO}" fill="#000" opacity=".2" filter="url(#grano)"/>
<path d="M96 104 Q110 116 124 104" fill="none" stroke="#111" stroke-width="2.5"/>`,
    enLaMano: `<g transform="translate(176 140)"><path d="M-14 4 Q-20 34 0 38 Q20 34 14 4 Q8 -2 0 -1 Q-8 -2 -14 4 Z" fill="#b08a5a" ${K}/>
<path d="M-6 -1 L-4 -10 M4 -10 L6 -1" stroke="#111" stroke-width="2.5"/><rect x="-6" y="16" width="12" height="10" rx="2" fill="#8a6a40" stroke="#111" stroke-width="1.5"/>
<path d="M-14 4 Q-20 34 0 38 Q20 34 14 4 Z" fill="#000" opacity=".2" filter="url(#grano)"/></g>`,
    bajoOjos: `<rect x="-29" y="-11" width="58" height="17" rx="8" fill="#111"/><ellipse cx="-10" cy="-2" rx="7.5" ry="6.5" fill="#fff"/><ellipse cx="10" cy="-2" rx="7.5" ry="6.5" fill="#fff"/>
<path d="M28 -6 L38 -10 M28 -2 L38 0" stroke="#111" stroke-width="3"/>`,
    cabeza: `<path d="M-27 -12 Q-28 -40 0 -40 Q28 -40 27 -12 Z" fill="${colorGorro}" ${K}/><path d="M-27 -14 L27 -14" stroke="#111" stroke-width="3"/>
<path d="M-20 -20 L-20 -34 M-10 -20 L-10 -38 M0 -20 L0 -39 M10 -20 L10 -38 M20 -20 L20 -34" stroke="#fff" stroke-width="1.2" opacity=".25"/>
<circle cx="0" cy="-44" r="6" fill="${colorGorro}" ${K}/>`,
  };
}

// GUARDIA · gorra azul con visera e insignia, uniforme con cinturón y un farol.
export const guardia = {
  nombre: 'Guardia',
  defs: `<linearGradient id="unifG" x1="0" x2="1"><stop offset="0" stop-color="#3f5fae"/><stop offset=".6" stop-color="#2c4a8a"/><stop offset="1" stop-color="#1e3566"/></linearGradient>`,
  cuerpo: `<path d="${TORSO}" fill="url(#unifG)" ${K}/><path d="${TORSO}" fill="#000" opacity=".2" filter="url(#grano)"/>
<rect x="80" y="168" width="60" height="9" fill="#2a2018" stroke="#111" stroke-width="2"/><rect x="104" y="166" width="12" height="13" rx="2" fill="#e8b92f" stroke="#111" stroke-width="1.5"/>
<path d="M110 106 L110 166" stroke="#16284d" stroke-width="2"/>
<circle cx="110" cy="122" r="3" fill="#e8b92f" stroke="#111" stroke-width="1.2"/><circle cx="110" cy="138" r="3" fill="#e8b92f" stroke="#111" stroke-width="1.2"/><circle cx="110" cy="154" r="3" fill="#e8b92f" stroke="#111" stroke-width="1.2"/>
<path d="M88 106 L96 104 L94 114 Z M132 106 L124 104 L126 114 Z" fill="#e8b92f" stroke="#111" stroke-width="1.5"/>`,
  enLaMano: `<g transform="translate(176 152)"><path d="M-4 -12 Q0 -20 4 -12" fill="none" stroke="#111" stroke-width="2.5"/>
<rect x="-10" y="-12" width="20" height="26" rx="3" fill="#ffe08a" ${K}/><path d="M-10 -4 L10 -4 M-10 6 L10 6 M0 -12 L0 14" stroke="#7a5a20" stroke-width="2"/>
<rect x="-12" y="12" width="24" height="5" rx="2" fill="#2a2a2a" stroke="#111" stroke-width="2"/></g>`,
  cabeza: `<path d="M-28 -16 Q-30 -38 0 -40 Q30 -38 28 -16 Z" fill="#2c4a8a" ${K}/><path d="M-30 -16 Q0 -8 34 -14 L30 -20 Q0 -14 -28 -20 Z" fill="#16284d" ${K}/>
<path d="M0 -36 l4 6 l-4 6 l-4 -6 Z" fill="#e8b92f" stroke="#111" stroke-width="1.5"/>
<path d="M-22 6 Q-10 14 0 10 Q10 14 22 6" fill="none" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/>`,
};

// RELOJERO · viejito calvo con barba blanca, delantal de cuero, lupa de relojero en un ojo y una gran llave de latón.
export const relojero = {
  nombre: 'Relojero',
  defs: `<linearGradient id="delantalG" x1="0" x2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>`,
  cuerpo: `<path d="${TORSO}" fill="#e9e4d8" ${K}/><path d="${TORSO}" fill="#000" opacity=".15" filter="url(#grano)"/>
<path d="M90 120 L130 120 L136 200 L84 200 Z" fill="url(#delantalG)" ${K}/><path d="M90 120 L130 120 L136 200 L84 200 Z" fill="#000" opacity=".25" filter="url(#grano)"/>
<path d="M92 120 L84 104 M128 120 L136 104" stroke="#5e3a1e" stroke-width="4"/>
<rect x="98" y="150" width="24" height="18" rx="3" fill="none" stroke="#3a2412" stroke-width="2"/>
<path d="M104 150 L104 142 M116 150 L116 140" stroke="#bbb" stroke-width="2.5"/><circle cx="116" cy="139" r="2" fill="#d4a440"/>`,
  enLaMano: `<g transform="translate(178 150) rotate(-35)"><circle cx="0" cy="-16" r="8" fill="none" stroke="#d4a440" stroke-width="5"/><circle cx="0" cy="-16" r="8" fill="none" stroke="#111" stroke-width="1.5"/>
<rect x="-2.5" y="-9" width="5" height="26" fill="#d4a440" stroke="#111" stroke-width="1.5"/><path d="M2 10 L9 10 L9 14 L2 14 M2 4 L7 4" fill="#d4a440" stroke="#111" stroke-width="1.5"/></g>`,
  bajoOjos: `<path d="M-27 8 Q-24 40 0 48 Q24 40 27 8 Q14 20 0 18 Q-14 20 -27 8 Z" fill="#fafafa" stroke="#111" stroke-width="2.5"/>
<path d="M-12 30 Q-8 36 -2 38 M10 28 Q8 36 2 40" fill="none" stroke="#bbb" stroke-width="1.5"/>`,
  cabeza: `<path d="M-30 -2 Q-38 -10 -32 -22 Q-28 -14 -28 -8 M30 -2 Q38 -10 32 -22 Q28 -14 28 -8" fill="#fafafa" stroke="#111" stroke-width="2.2"/>
<path d="M-12 7 Q0 2 12 7 Q0 11 -12 7 Z" fill="#fafafa" stroke="#111" stroke-width="2"/>
<g><rect x="2" y="-12" width="17" height="15" rx="5" fill="#2a2a2a" stroke="#111" stroke-width="2"/><circle cx="10.5" cy="-4.5" r="6" fill="#bfe6ff" fill-opacity=".35" stroke="#d4a440" stroke-width="2"/>
<path d="M19 -6 L30 -10" stroke="#111" stroke-width="1.8"/></g>
<path d="M-8 -24 Q0 -28 8 -24" fill="none" stroke="#e8e8e8" stroke-width="2"/>`,
};
