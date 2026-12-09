var PJ = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // hyperframes/brawl_stars/entrada.mjs
  var entrada_exports = {};
  __export(entrada_exports, {
    acrobata: () => acrobata,
    arquero: () => arquero,
    empleada: () => empleada,
    mama: () => mama,
    nina: () => nina,
    nino: () => nino,
    ninoGlobo: () => ninoGlobo,
    papa: () => papa,
    peque: () => peque,
    poseEn: () => poseEn,
    presentador: () => presentador,
    robot: () => robot
  });

  // motor2d/util.mjs
  var T = "#1b1b1f";
  var PIEL = "#fbfaf5";
  var lerp = (a, b, u) => a + (b - a) * u;
  var clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  var suave = (u) => {
    u = clamp(u, 0, 1);
    return u * u * (3 - 2 * u);
  };

  // motor2d/personajes/caras.mjs
  var CX = 150;
  var CY = 150;
  function cara(tipo, { boca = 0, parpadeo = false, bocaY = 0, lentes = false, mirada = 0 } = {}) {
    const ex = 33, ey = CY + 8, by = CY + 45 + bocaY, mx = mirada * 6;
    let s = "";
    const ceja = (x, y, ang, larga = 26) => {
      const dx = Math.cos(ang) * larga / 2, dy = Math.sin(ang) * larga / 2;
      return `<line x1="${x - dx}" y1="${y - dy}" x2="${x + dx}" y2="${y + dy}" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
    };
    const cerrado = (x, y) => `<path d="M${x - 12} ${y + 2} Q${x} ${y + 8} ${x + 12} ${y + 2}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
    const ojoPunto = (x, y, rx = 9, ry = 12) => parpadeo ? cerrado(x, y) : `<ellipse cx="${x + mx}" cy="${y}" rx="${rx}" ry="${ry}" fill="${T}"/><circle cx="${x + mx + 3}" cy="${y - 4}" r="3" fill="#fff"/>`;
    const ojoGrande = (x, y, r = 19, p = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${T}" stroke-width="5"/><circle cx="${x + mx * 0.8}" cy="${y + 2}" r="${p}" fill="${T}"/>`;
    const bocaHabla = (ancho = 1) => {
      const h = 6 + 18 * boca;
      return `<ellipse cx="${CX}" cy="${by + 4}" rx="${(13 + 6 * boca) * ancho}" ry="${h / 2 + 2}" fill="#6a1c1c" stroke="${T}" stroke-width="5"/>
      ${boca > 0.5 ? `<ellipse cx="${CX}" cy="${by + 4 + h / 4}" rx="${8 * ancho}" ry="${h / 5}" fill="#e0606a"/>` : ""}`;
    };
    const habla = boca > 0.15;
    switch (tipo) {
      case "normal":
        s += ojoPunto(CX - ex, ey) + ojoPunto(CX + ex, ey);
        s += ceja(CX - ex, ey - 32, -0.08) + ceja(CX + ex, ey - 32, 0.08);
        s += habla ? bocaHabla() : `<path d="M${CX - 18} ${by} Q${CX} ${by + 14} ${CX + 18} ${by}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
        break;
      case "sorpresa":
        s += ojoGrande(CX - ex, ey) + ojoGrande(CX + ex, ey);
        s += `<path d="M${CX - ex - 15} ${ey - 40} Q${CX - ex} ${ey - 54} ${CX - ex + 15} ${ey - 42}" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
        s += `<path d="M${CX + ex - 15} ${ey - 42} Q${CX + ex} ${ey - 54} ${CX + ex + 15} ${ey - 40}" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
        s += `<ellipse cx="${CX}" cy="${by + 6}" rx="${11 + 3 * boca}" ry="${15 + 5 * boca}" fill="#5a1a1a" stroke="${T}" stroke-width="5"/>`;
        break;
      case "feliz":
        for (const x of [CX - ex, CX + ex])
          s += `<path d="M${x - 13} ${ey + 4} Q${x} ${ey - 14} ${x + 13} ${ey + 4}" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>`;
        s += ceja(CX - ex, ey - 34, -0.15) + ceja(CX + ex, ey - 34, 0.15);
        {
          const abre = 42 - (habla ? 18 * (1 - boca) : 0);
          s += `<path d="M${CX - 32} ${by - 6} Q${CX} ${by + abre} ${CX + 32} ${by - 6} Z" fill="#7a2222" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
          if (abre > 30) s += `<path d="M${CX - 14} ${by + 18} Q${CX} ${by + 8} ${CX + 14} ${by + 18} Q${CX} ${by + 28} ${CX - 14} ${by + 18}" fill="#e0606a"/>`;
        }
        s += `<ellipse cx="${CX - 58}" cy="${ey + 24}" rx="13" ry="7" fill="#f4a3a8" opacity=".8"/><ellipse cx="${CX + 58}" cy="${ey + 24}" rx="13" ry="7" fill="#f4a3a8" opacity=".8"/>`;
        break;
      case "susto":
        s += ojoGrande(CX - ex, ey, 17, 4) + ojoGrande(CX + ex, ey, 17, 4);
        s += ceja(CX - ex, ey - 34, 0.35) + ceja(CX + ex, ey - 34, -0.35);
        s += habla ? bocaHabla(0.9) : `<path d="M${CX - 24} ${by + 6} l8 -7 l8 7 l8 -7 l8 7 l8 -7" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
        s += `<path d="M${CX + 82} ${CY - 30} q-12 20 0 26 q12 -6 0 -26 Z" fill="#8fd3ff" stroke="${T}" stroke-width="4"/>`;
        s += `<g stroke="#6aa8d8" stroke-width="4" stroke-linecap="round"><line x1="${CX - 40}" y1="${CY - 55}" x2="${CX - 40}" y2="${CY - 30}"/><line x1="${CX - 20}" y1="${CY - 60}" x2="${CX - 20}" y2="${CY - 32}"/><line x1="${CX}" y1="${CY - 62}" x2="${CX}" y2="${CY - 34}"/></g>`;
        break;
      case "enojo":
        for (const x of [CX - ex, CX + ex])
          s += parpadeo ? cerrado(x, ey) : `<path d="M${x - 11 + mx} ${ey - 2} L${x + 11 + mx} ${ey - 2} L${x + 9 + mx} ${ey + 8} Q${x + mx} ${ey + 14} ${x - 9 + mx} ${ey + 8} Z" fill="${T}"/>`;
        s += ceja(CX - ex + 2, ey - 22, 0.45, 30) + ceja(CX + ex - 2, ey - 22, -0.45, 30);
        s += habla ? bocaHabla(0.9) : `<path d="M${CX - 20} ${by + 10} Q${CX} ${by - 6} ${CX + 20} ${by + 10}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
        s += `<g stroke="#e0353a" stroke-width="6" stroke-linecap="round" fill="none"><path d="M${CX + 62} ${CY - 62} q8 8 16 0"/><path d="M${CX + 62} ${CY - 50} q8 -8 16 0"/></g>`;
        break;
      case "pensando":
        s += ojoPunto(CX - ex, ey - 4, 8, 10) + ojoPunto(CX + ex, ey - 4, 8, 10);
        s += ceja(CX - ex, ey - 36, -0.25) + ceja(CX + ex, ey - 30, 0.05);
        s += habla ? bocaHabla(0.8) : `<path d="M${CX - 12} ${by + 4} L${CX + 16} ${by - 2}" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
        break;
      case "triste":
        for (const x of [CX - ex, CX + ex]) s += parpadeo ? cerrado(x, ey + 4) : `<ellipse cx="${x + mx}" cy="${ey + 4}" rx="8" ry="9" fill="${T}"/>`;
        s += ceja(CX - ex, ey - 26, -0.4) + ceja(CX + ex, ey - 26, 0.4);
        s += habla ? bocaHabla(0.8) : `<path d="M${CX - 18} ${by + 10} Q${CX} ${by - 4} ${CX + 18} ${by + 10}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
        break;
      case "malvado":
        for (const x of [CX - ex, CX + ex])
          s += `<path d="M${x - 13} ${ey - 2} Q${x} ${ey + 10} ${x + 13} ${ey - 2} Z" fill="${T}"/>`;
        s += ceja(CX - ex + 2, ey - 20, 0.5, 30) + ceja(CX + ex - 2, ey - 20, -0.5, 30);
        s += habla ? bocaHabla(0.9) : `<path d="M${CX - 30} ${by - 4} Q${CX} ${by + 26} ${CX + 34} ${by - 12}" fill="#fff" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
        break;
      case "dormido":
        s += cerrado(CX - ex, ey) + cerrado(CX + ex, ey);
        s += `<ellipse cx="${CX}" cy="${by + 4}" rx="8" ry="6" fill="#6a1c1c" stroke="${T}" stroke-width="4"/>`;
        s += `<text x="${CX + 70}" y="${CY - 60}" font-family="Arial Black, Arial" font-size="34" fill="#4a6aa8" stroke="${T}" stroke-width="2">z</text>`;
        break;
    }
    if (lentes) {
      s += `<g fill="none" stroke="${T}" stroke-width="5"><circle cx="${CX - ex}" cy="${ey}" r="25"/><circle cx="${CX + ex}" cy="${ey}" r="25"/><path d="M${CX - 8} ${ey - 3} Q${CX} ${ey - 9} ${CX + 8} ${ey - 3}"/></g>`;
    }
    return s;
  }

  // motor2d/personajes/base.mjs
  var POSES = {
    normal: { izq: { a: 19, l: 1 }, der: { a: 19, l: 1 } },
    brazos: { izq: { a: 32, l: 1 }, der: { a: 32, l: 1 } },
    arriba: { izq: { a: 150, l: 1 }, der: { a: 150, l: 1 } },
    senala: { izq: { a: 19, l: 1 }, der: { a: 100, l: 1.05 } },
    senalaIzq: { izq: { a: 100, l: 1.05 }, der: { a: 19, l: 1 } },
    encoge: { izq: { a: 72, l: 0.7 }, der: { a: 72, l: 0.7 } },
    pensar: { izq: { a: 19, l: 1 }, der: { a: -142, l: 0.6 }, delante: true },
    susto: { izq: { a: 160, l: 0.8 }, der: { a: 160, l: 0.8 } },
    explica: { izq: { a: 19, l: 1 }, der: { a: 125, l: 0.9 } },
    grita: { izq: { a: 55, l: 0.95 }, der: { a: 55, l: 0.95 } },
    // puños abiertos hacia abajo
    golpea: { izq: { a: 120, l: 0.85 }, der: { a: 120, l: 0.85 } },
    // manos contra la puerta
    marcha: { izq: { a: 8, l: 1 }, der: { a: 60, l: 0.8 } },
    // escudo abajo, lanza arriba
    cruza: { izq: { a: 10, l: 0.62 }, der: { a: 14, l: 0.6 }, delante: true },
    // brazos cruzados
    rasca: { izq: { a: 19, l: 1 }, der: { a: 168, l: 0.55 } },
    // se rasca la cabeza
    retrocede: { izq: { a: 120, l: 0.7 }, der: { a: 120, l: 0.7 } }
    // manos delante, del susto
  };
  var poseObjeto = (p) => typeof p === "string" ? POSES[p] : p;
  var conRebote = (u, k = 1.2) => {
    u = clamp(u, 0, 1);
    return u < 0.5 ? (2 * u) ** 2 * ((k + 1) * 2 * u - k) / 2 : ((2 * u - 2) ** 2 * ((k + 1) * (2 * u - 2) + k) + 2) / 2;
  };
  function poseEn(linea, t, cambio = 0.42) {
    let i = 0;
    for (let k = 0; k < linea.length; k++) if (linea[k].desde <= t) i = k;
    const act = poseObjeto(linea[i].pose), prev = poseObjeto(linea[Math.max(0, i - 1)].pose);
    if (i === 0) return act;
    const t0 = linea[i].desde;
    const brazoEn = (lado, retraso) => {
      const u = (t - t0 - retraso) / cambio;
      return { a: lerp(prev[lado].a, act[lado].a, conRebote(u)), l: lerp(prev[lado].l, act[lado].l, suave(u)) };
    };
    return { izq: brazoEn("izq", 0), der: brazoEn("der", 0.07), delante: t - t0 < cambio / 2 ? prev.delante : act.delante };
  }
  function crearPersonaje(o) {
    const color = o.color, mangas = o.mangas ?? o.color, piel = o.piel ?? PIEL;
    const sombraColor = "#000";
    const codoDe = (largo, lado) => -lado * 2 * Math.acos(clamp(largo, 0, 0.96)) * 180 / Math.PI;
    function brazo(x, y, ang, largo, codo, mano, sombras) {
      const s = 42 * Math.max(1, largo);
      const tramo = (extra) => `<line x1="0" y1="0" x2="0" y2="${s}" stroke="${T}" stroke-width="26" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="0" y2="${s}" stroke="${mangas}" stroke-width="13" stroke-linecap="round"/>
      ${sombras ? `<line x1="4" y1="4" x2="4" y2="${s}" stroke="${sombraColor}" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>` : ""}${extra}`;
      const antebrazo = tramo(`<g transform="translate(0 ${s + 4})">${mano}</g>
      <circle cx="0" cy="${s + 6}" r="14" fill="${piel}" stroke="${T}" stroke-width="5"/>`);
      return `<g transform="translate(${x} ${y}) rotate(${ang})">${tramo("")}<g transform="translate(0 ${s}) rotate(${codo})">${antebrazo}</g></g>`;
    }
    return {
      nombre: o.nombre,
      pie: { x: 150, y: 432 },
      cabeza: { x: 150, y: 150 },
      alto: 470,
      dibujar(estado = {}) {
        const { t = 0, cara: cara2 = "normal", pose = "normal", hablando = false, inclinar = 0, giroCabeza = 0, mirada = 0, salto = 0, paso = 0 } = estado;
        const sombras = o.sombras ?? estado.sombras ?? false;
        const P = poseObjeto(pose);
        const fase = t * 2 * Math.PI * 0.45;
        const bob = Math.sin(fase) * 4;
        const respiro = 1 + Math.sin(fase) * 0.015;
        const vaiven = (k) => Math.sin(fase + k) * 3;
        const boca = hablando ? clamp(0.55 + 0.45 * Math.sin(t * 44) * Math.sin(t * 17 + 1), 0, 1) : 0;
        const tf = t + (o.fase ?? 0.7) * 3.7, n = Math.floor(tf / 3), r = Math.sin(n * 12.9898 + (o.fase ?? 0.7) * 78.2) * 43758.5453 % 1;
        const parpadeo = Math.abs(tf - (n * 3 + 1 + Math.abs(r))) < 0.06;
        const e = { ...estado, cara: cara2, t, sombras };
        const pz = o.zapatos ?? T;
        const piernas = `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
        <g transform="rotate(${paso * 22} 125 360)"><rect x="112" y="355" width="26" height="62" rx="10" fill="${o.piernas ?? "#3a3340"}"/><ellipse cx="120" cy="420" rx="22" ry="12" fill="${pz}"/></g>
        <g transform="rotate(${-paso * 22} 175 360)"><rect x="162" y="355" width="26" height="62" rx="10" fill="${o.piernas ?? "#3a3340"}"/><ellipse cx="180" cy="420" rx="22" ry="12" fill="${pz}"/></g></g>`;
        const sombraCuerpo = sombras ? `<path d="M170 240 Q200 238 202 238 L214 368 Q190 376 168 378 Q182 300 170 240 Z" fill="${sombraColor}" opacity=".14"/>` : "";
        const cuerpo = `<g transform="translate(0 ${-bob * 0.4}) translate(150 368) scale(1 ${respiro}) translate(-150 -368)">
        <path d="M98 238 Q150 226 202 238 L214 368 Q150 384 86 368 Z" fill="${color}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
        ${sombraCuerpo}${o.cuerpoExtra ? o.cuerpoExtra(e) : ""}</g>`;
        const aIzq = P.izq.a + vaiven(0) - paso * 14, cIzq = codoDe(P.izq.l, 1);
        const aDer = -P.der.a - vaiven(0.8) + paso * 14, cDer = codoDe(P.der.l, -1);
        const bIzq = brazo(102, 250 - bob * 0.4, aIzq, P.izq.l, cIzq, o.mano ? o.mano(e, "izq", aIzq + cIzq) : "", sombras);
        const bDer = brazo(198, 250 - bob * 0.4, aDer, P.der.l, cDer, o.mano ? o.mano(e, "der", aDer + cDer) : "", sombras);
        const sombraCabeza = sombras ? `<path d="M150 245 A95 95 0 0 0 245 150 Q232 214 150 245 Z" fill="${sombraColor}" opacity=".10"/>
           <ellipse cx="112" cy="96" rx="26" ry="14" fill="#fff" opacity=".7" transform="rotate(-30 112 96)"/>` : "";
        const cabeza = `<g transform="translate(0 ${-bob}) rotate(${giroCabeza + Math.sin(fase * 0.7 + 1) * 2} 150 236)">
        ${o.detras ? o.detras(e) : ""}
        <circle cx="150" cy="150" r="95" fill="${piel}" stroke="${T}" stroke-width="7"/>
        ${sombraCabeza}
        ${cara(cara2, { boca, parpadeo, lentes: o.lentes, mirada, bocaY: o.bocaY ?? 0 })}
        ${o.delante ? o.delante(e) : ""}</g>`;
        const arriba = P.delante ? cuerpo + bIzq + cabeza + bDer : cuerpo + bIzq + bDer + cabeza;
        return `<g transform="translate(0 ${-salto})">${piernas}<g transform="rotate(${inclinar} 150 372)">${arriba}</g></g>`;
      }
    };
  }

  // motor2d/personajes/starrpark.mjs
  var g = (grosor, contenido) => `<g stroke="${T}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round">${contenido}</g>`;
  var estrella = (x, y, r, color = "#ffd23f") => {
    const p = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.46 : r;
      return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
    }).join(" ");
    return `<polygon points="${p}" fill="${color}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
  };
  var osito = g(5, `<circle cx="-18" cy="2" r="11" fill="#c9874a"/><circle cx="18" cy="2" r="11" fill="#c9874a"/>
  <ellipse cx="0" cy="52" rx="24" ry="28" fill="#c9874a"/><circle cx="0" cy="20" r="26" fill="#c9874a"/>
  <ellipse cx="0" cy="30" rx="12" ry="9" fill="#f1d3a6"/><rect x="2" y="48" width="16" height="16" fill="#5fb7d4"/>`) + `<g fill="${T}"><circle cx="-10" cy="16" r="4"/><circle cx="10" cy="16" r="4"/><circle cx="0" cy="27" r="4"/></g>`;
  var nina = crearPersonaje({
    nombre: "nina",
    color: "#6cc6e0",
    mangas: "#6cc6e0",
    piernas: "#3d4a7a",
    sombras: true,
    fase: 0.3,
    cuerpoExtra: () => estrella(150, 292, 26, "#ff6b8b"),
    detras: () => g(7, `<path d="M52 150 Q44 52 150 46 Q256 52 248 150 L252 224 Q228 236 212 214 L88 214 Q72 236 48 224 Z" fill="#2a1d2e"/>`),
    delante: () => g(7, `<path d="M62 124 Q76 62 150 58 Q224 62 238 124 Q190 100 150 104 Q104 100 62 124 Z" fill="#2a1d2e"/>
    <path d="M104 70 L150 -42 L196 70 Q150 54 104 70 Z" fill="#ff5d73"/>
    <path d="M122 28 Q150 36 178 28" fill="none" stroke="#fff" stroke-width="8"/>`) + estrella(150, -46, 28),
    mano: (e, lado, ang) => lado === "izq" ? `<g transform="rotate(${-ang}) translate(0 -14)">${osito}</g>` : ""
  });
  var nino = crearPersonaje({
    nombre: "nino",
    color: "#3f9d58",
    mangas: "#3f9d58",
    piernas: "#5a4636",
    zapatos: "#e8e4dc",
    sombras: true,
    fase: 1.1,
    cuerpoExtra: () => g(5, `<path d="M112 322 Q150 312 188 322 L196 356 Q150 366 104 356 Z" fill="#35854a"/>
    <path d="M134 238 L130 286 M166 238 L170 286" fill="none" stroke="#f4f1ea" stroke-width="6"/>`),
    detras: () => g(7, `<path d="M34 190 Q20 22 150 20 Q280 22 266 190 Q262 244 214 258 L86 258 Q38 244 34 190 Z" fill="#3f9d58"/>`),
    delante: () => g(7, `<path d="M50 188 Q38 42 150 40 Q262 42 250 188 Q232 78 150 76 Q68 78 50 188 Z" fill="#4fb56a"/>
    <path d="M86 94 Q118 66 150 82 Q170 68 214 96 Q190 92 178 106 Q158 88 134 104 Q114 90 86 94 Z" fill="#6b4126"/>`)
  });
  var papa = crearPersonaje({
    nombre: "papa",
    color: "#e0a13a",
    mangas: "#e0a13a",
    piernas: "#4a4f66",
    sombras: true,
    fase: 1.9,
    cuerpoExtra: () => g(5, `<path d="M126 234 L150 262 L174 234" fill="#f4f1ea"/>`) + [286, 314, 342].map((y) => `<circle cx="150" cy="${y}" r="6" fill="${T}"/>`).join(""),
    delante: () => g(7, `<path d="M60 132 Q54 44 150 46 Q240 44 242 128 Q222 82 172 88 Q120 96 96 82 Q70 96 60 132 Z" fill="#7a4a28"/>`)
  });
  var mama = crearPersonaje({
    nombre: "mama",
    color: "#e8798f",
    mangas: "#e8798f",
    piernas: "#7a4058",
    sombras: true,
    fase: 2.4,
    cuerpoExtra: () => `<path d="M96 300 Q150 312 206 300" fill="none" stroke="${T}" stroke-width="12"/>`,
    detras: () => g(7, `<path d="M56 140 Q40 36 150 38 Q260 36 244 140 Q276 200 232 236 L196 216 L104 216 L68 236 Q24 200 56 140 Z" fill="#3a2418"/>`),
    delante: () => g(7, `<path d="M60 128 Q70 52 150 54 Q230 52 240 128 Q200 78 152 98 Q108 76 60 128 Z" fill="#3a2418"/>
    <path d="M62 104 Q150 52 238 104" fill="none" stroke="#ffd23f" stroke-width="13"/>`)
  });
  var arco = g(6, `<path d="M0 -90 Q60 0 0 90" fill="none" stroke="#8a5a34" stroke-width="15"/>
  <path d="M0 -90 L0 90" fill="none" stroke="#f4f1ea" stroke-width="4"/>`);
  var arquero = crearPersonaje({
    nombre: "arquero",
    color: "#7a5436",
    mangas: "#c9a06a",
    piernas: "#3f5a3a",
    zapatos: "#3a2418",
    sombras: true,
    fase: 0.9,
    cuerpoExtra: () => g(5, `<path d="M128 234 L150 336 L172 234" fill="#c9a06a"/>
    <path d="M92 332 H208" fill="none" stroke="#33281e" stroke-width="14"/>
    <path d="M100 242 L196 326" fill="none" stroke="#33281e" stroke-width="10"/>`),
    delante: () => g(7, `<path d="M190 44 Q226 -44 262 -50 Q252 18 210 60 Z" fill="#d9453a"/>
    <path d="M82 84 Q86 6 150 14 Q214 6 218 84 Z" fill="#4f6b3a"/>
    <path d="M84 66 H216 L218 84 H82 Z" fill="#33281e"/>
    <ellipse cx="150" cy="86" rx="124" ry="17" fill="#5d7d45"/>
    <path d="M118 216 Q150 202 182 216" fill="none" stroke="#4a2f1c" stroke-width="12"/>`),
    mano: (e, lado, ang) => lado === "izq" ? `<g transform="rotate(${-ang})">${arco}</g>` : ""
  });
  var acrobata = crearPersonaje({
    nombre: "acrobata",
    color: "#d9453a",
    mangas: "#d9453a",
    piernas: "#a82f2c",
    zapatos: "#f4f1ea",
    sombras: true,
    fase: 1.6,
    cuerpoExtra: () => g(5, `<path d="M100 288 H204 L206 310 H98 Z" fill="#f4f1ea"/>`) + estrella(150, 264, 20),
    detras: () => g(7, `<path d="M62 150 Q20 210 50 268 Q92 250 90 206 Z" fill="#8a4fbf"/>
    <path d="M238 150 Q280 210 250 268 Q208 250 210 206 Z" fill="#8a4fbf"/>`),
    delante: () => g(7, `<path d="M52 140 Q46 30 150 32 Q254 30 248 140 Q226 96 150 94 Q74 96 52 140 Z" fill="#f4f1ea"/>
    <path d="M132 33 H168 L166 94 H134 Z" fill="#d9453a"/>
    <path d="M62 112 Q150 66 238 112" fill="none" stroke="#33384a" stroke-width="12"/>`)
  });
  var peque = crearPersonaje({
    nombre: "peque",
    color: "#f08a2c",
    mangas: "#f08a2c",
    piernas: "#c96a18",
    zapatos: "#33384a",
    sombras: true,
    fase: 2.1,
    cuerpoExtra: () => g(5, `<path d="M150 236 V372" fill="none"/><path d="M100 300 H128 M172 300 H200" fill="none" stroke="#f4f1ea" stroke-width="10"/>`),
    detras: () => g(7, `<circle cx="44" cy="106" r="44" fill="#e8b23a"/><circle cx="256" cy="106" r="44" fill="#e8b23a"/>`),
    delante: () => g(7, `<path d="M60 126 Q62 52 150 54 Q238 52 240 126 Q206 92 178 110 Q152 84 124 110 Q96 90 60 126 Z" fill="#e8b23a"/>
    <path d="M58 100 Q150 56 242 100" fill="none" stroke="#33384a" stroke-width="13"/>
    <circle cx="116" cy="78" r="24" fill="#8fe0ee"/><circle cx="184" cy="78" r="24" fill="#8fe0ee"/>`)
  });
  var robot = crearPersonaje({
    nombre: "robot",
    color: "#3b6ea8",
    mangas: "#9aa8b8",
    piernas: "#6d7a8c",
    zapatos: "#33384a",
    piel: "#d3dbe4",
    sombras: true,
    fase: 0.5,
    cuerpoExtra: () => g(5, `<path d="M100 232 Q150 262 200 232 L196 260 Q150 286 104 260 Z" fill="#d9453a"/>
    <path d="M178 262 L206 322 L180 316 L168 336 L162 272 Z" fill="#d9453a"/>
    <circle cx="120" cy="330" r="12" fill="#ffd23f"/>`),
    delante: (e) => g(7, `<path d="M150 55 V14" fill="none" stroke-width="9"/>
    <circle cx="150" cy="2" r="22" fill="${Math.sin((e.t || 0) * 5) > -0.3 ? "#ffe36b" : "#c9a63a"}"/>
    <rect x="34" y="128" width="34" height="52" rx="10" fill="#8d9bad"/><rect x="232" y="128" width="34" height="52" rx="10" fill="#8d9bad"/>
    <path d="M78 94 Q150 70 222 94" fill="none" stroke="#8d9bad" stroke-width="12"/>`) + [92, 208].map((x) => `<circle cx="${x}" cy="108" r="6" fill="${T}"/>`).join("")
  });
  var globoPerro = (t) => {
    const vaiven = Math.sin(t * 1.8) * 9;
    const bola = (cx, cy, rx, ry, a = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#b9f27a" transform="rotate(${a} ${cx} ${cy})"/>`;
    return `<path d="M0 0 Q${-20 + vaiven} -80 ${vaiven} -190" fill="none" stroke="#f4f1ea" stroke-width="4"/>
    <g transform="translate(${vaiven} -205)">${g(5, `${bola(-28, 26, 12, 30, 15)}${bola(30, 26, 12, 30, -15)}${bola(0, 0, 44, 17)}
      ${bola(52, -48, 12, 26, 35)}${bola(-46, -16, 11, 28, -35)}${bola(34, -20, 15, 28, 35)}${bola(60, -22, 27, 18)}`)}
      <circle cx="62" cy="-27" r="5" fill="${T}"/><circle cx="84" cy="-22" r="6" fill="${T}"/></g>`;
  };
  var ninoGlobo = crearPersonaje({
    nombre: "ninoGlobo",
    color: "#8c86c9",
    mangas: "#8c86c9",
    piernas: "#6a649f",
    zapatos: "#4a456e",
    piel: "#e4f0f6",
    sombras: true,
    fase: 2.8,
    cuerpoExtra: () => `<g stroke="#e6e3ff" stroke-width="7" opacity=".7"><path d="M122 238 L114 372 M150 234 V374 M178 238 L186 372"/></g>`,
    delante: () => g(7, `<path d="M58 134 Q40 76 86 74 Q74 34 126 52 Q134 14 164 48 Q206 22 210 70 Q258 70 242 134 Q222 96 196 108 Q176 82 152 104 Q122 82 104 108 Q78 98 58 134 Z" fill="#a9c4d6"/>`),
    mano: (e, lado, ang) => lado === "der" ? `<g transform="rotate(${-ang})">${globoPerro(e.t || 0)}</g>` : ""
  });
  var presentador = crearPersonaje({
    nombre: "presentador",
    color: "#6a3d8f",
    mangas: "#6a3d8f",
    piernas: "#4a2a66",
    sombras: true,
    fase: 1.3,
    cuerpoExtra: () => g(5, `<path d="M122 232 L150 292 L178 232 Z" fill="#f4f1ea"/>
    <path d="M150 248 L126 236 V264 Z M150 248 L174 236 V264 Z" fill="#ffd23f"/>`),
    delante: () => g(7, `<path d="M58 130 Q48 36 150 40 Q226 30 244 104 Q196 76 150 88 Q92 82 58 130 Z" fill="#22252e"/>
    <path d="M150 186 Q124 172 96 190 Q116 208 150 196 Q184 208 204 190 Q176 172 150 186 Z" fill="#22252e"/>`)
  });
  var empleada = crearPersonaje({
    nombre: "empleada",
    color: "#f4f1ea",
    mangas: "#f4f1ea",
    piernas: "#e0a13a",
    sombras: true,
    fase: 2.2,
    cuerpoExtra: () => g(5, `<path d="M96 322 H208" fill="none" stroke="#e0a13a" stroke-width="16"/>`) + estrella(176, 266, 17),
    detras: () => g(7, `<path d="M220 100 Q296 120 262 220 Q238 190 224 170 Z" fill="#33211a"/>`),
    delante: () => g(7, `<path d="M64 112 Q78 62 150 60 Q222 62 236 112 Q150 90 64 112 Z" fill="#33211a"/>
    <path d="M70 92 Q80 26 150 28 Q220 26 230 92 Z" fill="#ffcf3a"/>
    <path d="M60 96 Q150 70 240 96 Q150 106 60 96 Z" fill="#e0a13a"/>`)
  });
  return __toCommonJS(entrada_exports);
})();
