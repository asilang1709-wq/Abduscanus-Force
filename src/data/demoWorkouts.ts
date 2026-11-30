import type {
  AIWorkoutResponse,
  ValidatedWorkoutInput,
  WorkoutProfileContext,
} from '../types/workout';

export function buildDemoWorkout(
  input: ValidatedWorkoutInput,
  profile?: WorkoutProfileContext
): AIWorkoutResponse {
  const { level, type, duration, equipment, goal } = input;
  const isMinor =
    profile?.age !== undefined ? profile.age < 18 : false;
  const minorTip = isMinor
    ? 'Adaptado para menor de edad: prioriza la técnica, evita cargas máximas y descansa entre sesiones.'
    : null;
  const demoNote = 'Esta rutina es un ejemplo predeterminado del MODO DEMO.';

  if (type === 'Running') {
    return {
      esEntradaValida: true,
      mensajeError: '',
      nombreRutina: `Sesión de Running (${goal}) — Ejemplo Demo`,
      tipoEntrenamiento: 'Running',
      nivel: level,
      tiempoMinutos: duration,
      calentamiento: {
        duracionMinutos: Math.min(8, Math.max(4, Math.round(duration * 0.2))),
        descripcion:
          'Caminata rápida progresiva de 3 minutos seguida de movilidad dinámica de tobillos, rodillas y caderas.',
      },
      ejercicios: [
        {
          nombre: 'Trote suave de adaptación',
          descripcion:
            'Mantén un ritmo cómodo que te permita hablar en frases cortas sin jadear. Postura erguida, mirada al frente y pisada suave.',
          series: 1,
          repeticiones: `${Math.max(4, Math.round(duration * 0.2))} min`,
          descansoSegundos: 60,
          alternativa: 'Alterna 2 minutos de trote suave y 1 minuto caminando.',
        },
        {
          nombre: 'Cambios de ritmo controlados',
          descripcion:
            'Acelera de forma progresiva hasta un esfuerzo moderado-alto durante el tramo activo y recupera caminando o trotando muy suave.',
          series: duration >= 45 ? 5 : 3,
          repeticiones: '2 min activo / 1 min suave',
          descansoSegundos: 60,
          alternativa: 'Realiza 1 minuto de paso rápido y 1 minuto de paseo.',
        },
        {
          nombre: 'Técnica de carrera y zancada',
          descripcion:
            'Realiza desplazamientos cortos priorizando el braceo coordinado y una frecuencia de paso ágil sin tensionar los hombros.',
          series: 3,
          repeticiones: '30 seg',
          descansoSegundos: 45,
          alternativa: 'Skipping bajo en el sitio a ritmo controlado.',
        },
      ],
      vueltaCalma: {
        duracionMinutos: Math.min(7, Math.max(3, Math.round(duration * 0.15))),
        descripcion:
          'Caminata tranquila para reducir pulsaciones y estiramientos suaves de gemelos, cuádriceps e isquiotibiales.',
      },
      consejosSeguridad: [
        'Hidrátate antes y después de la sesión.',
        'Detén la carrera si aparece dolor agudo, mareo o falta de aire excesiva.',
        ...(minorTip ? [minorTip] : []),
        demoNote,
      ],
    };
  }

  if (equipment === 'Sin material' || type === 'Casa') {
    const isShort = duration <= 15;
    return {
      esEntradaValida: true,
      mensajeError: '',
      nombreRutina: `Rutina en ${type} (${goal}) — Ejemplo Demo`,
      tipoEntrenamiento: type,
      nivel: level,
      tiempoMinutos: duration,
      calentamiento: {
        duracionMinutos: isShort ? 3 : 5,
        descripcion:
          'Rotaciones suaves de cuello, hombros, cadera y rodillas, más 1 minuto de marcha en el sitio.',
      },
      ejercicios: [
        {
          nombre: 'Sentadilla al aire controlada',
          descripcion:
            'Pies al ancho de los hombros, espalda neutra y baja flexionando cadera y rodillas como si fueras a sentarte. Sube empujando el suelo.',
          series: isShort ? 2 : 3,
          repeticiones: level === 'Principiante' ? '8-10' : '12-15',
          descansoSegundos: 45,
          alternativa: 'Sentadilla asistida sentándote y levantándote de una silla.',
        },
        {
          nombre: 'Flexiones inclinadas con apoyo estable',
          descripcion:
            'Apoya las manos en una pared o mesa firme manteniendo el cuerpo alineado desde la cabeza a los talones. Baja controlado y empuja.',
          series: isShort ? 2 : 3,
          repeticiones: '8-12',
          descansoSegundos: 45,
          alternativa: 'Flexiones contra la pared con menor inclinación.',
        },
        {
          nombre: 'Puente de glúteo en suelo',
          descripcion:
            'Tumbado boca arriba con rodillas flexionadas y pies apoyados, eleva la cadera alineando hombros, cadera y rodillas sin arquear la lumbar.',
          series: isShort ? 2 : 3,
          repeticiones: '10-12',
          descansoSegundos: 45,
          alternativa: 'Elevación parcial manteniendo 2 segundos arriba.',
        },
        {
          nombre: 'Plancha frontal de estabilidad',
          descripcion:
            'Apoya antebrazos y punteras manteniendo el abdomen activo y la espalda recta. Respira de manera fluida sin contener el aire.',
          series: 2,
          repeticiones: level === 'Principiante' ? '20 seg' : '35 seg',
          descansoSegundos: 45,
          alternativa: 'Plancha apoyando las rodillas en colchoneta o alfombra.',
        },
      ],
      vueltaCalma: {
        duracionMinutos: isShort ? 2 : 5,
        descripcion:
          'Respiración nasal lenta y estiramientos suaves de pecho, espalda y piernas sin rebotes.',
      },
      consejosSeguridad: [
        'Prioriza el control del movimiento frente a la velocidad.',
        'Detén la actividad si sientes dolor articular o mareo.',
        ...(minorTip ? [minorTip] : []),
        demoNote,
      ],
    };
  }

  return {
    esEntradaValida: true,
    mensajeError: '',
    nombreRutina: `Sesión de ${type} (${goal}) — Ejemplo Demo`,
    tipoEntrenamiento: type,
    nivel: level,
    tiempoMinutos: duration,
    calentamiento: {
      duracionMinutos: 5,
      descripcion:
        '5 minutos de movilidad articular progresiva y activación cardiovascular suave.',
    },
    ejercicios: [
      {
        nombre:
          equipment === 'Máquinas de gimnasio'
            ? 'Prensa de piernas guiada'
            : 'Zancadas estáticas controladas',
        descripcion:
          'Coloca los pies estables y realiza el recorrido completo de forma fluida, evitando bloquear por completo las rodillas al extender.',
        series: 3,
        repeticiones: '10-12',
        descansoSegundos: 60,
        alternativa: 'Sentadilla al aire sin peso adicional.',
      },
      {
        nombre:
          equipment === 'Máquinas de gimnasio'
            ? 'Remo sentado en máquina'
            : 'Remo inclinado controlado',
        descripcion:
          'Mantén el pecho erguido, acerca los omóplatos al tirar hacia el torso y controla el retorno sin encorvar la zona lumbar.',
        series: 3,
        repeticiones: '10-12',
        descansoSegundos: 60,
        alternativa: 'Retracciones escapulares de pie sin carga.',
      },
      {
        nombre:
          equipment === 'Máquinas de gimnasio'
            ? 'Press de pecho en máquina'
            : 'Empuje horizontal controlado',
        descripcion:
          'Ajusta el asiento a la altura media del pecho, empuja de forma simétrica y vuelve despacio manteniendo los hombros lejos de las orejas.',
        series: 3,
        repeticiones: '8-12',
        descansoSegundos: 60,
        alternativa: 'Flexiones inclinadas apoyando las manos en una superficie elevada.',
      },
      {
        nombre: 'Plancha abdominal técnica',
        descripcion:
          'Alinea cabeza, tronco y cadera manteniendo la respiración constante durante toda la serie.',
        series: 3,
        repeticiones: '25-30 seg',
        descansoSegundos: 45,
        alternativa: 'Bicho muerto (dead bug) lento en colchoneta.',
      },
    ],
    vueltaCalma: {
      duracionMinutos: 5,
      descripcion:
        'Estiramientos estáticos suaves de pectoral, dorsal y tren inferior junto con respiración relajada.',
    },
    consejosSeguridad: [
      'Elige una carga moderada que te permita completar las repeticiones con buena técnica.',
      'No entrenes hasta el agotamiento y respeta los tiempos de descanso.',
      ...(minorTip ? [minorTip] : []),
      demoNote,
    ],
  };
}
