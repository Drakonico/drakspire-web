import type { ActiveTask } from "../../lib/types";

interface ActiveTasksBannerProps {
  tasks: ActiveTask[];
}

export default function ActiveTasksBanner({ tasks }: ActiveTasksBannerProps) {
  if (tasks.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="active-wip-heading"
      class="panel-reveal rounded-xl border border-accent-gold/45 bg-tint-gold p-5 sm:p-6"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <svg
            class="h-5 w-5 shrink-0 text-accent-gold"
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
          <h2
            id="active-wip-heading"
            class="font-display text-base font-semibold text-ink"
          >
            You already have {tasks.length}{" "}
            {tasks.length === 1 ? "task" : "tasks"} in progress
          </h2>
        </div>
        <span class="font-mono text-xs text-accent-gold">
          Active WIP across all categories
        </span>
      </div>

      <p class="mt-1.5 text-sm text-ink-secondary">
        Consider wrapping up or handing off open work before starting something
        new.
      </p>

      <ul class="mt-4 divide-y divide-accent-gold/20 rounded-lg border border-accent-gold/25 bg-surface/70">
        {tasks.map((task) => (
          <li
            key={task.key}
            class="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-xs font-medium text-accent-gold">
                  {task.key}
                </span>
                {task.category_name && (
                  <span class="rounded border border-accent-gold/30 bg-canvas/70 px-2 py-0.5 text-[11px] font-medium text-accent-gold">
                    {task.category_name}
                    {task.filter_name && task.filter_name !== task.category_name
                      ? ` → ${task.filter_name}`
                      : ""}
                  </span>
                )}
                <span class="rounded border border-border-strong bg-surface-raised px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                  {task.status}
                </span>
                {task.priority && (
                  <span class="text-xs text-ink-muted">{task.priority}</span>
                )}
              </div>
              <p class="mt-1 truncate text-sm text-ink">{task.summary}</p>
            </div>

            <a
              href={task.url}
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-accent-gold/40 bg-canvas/80 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent-gold hover:text-accent-gold"
            >
              Open in Jira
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
        ))}
      </ul>
    </section>
  );
}
