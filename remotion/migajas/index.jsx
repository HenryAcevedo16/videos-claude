import { Composition, registerRoot } from 'remotion';
import { Short } from './Short.jsx';
import { Largo } from './Largo.jsx';
import gancho from './public/gancho.json';
import parte1 from './public/parte1.json';
import parte2 from './public/parte2.json';
import short1 from './public/short1.json';
import short2 from './public/short2.json';
import short3 from './public/short3.json';

const FPS = 30;
const shorts = { short1, short2, short3 };

const Raiz = () => (
  <>
    {Object.entries(shorts).map(([id, datos]) => (
      <Composition key={id} id={id} component={Short} durationInFrames={Math.ceil(datos.dura * FPS)}
        fps={FPS} width={1080} height={1920} defaultProps={{ datos }} />
    ))}
    <Composition id="gancho" component={Largo} durationInFrames={Math.ceil(gancho.dura * FPS)}
      fps={FPS} width={1920} height={1080} defaultProps={{ datos: gancho }} />
    <Composition id="parte1" component={Largo} durationInFrames={Math.ceil(parte1.dura * FPS)}
      fps={FPS} width={1920} height={1080} defaultProps={{ datos: parte1 }} />
    <Composition id="parte2" component={Largo} durationInFrames={Math.ceil(parte2.dura * FPS)}
      fps={FPS} width={1920} height={1080} defaultProps={{ datos: parte2 }} />
  </>
);

registerRoot(Raiz);
