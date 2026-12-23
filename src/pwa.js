// guarda o convite de instalação (o navegador dispara cedo, antes de o botão aparecer)
export let convite = null;
export const ouvintes = new Set();
const avisar = () => ouvintes.forEach(f => f());
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; avisar(); });
window.addEventListener('appinstalled', () => { convite = null; avisar(); });

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
export const limpar = () => { convite = null; avisar(); };
