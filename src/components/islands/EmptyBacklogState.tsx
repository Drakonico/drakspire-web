import type { CategoryEvaluation } from "../../lib/types";

interface EmptyBacklogStateProps {
  evaluations: CategoryEvaluation[];
}

export default function EmptyBacklogState({
  evaluations,
}: EmptyBacklogStateProps) {
  const exhaustedCategories = evaluations.filter(
    (item) => item.outcome === "quota_exhausted",
  );

  return (
    <section
      aria-labelledby="empty-backlog-heading"
      class="panel-reveal rounded-xl border border-border-strong bg-surface p-6 sm:p-8"
    >
      <div class="flex items-start gap-3.5">
        <svg
          class="mt-0.5 h-6 w-6 shrink-0 text-ink-muted"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 10h18M9 15h6" stroke-linecap="round" />
        </svg>
        <div class="space-y-2">
          <h2
            id="empty-backlog-heading"
            class="font-display text-xl font-semibold text-ink"
          >
            No eligible tasks found
          </h2>
          <p class="max-w-xl text-sm leading-relaxed text-ink-secondary">
            Every eligible category was checked and no unassigned or
            self-assigned tasks are waiting in the configured ready statuses.
          </p>

          {exhaustedCategories.length > 0 && (
            <div class="mt-3 rounded-lg border border-accent-gold/30 bg-tint-gold p-3.5 text-sm text-ink-secondary">
              <p class="font-medium text-ink">
                Skipped due to exhausted capacity quota:
              </p>
              <ul class="mt-1.5 list-disc space-y-1 pl-5">
                {exhaustedCategories.map((cat) => (
                  <li key={cat.category_id}>
                    <span class="text-ink">{cat.category_name}</span>
                    {cat.consumed_hours !== null &&
                      cat.limit_hours !== null && (
                        <span class="font-mono text-xs text-accent-gold">
                          {" "}
                          ({cat.consumed_hours}h / {cat.limit_hours}h)
                        </span>
                      )}
                  </li>
                ))}
              </ul>
              <p class="mt-2 text-xs text-ink-muted">
                Quota-exhausted categories are never fallen back to when other
                queues are empty.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
