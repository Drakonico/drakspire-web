import type { CategoryOutcome, FilterOutcome } from "../lib/types";

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export interface LocaleMeta {
  code: string;
  shortLabel: string;
  nativeName: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { code: "en", shortLabel: "EN", nativeName: "English" },
  es: { code: "es", shortLabel: "ES", nativeName: "Español" },
};

export function interpolate(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

export interface LocaleContent {
  meta: {
    title: string;
    description: string;
  };
  a11y: {
    brandHome: string;
    languageSwitcher: string;
    engineerSelection: string;
  };
  header: {
    byDrakland: string;
    readOnlyBadge: string;
  };
  footer: {
    byDrakland: string;
    apiNotice: string;
  };
  page: {
    heading: string;
    lead: string;
  };
  selector: {
    label: string;
    loading: string;
    empty: string;
    placeholder: string;
    refreshing: string;
    refresh: string;
  };
  workspace: {
    evaluating: string;
    noMembersBefore: string;
    noMembersMiddle: string;
    noMembersAfter: string;
    noMembersEnd: string;
    unknownRecommendationError: string;
    unknownMembersError: string;
  };
  activeTasks: {
    headingSingular: string;
    headingPlural: string;
    scopeBadge: string;
    hint: string;
    openInJira: string;
  };
  recommendation: {
    assignedToYou: string;
    unassigned: string;
    needsRefinement: string;
    label: string;
    estimate: string;
    defaultTag: string;
    status: string;
    priority: string;
    type: string;
    refinementNoteBefore: string;
    refinementNoteAfter: string;
    orderFootnote: string;
    openKeyInJira: string;
  };
  upcoming: {
    heading: string;
    countSingular: string;
    countPlural: string;
    assignedToYou: string;
    unassigned: string;
    defaultTag: string;
    needsRefinement: string;
    refinementWarning: string;
    open: string;
  };
  evaluations: {
    heading: string;
    subtitle: string;
    capLabel: string;
    unlimited: string;
    quotaUsage: string;
    skippedLimit: string;
    breakdownSummarySingular: string;
    breakdownSummaryPlural: string;
    timeSpentSummary: string;
    colTask: string;
    colStatus: string;
    colQuotaUsed: string;
    colTimeSpent: string;
    defaultTag: string;
    total: string;
    filterLabelSingular: string;
    filterLabelPlural: string;
    outcomes: Record<CategoryOutcome, string>;
    filterOutcomes: Record<FilterOutcome, string>;
  };
  emptyBacklog: {
    heading: string;
    body: string;
    skippedHeading: string;
    skippedFootnote: string;
  };
  errors: {
    titles: Record<string, string>;
    fallbackTitle: string;
    backendUnreachable: string;
    httpError: string;
    invalidResponse: string;
    thisOrigin: string;
    filterLabel: string;
    codeLabel: string;
    tryAgain: string;
  };
}

export const CONTENT: Record<Locale, LocaleContent> = {
  en: {
    meta: {
      title: "Drakspire — Task Recommendation for Jira | Drakland",
      description:
        "Select your user to get the exact next task recommended from priority-ordered Jira Cloud filters and capacity quotas.",
    },
    a11y: {
      brandHome: "Drakspire home",
      languageSwitcher: "Language switcher",
      engineerSelection: "Engineer selection",
    },
    header: {
      byDrakland: "by Drakland",
      readOnlyBadge: "Read-only Jira",
    },
    footer: {
      byDrakland: "by Drakland",
      apiNotice: "Jira Cloud REST API v3 · No issues are modified",
    },
    page: {
      heading: "What should you pick up next?",
      lead: "Choose your name to see your open work and the single highest-priority task available under the team's active quotas.",
    },
    selector: {
      label: "Engineer",
      loading: "Loading engineers...",
      empty: "No team members available",
      placeholder: "Select your name...",
      refreshing: "Checking Jira...",
      refresh: "Refresh",
    },
    workspace: {
      evaluating: "Evaluating priority categories and quotas in Jira...",
      noMembersBefore: "No engineers were returned by the backend. Configure ",
      noMembersMiddle: " or ",
      noMembersAfter: " in ",
      noMembersEnd: ".",
      unknownRecommendationError: "Could not load the task recommendation.",
      unknownMembersError: "Could not load the list of team members.",
    },
    activeTasks: {
      headingSingular: "You already have {count} task in progress",
      headingPlural: "You already have {count} tasks in progress",
      scopeBadge: "Active WIP across all categories",
      hint: "Consider wrapping up or handing off open work before starting something new.",
      openInJira: "Open in Jira",
    },
    recommendation: {
      assignedToYou: "Already assigned to you",
      unassigned: "Unassigned",
      needsRefinement: "Needs refinement",
      label: "Recommended next task",
      estimate: "Estimate",
      defaultTag: "(default)",
      status: "Status",
      priority: "Priority",
      type: "Type",
      refinementNoteBefore: "No original estimate set in Jira (using default ",
      refinementNoteAfter:
        "). This task has probably not been refined completely — verify scope and estimate before picking it up.",
      orderFootnote: "Picked strictly from the saved Jira filter order.",
      openKeyInJira: "Open {key} in Jira",
    },
    upcoming: {
      heading: "Up next in queue",
      countSingular: "Next {count} task in order right now",
      countPlural: "Next {count} tasks in order right now",
      assignedToYou: "Assigned to you",
      unassigned: "Unassigned",
      defaultTag: "(default)",
      needsRefinement: "Needs refinement",
      refinementWarning:
        "Using default estimate — this task has probably not been refined completely.",
      open: "Open",
    },
    evaluations: {
      heading: "How this was chosen",
      subtitle: "Categories and filters evaluated in strict priority order",
      capLabel: "Cap: {percent}% of team capacity",
      unlimited: "Unlimited capacity",
      quotaUsage: "Quota usage",
      skippedLimit: "Skipped (limit {limit})",
      breakdownSummarySingular: "Quota breakdown ({count} task)",
      breakdownSummaryPlural: "Quota breakdown ({count} tasks)",
      timeSpentSummary: "Time spent: {hours}",
      colTask: "Task",
      colStatus: "Status",
      colQuotaUsed: "Quota used",
      colTimeSpent: "Time spent",
      defaultTag: "(default)",
      total: "Total",
      filterLabelSingular: "Filter",
      filterLabelPlural: "Filters (evaluated by priority)",
      outcomes: {
        selected: "Selected",
        quota_exhausted: "Quota exhausted",
        no_candidates: "No candidates",
        not_evaluated: "Not evaluated",
      },
      filterOutcomes: {
        selected: "Selected",
        no_candidates: "No candidates",
        not_evaluated: "Not evaluated",
      },
    },
    emptyBacklog: {
      heading: "No eligible tasks found",
      body: "Every eligible category was checked and no unassigned or self-assigned tasks are waiting in the configured ready statuses.",
      skippedHeading: "Skipped due to exhausted capacity quota:",
      skippedFootnote:
        "Quota-exhausted categories are never fallen back to when other queues are empty.",
    },
    errors: {
      titles: {
        BACKEND_UNREACHABLE: "Backend unreachable",
        JIRA_AUTH_FAILED: "Jira authentication failed",
        JIRA_FILTER_FORBIDDEN: "Jira filter permission error",
        JIRA_FILTER_NOT_FOUND: "Jira filter not found",
        JIRA_INVALID_QUERY: "Invalid Jira query",
        JIRA_UPSTREAM_ERROR: "Jira Cloud error",
        INVALID_PARAMETER: "Invalid request",
        HTTP_ERROR: "Unexpected server error",
        INVALID_RESPONSE: "Invalid backend response",
      },
      fallbackTitle: "Something went wrong",
      backendUnreachable:
        "Could not reach the recommendation API at {baseUrl}. Make sure the backend server is running and CORS allows {origin}.",
      httpError: "The backend returned HTTP {status}.",
      invalidResponse:
        "The backend returned an empty or invalid JSON response.",
      thisOrigin: "this origin",
      filterLabel: "Filter:",
      codeLabel: "Code:",
      tryAgain: "Try again",
    },
  },
  es: {
    meta: {
      title: "Drakspire — Recomendación de tareas para Jira | Drakland",
      description:
        "Selecciona tu usuario para ver la siguiente tarea recomendada según los filtros de Jira Cloud ordenados por prioridad y las cuotas de capacidad del equipo.",
    },
    a11y: {
      brandHome: "Inicio de Drakspire",
      languageSwitcher: "Selector de idioma",
      engineerSelection: "Selección de ingeniero",
    },
    header: {
      byDrakland: "por Drakland",
      readOnlyBadge: "Jira (solo lectura)",
    },
    footer: {
      byDrakland: "por Drakland",
      apiNotice: "Jira Cloud REST API v3 · No se modifica ninguna tarea",
    },
    page: {
      heading: "¿Qué deberías coger ahora?",
      lead: "Elige tu nombre para ver tus tareas en curso y la de mayor prioridad disponible según las cuotas activas del equipo.",
    },
    selector: {
      label: "Ingeniero",
      loading: "Cargando ingenieros...",
      empty: "No hay miembros del equipo disponibles",
      placeholder: "Selecciona tu nombre...",
      refreshing: "Consultando Jira...",
      refresh: "Actualizar",
    },
    workspace: {
      evaluating: "Evaluando categorías de prioridad y cuotas en Jira...",
      noMembersBefore: "El backend no ha devuelto ningún ingeniero. Configura ",
      noMembersMiddle: " o ",
      noMembersAfter: " en ",
      noMembersEnd: ".",
      unknownRecommendationError:
        "No se ha podido cargar la recomendación de tareas.",
      unknownMembersError:
        "No se ha podido cargar la lista de miembros del equipo.",
    },
    activeTasks: {
      headingSingular: "Ya tienes {count} tarea en curso",
      headingPlural: "Ya tienes {count} tareas en curso",
      scopeBadge: "WIP activo en todas las categorías",
      hint: "Valora cerrar o traspasar tus tareas abiertas antes de empezar una nueva.",
      openInJira: "Abrir en Jira",
    },
    recommendation: {
      assignedToYou: "Ya asignada a ti",
      unassigned: "Sin asignar",
      needsRefinement: "Requiere refinamiento",
      label: "Siguiente tarea recomendada",
      estimate: "Estimación",
      defaultTag: "(por defecto)",
      status: "Estado",
      priority: "Prioridad",
      type: "Tipo",
      refinementNoteBefore:
        "No hay estimación original en Jira (se usa el valor por defecto ",
      refinementNoteAfter:
        "). Es probable que esta tarea aún no esté refinada del todo. Revisa el alcance y la estimación antes de cogerla.",
      orderFootnote:
        "Seleccionada estrictamente según el orden del filtro guardado en Jira.",
      openKeyInJira: "Abrir {key} en Jira",
    },
    upcoming: {
      heading: "Próximas en la cola",
      countSingular: "Siguiente en orden ahora mismo ({count} tarea)",
      countPlural: "Siguientes en orden ahora mismo ({count} tareas)",
      assignedToYou: "Asignada a ti",
      unassigned: "Sin asignar",
      defaultTag: "(por defecto)",
      needsRefinement: "Requiere refinamiento",
      refinementWarning:
        "Usa la estimación por defecto; es probable que aún no esté refinada del todo.",
      open: "Abrir",
    },
    evaluations: {
      heading: "Cómo se ha elegido",
      subtitle: "Categorías y filtros evaluados en estricto orden de prioridad",
      capLabel: "Límite: {percent}% de la capacidad del equipo",
      unlimited: "Capacidad ilimitada",
      quotaUsage: "Uso de cuota",
      skippedLimit: "Omitida (límite {limit})",
      breakdownSummarySingular: "Desglose de cuota ({count} tarea)",
      breakdownSummaryPlural: "Desglose de cuota ({count} tareas)",
      timeSpentSummary: "Tiempo dedicado: {hours}",
      colTask: "Tarea",
      colStatus: "Estado",
      colQuotaUsed: "Cuota usada",
      colTimeSpent: "Tiempo dedicado",
      defaultTag: "(por defecto)",
      total: "Total",
      filterLabelSingular: "Filtro",
      filterLabelPlural: "Filtros (evaluados por prioridad)",
      outcomes: {
        selected: "Seleccionada",
        quota_exhausted: "Cuota agotada",
        no_candidates: "Sin candidatas",
        not_evaluated: "No evaluada",
      },
      filterOutcomes: {
        selected: "Seleccionado",
        no_candidates: "Sin candidatas",
        not_evaluated: "No evaluado",
      },
    },
    emptyBacklog: {
      heading: "No se han encontrado tareas disponibles",
      body: "Se han revisado todas las categorías aplicables y no quedan tareas sin asignar o asignadas a ti en los estados configurados como «listo».",
      skippedHeading: "Omitidas por cuota de capacidad agotada:",
      skippedFootnote:
        "Nunca se recurre a categorías con la cuota agotada aunque el resto de colas estén vacías.",
    },
    errors: {
      titles: {
        BACKEND_UNREACHABLE: "Backend inaccesible",
        JIRA_AUTH_FAILED: "Error de autenticación en Jira",
        JIRA_FILTER_FORBIDDEN: "Error de permisos en el filtro de Jira",
        JIRA_FILTER_NOT_FOUND: "Filtro de Jira no encontrado",
        JIRA_INVALID_QUERY: "Consulta JQL no válida",
        JIRA_UPSTREAM_ERROR: "Error de Jira Cloud",
        INVALID_PARAMETER: "Solicitud no válida",
        HTTP_ERROR: "Error inesperado del servidor",
        INVALID_RESPONSE: "Respuesta no válida del backend",
      },
      fallbackTitle: "Algo ha salido mal",
      backendUnreachable:
        "No se ha podido conectar con la API de recomendaciones en {baseUrl}. Comprueba que el servidor backend esté en marcha y que CORS permita {origin}.",
      httpError: "El backend ha devuelto HTTP {status}.",
      invalidResponse:
        "El backend ha devuelto una respuesta JSON vacía o no válida.",
      thisOrigin: "este origen",
      filterLabel: "Filtro:",
      codeLabel: "Código:",
      tryAgain: "Reintentar",
    },
  },
};
