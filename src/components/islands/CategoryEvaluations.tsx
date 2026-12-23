import type {
  CategoryEvaluation,
  CategoryOutcome,
  FilterOutcome,
} from "../../lib/types";

interface CategoryEvaluationsProps {
  evaluations: CategoryEvaluation[];
}

const OUTCOME_META: Record<
  CategoryOutcome,
  { label: string; badgeClass: string }
> = {
  selected: {
    label: "Selected",
    badgeClass: "border-status-emerald/40 bg-tint-emerald text-status-emerald",
  },
  quota_exhausted: {
    label: "Quota exhausted",
    badgeClass: "border-accent-gold/45 bg-tint-gold text-accent-gold",
  },
  no_candidates: {
    label: "No candidates",
    badgeClass: "border-border-strong bg-surface-raised text-ink-secondary",
  },
  not_evaluated: {
    label: "Not evaluated",
    badgeClass: "border-border bg-canvas text-ink-muted",
  },
};

const FILTER_OUTCOME_META: Record<
  FilterOutcome,
  { label: string; badgeClass: string }
> = {
  selected: {
    label: "Selected",
    badgeClass: "border-status-emerald/35 bg-tint-emerald text-status-emerald",
  },
  no_candidates: {
    label: "No candidates",
    badgeClass: "border-border-strong bg-surface-raised text-ink-secondary",
  },
  not_evaluated: {
    label: "Not evaluated",
    badgeClass: "border-border bg-surface text-ink-muted",
  },
};

function formatHours(value: number): string {
  return Number.isInteger(value) ? `${value}h` : `${value.toFixed(1)}h`;
}

export default function CategoryEvaluations({
  evaluations,
}: CategoryEvaluationsProps) {
  if (evaluations.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="decision-transparency-heading"
      class="border-t border-accent-gold/30 pt-6"
    >
      <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="decision-transparency-heading"
          class="font-display text-lg font-semibold text-ink"
        >
          How this was chosen
        </h2>
        <p class="text-xs text-ink-muted">
          Categories and filters evaluated in strict priority order
        </p>
      </div>

      <ol class="space-y-3">
        {evaluations.map((cat, index) => {
          const meta = OUTCOME_META[cat.outcome];
          const hasQuota = cat.max_capacity_percent !== null;
          const consumedHours = cat.consumed_hours;
          const limitHours = cat.limit_hours;
          const hasConsumption =
            hasQuota && consumedHours !== null && limitHours !== null;
          const rawRatio =
            hasConsumption &&
            consumedHours !== null &&
            limitHours !== null &&
            limitHours > 0
              ? (consumedHours / limitHours) * 100
              : cat.is_exhausted
                ? 100
                : 0;
          const barWidth = Math.max(0, Math.min(100, rawRatio));

          return (
            <li
              key={cat.category_id}
              class="rounded-xl border border-border bg-surface p-4"
            >
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <span class="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full border border-border-strong bg-canvas px-1.5 font-mono text-[11px] text-ink-muted">
                    P{cat.priority ?? index + 1}
                  </span>
                  <div>
                    <p class="text-sm font-medium text-ink">
                      {cat.category_name}
                    </p>
                    <p class="font-mono text-[11px] text-ink-muted">
                      {hasQuota
                        ? `Cap: ${cat.max_capacity_percent}% of team capacity`
                        : "Unlimited capacity"}
                    </p>
                  </div>
                </div>

                <span
                  class={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
              </div>

              {hasQuota && (
                <div class="mt-3.5">
                  <div class="mb-1.5 flex items-center justify-between font-mono text-xs">
                    <span class="text-ink-muted">Quota usage</span>
                    {hasConsumption &&
                    cat.consumed_hours !== null &&
                    cat.limit_hours !== null ? (
                      <span
                        class={
                          cat.is_exhausted
                            ? "text-accent-gold"
                            : "text-ink-secondary"
                        }
                      >
                        {formatHours(cat.consumed_hours)} /{" "}
                        {formatHours(cat.limit_hours)}
                      </span>
                    ) : cat.limit_hours !== null ? (
                      <span class="text-ink-muted">
                        Skipped (limit {formatHours(cat.limit_hours)})
                      </span>
                    ) : (
                      <span class="text-ink-muted">—</span>
                    )}
                  </div>

                  <div class="h-2 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      class={`h-full rounded-full transition-all duration-300 ${
                        cat.is_exhausted
                          ? "bg-accent-gold"
                          : hasConsumption
                            ? "bg-accent-cyan"
                            : "bg-border"
                      }`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              )}

              {cat.filters && cat.filters.length > 0 && (
                <div class="mt-3.5 border-t border-border/70 pt-3">
                  <p class="mb-2 text-[11px] font-medium tracking-wider text-ink-muted uppercase">
                    {cat.filters.length === 1
                      ? "Filter"
                      : "Filters (evaluated by priority)"}
                  </p>
                  <ol class="space-y-1.5">
                    {cat.filters.map((filter, filterIdx) => {
                      const filterMeta = filter.outcome
                        ? FILTER_OUTCOME_META[filter.outcome]
                        : null;

                      return (
                        <li
                          key={filter.jira_filter_id}
                          class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/80 bg-canvas/70 px-3 py-1.5"
                        >
                          <div class="flex min-w-0 items-center gap-2">
                            <span class="flex h-5 min-w-5 shrink-0 items-center justify-center rounded border border-border-strong bg-surface px-1 font-mono text-[10px] text-ink-muted">
                              P{filter.priority ?? filterIdx + 1}
                            </span>
                            <a
                              href={filter.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              class="inline-flex min-w-0 items-center gap-1.5 text-xs text-ink-secondary transition-colors hover:text-accent-cyan"
                            >
                              <span class="truncate">{filter.name}</span>
                              <svg
                                class="h-3 w-3 shrink-0 text-ink-muted"
                                viewBox="0 0 20 20"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.75"
                                aria-hidden="true"
                              >
                                <path
                                  d="M11 3h6v6m0-6-9 9M15 11v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                />
                              </svg>
                            </a>
                          </div>

                          {filterMeta && (
                            <span
                              class={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${filterMeta.badgeClass}`}
                            >
                              {filterMeta.label}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
