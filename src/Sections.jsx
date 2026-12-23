import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SHOP, ADDRESS, BOOK, WA, WA_BOOK, waService, WA_COURSE, MAPS_ROUTE, IG, SERVICES, REELS, COURSE_OPTS, PHOTOS, slug } from './data.js';
import Visitas from './components/Visitas.jsx';
import Instalar from './components/Instalar.jsx';
import Mapa from './components/Mapa.jsx';
import { IconeWhats } from './components/Icones.jsx';

gsap.registerPlugin(ScrollTrigger);

// enquadramento de cada foto da vitrine de serviços, para o objeto não sair cortado
const FRAME = { '1-cadeira': '57% 50%', '2-maquinas': '50% 50%', '3-tesoura': '92% 50%', '4-anel': '96% 50%' };

const photo = s => PHOTOS.includes(slug(s.n))
  ? { src: `img/servicos/${slug(s.n)}.jpg` }
  : { src: `video/${s.v}.jpg`, style: { objectPosition: FRAME[s.v] } };

export default function Sections() {
  const ref = useRef(null);
  const rail = useRef(null);
  const [opt, setOpt] = useState(0);
  const [sv, setSv] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.set('.rv', { opacity: 0, y: 24 });
      ScrollTrigger.batch('.rv', {
        start: 'top 96%',
        once: true,
        onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out', stagger: 0.05, overwrite: true }),
      });
      // palavra gigante que desliza com a rolagem
      gsap.utils.toArray('.giant-word').forEach(w => {
        gsap.fromTo(w, { xPercent: 4 }, { xPercent: -14, ease: 'none',
          scrollTrigger: { trigger: w.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  // no celular o serviço aberto acima se fecha; mantém o que foi tocado no mesmo lugar da tela
  const pick = (i, el) => {
    const y = el.getBoundingClientRect().top;
    flushSync(() => setSv(i));
    const d = el.getBoundingClientRect().top - y;
    if (d) window.scrollBy({ top: d, behavior: 'instant' });
  };

  const slide = dir => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.7, behavior: 'smooth' });

  // arrastar a galeria com o mouse (no toque o navegador já faz sozinho)
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  const railDown = e => {
    drag.current.moved = false; // um arraste anterior não pode travar o próximo clique
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { on: true, x: e.clientX, left: rail.current.scrollLeft, moved: false };
  };
  const railMove = e => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    d.moved = true;
    rail.current.classList.add('dragging');
    rail.current.scrollLeft = d.left - dx;
  };
  const railUp = () => { drag.current.on = false; rail.current.classList.remove('dragging'); };
  const railClick = e => { if (drag.current.moved) { e.preventDefault(); drag.current.moved = false; } }; // arrastou: não abre o vídeo

  return (
    <div ref={ref} className="after">
      {/* SERVIÇOS */}
      <section className="sec" id="servicos">
        <div className="giant-word" aria-hidden="true">SERVIÇOS</div>
        <div className="wrap">
          <div className="head">
            <div className="rv"><span className="eyebrow">A experiência completa</span>
              <h2 className="t">Serviços da <em>barbearia</em></h2></div>
            <p className="mute rv">“Aqui a experiência é completa!” Escolha o serviço e agende direto pelo WhatsApp.</p>
          </div>
          <div className="menu-svc" style={{ '--c': SERVICES[sv].a }}>
            <ol>
              {SERVICES.map((s, i) => (
                <li key={s.n} className={`rv ${sv === i ? 'on' : ''}`} style={{ '--c': s.a }}>
                  <button aria-expanded={sv === i} onClick={e => pick(i, e.currentTarget)}
                    onPointerEnter={e => e.pointerType === 'mouse' && setSv(i)} onFocus={e => e.target.matches(':focus-visible') && setSv(i)}>
                    <span className="num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="nm">{s.n}</span>
                    <span className="arr" aria-hidden="true">→</span>
                  </button>
                  <a className="quick" href={waService(s.n)} target="_blank" rel="noopener" aria-label={`Agendar ${s.n} no WhatsApp`}><IconeWhats />Agendar</a>
                  <div className="desc"><div><div className="thumb"><img {...photo(s)} alt="" loading="lazy" /></div><p>{s.d}</p><a href={waService(s.n)} target="_blank" rel="noopener">Agendar no WhatsApp →</a></div></div>
                </li>
              ))}
            </ol>
            <div className="stage-svc" aria-hidden="true">
              {SERVICES.map((s, i) => (
                <img key={s.n} {...photo(s)} alt="" loading="lazy" className={sv === i ? 'on' : ''} />
              ))}
              <b>{SERVICES[sv].n}</b>
            </div>
          </div>
          <div className="perks rv">
            <div>☕ Tem café</div>
            <div>😂 E aquela terapia de barbearia que todo cliente gosta</div>
            <div>📍 Campina Grande-PB</div>
          </div>
        </div>
      </section>

      {/* CHAMADA DO CURSO */}
      <aside className="curso">
        <div className="wrap rv">
          <p>Quer viver da barbearia? <em>Aprenda comigo.</em></p>
          <a className="btn" href={WA_COURSE} target="_blank" rel="noopener">Quero o curso de barbeiro →</a>
        </div>
      </aside>

      {/* EDUCADOR */}
      <section className="sec edu" id="educador">
        <div className="wrap edu-grid">
          <div className="edu-img rv">
            <img src="img/educador.jpg" alt="Matheus Henrique de camiseta preta, com ele mesmo atendendo ao fundo" width="744" height="1088" loading="lazy" />
            <span className="tagbox">Educador</span>
          </div>
          <div>
            <span className="eyebrow rv">De barbeiro a educador</span>
            <p className="quote rv">“Quem aprende só a cortar cabelo, aprende uma profissão. Mas quem aprende <b>visão, método e mentalidade</b>… muda de vida.”</p>
            <p className="mute rv">Uma nova missão, o mesmo propósito: ensinar técnica, disciplina e visão para formar novos profissionais prontos para viver da barbearia.</p>
            <div className="pillars rv">
              <div><b>Precisão</b><span>Cada corte carrega precisão.</span></div>
              <div><b>Propósito</b><span>Cada aula carrega propósito.</span></div>
              <div><b>História</b><span>Cada aluno pode mudar a sua.</span></div>
            </div>
            <div className="tri rv">
              <h4>Quero ser um barbeiro de resultado</h4>
              <div className="opts">
                {COURSE_OPTS.map(([l], i) => (
                  <button key={l} aria-pressed={opt === i} onClick={() => setOpt(i)}>{l}</button>
                ))}
              </div>
              <a className="btn" href={WA + encodeURIComponent(COURSE_OPTS[opt][1])} target="_blank" rel="noopener">Falar no WhatsApp →</a>
            </div>
          </div>
        </div>
      </section>

      {/* REELS */}
      <section className="sec" id="reels">
        <div className="wrap">
          <div className="head">
            <div className="rv"><span className="eyebrow">Direto do Instagram</span>
              <h2 className="t">Dia de <em>atendimento</em></h2></div>
            <div className="head-r rv">
              <button className="arrow" aria-label="Vídeos anteriores" onClick={() => slide(-1)}>←</button>
              <button className="arrow" aria-label="Próximos vídeos" onClick={() => slide(1)}>→</button>
              <a className="btn ghost" href={IG} target="_blank" rel="noopener">@esseematheus →</a>
            </div>
          </div>
        </div>
        <div className="rail" ref={rail} onPointerDown={railDown} onPointerMove={railMove} onPointerUp={railUp}
          onPointerLeave={railUp} onClickCapture={railClick} onDragStart={e => e.preventDefault()}>
          {REELS.map(r => (
            <a key={r[2]} className="reel" href={`${IG}/reel/${r[2]}/`} target="_blank" rel="noopener">
              <img src={`img/${r[0]}`} alt={r[3]} loading="lazy" width="640" height="640" />
              <span className="play">▶</span>
              <div className="cap"><small>{r[1].toUpperCase()}</small>{r[3]}</div>
            </a>
          ))}
        </div>
        <div className="hint">Deslize para ver mais →</div>
      </section>

      {/* SEGUNDA CHAMADA DO CURSO */}
      <aside className="curso">
        <div className="wrap rv">
          <p>Sua próxima profissão pode começar <em>numa conversa.</em></p>
          <a className="btn" href={WA_COURSE} target="_blank" rel="noopener">Falar sobre o curso no WhatsApp →</a>
        </div>
      </aside>

      {/* LOCAL */}
      <section className="sec" id="local">
        <div className="wrap">
          <div className="loc-box rv">
            <div>
              <span className="eyebrow">Novo endereço · Centro</span>
              <h2 className="t">Agora na <em>{SHOP}.</em></h2>
              <address>
                <b>{SHOP}</b>
                {ADDRESS.map(l => <span key={l}>{l}<br /></span>)}
              </address>
              <p className="mute">Agende direto comigo pelo WhatsApp. Se preferir, a barbearia também tem app para iPhone.</p>
              <div className="row">
                <a className="btn" href={WA_BOOK} target="_blank" rel="noopener">Agendar no WhatsApp →</a>
                <a className="btn ghost" href={MAPS_ROUTE} target="_blank" rel="noopener">Como chegar</a>
                <a className="btn ghost" href={BOOK} target="_blank" rel="noopener">Agendar pela barbearia</a>
              </div>
            </div>
            <ol className="steps">
              <li><b>1</b><span>Me chame no <strong>WhatsApp</strong>.</span></li>
              <li><b>2</b><span>Escolha o serviço e o horário.</span></li>
              <li><b>3</b><span>Chegue, tome um café e aproveite.</span></li>
            </ol>
          </div>
          <Mapa titulo={`Mapa: ${ADDRESS.join(', ')}`} rota={MAPS_ROUTE} />
        </div>
      </section>

      <footer>
        <img className="foto-rodape" src="img/profile.jpg" alt="Matheus Henrique, barbeiro e educador" width="96" height="96" loading="lazy" />
        <span>© {new Date().getFullYear()} Matheus Henrique · Barbeiro em Campina Grande-PB</span>
        <span><a href={WA_COURSE} target="_blank" rel="noopener">Curso de barbeiro no WhatsApp</a> · <a href={IG} target="_blank" rel="noopener">@esseematheus</a></span>
        <Visitas />
        <Instalar />
      </footer>
    </div>
  );
}
