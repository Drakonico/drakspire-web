import type { Recommendation } from "../../lib/types";

interface RecommendationCardProps {
  recommendation: Recommendation;
}

function formatHours(hours: number): string {
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
}

export default function RecommendationCard({
  recommendation,
}: RecommendationCardProps) {
  const isAssignedToUser =
    recommendation.assignment_status === "assigned_to_user";

  return (
    <article
      aria-labelledby="recommended-task-heading"
      class="panel-reveal rounded-xl border border-accent-cyan/40 bg-surface p-6 shadow-[0_0_0_1px_rgb(56_189_248_/_0.08)] sm:p-7"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full border border-accent-cyan/35 bg-tint-cyan px-3 py-1 font-mono text-xs font-medium text-accent-cyan">
            {recommendation.key}
          </span>
          <span
            class={`rounded-full border px-3 py-1 text-xs font-medium ${
              isAssignedToUser
                ? "border-status-emerald/40 bg-tint-emerald text-status-emerald"
                : "border-accent-blue/45 bg-tint-blue text-ink-secondary"
            }`}
          >
            {isAssignedToUser ? "Already assigned to you" : "Unassigned"}
          </span>
          {recommendation.estimate_is_default && (
            <span class="inline-flex items-center gap-1.5 rounded-full border border-accent-gold/45 bg-tint-gold px-3 py-1 text-xs font-medium text-accent-gold">
              <svg
                class="h-3.5 w-3.5 shrink-0"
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
              Needs refinement
            </span>
          )}
        </div>

        <span class="font-mono text-xs tracking-wide text-ink-muted uppercase">
          Recommended next task
        </span>
      </div>

      <h2
        id="recommended-task-heading"
        class="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-[1.65rem]"
      >
        {recommendation.summary}
      </h2>

      <p class="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-secondary">
        <span>{recommendation.category_name}</span>
        <span class="text-ink-muted" aria-hidden="true">
          &rarr;
        </span>
        <span class="text-ink">{recommendation.filter_name}</span>
      </p>

      <dl class="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-4">
        <div>
          <dt class="text-[11px] font-medium tracking-wider text-ink-muted uppercase">
            Estimate
          </dt>
          <dd
            class={`mt-1 flex flex-wrap items-baseline gap-1.5 font-mono text-sm font-medium ${
              recommendation.estimate_is_default
                ? "text-accent-gold"
                : "text-ink"
            }`}
          >
            <span>{formatHours(recommendation.estimate_hours)}</span>
            {recommendation.estimate_is_default && (
              <span class="font-sans text-[11px] font-normal text-accent-gold/90">
                (default)
              </span>
            )}
          </dd>
        </div>

        <div>
          <dt class="text-[11px] font-medium tracking-wider text-ink-muted uppercase">
            Status
          </dt>
          <dd class="mt-1 text-sm text-ink">{recommendation.status || "—"}</dd>
        </div>

        <div>
          <dt class="text-[11px] font-medium tracking-wider text-ink-muted uppercase">
            Priority
          </dt>
          <dd class="mt-1 text-sm text-ink">
            {recommendation.priority || "—"}
          </dd>
        </div>

        <div>
          <dt class="text-[11px] font-medium tracking-wider text-ink-muted uppercase">
            Type
          </dt>
          <dd class="mt-1 text-sm text-ink">
            {recommendation.issue_type || "—"}
          </dd>
        </div>
      </dl>

      {recommendation.estimate_is_default && (
        <div
          role="note"
          class="mt-5 flex items-start gap-2.5 rounded-lg border border-accent-gold/45 bg-tint-gold px-3.5 py-2.5 text-xs text-accent-gold"
        >
          <svg
            class="mt-0.5 h-4 w-4 shrink-0"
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
          <p class="leading-relaxed">
            No original estimate set in Jira (using default{" "}
            <span class="font-mono font-medium">
              {formatHours(recommendation.estimate_hours)}
            </span>
            ). This task has probably not been refined completely &mdash; verify
            scope and estimate before picking it up.
          </p>
        </div>
      )}

      <div class="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
        <p class="text-xs text-ink-muted">
          Picked strictly from the saved Jira filter order.
        </p>

        <a
          href={recommendation.url}
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center justify-center gap-2 rounded-lg bg-accent-cyan px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-accent-cyan-hover"
        >
          Open {recommendation.key} in Jira
          <svg
            class="h-4 w-4"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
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
    </article>
  );
}
