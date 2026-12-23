import { useEffect, useReducer, useState } from 'react';
import { convite, ouvintes, limpar } from '../pwa.js';

// "Instalar aplicativo": no Android/computador abre o convite; no iPhone explica o caminho.
export default function Instalar() {
  const [, atualizar] = useReducer(x => x + 1, 0);
  const [dica, setDica] = useState(false);
  useEffect(() => { ouvintes.add(atualizar); atualizar(); return () => { ouvintes.delete(atualizar); }; }, []);
  const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (instalado || (!convite && !iphone)) return null;
  const instalar = async () => {
    if (!convite) return setDica(d => !d);
    convite.prompt();
    await convite.userChoice;
    limpar();
  };
  return (
    <span className="instalar">
      <button type="button" className="btn ghost" onClick={instalar}>Instalar aplicativo</button>
      {dica && <span role="status">No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.</span>}
    </span>
  );
}
