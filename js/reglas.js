// Reglas oficiales. Una sola fuente para todos los torneos, pasados y futuros: para cambiar una regla se edita aquí.
// Los números (iniciales, legendarios, gimmicks y nivel) salen de la configuración de cada torneo.

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export function reglasGenerales(r) {
  const ini = r.maxIniciales;
  const leg = r.maxLegendarios;
  const normales = Math.max(0, 6 - ini - leg);
  const equipo = [];
  if (ini) equipo.push(`**${plural(ini, 'inicial', 'iniciales')} por equipo.** Dos jugadores pueden llevar el mismo (Charizard y Charizard, por ejemplo), pero nadie puede tener más de ${ini} en su equipo. Cuentan las 9 generaciones, incluidas las formas de Galar y Hisui, y toda la línea evolutiva. Pikachu y Eevee no cuentan como iniciales, van como normales.`);
  if (leg) equipo.push(`**${plural(leg, 'slot', 'slots')} para Legendarios, Ultraentes, Míticos o Paradoja.** ${r.legendariosExclusivos ? 'Estos son únicos: no se repiten dentro de tu equipo ni entre jugadores.' : 'Estos no se repiten dentro de tu equipo.'}`);
  equipo.push(`**${normales} Pokémon normales cualquiera.** ${r.especiesRepetidas ? 'Estos sí se pueden repetir, dentro de tu equipo y entre jugadores.' : 'No se puede repetir especie.'} Si no usas tu inicial o tus legendarios, esos espacios también van con normales.`);

  return [
    { titulo: 'Formato', reglas: [
      { tema: 'Modalidad', texto: 'Singles 6v6.' },
      { tema: 'Nivel', texto: `Nivel ${r.nivel}, con ajuste automático de Cobblemon: no importa el nivel real de tus Pokémon, todos se igualan al ${r.nivel}.` },
      { tema: 'Llaves', texto: 'Eliminación directa. Si somos impares, se sortea un pase directo (bye). Hay partida por el 3.er puesto, y los equipos de todos se ven cuando se publican las llaves.' },
      { tema: 'Las peleas', texto: 'Cuando te toque, ve al estadio y pon /torneo listo. La pelea empieza sola a nivel ' + r.nivel + ' cuando los dos están listos y cierran las apuestas.' },
      { tema: 'Horario', texto: 'Al inscribirte marcas en el calendario las horas en que puedes jugar. Al cerrar las inscripciones, el admin fija la hora oficial donde coincide más gente.' },
      { tema: 'Team Lock', texto: 'Una vez inscrito, tu equipo queda bloqueado para todo el torneo: Pokémon, movimientos, objetos, naturaleza, habilidad y gimmicks. Puedes curar entre rondas.' },
    ] },
    { titulo: 'Reglas de equipo', reglas: [
      { tema: 'Tu equipo de 6', texto: 'Puede tener como máximo:', lista: equipo },
      { tema: 'Qué cuenta como único', texto: `Solo aplica a Legendarios, Ultraentes, Míticos y Paradoja. Son únicos los que tienen entradas distintas en la Pokédex. Latios y Latias son entradas distintas, así que ocupan 2 slots. Las formas de un mismo Pokémon, como Arceus o Silvally y Type: Null (Código Cero), cuentan como el mismo.` },
      r.legendariosExclusivos ? { tema: 'Legendarios exclusivos', texto: 'El primero que se inscribe con un legendario se lo queda para ese torneo. La página te avisa si ya está tomado.' } : null,
      r.legendariosExclusivos ? { tema: 'Prioridad del campeón', texto: 'El campeón del último torneo puede elegir un legendario aunque ya esté tomado. Quien lo tenía debe cambiarlo antes de que cierren las inscripciones, o queda fuera.' } : null,
      { tema: 'Equipo distinto', texto: 'El server revisa tu equipo antes de cada pelea. Si no es el que inscribiste, quedas descalificado. Compruébalo antes con /torneo revisar.' },
      { tema: 'Evoluciones', texto: 'Puedes evolucionar un Pokémon de tu equipo hasta que cierren las inscripciones, avisándole al admin. Después del cierre, no.' },
      { tema: 'Objetos equipados', texto: 'Se pueden repetir dentro del equipo.' },
    ].filter(Boolean) },
    { titulo: 'Reglas de combate', reglas: [
      { tema: 'Gimmicks', texto: `Máximo ${r.maxGimmicks} para todo el torneo entre Mega, Tera, Dynamax y Z-Move${r.maxGimmicks === 2 ? ' (por ejemplo, Mega y Z-Move)' : ''}. Quedan fijos: no se pueden cambiar entre combates. Cada uno va en un solo Pokémon, que declaras al inscribirte. Con Tera también eliges el tipo.` },
      { tema: 'Ítems de mochila', texto: 'Solo 1 Revive para todo el torneo: el server te lo regala al empezar y, si no lo gastas, te lo quedas. No se recupera entre rondas. El Max Revive, las pociones y cualquier otro ítem están bloqueados.' },
      { tema: 'Sleep Clause', texto: 'Máximo 2 Pokémon rivales dormidos a la vez.' },
      { tema: 'OHKO', texto: 'Permitido, pero no spameable: máximo 1 movimiento OHKO por combate.' },
      { tema: 'Evasión', texto: 'Solo 1 Pokémon del equipo puede usar movimientos de evasión, y son de uso único. Usarlo por segunda vez incumple la norma.' },
      { tema: 'Self-KO', texto: 'Habilitado. Si se usa como último recurso para forzar un empate (por ejemplo, en un 1v1), gana el contrincante: el afectado por la explosión, no quien explotó.' },
    ] },
    { titulo: 'Logística y sanciones', reglas: [
      { tema: 'Puntualidad', texto: '3 llamados en un lapso de 10 minutos. Si no llegas, es walkover (W.O.).' },
      { tema: 'Desconexiones', texto: 'De 1 a 2 tolerancias, solo si el admin confirma en los logs que no fueron forzadas. Si no, quedas eliminado.' },
      { tema: 'Descalificación', texto: 'Quien queda descalificado pierde lo que le quede por jugar y su premio. Si estaba en el podio, los demás suben un puesto.' },
      { tema: 'Cero ghosting ni trampas', texto: 'Cualquier intento de trampa o ayuda externa es descalificación inmediata.' },
      { tema: 'Decisiones', texto: 'Cualquier caso que no esté aquí lo resuelve el admin, y su decisión es final.' },
    ] },
  ];
}

export const NOTA_REGLAS = 'Inscribirte significa que aceptas estas reglas.';

// Lo que venía escrito en cada torneo antes de tener reglas oficiales. Ya está cubierto arriba, así que no se repite.
const ANTIGUAS = [
  'formato: singles 6v6, nivel 50 fijo (cobblemon iguala a todos al 50) y eliminación directa. hay partida por el 3.er puesto.',
  'horario: al inscribirte marcas en el calendario las horas en que puedes jugar. al cerrar las inscripciones, el admin fija la hora oficial donde coincide más gente.',
  'llaves: se arman al cerrar las inscripciones. si somos impares, hay pase directo. los equipos de todos se ven cuando se publican las llaves.',
  'equipo (máximo): 1 inicial · 2 legendarios / ultraentes / míticos / paradoja · el resto normales. pikachu y eevee cuentan como normales. toda la línea evolutiva de un inicial y sus formas regionales cuentan como inicial.',
  'equipo (máximo): 1 inicial · 2 legendarios / ultraentes / míticos / paradoja · el resto normales. pikachu y eevee cuentan como normales; las formas regionales de un inicial cuentan como inicial.',
  'equipo (máximo): 1 inicial y 2 legendarios / ultraentes / míticos / paradoja.',
  'legendarios exclusivos: el primero que se inscribe con un legendario se lo queda para ese torneo. la página te avisa si ya está tomado.',
  'legendarios exclusivos: el primero que se inscribe con un legendario se lo queda para este torneo.',
  'legendarios exclusivos: el primero que se inscribe con uno se lo queda.',
  'gimmicks: máximo 2 (mega, movimiento z, tera o dinamax), cada uno en un solo pokémon, que declaras al inscribirte. con tera también eliges el tipo.',
  'gimmicks: máximo 2, fijos todo el torneo (mega, z, tera o dinamax).',
  'gimmicks: máximo 2, fijos todo el torneo.',
  'team lock: al inscribirte, tu equipo queda bloqueado todo el torneo: pokémon, movimientos, objetos, naturaleza, habilidad y gimmicks.',
  'team lock: al inscribirte tu equipo queda bloqueado todo el torneo (pokémon, movimientos, objetos, naturaleza, habilidad y gimmicks).',
  'team lock: al inscribirte tu equipo queda bloqueado todo el torneo.',
  'evoluciones: puedes evolucionar un pokémon de tu equipo hasta que cierren las inscripciones, avisándole al admin. después del cierre, no.',
  'objetos: se pueden repetir objetos dentro del equipo.',
  'puntualidad: si no llegas después de 3 llamados en 10 minutos, pierdes por w.o.',
  'desconexiones: si alguien se desconecta, la partida se repite desde cero una sola vez. si se vuelve a desconectar, pierde.',
  'decisiones: cualquier caso que no esté aquí lo resuelve el admin, y su decisión es final.',
  'inscribirte significa que aceptas estas reglas.',
  'las reglas completas están en discord. inscribirte significa que las aceptas.',
];
const llana = (l) => l.replace(/^[-•]\s+/, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').replace(/pikachu e eevee/i, 'Pikachu y Eevee').trim().toLowerCase();
const CUBIERTAS = new Set(ANTIGUAS.map(llana));

// Reglas que el admin escribió solo para un torneo: se suman a las oficiales.
export function reglasPropias(texto) {
  return String(texto || '').split('\n').map((l) => l.trim()).filter((l) => l && !CUBIERTAS.has(llana(l))).map((l) => {
    const m = /^(?:[-•]\s+)?\*\*([^*]+?)\s*:?\s*\*\*\s*:?\s*(.+)$/.exec(l);
    return m ? { tema: m[1], texto: m[2] } : { tema: null, texto: l.replace(/^[-•]\s+/, '') };
  });
}

// Todo lo que rige un torneo. Sin torneo, las generales.
export function reglasDe(reglas, textoPropio) {
  const propias = reglasPropias(textoPropio);
  return reglasGenerales(reglas).concat(propias.length ? { titulo: 'Solo en este torneo', reglas: propias } : []);
}
