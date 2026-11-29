'use strict';
(async function iniciarLector() {
  const el = id => document.getElementById(id);
  const status = el('status');
  let semanas;
  try {
    const respuesta = await fetch('content/devocionales-anuales.json');
    if (!respuesta.ok) throw new Error('Lecturas no disponibles');
    semanas = await respuesta.json();
  } catch {
    status.textContent = 'No se pudieron cargar las lecturas. Vuelve a cargar la página para intentarlo otra vez.';
    return;
  }
  const selector = el('week');
  const jornada = el('day');
  let grupo;
  semanas.forEach((semana, indice) => {
    if (!grupo || grupo.label !== semana.book) {
      grupo = document.createElement('optgroup');
      grupo.label = semana.book;
      selector.append(grupo);
    }
    grupo.append(new Option(semana.name, indice + 1));
  });
  for (let dia = 1; dia <= 7; dia++) jornada.add(new Option('Día ' + dia, dia));
  function enlace(indice) {
    return '#' + (Math.floor(indice / 7) + 1) + '-' + (indice % 7 + 1);
  }
  function mostrar() {
    const ruta = /^#([1-9]\d?)-([1-7])$/.exec(location.hash);
    const valida = ruta && Number(ruta[1]) <= semanas.length;
    const numero = valida ? Number(ruta[1]) : 1;
    const dia = valida ? Number(ruta[2]) : 1;
    const semana = semanas[numero - 1];
    const lectura = semana.days[dia - 1];
    selector.value = numero;
    jornada.value = dia;
    el('meta').textContent = semana.name + ' · Aliyá ' + dia;
    el('title').textContent = lectura.title;
    document.title = lectura.title + ' · ' + semana.name + ' · Dérej';
    el('source').textContent = 'Leer ' + lectura.ref + ' en Sefaria ↗';
    el('source').href = lectura.url;
    for (const campo of ['encuentro', 'practica', 'llevar']) el(campo).textContent = lectura[campo];
    el('closing').hidden = dia !== 7;
    el('prayer').textContent = semana.prayer;
    const indice = (numero - 1) * 7 + dia - 1;
    for (const [id, destino] of [['prev', indice - 1], ['next', indice + 1]]) {
      const activo = destino >= 0 && destino < semanas.length * 7;
      el(id).hidden = !activo;
      if (activo) el(id).href = enlace(destino);
      else el(id).removeAttribute('href');
    }
  }
  selector.onchange = () => { location.hash = selector.value + '-1'; };
  jornada.onchange = () => { location.hash = selector.value + '-' + jornada.value; };
  window.addEventListener('hashchange', () => { mostrar(); el('title').focus(); });
  mostrar();
  status.hidden = true;
  el('reader').hidden = false;
})();
