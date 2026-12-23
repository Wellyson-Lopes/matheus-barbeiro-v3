import { useEffect, useReducer, useState } from 'react';
import { convite, ouvintes, limpar } from '../pwa.js';

// Pergunta, ao abrir o site, se a pessoa quer instalar (só se ainda não estiver no app).
// Só no celular. Android: aparece quando o navegador libera a instalação. iPhone: ensina o caminho.
const lembrar = () => { try { sessionStorage.setItem('sem-convite', '1'); } catch {} };
const recusou = () => { try { return !!sessionStorage.getItem('sem-convite'); } catch { return false; } };

export default function ConviteApp() {
  const [, atualizar] = useReducer(x => x + 1, 0);
  const [fechado, setFechado] = useState(recusou);
  useEffect(() => { ouvintes.add(atualizar); atualizar(); return () => { ouvintes.delete(atualizar); }; }, []);
  const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const noApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const celular = iphone || /android/i.test(navigator.userAgent); // no computador não pergunta
  if (fechado || noApp || !celular || (!convite && !iphone)) return null;
  const fechar = () => { lembrar(); setFechado(true); };
  const instalar = async () => {
    convite.prompt();
    await convite.userChoice;
    limpar();
    fechar();
  };
  return (
    <div className="convite" role="dialog" aria-label="Instalar aplicativo">
      <img src="icons/icon-192.png" alt="" width="48" height="48" />
      <div>
        <b>Instalar o app MH - Barbeiro?</b>
        <p>{convite ? 'Agende mais rápido, direto da tela do seu celular.' : 'Toque em Compartilhar e depois em “Adicionar à Tela de Início”.'}</p>
        <div className="convite-acoes">
          {convite && <button type="button" className="btn sm" onClick={instalar}>Instalar</button>}
          <button type="button" className="btn sm ghost" onClick={fechar}>{convite ? 'Agora não' : 'Entendi'}</button>
        </div>
      </div>
    </div>
  );
}
