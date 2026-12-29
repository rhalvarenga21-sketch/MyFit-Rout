import { Language } from '../types';

export type Week2GuideStatus = 'image-approved' | 'instructions-review';
export interface Week2ExerciseGuide {
  slug: string;
  status: Week2GuideStatus;
  imageSlug?: string;
  frames: Record<Language, string[]>;
  steps: Record<Language, string[]>;
  cue: Record<Language, string>;
  mistake: Record<Language, string>;
  promptStatus: string;
}

/**
 * WEEK2U image + instruction layer for all 37 beta exercises and 15 gaps.
 * 44 branded sequences passed QA (42 from the full set plus squat and leg
 * press) and load on demand by slug. The 8 sequences still in review keep
 * structured instructions only; no unapproved technique image is released.
 * PT/EN/ES frames, steps, cues and common mistakes are included for all 52.
 */
export const WEEK2_EXERCISE_GUIDES: Record<string, Week2ExerciseGuide> = {
  "Extensión de piernas — Bilateral": {
    "slug": "cadeira-extensora",
    "status": "image-approved",
    "imageSlug": "cadeira-extensora",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Empurre a almofada e volte devagar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Hips stay on seat",
        "Knees track forward",
        "Controlled return",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Empuja la almohadilla y baja despacio.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Empurre a almofada e volte devagar.",
      "EN": "Push the pad up and lower it slowly.",
      "ES": "Empuja la almohadilla y baja despacio."
    },
    "mistake": {
      "PT": "Chutar o peso ou deixar a almofada cair",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Sentadilla — Peso corporal": {
    "slug": "agachamento-peso-corporal",
    "status": "image-approved",
    "imageSlug": "agachamento-peso-corporal",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Empurre o chão e mantenha o peito firme.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Whole foot grounded",
        "Chest proud",
        "Knees follow toes",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Empuja el suelo y mantén el pecho firme.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Empurre o chão e mantenha o peito firme.",
      "EN": "Push the floor away and keep your chest tall.",
      "ES": "Empuja el suelo y mantén el pecho firme."
    },
    "mistake": {
      "PT": "Joelhos caírem para dentro ou calcanhares levantarem",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Prensa de piernas — Postura estándar": {
    "slug": "leg-press",
    "status": "image-approved",
    "imageSlug": "leg-press",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Empurre com o pé inteiro, sem travar o joelho.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Back and hips stay on pad",
        "Knees track over toes",
        "No knee lockout",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Empuja con todo el pie sin bloquear las rodillas.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Empurre com o pé inteiro, sem travar o joelho.",
      "EN": "Push through your whole foot without locking your knees.",
      "ES": "Empuja con todo el pie sin bloquear las rodillas."
    },
    "mistake": {
      "PT": "Descer demais e tirar o quadril do banco",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Zancada — Walking": {
    "slug": "afundo-caminhando",
    "status": "image-approved",
    "imageSlug": "afundo-caminhando",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Passo firme, tronco alto, empurre pelo pé da frente.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Long enough step",
        "Torso tall",
        "Front foot fully grounded",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Paso firme, torso alto, empuja con el pie delantero.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Passo firme, tronco alto, empurre pelo pé da frente.",
      "EN": "Step firmly, stay tall, push through the front foot.",
      "ES": "Paso firme, torso alto, empuja con el pie delantero."
    },
    "mistake": {
      "PT": "Passo curto demais e joelho cair para dentro",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Zancada inversa — Peso corporal": {
    "slug": "afundo-reverso",
    "status": "image-approved",
    "imageSlug": "afundo-reverso",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Pise para trás com controle e volte pelo pé da frente.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Front knee tracks over toes",
        "Hips square",
        "Controlled step back",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Da un paso atrás con control y vuelve con el pie delantero.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Pise para trás com controle e volte pelo pé da frente.",
      "EN": "Step back with control and return through the front foot.",
      "ES": "Da un paso atrás con control y vuelve con el pie delantero."
    },
    "mistake": {
      "PT": "Inclinar o tronco ou perder equilíbrio",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Curl femoral sentado — Bilateral": {
    "slug": "cadeira-flexora-sentado",
    "status": "instructions-review",
        "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Puxe os calcanhares para baixo e volte devagar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Hips stay seated",
        "Knees aligned with machine axis",
        "Slow return",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Lleva los talones hacia abajo y vuelve despacio.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Puxe os calcanhares para baixo e volte devagar.",
      "EN": "Pull your heels down and return slowly.",
      "ES": "Lleva los talones hacia abajo y vuelve despacio."
    },
    "mistake": {
      "PT": "Levantar o quadril ou soltar o peso",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Curl femoral tumbado — Bilateral": {
    "slug": "mesa-flexora",
    "status": "instructions-review",
        "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Calcanhares para os glúteos, quadril firme no banco.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Hips stay down",
        "Neck neutral",
        "Controlled lowering",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Talones a los glúteos, cadera firme en el banco.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Calcanhares para os glúteos, quadril firme no banco.",
      "EN": "Heels to glutes, hips firmly on the bench.",
      "ES": "Talones a los glúteos, cadera firme en el banco."
    },
    "mistake": {
      "PT": "Arquear a lombar e levantar o quadril",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Hip thrust (empuje de cadera) — Mancuerna": {
    "slug": "hip-thrust-halter",
    "status": "instructions-review",
        "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Empurre pelos calcanhares e aperte os glúteos.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Shins near vertical at top",
        "Squeeze glutes",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Empuja con los talones y aprieta los glúteos.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Empurre pelos calcanhares e aperte os glúteos.",
      "EN": "Push through your heels and squeeze your glutes.",
      "ES": "Empuja con los talones y aprieta los glúteos."
    },
    "mistake": {
      "PT": "Arquear a lombar no topo",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Puente de glúteos — En el suelo (bilateral)": {
    "slug": "ponte-gluteo",
    "status": "instructions-review",
        "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Calcanhares no chão, glúteos para cima.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Knees track forward",
        "Glutes finish movement",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Talones en el suelo, glúteos arriba.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Calcanhares no chão, glúteos para cima.",
      "EN": "Heels down, glutes up.",
      "ES": "Talones en el suelo, glúteos arriba."
    },
    "mistake": {
      "PT": "Empurrar com a lombar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Abducción de cadera — Máquina": {
    "slug": "abdutora-maquina",
    "status": "instructions-review",
        "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Abra com controle e feche devagar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Torso still",
        "Movement from hips",
        "No bouncing",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Abre con control y cierra despacio.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Abra com controle e feche devagar.",
      "EN": "Open with control and close slowly.",
      "ES": "Abre con control y cierra despacio."
    },
    "mistake": {
      "PT": "Usar impulso e inclinar o tronco",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Aducción de cadera — Máquina": {
    "slug": "adutora-maquina",
    "status": "image-approved",
    "imageSlug": "adutora-maquina",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Junte as pernas com controle, sem bater as almofadas.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Torso still",
        "Comfortable range",
        "Slow return",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Junta las piernas con control, sin golpear las almohadillas.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Junte as pernas com controle, sem bater as almofadas.",
      "EN": "Bring your legs together with control, without slamming the pads.",
      "ES": "Junta las piernas con control, sin golpear las almohadillas."
    },
    "mistake": {
      "PT": "Fechar com impulso ou abrir demais",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Elevación de gemelos de pie — Mancuernas": {
    "slug": "panturrilha-em-pe-halteres",
    "status": "image-approved",
    "imageSlug": "panturrilha-em-pe-halteres",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Suba, pause e desça devagar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Knees soft",
        "Ankles track straight",
        "Full pause",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Sube, pausa y baja despacio.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Suba, pause e desça devagar.",
      "EN": "Rise, pause and lower slowly.",
      "ES": "Sube, pausa y baja despacio."
    },
    "mistake": {
      "PT": "Quicar no topo ou dobrar joelhos",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Elevación de gemelos sentado — Máquina": {
    "slug": "panturrilha-sentado-maquina",
    "status": "instructions-review",
        "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Eleve os calcanhares e controle a descida.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Knees stable",
        "Ankles move only",
        "Controlled stretch",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Eleva los talones y controla la bajada.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Eleve os calcanhares e controle a descida.",
      "EN": "Lift your heels and control the way down.",
      "ES": "Eleva los talones y controla la bajada."
    },
    "mistake": {
      "PT": "Usar impulso ou amplitude curta",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "chest_chest_push_up_incline_hands_elevated_bodyweight_home_gym_beginner": {
    "slug": "flexao-inclinada",
    "status": "image-approved",
    "imageSlug": "flexao-inclinada",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Corpo firme como uma prancha, peito até o banco.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Head-hips-heels line",
        "Ribs down",
        "Full foot contact",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Cuerpo firme como una plancha, pecho al banco.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Corpo firme como uma prancha, peito até o banco.",
      "EN": "Body firm like a plank, chest to the bench.",
      "ES": "Cuerpo firme como una plancha, pecho al banco."
    },
    "mistake": {
      "PT": "Quadril cair ou pescoço avançar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "chest_chest_push_up_wide_bodyweight_home_gym_beginner": {
    "slug": "flexao-aberta",
    "status": "image-approved",
    "imageSlug": "flexao-aberta",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Desça com o corpo firme e empurre o chão.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Straight body line",
        "Elbows controlled",
        "Neck neutral",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Baja con el cuerpo firme y empuja el suelo.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Desça com o corpo firme e empurre o chão.",
      "EN": "Lower with a firm body and push the floor away.",
      "ES": "Baja con el cuerpo firme y empuja el suelo."
    },
    "mistake": {
      "PT": "Quadril cair ou amplitude parcial sem controle",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "chest_upper_chest_incline_press_dumbbells_dumbbell_gym_beginner": {
    "slug": "supino-inclinado-halteres",
    "status": "image-approved",
    "imageSlug": "supino-inclinado-halteres",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Desça ao lado do peito e empurre para cima.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Shoulder blades set",
        "Wrists over elbows",
        "Feet grounded",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Baja junto al pecho y empuja hacia arriba.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Desça ao lado do peito e empurre para cima.",
      "EN": "Lower beside your chest and press up.",
      "ES": "Baja junto al pecho y empuja hacia arriba."
    },
    "mistake": {
      "PT": "Bater halteres ou arquear demais a lombar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "chest_chest_chest_fly_flat_bench_dumbbell_home_gym_beginner": {
    "slug": "crucifixo-banco-reto",
    "status": "image-approved",
    "imageSlug": "crucifixo-banco-reto",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Abra como um abraço largo, cotovelos suaves.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Soft elbows fixed",
        "Shoulder blades set",
        "Comfortable range",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Abre como un abrazo amplio, codos suaves.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Abra como um abraço largo, cotovelos suaves.",
      "EN": "Open like a wide hug, elbows soft.",
      "ES": "Abre como un abrazo amplio, codos suaves."
    },
    "mistake": {
      "PT": "Dobrar cotovelos como supino ou descer demais",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "chest_chest_pec_deck_machine_machine_gym_beginner": {
    "slug": "voador-pec-deck",
    "status": "image-approved",
    "imageSlug": "voador-pec-deck",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Junte à frente do peito e abra devagar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Shoulders down",
        "Chest tall",
        "Slow opening",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Junta frente al pecho y abre despacio.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Junte à frente do peito e abra devagar.",
      "EN": "Bring together in front of your chest and open slowly.",
      "ES": "Junta frente al pecho y abre despacio."
    },
    "mistake": {
      "PT": "Encolher ombros ou bater as almofadas",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "chest_chest_band_chest_press_standing_band_home_beginner": {
    "slug": "supino-elastico-em-pe",
    "status": "image-approved",
    "imageSlug": "supino-elastico-em-pe",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Empurre à frente sem inclinar o tronco.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Hips square",
        "Wrists straight",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Empuja al frente sin inclinar el torso.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Empurre à frente sem inclinar o tronco.",
      "EN": "Press forward without leaning your torso.",
      "ES": "Empuja al frente sin inclinar el torso."
    },
    "mistake": {
      "PT": "Inclinar o tronco para ajudar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "back_lats_lat_pulldown_wide_grip_machine_cable_gym_beginner": {
    "slug": "puxada-frente-aberta",
    "status": "image-approved",
    "imageSlug": "puxada-frente-aberta",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Peito alto, cotovelos para baixo.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Shoulders down first",
        "Bar to upper chest",
        "No swinging",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Pecho alto, codos hacia abajo.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Peito alto, cotovelos para baixo.",
      "EN": "Chest tall, elbows down.",
      "ES": "Pecho alto, codos hacia abajo."
    },
    "mistake": {
      "PT": "Puxar atrás da nuca ou balançar o tronco",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "back_mid_back_seated_cable_row_wide_grip_cable_gym_intermediate": {
    "slug": "remada-baixa-aberta",
    "status": "image-approved",
    "imageSlug": "remada-baixa-aberta",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Puxe para as costelas e aperte as costas.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Neutral spine",
        "Shoulders down",
        "Arms reach without rounding",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Tira hacia las costillas y aprieta la espalda.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Puxe para as costelas e aperte as costas.",
      "EN": "Pull to your ribs and squeeze your back.",
      "ES": "Tira hacia las costillas y aprieta la espalda."
    },
    "mistake": {
      "PT": "Arredondar costas ou usar impulso",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "back_upper_back_one_arm_row_bench_supported_dumbbell_home_gym_beginner": {
    "slug": "remada-unilateral-banco",
    "status": "image-approved",
    "imageSlug": "remada-unilateral-banco",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Cotovelo para o quadril, costas firmes.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Hips square",
        "Neck neutral",
        "Elbow to hip",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Codo a la cadera, espalda firme.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Cotovelo para o quadril, costas firmes.",
      "EN": "Elbow to hip, back firm.",
      "ES": "Codo a la cadera, espalda firme."
    },
    "mistake": {
      "PT": "Girar o tronco ou puxar para o peito",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "back_upper_back_reverse_pec_deck_machine_machine_gym_beginner": {
    "slug": "crucifixo-inverso-maquina",
    "status": "image-approved",
    "imageSlug": "crucifixo-inverso-maquina",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Abra os braços e aperte atrás dos ombros.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Chest on pad",
        "Soft elbows",
        "Shoulders down",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Abre los brazos y aprieta detrás de los hombros.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Abra os braços e aperte atrás dos ombros.",
      "EN": "Open your arms and squeeze behind your shoulders.",
      "ES": "Abre los brazos y aprieta detrás de los hombros."
    },
    "mistake": {
      "PT": "Encolher ombros ou usar impulso",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "shoulders_delts_overhead_press_seated_dumbbells_dumbbell_gym_beginner": {
    "slug": "desenvolvimento-halteres-sentado",
    "status": "image-approved",
    "imageSlug": "desenvolvimento-halteres-sentado",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Empurre para cima com costelas firmes.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Wrists over elbows",
        "No back arch",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Empuja hacia arriba con costillas firmes.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Empurre para cima com costelas firmes.",
      "EN": "Press up with ribs firm.",
      "ES": "Empuja hacia arriba con costillas firmes."
    },
    "mistake": {
      "PT": "Arquear lombar ou bater halteres",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "shoulders_side_delts_lateral_raise_cable_cable_gym_intermediate": {
    "slug": "elevacao-lateral-cabo",
    "status": "image-approved",
    "imageSlug": "elevacao-lateral-cabo",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Eleve até a altura do ombro, sem balançar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Lead with elbow",
        "Shoulder down",
        "Controlled lowering",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Eleva hasta la altura del hombro sin balancearte.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Eleve até a altura do ombro, sem balançar.",
      "EN": "Raise to shoulder height without swinging.",
      "ES": "Eleva hasta la altura del hombro sin balancearte."
    },
    "mistake": {
      "PT": "Subir acima do ombro ou balançar tronco",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "arms_biceps_dumbbell_curl_standing_dumbbell_home_gym_beginner": {
    "slug": "rosca-direta-halteres",
    "status": "image-approved",
    "imageSlug": "rosca-direta-halteres",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Cotovelos quietos, suba e desça devagar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Elbows pinned",
        "Torso still",
        "Wrists straight",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Codos quietos, sube y baja despacio.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Cotovelos quietos, suba e desça devagar.",
      "EN": "Elbows still, lift and lower slowly.",
      "ES": "Codos quietos, sube y baja despacio."
    },
    "mistake": {
      "PT": "Balançar tronco ou mover cotovelos",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "arms_biceps_hammer_curl_neutral_grip_dumbbell_home_gym_beginner": {
    "slug": "rosca-martelo",
    "status": "image-approved",
    "imageSlug": "rosca-martelo",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Pegada neutra, cotovelos ao lado do corpo.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Neutral wrists",
        "Elbows pinned",
        "No swing",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Agarre neutro, codos junto al cuerpo.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Pegada neutra, cotovelos ao lado do corpo.",
      "EN": "Neutral grip, elbows by your sides.",
      "ES": "Agarre neutro, codos junto al cuerpo."
    },
    "mistake": {
      "PT": "Girar punhos ou usar impulso",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "arms_biceps_ez_bar_curl_ez_bar_barbell_gym_beginner": {
    "slug": "rosca-barra-ez",
    "status": "image-approved",
    "imageSlug": "rosca-barra-ez",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Suba a barra sem inclinar o corpo.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Elbows pinned",
        "Wrists neutral",
        "Torso still",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Sube la barra sin inclinar el cuerpo.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Suba a barra sem inclinar o corpo.",
      "EN": "Lift the bar without leaning back.",
      "ES": "Sube la barra sin inclinar el cuerpo."
    },
    "mistake": {
      "PT": "Inclinar para trás no topo",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "arms_biceps_concentration_curl_seated_dumbbell_home_gym_beginner": {
    "slug": "rosca-concentrada",
    "status": "image-approved",
    "imageSlug": "rosca-concentrada",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Cotovelo apoiado, só o antebraço se move.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Upper arm fixed",
        "Torso still",
        "Full control",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Codo apoyado, solo se mueve el antebrazo.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Cotovelo apoiado, só o antebraço se move.",
      "EN": "Elbow supported, only the forearm moves.",
      "ES": "Codo apoyado, solo se mueve el antebrazo."
    },
    "mistake": {
      "PT": "Mover o cotovelo ou ajudar com ombro",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "arms_triceps_triceps_pushdown_rope_cable_gym_beginner": {
    "slug": "triceps-corda-polia",
    "status": "image-approved",
    "imageSlug": "triceps-corda-polia",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Cotovelos quietos, empurre a corda para baixo.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Elbows pinned",
        "Shoulders down",
        "Wrists neutral",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Codos quietos, empuja la cuerda hacia abajo.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Cotovelos quietos, empurre a corda para baixo.",
      "EN": "Elbows still, push the rope down.",
      "ES": "Codos quietos, empuja la cuerda hacia abajo."
    },
    "mistake": {
      "PT": "Mover cotovelos ou inclinar tronco",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "arms_triceps_triceps_pushdown_straight_bar_cable_gym_beginner": {
    "slug": "triceps-barra-reta-polia",
    "status": "image-approved",
    "imageSlug": "triceps-barra-reta-polia",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Empurre a barra para baixo sem mover os cotovelos.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Elbows pinned",
        "Chest tall",
        "Controlled return",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Empuja la barra hacia abajo sin mover los codos.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Empurre a barra para baixo sem mover os cotovelos.",
      "EN": "Push the bar down without moving your elbows.",
      "ES": "Empuja la barra hacia abajo sin mover los codos."
    },
    "mistake": {
      "PT": "Abrir cotovelos ou usar peso do corpo",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "arms_triceps_overhead_triceps_extension_dumbbell_dumbbell_home_gym_beginner": {
    "slug": "triceps-frances-halter",
    "status": "image-approved",
    "imageSlug": "triceps-frances-halter",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Cotovelos para frente, desça atrás da cabeça.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Elbows narrow",
        "Ribs down",
        "Upper arms still",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Codos al frente, baja detrás de la cabeza.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Cotovelos para frente, desça atrás da cabeça.",
      "EN": "Elbows forward, lower behind your head.",
      "ES": "Codos al frente, baja detrás de la cabeza."
    },
    "mistake": {
      "PT": "Abrir cotovelos ou arquear lombar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "core_core_plank_forearm_bodyweight_home_gym_beginner": {
    "slug": "prancha-antebraco",
    "status": "image-approved",
    "imageSlug": "prancha-antebraco",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Corpo firme em linha reta, respire com calma.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Glutes squeezed",
        "Neck neutral",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Cuerpo firme en línea recta, respira con calma.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Corpo firme em linha reta, respire com calma.",
      "EN": "Body firm in a straight line, breathe calmly.",
      "ES": "Cuerpo firme en línea recta, respira con calma."
    },
    "mistake": {
      "PT": "Quadril cair ou subir demais",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "core_obliques_side_plank_standard_bodyweight_home_gym_beginner": {
    "slug": "prancha-lateral",
    "status": "image-approved",
    "imageSlug": "prancha-lateral",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Quadril alto, corpo em linha reta.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Hips stacked",
        "Shoulder over elbow",
        "Neck neutral",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Cadera alta, cuerpo en línea recta.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Quadril alto, corpo em linha reta.",
      "EN": "Hips high, body in a straight line.",
      "ES": "Cadera alta, cuerpo en línea recta."
    },
    "mistake": {
      "PT": "Quadril cair ou girar tronco",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "core_abs_crunch_basic_bodyweight_home_beginner": {
    "slug": "abdominal-curto-crunch",
    "status": "instructions-review",
        "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Suba as omoplatas sem puxar o pescoço.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Lower back stays down",
        "Chin tucked slightly",
        "Slow return",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Levanta los omóplatos sin tirar del cuello.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Suba as omoplatas sem puxar o pescoço.",
      "EN": "Lift your shoulder blades without pulling your neck.",
      "ES": "Levanta los omóplatos sin tirar del cuello."
    },
    "mistake": {
      "PT": "Puxar o pescoço com as mãos",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Elíptica — Estándar": {
    "slug": "eliptico",
    "status": "image-approved",
    "imageSlug": "eliptico",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Postura alta, ritmo constante e confortável.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Upright torso",
        "Whole foot contact",
        "Relaxed shoulders",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Postura alta, ritmo constante y cómodo.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Postura alta, ritmo constante e confortável.",
      "EN": "Tall posture, steady comfortable pace.",
      "ES": "Postura alta, ritmo constante y cómodo."
    },
    "mistake": {
      "PT": "Inclinar sobre o console ou empurrar só com pontas dos pés",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Bicicleta Estática — Spinning": {
    "slug": "bicicleta-ergometrica",
    "status": "image-approved",
    "imageSlug": "bicicleta-ergometrica",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Pedale suave, joelhos alinhados com os pés.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Knee tracks over foot",
        "Hips stable",
        "Relaxed shoulders",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Pedalea suave, rodillas alineadas con los pies.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Pedale suave, joelhos alinhados com os pés.",
      "EN": "Pedal smoothly, knees aligned with feet.",
      "ES": "Pedalea suave, rodillas alineadas con los pies."
    },
    "mistake": {
      "PT": "Joelhos caírem para dentro ou quadril balançar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "preset_m1_goblet_squat": {
    "slug": "agachamento-goblet",
    "status": "image-approved",
    "imageSlug": "agachamento-goblet",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Halter no peito, empurre o chão para subir.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Elbows inside knees",
        "Whole foot grounded",
        "Chest tall",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Peso en el pecho, empuja el suelo para subir.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Halter no peito, empurre o chão para subir.",
      "EN": "Weight at chest, push the floor away to stand.",
      "ES": "Peso en el pecho, empuja el suelo para subir."
    },
    "mistake": {
      "PT": "Calcanhares levantarem ou tronco cair",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Peso muerto rumano — Mancuernas": {
    "slug": "terra-romeno-halteres",
    "status": "image-approved",
    "imageSlug": "terra-romeno-halteres",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Quadril para trás, halteres perto das pernas.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Hips back",
        "Lats tight",
        "Neutral spine",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Cadera atrás, mancuernas cerca de las piernas.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Quadril para trás, halteres perto das pernas.",
      "EN": "Hips back, dumbbells close to your legs.",
      "ES": "Cadera atrás, mancuernas cerca de las piernas."
    },
    "mistake": {
      "PT": "Arredondar costas ou transformar em agachamento",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "back_mid_back_seated_cable_row_neutral_grip_cable_gym_beginner": {
    "slug": "remada-baixa-neutra",
    "status": "image-approved",
    "imageSlug": "remada-baixa-neutra",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Puxe para as costelas, peito alto.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Neutral spine",
        "Shoulders down",
        "No swing",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Tira hacia las costillas, pecho alto.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Puxe para as costelas, peito alto.",
      "EN": "Pull to your ribs, chest tall.",
      "ES": "Tira hacia las costillas, pecho alto."
    },
    "mistake": {
      "PT": "Usar impulso ou encolher ombros",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "back_lats_lat_pulldown_neutral_grip_machine_cable_gym_beginner": {
    "slug": "puxada-frente-neutra",
    "status": "image-approved",
    "imageSlug": "puxada-frente-neutra",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Cotovelos para baixo, barra no peito alto.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Chest tall",
        "Shoulders down",
        "No swinging",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Codos hacia abajo, agarre al pecho alto.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Cotovelos para baixo, barra no peito alto.",
      "EN": "Elbows down, handle to upper chest.",
      "ES": "Codos hacia abajo, agarre al pecho alto."
    },
    "mistake": {
      "PT": "Balançar tronco ou puxar até barriga",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "back_upper_back_face_pull_rope_to_forehead_cable_gym_beginner": {
    "slug": "face-pull",
    "status": "image-approved",
    "imageSlug": "face-pull",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Puxe para a testa, cotovelos altos.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Elbows high",
        "Neck neutral",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Tira hacia la frente, codos altos.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Puxe para a testa, cotovelos altos.",
      "EN": "Pull to your forehead, elbows high.",
      "ES": "Tira hacia la frente, codos altos."
    },
    "mistake": {
      "PT": "Puxar para peito ou arquear lombar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "shoulders_side_delts_lateral_raise_dumbbells_dumbbell_home_gym_beginner": {
    "slug": "elevacao-lateral-halteres",
    "status": "image-approved",
    "imageSlug": "elevacao-lateral-halteres",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Eleve até ombro, desça devagar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Lead with elbows",
        "Shoulders down",
        "No swing",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Eleva hasta el hombro, baja despacio.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Eleve até ombro, desça devagar.",
      "EN": "Raise to shoulder height, lower slowly.",
      "ES": "Eleva hasta el hombro, baja despacio."
    },
    "mistake": {
      "PT": "Subir acima ombro ou balançar corpo",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "shoulders_delts_machine_shoulder_press_machine_machine_gym_beginner": {
    "slug": "desenvolvimento-maquina",
    "status": "image-approved",
    "imageSlug": "desenvolvimento-maquina",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Empurre para cima com costas apoiadas.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Wrists straight",
        "Controlled return",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Empuja hacia arriba con la espalda apoyada.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Empurre para cima com costas apoiadas.",
      "EN": "Press up with your back supported.",
      "ES": "Empuja hacia arriba con la espalda apoyada."
    },
    "mistake": {
      "PT": "Arquear lombar ou bater pesos",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "core_core_stability_dead_bug_basic_bodyweight_home_beginner": {
    "slug": "dead-bug",
    "status": "image-approved",
    "imageSlug": "dead-bug",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Costas coladas no chão, mova devagar.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Pelvis still",
        "Slow exhale",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Espalda pegada al suelo, muévete despacio.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Costas coladas no chão, mova devagar.",
      "EN": "Back pressed to the floor, move slowly.",
      "ES": "Espalda pegada al suelo, muévete despacio."
    },
    "mistake": {
      "PT": "Lombar sair do chão",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "core_core_stability_bird_dog_basic_bodyweight_home_beginner": {
    "slug": "bird-dog",
    "status": "image-approved",
    "imageSlug": "bird-dog",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Braço e perna longos, quadril quieto.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Neutral spine",
        "Hips level",
        "Neck neutral",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Brazo y pierna largos, cadera quieta.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Braço e perna longos, quadril quieto.",
      "EN": "Arm and leg long, hips quiet.",
      "ES": "Brazo y pierna largos, cadera quieta."
    },
    "mistake": {
      "PT": "Girar quadril ou arquear lombar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Zancada estática — Peso corporal": {
    "slug": "afundo-estatico",
    "status": "image-approved",
    "imageSlug": "afundo-estatico",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Desça reto, empurre pelo pé da frente.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Front foot grounded",
        "Hips square",
        "Torso tall",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Baja recto, empuja con el pie delantero.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Desça reto, empurre pelo pé da frente.",
      "EN": "Lower straight down, push through the front foot.",
      "ES": "Baja recto, empuja con el pie delantero."
    },
    "mistake": {
      "PT": "Passo curto e joelho cair dentro",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "Subida al banco (step-up) — Box/bench": {
    "slug": "step-up-baixo",
    "status": "image-approved",
    "imageSlug": "step-up-baixo",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Pé inteiro na caixa, suba pela perna de cima.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Whole foot on box",
        "Knee tracks over toes",
        "Slow lowering",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Pie entero en la caja, sube con la pierna de arriba.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Pé inteiro na caixa, suba pela perna de cima.",
      "EN": "Whole foot on the box, drive through the top leg.",
      "ES": "Pie entero en la caja, sube con la pierna de arriba."
    },
    "mistake": {
      "PT": "Empurrar com perna de baixo ou joelho cair dentro",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "back_back_resistance_band_row_standing_seated_band_home_beginner": {
    "slug": "remada-elastico",
    "status": "instructions-review",
        "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Cotovelos para trás, aperte as costas.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Chest tall",
        "Shoulders down",
        "Ribs firm",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Codos atrás, aprieta la espalda.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Cotovelos para trás, aperte as costas.",
      "EN": "Elbows back, squeeze your back.",
      "ES": "Codos atrás, aprieta la espalda."
    },
    "mistake": {
      "PT": "Encolher ombros ou inclinar tronco",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "preset_w1_cat_cow": {
    "slug": "gato-vaca",
    "status": "image-approved",
    "imageSlug": "gato-vaca",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Mova a coluna devagar, respirando.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Wrists under shoulders",
        "Slow controlled spine movement",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Mueve la columna despacio, respirando.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Mova a coluna devagar, respirando.",
      "EN": "Move your spine slowly, breathing.",
      "ES": "Mueve la columna despacio, respirando."
    },
    "mistake": {
      "PT": "Forçar amplitude ou prender respiração",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "preset_w2_glute_bridge": {
    "slug": "ponte-gluteo-aquecimento",
    "status": "image-approved",
    "imageSlug": "ponte-gluteo-aquecimento",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Suba suave e aperte os glúteos.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Ribs down",
        "Knees forward",
        "Gentle range",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Sube suave y aprieta los glúteos.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Suba suave e aperte os glúteos.",
      "EN": "Lift gently and squeeze your glutes.",
      "ES": "Sube suave y aprieta los glúteos."
    },
    "mistake": {
      "PT": "Empurrar com lombar",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  },
  "preset_c1_child_s_pose": {
    "slug": "postura-crianca",
    "status": "image-approved",
    "imageSlug": "postura-crianca",
    "frames": {
      "PT": [
        "Início",
        "Movimento",
        "Ponto principal",
        "Retorno"
      ],
      "EN": [
        "Start",
        "Move",
        "Key position",
        "Return"
      ],
      "ES": [
        "Inicio",
        "Movimiento",
        "Posición clave",
        "Regreso"
      ]
    },
    "steps": {
      "PT": [
        "Prepare a posição inicial com carga leve e corpo firme.",
        "Relaxe para trás e respire com calma.",
        "Execute devagar, sem prender a respiração.",
        "Volte controlando e repita com a mesma técnica."
      ],
      "EN": [
        "Comfortable range",
        "Relaxed neck",
        "Slow breathing",
        "Return under control and repeat with the same technique."
      ],
      "ES": [
        "Prepara la posición inicial con carga ligera y el cuerpo firme.",
        "Relájate hacia atrás y respira con calma.",
        "Ejecuta despacio, sin aguantar la respiración.",
        "Regresa con control y repite con la misma técnica."
      ]
    },
    "cue": {
      "PT": "Relaxe para trás e respire com calma.",
      "EN": "Relax back and breathe calmly.",
      "ES": "Relájate hacia atrás y respira con calma."
    },
    "mistake": {
      "PT": "Forçar joelhos ou ombros",
      "EN": "Avoid rushing or losing control of the movement.",
      "ES": "Evita apresurarte o perder el control del movimiento."
    },
    "promptStatus": "week2-branding-qa-2026-12-29"
  }
};

export const getWeek2ExerciseGuide = (exerciseId?: string) =>
  exerciseId ? WEEK2_EXERCISE_GUIDES[exerciseId] : undefined;
