import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// Video largo horizontal (1920x1080): fotos con movimiento lento, creditos abajo y cifras en rojo.
const FUENTE = '"Arial Black", Impact, sans-serif';
const FUNDIDO = 12;

const Foto = ({ e, n, cuadros }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const src = staticFile(e.archivo);
  const zoom = interpolate(f, [0, cuadros], n % 2 ? [1.08, 1.0] : [1.0, 1.08]) * e.marco;
  const opacidad = interpolate(f, [0, FUNDIDO], [n ? 0 : 1, 1], { extrapolateRight: 'clamp' });
  const llena = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' };
  return (
    <AbsoluteFill style={{ opacity: opacidad, overflow: 'hidden', background: 'black' }}>
      {e.video ? (
        <Loop durationInFrames={Math.floor(e.clip * fps)}>
          <OffthreadVideo src={src} muted style={{ ...llena, transform: `scale(${zoom})` }} />
        </Loop>
      ) : e.entera ? (
        <>
          <Img src={src} style={{ ...llena, inset: -80, width: 'calc(100% + 160px)', height: 'calc(100% + 160px)', filter: 'blur(45px) brightness(0.35)' }} />
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
            <Img src={src} style={{ maxWidth: 1700, maxHeight: 900, borderRadius: 14, transform: `scale(${zoom})`,
              boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }} />
          </AbsoluteFill>
        </>
      ) : (
        <Img src={src} style={{ ...llena, transform: `scale(${zoom})`,
          objectPosition: `${interpolate(f, [0, cuadros], n % 2 ? [60, 40] : [40, 60])}% 50%` }} />
      )}
      {e.rotulo && (
        <div style={{ position: 'absolute', left: 40, [e.rotulo.includes('IA') ? 'bottom' : 'top']: e.rotulo.includes('IA') ? 80 : 40,
          background: '#ffd23f', color: '#111', font: `30px ${FUENTE}`, padding: '8px 18px', borderRadius: 8,
          opacity: e.rotulo.includes('IA') ? 0.85 : 1 }}>{e.rotulo}</div>
      )}
      {e.credito && (
        <div style={{ position: 'absolute', left: 40, bottom: 30, color: 'rgba(255,255,255,0.85)', font: '24px Arial, sans-serif',
          textShadow: '0 2px 8px black' }}>{e.credito}</div>
      )}
    </AbsoluteFill>
  );
};

// Contador de años: 'CUENTA 1983 2014 1.6' gira del primer año al segundo en 1,6 s y termina con un destello.
const Contador = ({ texto }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // 'CUENTA desde hasta seg [rotulo final]': sin rotulo es un contador de años
  const [, desde, hasta, seg, ...resto] = texto.split(' ');
  const rotulo = resto.join(' ');
  const fin = Math.round(Number(seg) * fps);
  const t = interpolate(f, [0, fin], [0, 1], { extrapolateRight: 'clamp' });
  const llego = f >= fin;
  // antes de llegar no pasa de hasta-1: el año final solo sale ya en rojo
  const paso = Math.sign(Number(hasta) - Number(desde));
  const anio = llego ? Number(hasta) : Math.round(Number(desde) + (Number(hasta) - paso - Number(desde)) * (1 - Math.pow(1 - t, 2)));
  const s = llego ? interpolate(f, [fin, fin + 6], [1.4, 1], { extrapolateRight: 'clamp' }) : 1;
  const destello = f < fin ? 0 : interpolate(f, [fin, fin + 8], [0.7, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: 'white', opacity: destello }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ font: `220px ${FUENTE}`, color: 'white', transform: `scale(${s})`, fontVariantNumeric: 'tabular-nums',
          background: llego ? '#e63946' : 'rgba(0,0,0,0.55)', padding: '10px 60px', borderRadius: 20,
          boxShadow: '0 10px 50px rgba(0,0,0,0.7)', filter: llego ? 'none' : 'blur(1.5px)' }}>{anio}</div>
        <div style={{ marginTop: 20, font: `48px ${FUENTE}`, color: 'white', textShadow: '0 4px 14px black',
          opacity: llego ? 1 : 0.8 }}>{rotulo ? (llego ? rotulo : '') : llego ? `${hasta - desde} AÑOS DESPUÉS` : `+${anio - Number(desde)} AÑOS`}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sello = ({ texto }) => {
  const f = useCurrentFrame();
  if (texto.startsWith('CUENTA')) return <Contador texto={texto} />;
  const s = interpolate(f, [0, 5], [1.5, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 70, width: '100%', textAlign: 'center' }}>
      <span style={{ display: 'inline-block', transform: `scale(${s})`, background: '#e63946', color: 'white',
        font: `${texto.length > 24 ? 70 : 96}px ${FUENTE}`, maxWidth: 1500, lineHeight: 1.1, padding: '10px 44px',
        borderRadius: 14, boxShadow: '0 10px 40px rgba(0,0,0,0.6)' }}>{texto}</span>
    </div>
  );
};

export const Largo = ({ datos }) => {
  const { fps } = useVideoConfig();
  const c = (s) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {datos.escenas.map((e, n) => {
        const desde = c(e.ini);
        const cuadros = c(e.fin) - desde + (n < datos.escenas.length - 1 ? FUNDIDO : 0);
        return <Sequence key={n} from={desde} durationInFrames={cuadros}><Foto e={e} n={n} cuadros={cuadros} /></Sequence>;
      })}
      {datos.sellos.map((s, n) => (
        <Sequence key={n} from={c(s.ini)} durationInFrames={c(s.fin) - c(s.ini)}><Sello texto={s.texto} /></Sequence>
      ))}
      <Audio src={staticFile(datos.audio)} />
    </AbsoluteFill>
  );
};
