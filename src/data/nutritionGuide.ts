import type {
  NutritionTrainingType,
  TrainingDay,
  TrainingTimeOfDay,
  UserPreferredTraining,
} from '../types/workout';

export const TRAINING_DAYS: TrainingDay[] = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

export const NUTRITION_TRAINING_TYPES: NutritionTrainingType[] = [
  'Gimnasio',
  'Cardio',
  'Carrera',
  'Movilidad',
  'Entrenamiento en casa',
];

export const TRAINING_TIMES_OF_DAY: TrainingTimeOfDay[] = [
  'Mañana',
  'Tarde',
  'Noche',
];

export interface MealIdea {
  title: string;
  description: string;
  foods: string[];
}

export interface DailyNutritionSuggestions {
  hydrationTips: string[];
  activityNote: string;
  preWorkout: MealIdea[];
  postWorkout: MealIdea[];
  breakfasts: MealIdea[];
  lunches: MealIdea[];
  snacks: MealIdea[];
  dinners: MealIdea[];
}

export function getDefaultTrainingDay(): TrainingDay {
  const jsDay = new Date().getDay(); // 0 = Sunday, 1 = Monday...
  const map: Record<number, TrainingDay> = {
    0: 'Domingo',
    1: 'Lunes',
    2: 'Martes',
    3: 'Miércoles',
    4: 'Jueves',
    5: 'Viernes',
    6: 'Sábado',
  };
  return map[jsDay] ?? 'Lunes';
}

export function mapPreferredTrainingToNutritionType(
  preferred: UserPreferredTraining
): NutritionTrainingType {
  switch (preferred) {
    case 'Gimnasio':
      return 'Gimnasio';
    case 'Casa':
      return 'Entrenamiento en casa';
    case 'Running':
      return 'Carrera';
    case 'Variado':
      return 'Cardio';
  }
}

const BREAKFAST_POOL: MealIdea[] = [
  {
    title: 'Tostadas integrales con tomate, aceite de oliva y huevo',
    description:
      'Desayuno equilibrado que aporta energía progresiva y saciedad para comenzar el día con buen ritmo.',
    foods: ['Pan integral', 'Tomate natural', 'Aceite de oliva', 'Huevo', 'Fruta fresca'],
  },
  {
    title: 'Yogur natural con copos de avena, plátano y frutos secos',
    description:
      'Opción rápida, fresca y fácil de digerir, ideal tanto para días de estudio como de actividad física.',
    foods: ['Yogur natural', 'Avena', 'Plátano', 'Nueces o almendras'],
  },
  {
    title: 'Leche o bebida vegetal con cereales sin azúcar y manzana',
    description:
      'Combinación sencilla y ligera con carbohidratos cotidianos y fruta de temporada.',
    foods: ['Leche o bebida vegetal', 'Cereales integrales', 'Manzana'],
  },
  {
    title: 'Pan de centeno con queso fresco, miel suave y naranja',
    description:
      'Alternativa dulce-salada equilibrada y muy fácil de preparar en pocos minutos.',
    foods: ['Pan', 'Queso fresco', 'Naranja', 'Frutos secos'],
  },
];

const LUNCH_POOL: MealIdea[] = [
  {
    title: 'Arroz salteado con verduras de temporada y tortilla o pollo',
    description:
      'Plato completo que combina cereales, hortalizas variadas y una fuente cotidiana de proteínas.',
    foods: ['Arroz', 'Calabacín y pimiento', 'Huevo o pollo', 'Aceite de oliva'],
  },
  {
    title: 'Lentejas estofadas con verduras y ensalada fresca',
    description:
      'Comida tradicional rica en fibra y nutrientes esenciales, acompañada de fruta de postre.',
    foods: ['Legumbres (lentejas)', 'Zanahoria y cebolla', 'Ensalada verde', 'Mandarina'],
  },
  {
    title: 'Pasta con salsa de tomate casera, atún y brócoli al vapor',
    description:
      'Opción práctica para días con mayor exigencia física que aporta energía sostenida.',
    foods: ['Pasta', 'Tomate natural', 'Atún o pescado', 'Brócoli'],
  },
  {
    title: 'Garbanzos con espinacas, patata cocida y pescado a la plancha',
    description:
      'Combinación variada que une legumbres, verduras y pescado en un menú equilibrado.',
    foods: ['Garbanzos', 'Espinacas', 'Patata', 'Merluza o salmón'],
  },
];

const SNACK_POOL: MealIdea[] = [
  {
    title: 'Yogur con fresas o pera y un puñado pequeño de nueces',
    description:
      'Tentempié ligero para mantener la energía estable entre comidas principales.',
    foods: ['Yogur', 'Fruta de temporada', 'Nueces'],
  },
  {
    title: 'Bocadillo pequeño de pan con queso y tomate',
    description:
      'Merienda clásica, práctica para llevar en la mochila antes o después de clase.',
    foods: ['Pan', 'Queso', 'Tomate'],
  },
  {
    title: 'Batido casero de leche o yogur con plátano y avena',
    description:
      'Alternativa suave y fácil de tomar si tienes poco apetito o poco tiempo.',
    foods: ['Leche o yogur', 'Plátano', 'Avena'],
  },
  {
    title: 'Fruta troceada con tostadas de crema de cacahuete natural',
    description:
      'Combinación variada que aporta textura y energía de forma sencilla.',
    foods: ['Manzana o pera', 'Pan tostado', 'Frutos secos'],
  },
];

const DINNER_POOL: MealIdea[] = [
  {
    title: 'Crema de verduras con picatostes de pan y merluza al horno',
    description:
      'Cena templada, digestiva y reconfortante para favorecer el descanso nocturno.',
    foods: ['Verduras variadas', 'Pescado blanco', 'Pan', 'Aceite de oliva'],
  },
  {
    title: 'Revuelto de huevos con champiñones, espárragos y patata asada',
    description:
      'Preparación rápida y equilibrada sin resultar pesada antes de dormir.',
    foods: ['Huevos', 'Verduras', 'Patata', 'Fruta'],
  },
  {
    title: 'Ensalada completa de pasta fría, tomate, maíz, aguacate y pavo o queso',
    description:
      'Cena fresca y adaptable a cualquier gusto familiar con ingredientes habituales.',
    foods: ['Pasta', 'Verduras frescas', 'Queso o pavo', 'Yogur de postre'],
  },
  {
    title: 'Salteado de verduras con arroz integral y salmón o tofu',
    description:
      'Cena variada que combina vegetales, grano y proteína suave tras la jornada.',
    foods: ['Verduras', 'Arroz', 'Salmón o tofu', 'Pera o kiwi'],
  },
];

function rotateByIndex<T>(items: T[], offset: number): T[] {
  const len = items.length;
  if (len === 0) return [];
  const shift = ((offset % len) + len) % len;
  return [...items.slice(shift), ...items.slice(0, shift)];
}

export function getNutritionSuggestions(
  day: TrainingDay,
  trainingType: NutritionTrainingType,
  timeOfDay: TrainingTimeOfDay
): DailyNutritionSuggestions {
  const dayOffset = TRAINING_DAYS.indexOf(day);
  const typeOffset = NUTRITION_TRAINING_TYPES.indexOf(trainingType);
  const seed = Math.max(0, dayOffset) + Math.max(0, typeOffset);

  const activityNotes: Record<NutritionTrainingType, string> = {
    Gimnasio:
      'En sesiones de fuerza o gimnasio conviene asegurar comidas principales completas con hidratos cotidianos (pan, arroz, pasta o patata) y alimentos proteicos variados (huevos, legumbres, pescado, lácteos o carne) repartidos a lo largo del día.',
    Cardio:
      'El entrenamiento cardiovascular utiliza energía continua: prioriza fruta fresca, cereales o pan antes de empezar y repón líquidos y alimentos variados al terminar.',
    Carrera:
      'Los días de carrera requieren especial atención a la hidratación previa y a elegir tentempiés suaves antes de salir para entrenar cómodo sin sensación de pesadez.',
    Movilidad:
      'En días de movilidad y recuperación activa, mantén tu rutina habitual de alimentación variada con abundantes verduras, fruta fresca y agua constante.',
    'Entrenamiento en casa':
      'Para entrenar en casa mantén horarios ordenados de comidas y ten a mano opciones sencillas como fruta, yogur o tostadas para antes o después de la sesión.',
  };

  const hydrationByType: Record<NutritionTrainingType, string[]> = {
    Gimnasio: [
      'Bebe agua de forma repartida antes, durante los descansos entre series y al finalizar.',
      'Acompaña tus comidas con agua como bebida principal e incluye fruta rica en agua (naranja, sandía, pera).',
    ],
    Cardio: [
      'Hidrátate en pequeños sorbos antes y después de la sesión para reponer el líquido perdido con el sudor.',
      'Si hace calor, añade frutas jugosas o un vaso de leche o bebida vegetal en la recuperación.',
    ],
    Carrera: [
      'Toma un vaso de agua 30–45 minutos antes de salir a correr sin beber grandes cantidades de golpe justo al empezar.',
      'Al terminar la carrera, recupera líquidos con agua fresca y fruta entera de temporada.',
    ],
    Movilidad: [
      'Mantén una botella de agua cerca durante el día para hidratarte de forma natural aunque sudes menos.',
      'Infusiones suaves o agua con rodajas de fruta pueden ayudarte a mantener el hábito.',
    ],
    'Entrenamiento en casa': [
      'Ten un vaso o botella de agua accesible junto a tu zona de entrenamiento.',
      'Acompaña el post-entreno con agua y una pieza de fruta fresca.',
    ],
  };

  const preByTime: Record<TrainingTimeOfDay, MealIdea[]> = {
    Mañana: [
      {
        title: 'Plátano maduro con un yogur natural o vaso de leche',
        description:
          'Si entrenas temprano, aporta energía ligera y rápida sin resultar pesada al estómago.',
        foods: ['Plátano', 'Yogur o leche'],
      },
      {
        title: 'Tostada de pan con mermelada suave o aceite de oliva',
        description:
          'Opción sencilla para tomar entre 45 y 90 minutos antes de empezar la sesión matinal.',
        foods: ['Pan', 'Aceite de oliva o fruta'],
      },
    ],
    Tarde: [
      {
        title: 'Pieza de fruta fresca y un puñado pequeño de cereales o pan',
        description:
          'Ideal 1–2 horas antes del entrenamiento de tarde si ya han pasado varias horas desde la comida.',
        foods: ['Manzana o plátano', 'Pan o cereales'],
      },
      {
        title: 'Yogur con avena y fruta troceada',
        description:
          'Merienda suave que prepara el cuerpo para rendir cómodo durante la sesión vespertina.',
        foods: ['Yogur', 'Avena', 'Fruta'],
      },
    ],
    Noche: [
      {
        title: 'Fruta ligera (mandarina o pera) y una rebanada pequeña de pan',
        description:
          'Tentempié suave antes de entrenar por la tarde-noche para evitar entrenar con hambre o pesadez.',
        foods: ['Fruta fresca', 'Pan'],
      },
      {
        title: 'Vaso de leche o yogur líquido con galletas simples o avena',
        description:
          'Fácil de digerir para sesiones nocturnas sin interferir con la cena posterior.',
        foods: ['Leche o yogur', 'Avena o pan tostado'],
      },
    ],
  };

  const postByTime: Record<TrainingTimeOfDay, MealIdea[]> = {
    Mañana: [
      {
        title: 'Desayuno completo tras entrenar: tostadas con huevo y fruta',
        description:
          'Si entrenaste en ayunas o con algo muy ligero, completa la mañana con un desayuno variado e hidratación.',
        foods: ['Pan integral', 'Huevo', 'Fruta fresca', 'Agua'],
      },
      {
        title: 'Bol de yogur con avena, fruta y frutos secos',
        description:
          'Recuperación fresca y equilibrada tras una sesión matinal de cualquier intensidad.',
        foods: ['Yogur', 'Avena', 'Fruta', 'Nueces'],
      },
    ],
    Tarde: [
      {
        title: 'Bocadillo de queso o tortilla con fruta y agua',
        description:
          'Merienda recuperadora práctica después de entrenar por la tarde hasta la hora de la cena.',
        foods: ['Pan', 'Tortilla o queso', 'Fruta', 'Agua'],
      },
      {
        title: 'Yogur natural con cereales y plátano',
        description:
          'Ayuda a reponer energía de forma agradable y sencilla al acabar la sesión.',
        foods: ['Yogur', 'Cereales', 'Plátano'],
      },
    ],
    Noche: [
      {
        title: 'Cena equilibrada y digestiva: pescado o huevo con verduras y arroz o patata',
        description:
          'Después de entrenar de noche, una cena completa pero suave facilita la recuperación y el descanso.',
        foods: ['Pescado o huevo', 'Verduras', 'Arroz o patata', 'Agua'],
      },
      {
        title: 'Crema de verduras con tortilla francesa, pan y yogur',
        description:
          'Alternativa ligera para reponer nutrientes sin acostarse con digestión pesada.',
        foods: ['Verduras', 'Huevo', 'Pan', 'Yogur'],
      },
    ],
  };

  return {
    hydrationTips: hydrationByType[trainingType],
    activityNote: activityNotes[trainingType],
    preWorkout: preByTime[timeOfDay],
    postWorkout: postByTime[timeOfDay],
    breakfasts: rotateByIndex(BREAKFAST_POOL, seed).slice(0, 2),
    lunches: rotateByIndex(LUNCH_POOL, seed).slice(0, 2),
    snacks: rotateByIndex(SNACK_POOL, seed).slice(0, 2),
    dinners: rotateByIndex(DINNER_POOL, seed).slice(0, 2),
  };
}
