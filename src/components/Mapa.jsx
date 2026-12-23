import { useEffect, useRef, useState } from 'react';

// Mapa gratuito para uso comercial: dados do OpenStreetMap, servidos pelo OpenFreeMap (sem chave).
const LUGAR = [-35.8814044, -7.2220563]; // Empresarial Mundo Plaza
const ESTILO = 'https://tiles.openfreemap.org/styles/dark';

// pinta o mapa escuro com as cores do site
function pintar(map) {
  for (const l of map.getStyle().layers) {
    const id = l.id.toLowerCase();
    const set = (k, v) => map.setPaintProperty(l.id, k, v);
    if (l.type === 'background') set('background-color', '#14110e');
    else if (l.type === 'fill') {
      set('fill-color', /water/.test(id) ? '#0f2a33' : /park|wood|grass|landcover/.test(id) ? '#1a1d12' : /building/.test(id) ? '#241e17' : '#17130f');
      if (/building/.test(id)) set('fill-outline-color', '#3a2f1f');
    } else if (l.type === 'line') {
      if (/water/.test(id)) set('line-color', '#0f2a33');
      else if (/boundary|rail/.test(id)) set('line-color', '#3a342c');
      else if (/casing/.test(id)) set('line-color', '#0e0d0c');
      else set('line-color', /motorway|trunk|primary|major/.test(id) ? '#b88a35' : /secondary|tertiary/.test(id) ? '#8a6a30' : '#4a3d28');
    } else if (l.type === 'symbol') {
      set('text-color', /water/.test(id) ? '#6fa6b5' : '#d8cdb8');
      set('text-halo-color', '#0e0d0c');
      set('text-halo-width', 1.4);
    }
  }
}

export default function Mapa({ titulo, rota }) {
  const box = useRef(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let map, morto = false;
    // só baixa o mapa quando a pessoa chega perto dele
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      try {
        const [mod] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl.css')]);
        if (morto) return;
        const gl = mod.default ?? mod;
        map = new gl.Map({
          container: box.current, style: ESTILO, center: LUGAR, zoom: 16.2, pitch: 35,
          cooperativeGestures: true, // rolar a página não mexe no mapa sem querer
          attributionControl: { compact: true },
          locale: {
            'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl + rolagem para aproximar o mapa',
            'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ + rolagem para aproximar o mapa',
            'CooperativeGesturesHandler.MobileHelpText': 'Use dois dedos para mover o mapa',
          },
        });
        map.on('style.load', () => pintar(map));
        // textura que o estilo pede e não vem junto: usa uma vazia para não dar aviso
        map.on('styleimagemissing', ev => { if (!map.hasImage(ev.id)) map.addImage(ev.id, { width: 1, height: 1, data: new Uint8Array(4) }); });
        map.on('error', ev => { if (!map.isStyleLoaded() && ev.error?.status) setErro(true); });
        map.addControl(new gl.NavigationControl({ showCompass: false }), 'top-right');
        const pino = document.createElement('a');
        pino.className = 'pino';
        pino.href = rota; pino.target = '_blank'; pino.rel = 'noopener';
        pino.setAttribute('aria-label', 'Como chegar');
        pino.innerHTML = '<span>Mundo Plaza</span><i></i>';
        new gl.Marker({ element: pino, anchor: 'bottom' }).setLngLat(LUGAR).addTo(map);
      } catch (err) { console.error(err); setErro(true); }
    }, { rootMargin: '400px' });
    io.observe(box.current);
    return () => { morto = true; io.disconnect(); map?.remove(); };
  }, [rota]);

  return (
    <div className="map">
      <div ref={box} className="map-box" role="region" aria-label={titulo} />
      {erro && <a className="map-erro" href={rota} target="_blank" rel="noopener">Ver no Google Maps →</a>}
    </div>
  );
}
