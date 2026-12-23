import { interpolate, type LocaleContent } from "../../data/i18n";
import type { Recommendation } from "../../lib/types";

interface UpcomingTasksListProps {
  content: LocaleContent;
  tasks: Recommendation[];
}

function formatHours(hours: number): string {
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
}

export default function UpcomingTasksList({
  content,
  tasks,
}: UpcomingTasksListProps) {
  const shown = tasks.slice(0, 5);
  if (shown.length === 0) {
    return null;
  }

  const t = content.upcoming;
  const countLabel = interpolate(
    shown.length === 1 ? t.countSingular : t.countPlural,
    { count: shown.length },
  );

  return (
    <section
      aria-labelledby="upcoming-tasks-heading"
      class="panel-reveal rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="upcoming-tasks-heading"
          class="font-display text-lg font-semibold text-ink"
        >
          {t.heading}
        </h2>
        <p class="text-xs text-ink-muted">{countLabel}</p>
      </div>

      <ol class="divide-y divide-border rounded-lg border border-border bg-canvas/50">
        {shown.map((task, idx) => {
          const isAssignedToUser =
            task.assignment_status === "assigned_to_user";

          return (
            <li
              key={task.key}
              class={`flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
                task.estimate_is_default ? "bg-tint-gold/35" : ""
              }`}
            >
              <div class="flex min-w-0 flex-1 items-start gap-3">
                <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface font-mono text-[11px] font-medium text-ink-muted">
                  #{idx + 2}
                </span>

                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono text-xs font-medium text-accent-cyan">
                      {task.key}
                    </span>
                    <span
                      class={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        isAssignedToUser
                          ? "border-status-emerald/35 bg-tint-emerald text-status-emerald"
                          : "border-accent-blue/40 bg-tint-blue text-ink-secondary"
                      }`}
                    >
                      {isAssignedToUser ? t.assignedToYou : t.unassigned}
                    </span>
                    <span
                      class={`font-mono text-xs ${
                        task.estimate_is_default
                          ? "font-medium text-accent-gold"
                          : "text-ink-secondary"
                      }`}
                    >
                      {formatHours(task.estimate_hours)}
                      {task.estimate_is_default && (
                        <span class="ml-1 font-sans text-[11px] font-normal text-accent-gold/90">
                          {t.defaultTag}
                        </span>
                      )}
                    </span>
                    {task.estimate_is_default && (
                      <span class="inline-flex items-center gap-1 rounded-full border border-accent-gold/45 bg-tint-gold px-2 py-0.5 text-[11px] font-medium text-accent-gold">
                        <svg
                          class="h-3 w-3 shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          aria-hidden="true"
                        >
                          <path
                            d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </svg>
                        {t.needsRefinement}
                      </span>
                    )}
                    {task.status && (
                      <span class="rounded border border-border-strong bg-surface-raised px-2 py-0.5 text-[11px] text-ink-secondary">
                        {task.status}
                      </span>
                    )}
                    {task.priority && (
                      <span class="text-xs text-ink-muted">
                        {task.priority}
                      </span>
                    )}
                  </div>

                  <p class="mt-1 text-sm text-ink">{task.summary}</p>

                  <p class="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-muted">
                    <span>{task.category_name}</span>
                    <span aria-hidden="true">&rarr;</span>
                    <span>{task.filter_name}</span>
                  </p>

                  {task.estimate_is_default && (
                    <p class="mt-1 text-xs text-accent-gold">
                      {t.refinementWarning}
                    </p>
                  )}
                </div>
              </div>

              <a
                href={task.url}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-cyan/60 hover:text-ink sm:self-center"
              >
                {t.open}
                <svg
                  class="h-3.5 w-3.5"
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
            </li>
          );
        })}
      </ol>
    </section>
  );
}
