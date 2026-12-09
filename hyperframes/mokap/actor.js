// Actor de captura de movimiento (diseño propio). actorSVG(p): p = prefijo de los ids.
// ───────── Personaje: actor de captura de movimiento (diseño propio, con articulaciones) ─────────
const bola = (x, y, r = 13) => `<g class="bola" data-x="${x}" data-y="${y}"><circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#8fefff" stroke-width="3"/></g>`;
// miembro: borde de luz cian/rojo + traje negro encima
const hueso = (d, ancho, luz) => `<path d="${d}" fill="none" stroke="${luz}" stroke-width="${ancho + 12}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#101018" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#2b2b3d" stroke-width="${ancho * .22}" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>`;
const pierna = (id, x, s) => `
  <g id="${id}" data-eje="${x} 1090">
    ${hueso(`M${x} 1090 L${x + 26 * s} 1285`, 70, s < 0 ? '#19e6ff' : '#ff2344')}
    <g id="${id}b" data-eje="${x + 26 * s} 1285">
      ${hueso(`M${x + 26 * s} 1285 L${x + 36 * s} 1470`, 56, s < 0 ? '#19e6ff' : '#ff2344')}
      <path d="M${x + 36 * s - 34} 1462 q34 -20 68 0 l${14 * s} 38 q${-10 * s} 14 -48 12 l-40 0 Z" fill="#101018" stroke="#d8d8e8" stroke-width="5"/>
      ${bola(x + 36 * s, 1455, 11)}
    </g>
    ${bola(x + 26 * s, 1285, 14)}
  </g>`;
const brazo = (id, x, s) => `
  <g id="${id}" data-eje="${x} 860">
    ${hueso(`M${x} 860 L${x + 52 * s} 998`, 52, s < 0 ? '#19e6ff' : '#ff2344')}
    <g id="${id}b" data-eje="${x + 52 * s} 998">
      ${hueso(`M${x + 52 * s} 998 L${x + 72 * s} 1126`, 42, s < 0 ? '#19e6ff' : '#ff2344')}
      <circle cx="${x + 76 * s}" cy="1150" r="28" fill="#3c3c55" stroke="#d8d8e8" stroke-width="5"/>
      ${bola(x + 70 * s, 1112, 11)}
    </g>
    ${bola(x + 52 * s, 998, 13)}
  </g>`;

const actorSVG = (p = '') => `
  <g id="${p}actor">
    <ellipse cx="540" cy="1515" rx="210" ry="36" fill="#000" opacity=".65"/>
    <g id="${p}cuerpo">
      ${pierna(p + 'pi', 492, -1)}${pierna(p + 'pd', 588, 1)}
      <g id="${p}torso" data-eje="540 1090">
        <path d="M462 828 Q540 796 618 828 L630 880 L598 1010 L604 1096 Q540 1128 476 1096 L482 1010 L450 880 Z" fill="#101018" stroke="#19e6ff" stroke-width="7" stroke-linejoin="round"/>
        <path d="M618 828 L630 880 L598 1010 L604 1096" fill="none" stroke="#ff2344" stroke-width="8"/>
        <path d="M480 860 L540 940 L600 860 M540 940 L540 1060 M482 1066 Q540 1088 598 1066" fill="none" stroke="#33334a" stroke-width="9" stroke-linecap="round"/>
        ${bola(540, 940, 16)}${bola(494, 868, 13)}${bola(586, 868, 13)}${bola(540, 1010, 11)}${bola(498, 1074, 12)}${bola(582, 1074, 12)}${bola(540, 842, 10)}
        ${brazo(p + 'bi', 464, -1)}${brazo(p + 'bd', 616, 1)}
        ${bola(462, 852, 14)}${bola(618, 852, 14)}
        <g id="${p}cabeza" data-eje="540 808">
          <rect x="516" y="772" width="48" height="44" rx="14" fill="#101018"/>
          <path d="M472 668 Q474 588 540 586 Q606 588 608 668 Q610 728 584 760 Q564 790 540 792 Q516 790 496 760 Q470 728 472 668 Z" fill="#101018" stroke="#19e6ff" stroke-width="6"/>
          <path d="M494 682 Q496 644 540 642 Q584 644 586 682 Q588 724 568 750 Q552 772 540 772 Q528 772 512 750 Q492 724 494 682 Z" fill="#c98e68" stroke="#000" stroke-width="5"/>
          <g id="${p}cejas" stroke="#241008" stroke-width="9" stroke-linecap="round"><path d="M508 677 Q520 669 533 675"/><path d="M547 673 Q560 666 573 675"/></g>
          <g id="${p}ojos" data-eje="540 698"><ellipse cx="520" cy="699" rx="7" ry="9" fill="#150a06"/><ellipse cx="560" cy="699" rx="7" ry="9" fill="#150a06"/></g>
          <path d="M540 704 L534 726 L544 728" fill="none" stroke="#8d5438" stroke-width="5" stroke-linecap="round"/>
          <path d="M520 744 Q542 756 566 738" fill="none" stroke="#3a140c" stroke-width="7" stroke-linecap="round"/>
          ${bola(540, 612, 14)}${bola(490, 642, 10)}${bola(590, 642, 10)}${bola(480, 712, 9)}${bola(600, 712, 9)}
        </g>
      </g>
    </g>
  </g>`;
