import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const FUENTE = '"Arial Black", Impact, sans-serif';
const FUNDIDO = 8; // cuadros de fundido entre fotos

// Foto entera sobre un fondo borroso de ella misma, con un acercamiento lento.
const Foto = ({ e, n, cuadros }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const src = staticFile(e.archivo);
  const lento = interpolate(f, [0, cuadros], n % 2 ? [1.06, 1.0] : [1.0, 1.06]);
  // la primera foto entra de golpe (gancho visual) y luego sigue lenta
  const zoom = n === 0 ? lento * interpolate(f, [0, 12], [1.35, 1], { extrapolateRight: 'clamp' }) : lento;
  const opacidad = interpolate(f, [0, FUNDIDO], [n === 0 ? 1 : 0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: opacidad }}>
      {!e.video && <Img src={src} style={{ position: 'absolute', inset: -80, width: 'calc(100% + 160px)', height: 'calc(100% + 160px)',
        objectFit: 'cover', filter: 'blur(45px) brightness(0.35)' }} />}
      {e.video ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, height: 1080, overflow: 'hidden' }}>
          <Loop durationInFrames={Math.floor(e.clip * fps)}>
            <OffthreadVideo src={src} muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }} />
          </Loop>
          {e.rotulo && <Rotulo texto={e.rotulo} />}
        </div>
      ) : e.entera ? (
        <div style={{ position: 'absolute', left: 40, right: 40, top: 300, height: 1080,
          display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'relative', transform: `scale(${zoom})` }}>
            <Img src={src} style={{ display: 'block', maxWidth: 1000, maxHeight: 1080, borderRadius: 18,
              boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }} />
            {e.rotulo && <Rotulo texto={e.rotulo} abajo />}
          </div>
        </div>
      ) : (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, height: 1080, overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }}>
          <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom * e.marco})`,
            objectPosition: `${interpolate(f, [0, cuadros], n % 2 ? [65, 35] : [35, 65])}% 50%` }} />
          {e.rotulo && <Rotulo texto={e.rotulo} />}
        </div>
      )}
      {e.credito && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 1395, textAlign: 'center',
          color: 'rgba(255,255,255,0.75)', font: '24px Arial, sans-serif' }}>{e.credito}</div>
      )}
    </AbsoluteFill>
  );
};

// el aviso de IA va siempre abajo en la esquina y algo transparente, para no competir con el texto
const Rotulo = ({ texto, abajo }) => (
  <div style={{ position: 'absolute', [abajo || texto.includes('IA') ? 'bottom' : 'top']: 18, left: 18, background: '#ffd23f', color: '#111', opacity: texto.includes('IA') ? 0.8 : 1,
    font: `28px ${FUENTE}`, padding: '8px 16px', borderRadius: 8 }}>{texto}</div>
);

// Cifra grande que entra de golpe.
const Sello = ({ texto }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 5], [1.6, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 268, width: '100%', textAlign: 'center' }}>
      <span style={{ display: 'inline-block', transform: `scale(${s})`, background: '#e63946',
        color: 'white', font: `${texto.length > 30 ? 84 : texto.length > 18 ? 96 : Math.min(110, 1500 / texto.length)}px ${FUENTE}`, maxWidth: 900, lineHeight: 1.1, padding: '10px 40px', borderRadius: 14,
        boxShadow: '0 10px 40px rgba(0,0,0,0.6)' }}>{texto}</span>
    </div>
  );
};

const Letrero = ({ texto }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 3], [0.85, 1], { extrapolateRight: 'clamp' });
  const cifra = /\d/.test(texto);
  return (
    <div style={{ position: 'absolute', top: 1450, width: '100%', textAlign: 'center' }}>
      <span style={{ display: 'inline-block', transform: `scale(${s})`, font: `96px ${FUENTE}`,
        color: cifra ? '#ffd23f' : 'white', WebkitTextStroke: '6px black', paintOrder: 'stroke fill',
        textShadow: '0 6px 18px rgba(0,0,0,0.8)' }}>{texto}</span>
    </div>
  );
};

export const Short = ({ datos }) => {
  const { fps } = useVideoConfig();
  const c = (s) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {datos.escenas.map((e, n) => {
        const desde = c(e.ini);
        const cuadros = c(e.fin) - desde + (n < datos.escenas.length - 1 ? FUNDIDO : 0);
        return <Sequence key={n} from={desde} durationInFrames={cuadros}><Foto e={e} n={n} cuadros={cuadros} /></Sequence>;
      })}
      <div style={{ position: 'absolute', top: 150, left: 70, right: 70, textAlign: 'center', color: 'white',
        font: `44px ${FUENTE}`, lineHeight: 1.15, textShadow: '0 4px 14px rgba(0,0,0,0.9)' }}>{datos.titulo}</div>
      {datos.sellos.map((s, n) => (
        <Sequence key={n} from={c(s.ini)} durationInFrames={c(s.fin) - c(s.ini)}><Sello texto={s.texto} /></Sequence>
      ))}
      {datos.subtitulos.map((s, n) => (
        <Sequence key={n} from={c(s.ini)} durationInFrames={Math.max(1, c(s.fin) - c(s.ini))}>
          <Letrero texto={s.texto === 'E.T.' ? s.texto : s.texto.replace(/[.?!]+$/, '')} />
        </Sequence>
      ))}
      <Audio src={staticFile(datos.audio)} />
    </AbsoluteFill>
  );
};
