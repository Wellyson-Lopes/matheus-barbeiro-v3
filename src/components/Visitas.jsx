import { useEffect, useState } from 'react';

// Contador de visitas (serviço gratuito Abacus). Conta uma vez por visita;
// no computador de desenvolvimento só lê, para os testes não entrarem na conta.
const URL = 'https://abacus.jasoncameron.dev';
const CHAVE = 'matheus-barbeiro-cg/visitas';
let pedido;

function buscar() {
  const teste = ['localhost', '127.0.0.1'].includes(location.hostname);
  let contado = false;
  try { contado = !!sessionStorage.getItem('contado'); } catch {}
  return fetch(`${URL}/${teste || contado ? 'get' : 'hit'}/${CHAVE}`)
    .then(r => (r.ok ? r.json() : null))
    .then(d => {
      if (d && !teste) { try { sessionStorage.setItem('contado', '1'); } catch {} }
      return d?.value;
    })
    .catch(() => undefined);
}

export default function Visitas() {
  const [n, setN] = useState();
  useEffect(() => { (pedido ||= buscar()).then(setN); }, []);
  if (typeof n !== 'number') return null; // se o serviço falhar, não mostra nada
  return <span className="visitas">{n.toLocaleString('pt-BR')} {n === 1 ? 'visita' : 'visitas'}</span>;
}
