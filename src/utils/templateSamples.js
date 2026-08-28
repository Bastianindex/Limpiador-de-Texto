/**
 * Realistic Sample Template for INACAP / Institutional Word Documents
 * with Roman numerals, decimal subsections, cover page, and messy AI markdown
 */

export const INACAP_SAMPLE_METADATA = {
  tipoInforme: 'FORMULACIÓN DEL PROYECTO DE TÍTULO',
  tituloProyecto: 'Sistema Inteligente de Monitoreo IoT para Redes de Distribución Eléctrica',
  asignatura: 'Proyecto de Título – TIHI84',
  seccion: '004D',
  academico: 'Prof. Carlos Morales Gómez',
  integrantes: 'Matías Silva, Andrea Rojas, Diego Valenzuela',
  fechaEntrega: '28 de Agosto de 2026'
};

export const INACAP_SAMPLE_SECTIONS = [
  {
    numbering: 'I.',
    title: 'Introducción',
    fullHeading: 'I. Introducción',
    level: 1,
    instruction: 'Presentación de la temática desarrollada en el informe con la formulación del proyecto. En una página, incluir información de manera resumida con respecto a lo que se abordará.',
    filledContent: 'El presente proyecto de título aborda la problemática de monitoreo y gestión en tiempo real de redes de distribución eléctrica mediante el diseño e implementación de una plataforma IoT y análisis de datos en la nube. A través de este sistema se busca minimizar pérdidas operativas y reducir el tiempo de respuesta ante fallas críticas en la red.'
  },
  {
    id: 'sec_2',
    numbering: 'II.',
    title: 'Identificación del Problema',
    fullHeading: 'II. Identificación del Problema',
    level: 1,
    instruction: 'Identificación y contextualización de la problemática en la organización.',
    filledContent: ''
  },
  {
    id: 'sec_3',
    numbering: '2.1',
    title: 'Actualización y justificación del problema',
    fullHeading: '2.1 Actualización y justificación del problema',
    level: 2,
    instruction: 'Descripción general del contexto operacional y justificación.',
    filledContent: ''
  },
  {
    id: 'sec_4',
    numbering: '2.1.1',
    title: 'Descripción de la organización',
    fullHeading: '2.1.1 Descripción de la organización.',
    level: 3,
    instruction: 'Antecedentes y diagnóstico de la organización evaluada.',
    filledContent: ''
  },
  {
    id: 'sec_5',
    numbering: '2.1.1.1',
    title: 'Antecedentes de la Organización',
    fullHeading: '2.1.1.1 Antecedentes de la Organización.',
    level: 4,
    instruction: 'Historia, rubro y misión de la empresa.',
    filledContent: 'ElectroSur S.A. es una empresa líder en distribución de energía con más de 25 años de presencia regional, abasteciendo a más de 180.000 clientes residenciales e industriales.'
  },
  {
    id: 'sec_6',
    numbering: '2.1.1.2',
    title: 'Diagnóstico de la situación actual',
    fullHeading: '2.1.1.2 Diagnóstico de la situación actual.',
    level: 4,
    instruction: 'Evaluación del estado actual de los sistemas tecnológicos y procesos.',
    filledContent: 'Actualmente, el 65% de los puntos de interconexión carecen de telemetría en tiempo real, lo que obliga a despachar cuadrillas manuales ante cortes, incrementando los tiempos de reposición (SAIDI).'
  },
  {
    id: 'sec_7',
    numbering: 'III.',
    title: 'Levantamiento de Requerimientos',
    fullHeading: 'III. Levantamiento de Requerimientos.',
    level: 1,
    instruction: '3.1 Determinación de los instrumentos a utilizar. 3.2 Detalle de los requerimientos.',
    filledContent: 'Se realizaron entrevistas con los jefes de operaciones y encuestas técnicas a los ingenieros de terreno para levantar los requisitos funcionales y no funcionales de la arquitectura IoT.'
  },
  {
    id: 'sec_8',
    numbering: 'IV.',
    title: 'Marco Teórico',
    fullHeading: 'IV. Marco Teórico.',
    level: 1,
    instruction: '4.1 Investigación Bibliográfica.',
    filledContent: 'Revisión exhaustiva de protocolos MQTT, estándares IEC 61850 para automatización de subestaciones y arquitecturas de microservicios resilientes.'
  },
  {
    id: 'sec_9',
    numbering: 'V.',
    title: 'Objetivos del Proyecto',
    fullHeading: 'V. Objetivos del Proyecto.',
    level: 1,
    instruction: '5.1 Solución tecnológica. 5.2 Impacto de la solución. 5.3 Objetivos del proyecto.',
    filledContent: ''
  },
  {
    id: 'sec_10',
    numbering: '5.3.1',
    title: 'Objetivo General',
    fullHeading: '5.3.1 Objetivo General.',
    level: 3,
    instruction: 'Definición del objetivo general del proyecto.',
    filledContent: 'Desarrollar e implementar un sistema integral de telemetría y monitoreo IoT para la detección proactiva de anomalías en redes de distribución eléctrica de media tensión.'
  },
  {
    id: 'sec_11',
    numbering: 'VI.',
    title: 'Metodología de Trabajo',
    fullHeading: 'VI. Metodología de Trabajo',
    level: 1,
    instruction: '6.1 Metodología de Desarrollo de la solución. 6.2 Duración y cronograma.',
    filledContent: 'Se aplicará el marco de trabajo ágil Scrum organizado en 5 sprints de dos semanas, con validaciones continuas junto al equipo de operaciones de la empresa.'
  }
];

export const SAMPLE_AI_MARKDOWN = `// [Respuesta generada por ChatGPT para la plantilla de Título]
\`\`\`markdown
[AI Output - Propuesta INACAP]

# I. Introducción
El presente proyecto de título aborda la problemática de **monitoreo y gestión en tiempo real** de redes de distribución eléctrica mediante el diseño e implementación de una plataforma IoT y análisis de datos en la nube. A través de este sistema se busca minimizar pérdidas operativas y reducir el tiempo de respuesta ante fallas críticas en la red. // Nota del redactor: validar citas IEEE.

# 2.1.1.1 Antecedentes de la Organización
ElectroSur S.A. es una empresa líder en **distribución de energía** con más de 25 años de presencia regional, abasteciendo a más de **180.000 clientes** residenciales e industriales en la zona sur.

# 2.1.1.2 Diagnóstico de la situación actual
Actualmente, el **65% de los puntos de interconexión** carecen de telemetría en tiempo real, lo que obliga a despachar cuadrillas manuales ante cortes, incrementando los tiempos medios de reposición del servicio.

# III. Levantamiento de Requerimientos
Se realizaron **entrevistas estructuradas** con los jefes de operaciones y talleres técnicos para definir los requerimientos funcionales y de ciberseguridad.

# 5.3.1 Objetivo General
Desarrollar e implementar un **sistema integral de telemetría y monitoreo IoT** para la detección proactiva de anomalías y optimización del mantenimiento preventivo.

# VI. Metodología de Trabajo
Se adoptará la metodología ágil **Scrum** con entregas incrementales cada dos semanas, asegurando una rápida adaptación a los requerimientos técnicos de la red.
\`\`\`
// Fin de la respuesta generada por IA.
`;

export const SAMPLE_BASE_SECTIONS = INACAP_SAMPLE_SECTIONS;
