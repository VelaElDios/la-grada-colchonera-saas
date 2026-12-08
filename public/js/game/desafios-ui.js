// Pantalla de los desafíos diarios del menú. Solo genera HTML a partir de lo que devuelve el servidor
// (la vista de desafios.js): aquí no se calcula ni se guarda ningún progreso.
import { icono } from './iconos.js';
import { formatearTiempo } from './util.js';
import { esc } from './club-ui.js';

const ICONOS = { sobrevivir: 'reloj', bajas: 'calavera', oleada: 'ola', jefe: 'trofeo' };

/** Cómo va un desafío, en palabras («3:20 de 7:00», «Oleada 4 de 8»...). */
export function textoProgreso(d) {
  if (d.tipo === 'sobrevivir') return `${formatearTiempo(d.progreso)} de ${formatearTiempo(d.objetivo)}`;
  if (d.tipo === 'oleada') return `Oleada ${d.progreso} de ${d.objetivo}`;
  if (d.tipo === 'jefe') return d.completado ? 'Vencido' : 'Todavía no';
  return `${d.progreso} de ${d.objetivo}`;
}

/** «Se renuevan en 5 h 12 min» a partir de los segundos que faltan para la medianoche. */
export function textoRenovacion(segundos) {
  const minutos = Math.max(1, Math.ceil(segundos / 60));
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (!h) return `Se renuevan en ${m} min`;
  return m ? `Se renuevan en ${h} h ${m} min` : `Se renuevan en ${h} h`;
}

function htmlDesafio(d) {
  const porcentaje = Math.round(100 * Math.min(1, d.progreso / d.objetivo));
  let accion = '';
  if (d.reclamado) accion = `<span class="desafio__estado">${icono('estrellaLlena', 14)} Premio recogido</span>`;
  else if (d.completado) {
    accion = `<button type="button" class="btn btn--primario btn--pequeno desafio__reclamar" data-reclamar="${esc(d.id)}">Reclamar ${esc(d.textoRecompensa)}</button>`;
  }
  return `<li class="logro desafio${d.completado ? ' logro--hecho' : ''}${d.reclamado ? ' desafio--reclamado' : ''}">
    <span class="logro__icono" aria-hidden="true">${icono(ICONOS[d.tipo] ?? 'trofeo', 24)}</span>
    <div class="logro__cuerpo">
      <strong>${esc(d.texto)}</strong>
      <div class="barra desafio__barra" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="${d.objetivo}" aria-valuenow="${d.progreso}" aria-valuetext="${esc(textoProgreso(d))}">
        <div class="barra__relleno" style="width:${porcentaje}%"></div><span class="barra__texto" aria-hidden="true">${esc(textoProgreso(d))}</span>
      </div>
      <span class="logro__premio">Premio: ${esc(d.textoRecompensa)}</span>
      ${accion}
    </div>
  </li>`;
}

/** Lista de los desafíos del día. `vista`: { dia, renuevanEn, lista } (o null si no hay club). */
export function htmlDesafios(vista) {
  if (!vista?.lista?.length) {
    return { cuenta: '', html: '<p class="panel__vacio">Los desafíos diarios se guardan en tu club: no se han podido cargar.</p>' };
  }
  const hechos = vista.lista.filter((d) => d.completado).length;
  return {
    cuenta: `${hechos} de ${vista.lista.length} · ${textoRenovacion(vista.renuevanEn)}`,
    html: `<ul class="logros desafios">${vista.lista.map(htmlDesafio).join('')}</ul>`,
  };
}
