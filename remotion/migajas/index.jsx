import { Composition, registerRoot } from 'remotion';
import { Short } from './Short.jsx';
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
  </>
);

registerRoot(Raiz);
