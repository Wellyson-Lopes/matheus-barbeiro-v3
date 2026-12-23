import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import ShinyText from './components/ShinyText.jsx';
import Sections from './Sections.jsx';
import BarraApp from './components/BarraApp.jsx';
import ConviteApp from './components/ConviteApp.jsx';
import { SHOP, BOOK, WA_BOOK, WA_COURSE } from './data.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const SCENES = [
  {
    video: '1-cadeira', label: 'Início', tag: 'Campina Grande · PB',
    title: <>Especialista em <em>estilo masculino.</em></>,
    text: 'Transformo visuais e formo barbeiros de resultado. Atendimento na barbearia, com a experiência completa: do corte à terapia de barbearia, com café.',
    cta: 'hero',
  },
  {
    video: '2-maquinas', label: 'Serviços', tag: 'A experiência completa',
    title: <>Serviços da <em>barbearia</em></>,
    text: '“Aqui a experiência é completa!” Corte e barba, depilação, hidratação, pele, pigmentação, selagem e sobrancelha.',
    chips: ['Corte e barba', 'Depilação na cera', 'Hidratação', 'Limpeza de pele', 'Pigmentação', 'Selagem', 'Sobrancelha'],
    cta: 'services',
  },
  {
    video: '3-tesoura', label: 'Educador', tag: 'De barbeiro a educador',
    title: <>Formo barbeiros de <em>resultado.</em></>,
    text: 'Técnica, disciplina e visão para viver da barbearia. Uma nova missão, o mesmo propósito.',
    cta: 'edu',
  },
  {
    video: '4-anel', label: 'Agendar', tag: `${SHOP} · Campina Grande-PB`,
    title: <>Vem conhecer e sair <em>renovado.</em></>,
    text: 'Casa nova, mesmo cuidado. Me chame no WhatsApp, escolha o seu horário e venha conhecer.',
    cta: 'book',
  },
];
const N = SCENES.length;
// onde fica o objeto principal em cada vídeo (0 = esquerda, 1 = direita), para a tela estreita não cortar.
// Um valor fixo por vídeo: mover o enquadramento enquanto toca fazia a imagem tremer no celular.
const FOCUS = [0.72, 0.70, 0.64, 0.72];
// celular recebe o vídeo em 720p (o tamanho real da gravação): pesa menos e não engasga
const SMALL = window.matchMedia('(max-width:820px), (pointer:coarse) and (max-height:500px)').matches;
const DUR = 10000; // usado só quando não há vídeo; com vídeo, a cena dura o vídeo inteiro
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const toSection = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function App() {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const [menu, setMenu] = useState(false);
  const storyRef = useRef(null);
  const activeRef = useRef(0);
  const elapsed = useRef(0);
  const hold = useRef(false);
  const touch = useRef(null);
  const [seen, setSeen] = useState(() => new Set([0, 1])); // vídeos já pedidos
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const saveData = Boolean(navigator.connection?.saveData);

  const goTo = i => {
    const n = (i + N) % N;
    elapsed.current = 0;
    activeRef.current = n;
    setActive(n);
    setSeen(s => new Set([...s, n, (n + 1) % N]));
  };

  // depois da abertura o menu ganha fundo, para o texto não passar por trás dele
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: '.after', start: 'top 80px', end: '+=999999', toggleClass: { targets: '.nav', className: 'solid' } });
      gsap.from('.nav, .bars', { opacity: 0, y: -14, duration: 1, delay: 0.2, ease: 'power2.out' });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }, root);
    return () => ctx.revert();
  }, []);

  // texto da cena atual
  useEffect(() => {
    if (still) return;
    const b = root.current.querySelectorAll('.scene-text')[active];
    let split;
    const ctx = gsap.context(() => {
      split = new SplitText(b.querySelector('h1,h2'), { type: 'chars,words' });
      gsap.fromTo(split.chars, { opacity: 0, y: 34, rotateX: -60 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.6, ease: 'power3.out', stagger: 0.012 });
      gsap.fromTo(b.querySelectorAll('.rise'), { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08, delay: 0.1 });
    }, root);
    return () => { ctx.revert(); split?.revert(); };
  }, [active, still]);

  // o vídeo da cena atual começa do zero
  useEffect(() => {
    root.current.querySelectorAll('.vid').forEach((v, i) => {
      if (i !== active) return v.pause();
      if (v.readyState > 0) v.currentTime = 0;
    });
  }, [active]);

  // enquadramento dos vídeos (só recalcula quando o tamanho muda)
  useEffect(() => {
    const vids = [...root.current.querySelectorAll('.vid')];
    const fit = () => vids.forEach((v, i) => {
      if (!v.clientWidth) return;
      const part = v.clientWidth / v.clientHeight / (16 / 9); // parte da largura que aparece
      const pos = part >= 1 ? 0.5 : clamp((FOCUS[i] - part / 2) / (1 - part), 0, 1);
      v.style.objectPosition = `${(pos * 100).toFixed(1)}% 50%`;
    });
    const ro = new ResizeObserver(fit);
    vids.forEach(v => ro.observe(v));
    return () => ro.disconnect();
  }, []);

  // passa as cenas sozinho; para quando a abertura sai da tela ou o dedo fica segurando
  useEffect(() => {
    let visible = true, last = performance.now(), raf = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(storyRef.current);
    const frame = now => {
      const dt = Math.min(now - last, 100);
      last = now;
      const i = activeRef.current;
      const v = root.current.querySelectorAll('.vid')[i];
      const playing = visible && !hold.current && !document.hidden && !still;
      if (v) {
        if (playing && v.paused && v.src && !v.ended) v.play().catch(() => {});
        if (!playing && !v.paused) v.pause();
      }
      const length = v?.duration ? v.duration * 1000 : DUR;
      if (playing) {
        // o tempo só conta com o vídeo andando (se a internet travar, a cena espera)
        if (!v?.src || v.error || (!v.paused && v.readyState > 2)) elapsed.current += dt;
        if (elapsed.current >= length) goTo(i + 1);
      }
      const fill = root.current.querySelectorAll('.bars i')[activeRef.current];
      if (fill) fill.style.transform = `scaleX(${still ? 1 : clamp(elapsed.current / length, 0, 1)})`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [still]);

  // arrastar para o lado troca a cena; para cima e para baixo a página rola normalmente
  const down = e => {
    if (e.target.closest('a,button')) return;
    touch.current = { x: e.clientX, y: e.clientY };
    hold.current = true;
  };
  const up = e => {
    hold.current = false;
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) goTo(activeRef.current + (dx < 0 ? 1 : -1));
  };
  const cancel = () => { hold.current = false; touch.current = null; };
  const keys = e => {
    if (e.key === 'ArrowRight') goTo(activeRef.current + 1);
    if (e.key === 'ArrowLeft') goTo(activeRef.current - 1);
  };

  return (
    <div ref={root}>
        <header className="nav">
          <button type="button" className="brand" aria-label="Matheus Henrique: voltar ao início" onClick={() => { goTo(0); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><img className="marca" src="img/simbolo.svg" alt="" width="42" height="42" /><span>MATHEUS HENRIQUE</span></button>
          <nav className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
            <button onClick={() => { goTo(0); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Início</button>
            <button onClick={() => toSection('servicos')}>Serviços</button>
            <button onClick={() => toSection('educador')}>Educador</button>
            <button onClick={() => toSection('reels')}>Reels</button>
            <button onClick={() => toSection('local')}>Local</button>
          </nav>
          <div className="nav-r">
            <a className="btn sm" href={WA_BOOK} target="_blank" rel="noopener">Agendar</a>
            <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? '✕' : '☰'}</button>
          </div>
        </header>

        <section className="story" ref={storyRef} tabIndex={0} aria-label="Destaques: arraste para o lado para ver mais"
          onPointerDown={down} onPointerUp={up} onPointerCancel={cancel} onPointerLeave={cancel} onKeyDown={keys}>
          <div className="stage">
            {SCENES.map((s, i) => (
              <video key={s.video} className={`vid ${active === i ? 'on' : ''}`} poster={`video/${s.video}.jpg`}
                src={!saveData && !still && seen.has(i) ? `video/${SMALL ? 'm/' : ''}${s.video}.mp4` : undefined}
                muted loop playsInline preload="auto"
                autoPlay={active === i && !still} onCanPlay={e => { if (activeRef.current === i && e.currentTarget.paused) e.currentTarget.play().catch(() => {}); }} disablePictureInPicture />
            ))}
            <div className="shade" />
            <div className="grain" />

            <div className="bars">
              {SCENES.map((s, i) => (
                <button key={s.label} aria-label={s.label} aria-current={active === i} className={i < active ? 'done' : ''} onClick={() => goTo(i)}>
                  <b><i style={i === active ? undefined : { transform: `scaleX(${i < active ? 1 : 0})` }} /></b><span>{s.label}</span>
                </button>
              ))}
            </div>

            {SCENES.map((s, i) => (
              <div className={`scene-text ${active === i ? 'on' : ''}`} key={s.video}>
                <div className="tag rise"><ShinyText text={s.tag} color="#d9a441" shineColor="#fff3d4" speed={3.2} disabled={SMALL || active !== i} /></div>
                {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
                <p className="rise">{s.text}</p>
                {s.chips && <div className="chips rise">{s.chips.map(c => <span key={c}>{c}</span>)}</div>}
                {s.cta === 'hero' && (
                  <>
                    <div className="row rise">
                      <a className="btn so-pc" href={WA_BOOK} target="_blank" rel="noopener">Agendar no WhatsApp →</a>
                      <a className="btn ghost" href={WA_COURSE} target="_blank" rel="noopener">Curso de barbeiro</a>
                      <button className="btn ghost so-cel" onClick={() => toSection('servicos')}>Ver serviços</button>
                    </div>
                    <div className="stats rise">
                      <div><b>7</b><span>serviços</span></div>
                      <div><b>Educador</b><span>forma barbeiros</span></div>
                      <div><b>PB</b><span>Campina Grande</span></div>
                    </div>
                  </>
                )}
                {s.cta === 'services' && (
                  <div className="row rise">
                    <a className="btn so-pc" href={WA_BOOK} target="_blank" rel="noopener">Agendar no WhatsApp →</a>
                    <button className="btn ghost" onClick={() => toSection('servicos')}>Ver todos</button>
                  </div>
                )}
                {s.cta === 'edu' && (
                  <div className="row rise">
                    <a className="btn" href={WA_COURSE} target="_blank" rel="noopener">Quero o curso →</a>
                    <button className="btn ghost" onClick={() => toSection('educador')}>Saber mais</button>
                  </div>
                )}
                {s.cta === 'book' && (
                  <div className="row rise">
                    <a className="btn big" href={WA_BOOK} target="_blank" rel="noopener">
                      <ShinyText text="Agendar no WhatsApp" color="#1a1205" shineColor="#ffffff" speed={2.6} disabled={active !== i} />
                    </a>
                    <a className="btn ghost" href={BOOK} target="_blank" rel="noopener">Agendar pela barbearia</a>
                  </div>
                )}
              </div>
            ))}

            <button className="sarrow prev" aria-label="Cena anterior" onClick={() => goTo(active - 1)}>‹</button>
            <button className="sarrow next" aria-label="Próxima cena" onClick={() => goTo(active + 1)}>›</button>
            <button className="skip" onClick={() => toSection('servicos')}>Ver o site ↓</button>
          </div>
        </section>

        <Sections />

        <BarraApp inicio={() => { goTo(0); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        <ConviteApp />

        <div className="fabs">
          <a className="fab wa-fab" href={WA_COURSE} target="_blank" rel="noopener">🎓 Curso no WhatsApp</a>
          <a className="fab" href={WA_BOOK} target="_blank" rel="noopener">✂ Agendar</a>
        </div>
      </div>
  );
}
