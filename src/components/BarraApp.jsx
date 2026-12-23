import { useEffect, useState } from 'react';
import { WA_BOOK } from '../data.js';
import { IconeWhats } from './Icones.jsx';

// barra de baixo do celular, como em um aplicativo
const ABAS = [
  { id: 'inicio', nome: 'Início', d: 'M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5' },
  { id: 'servicos', nome: 'Serviços', d: 'M6 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM8.1 8.1L20 20M20 4L8.1 15.9' },
  null, // lugar do botão de agendar
  { id: 'educador', nome: 'Curso', d: 'M2 9l10-5 10 5-10 5zM6 11.5V17c3.5 2.5 8.5 2.5 12 0v-5.5M22 9v6' },
  { id: 'local', nome: 'Local', d: 'M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z' },
];

export default function BarraApp({ inicio }) {
  const [aba, setAba] = useState('inicio');

  // marca a aba da parte que está na tela
  useEffect(() => {
    const ver = () => {
      let atual = 'inicio';
      for (const id of ['servicos', 'educador', 'reels', 'local']) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) atual = id;
      }
      setAba(atual);
    };
    ver();
    window.addEventListener('scroll', ver, { passive: true });
    return () => window.removeEventListener('scroll', ver);
  }, []);

  const ir = id => id === 'inicio' ? inicio() : document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <nav className="tabbar" aria-label="Atalhos">
      {ABAS.map(a => a ? (
        <button key={a.id} aria-current={aba === a.id ? 'true' : undefined} onClick={() => ir(a.id)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={a.d} /></svg>
          <span>{a.nome}</span>
        </button>
      ) : (
        <a key="agendar" className="tab-wa" href={WA_BOOK} target="_blank" rel="noopener" aria-label="Agendar no WhatsApp">
          <b><IconeWhats /></b>
          <span>Agendar</span>
        </a>
      ))}
    </nav>
  );
}
