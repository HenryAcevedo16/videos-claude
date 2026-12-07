// EL MUNDO DE ONODA · todo en un solo lugar:
//   la selva (centro), con flores, mariposas y rayos de luz;
//   la librería en una calle de Japón (x = 100), con cerezos, farolillos y el Fuji;
//   la playa de batalla de la guerra (x = -300).
// Para ir de un sitio a otro el plan usa "corte: true"; la luz cambia a 'interior' dentro de la librería:
//   luz: [{ desde: 0, nombre: 'dorada' }, { desde: 59, nombre: 'interior' }, { desde: 63.2, nombre: 'dorada' }]
// eventos: los de la selva (avion, avion2, panfletos, humo, lluvia, rayas) y los de la guerra (fuego, paz).
import { crearSelva } from './selva.js';
import { crearLibreria } from './libreria.js';
import { crearJapon } from './japon.js';
import { crearGuerra } from './guerra.js';
import { crearAdornos } from './selva_adornos.js';

export function crearMundoOnoda({ eventos = {}, semilla = 7 } = {}) {
  const S = crearSelva({ semilla, eventos }), L = crearLibreria(), J = crearJapon(), G = crearGuerra({ eventos }), A = crearAdornos();
  const partes = [L, J, G, A];
  partes.forEach((p) => S.grupo.add(p.grupo));
  return {
    grupo: S.grupo, marcas: { ...S.marcas, ...L.marcas, ...J.marcas, ...G.marcas },
    actualizar(t) { S.actualizar(t); partes.forEach((p) => p.actualizar(t)); },
  };
}
