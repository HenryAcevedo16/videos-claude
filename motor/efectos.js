// EFECTOS · brillo suave en las luces (bloom), como el resplandor de los videos de referencia.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function conBrillo({ fuerza = 0.3, radio = 0.4, umbral = 1.0 } = {}) {
  return async (renderer, escena, camara, ancho, alto) => {
    const c = new EffectComposer(renderer);
    c.setSize(ancho, alto);
    c.addPass(new RenderPass(escena, camara));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(ancho, alto), fuerza, radio, umbral));
    c.addPass(new OutputPass());
    return () => c.render();
  };
}
