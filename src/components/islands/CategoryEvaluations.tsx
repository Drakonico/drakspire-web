import { interpolate, type LocaleContent } from "../../data/i18n";
import type {
  CategoryEvaluation,
  CategoryOutcome,
  FilterOutcome,
  StatusCategory,
} from "../../lib/types";

interface CategoryEvaluationsProps {
  content: LocaleContent;
  evaluations: CategoryEvaluation[];
}

const OUTCOME_BADGE_CLASS: Record<CategoryOutcome, string> = {
  selected: "border-status-emerald/40 bg-tint-emerald text-status-emerald",
  quota_exhausted: "border-accent-gold/45 bg-tint-gold text-accent-gold",
  no_candidates: "border-border-strong bg-surface-raised text-ink-secondary",
  not_evaluated: "border-border bg-canvas text-ink-muted",
};

const FILTER_OUTCOME_BADGE_CLASS: Record<FilterOutcome, string> = {
  selected: "border-status-emerald/35 bg-tint-emerald text-status-emerald",
  no_candidates: "border-border-strong bg-surface-raised text-ink-secondary",
  not_evaluated: "border-border bg-surface text-ink-muted",
};

const QUOTA_STATUS_BADGE_CLASS: Record<StatusCategory, string> = {
  in_progress: "border-accent-blue/50 bg-tint-blue text-accent-cyan",
  done: "border-status-emerald/40 bg-tint-emerald text-status-emerald",
};

function formatHours(value: number): string {
  return Number.isInteger(value) ? `${value}h` : `${value.toFixed(1)}h`;
}

export default function CategoryEvaluations({
  content,
  evaluations,
}: CategoryEvaluationsProps) {
  if (evaluations.length === 0) {
    return null;
  }

  const t = content.evaluations;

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
          {t.heading}
        </h2>
        <p class="text-xs text-ink-muted">{t.subtitle}</p>
      </div>

      <ol class="space-y-3">
        {evaluations.map((cat, index) => {
          const outcomeClass = OUTCOME_BADGE_CLASS[cat.outcome];
          const outcomeLabel = t.outcomes[cat.outcome];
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
                      {hasQuota && cat.max_capacity_percent !== null
                        ? interpolate(t.capLabel, {
                            percent: cat.max_capacity_percent,
                          })
                        : t.unlimited}
                    </p>
                  </div>
                </div>

                <span
                  class={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${outcomeClass}`}
                >
                  {outcomeLabel}
                </span>
              </div>

              {hasQuota && (
                <div class="mt-3.5">
                  <div class="mb-1.5 flex items-center justify-between font-mono text-xs">
                    <span class="text-ink-muted">{t.quotaUsage}</span>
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
                        {interpolate(t.skippedLimit, {
                          limit: formatHours(cat.limit_hours),
                        })}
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

                  {hasConsumption &&
                    cat.quota_issues &&
                    cat.quota_issues.length > 0 &&
                    (() => {
                      const hasAnyTimeSpent = cat.quota_issues.some(
                        (i) => i.time_spent_hours !== null,
                      );
                      const totalTimeSpent = cat.quota_issues.reduce(
                        (sum, i) => sum + (i.time_spent_hours ?? 0),
                        0,
                      );

                      return (
                        <details class="group mt-3">
                          <summary class="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg border border-border/80 bg-canvas/50 px-3 py-2 text-xs text-ink-secondary transition-colors hover:border-border-strong hover:text-ink [&::-webkit-details-marker]:hidden">
                            <span class="inline-flex items-center gap-2 font-medium">
                              <svg
                                class="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-90 motion-reduce:transition-none"
                                viewBox="0 0 20 20"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.75"
                                aria-hidden="true"
                              >
                                <path
                                  d="m7.5 5 5 5-5 5"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                />
                              </svg>
                              {interpolate(
                                cat.quota_issues.length === 1
                                  ? t.breakdownSummarySingular
                                  : t.breakdownSummaryPlural,
                                { count: cat.quota_issues.length },
                              )}
                            </span>
                            {hasAnyTimeSpent && (
                              <span class="font-mono text-[11px] text-ink-muted">
                                {interpolate(t.timeSpentSummary, {
                                  hours: formatHours(totalTimeSpent),
                                })}
                              </span>
                            )}
                          </summary>

                          <div class="mt-2 overflow-x-auto rounded-lg border border-border/80 bg-canvas/70">
                            <table class="w-full min-w-[32rem] border-collapse text-left text-xs">
                              <thead>
                                <tr class="border-b border-border/80 text-[10px] font-medium tracking-wider text-ink-muted uppercase">
                                  <th class="px-3 py-2 font-medium">
                                    {t.colTask}
                                  </th>
                                  <th class="px-3 py-2 font-medium">
                                    {t.colStatus}
                                  </th>
                                  <th class="px-3 py-2 text-right font-medium">
                                    {t.colQuotaUsed}
                                  </th>
                                  <th class="px-3 py-2 text-right font-medium">
                                    {t.colTimeSpent}
                                  </th>
                                </tr>
                              </thead>
                              <tbody class="divide-y divide-border/60">
                                {cat.quota_issues.map((issue) => {
                                  const isOverrun =
                                    issue.time_spent_hours !== null &&
                                    issue.time_spent_hours > issue.quota_hours;

                                  return (
                                    <tr key={issue.key}>
                                      <td class="max-w-[20rem] px-3 py-2 align-top">
                                        <a
                                          href={issue.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          class="group/link inline-flex max-w-full flex-col gap-0.5 text-ink-secondary transition-colors hover:text-accent-cyan"
                                        >
                                          <span class="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-ink group-hover/link:text-accent-cyan">
                                            {issue.key}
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
                                          </span>
                                          <span class="truncate text-xs">
                                            {issue.summary}
                                          </span>
                                        </a>
                                        {issue.filter_name && (
                                          <p class="mt-0.5 truncate text-[10px] text-ink-muted">
                                            {issue.filter_name}
                                          </p>
                                        )}
                                      </td>
                                      <td class="px-3 py-2 align-top whitespace-nowrap">
                                        <span
                                          class={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                                            issue.status_category
                                              ? QUOTA_STATUS_BADGE_CLASS[
                                                  issue.status_category
                                                ]
                                              : "border-border-strong bg-surface text-ink-secondary"
                                          }`}
                                        >
                                          {issue.status || "—"}
                                        </span>
                                      </td>
                                      <td class="px-3 py-2 text-right align-top font-mono whitespace-nowrap text-ink-secondary">
                                        {formatHours(issue.quota_hours)}
                                        {issue.estimate_is_default && (
                                          <span class="ml-1 font-sans text-[10px] text-ink-muted">
                                            {t.defaultTag}
                                          </span>
                                        )}
                                      </td>
                                      <td
                                        class={`px-3 py-2 text-right align-top font-mono whitespace-nowrap ${
                                          isOverrun
                                            ? "text-accent-gold"
                                            : issue.time_spent_hours !== null
                                              ? "text-ink-secondary"
                                              : "text-ink-muted"
                                        }`}
                                      >
                                        {issue.time_spent_hours !== null
                                          ? formatHours(issue.time_spent_hours)
                                          : "—"}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                              <tfoot>
                                <tr class="border-t border-border/80 bg-surface/60 font-mono text-[11px]">
                                  <td
                                    colSpan={2}
                                    class="px-3 py-2 font-sans text-[11px] font-medium text-ink-muted"
                                  >
                                    {t.total}
                                  </td>
                                  <td class="px-3 py-2 text-right text-ink">
                                    {cat.consumed_hours !== null
                                      ? formatHours(cat.consumed_hours)
                                      : "—"}
                                  </td>
                                  <td class="px-3 py-2 text-right text-ink">
                                    {hasAnyTimeSpent
                                      ? formatHours(totalTimeSpent)
                                      : "—"}
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </details>
                      );
                    })()}
                </div>
              )}

              {cat.filters && cat.filters.length > 0 && (
                <div class="mt-3.5 border-t border-border/70 pt-3">
                  <p class="mb-2 text-[11px] font-medium tracking-wider text-ink-muted uppercase">
                    {cat.filters.length === 1
                      ? t.filterLabelSingular
                      : t.filterLabelPlural}
                  </p>
                  <ol class="space-y-1.5">
                    {cat.filters.map((filter, filterIdx) => {
                      const filterBadgeClass = filter.outcome
                        ? FILTER_OUTCOME_BADGE_CLASS[filter.outcome]
                        : null;
                      const filterLabel = filter.outcome
                        ? t.filterOutcomes[filter.outcome]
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

                          {filterBadgeClass && filterLabel && (
                            <span
                              class={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${filterBadgeClass}`}
                            >
                              {filterLabel}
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
