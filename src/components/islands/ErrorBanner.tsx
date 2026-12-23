import { interpolate, type LocaleContent } from "../../data/i18n";
import { getApiBaseUrl } from "../../lib/api";
import type { ApiClientError } from "../../lib/types";

interface ErrorBannerProps {
  content: LocaleContent;
  error: ApiClientError;
  onRetry: () => void;
}

export default function ErrorBanner({
  content,
  error,
  onRetry,
}: ErrorBannerProps) {
  const t = content.errors;
  const title = t.titles[error.code] ?? t.fallbackTitle;
  const jiraMessages = error.details?.jira_messages ?? [];

  let displayMessage = error.message;
  if (error.code === "BACKEND_UNREACHABLE") {
    const origin =
      typeof window !== "undefined" ? window.location.origin : t.thisOrigin;
    displayMessage = interpolate(t.backendUnreachable, {
      baseUrl: getApiBaseUrl(),
      origin,
    });
  } else if (error.code === "HTTP_ERROR" && error.status !== undefined) {
    displayMessage = interpolate(t.httpError, { status: error.status });
  } else if (error.code === "INVALID_RESPONSE") {
    displayMessage = t.invalidResponse;
  }

  return (
    <div
      role="alert"
      class="panel-reveal rounded-xl border border-status-rose/40 bg-tint-rose p-5 sm:p-6"
    >
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex gap-3">
          <svg
            class="mt-0.5 h-5 w-5 shrink-0 text-status-rose"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5" stroke-linecap="round" />
            <circle cx="12" cy="16" r="0.75" fill="currentColor" />
          </svg>
          <div class="space-y-1.5">
            <h2 class="font-display text-base font-semibold text-ink">
              {title}
            </h2>
            <p class="text-sm leading-relaxed text-ink-secondary">
              {displayMessage}
            </p>
            {(error.details?.filter_id || error.details?.filter_name) && (
              <p class="font-mono text-xs text-ink-muted">
                {t.filterLabel}{" "}
                {error.details.filter_name
                  ? `${error.details.filter_name} `
                  : ""}
                {error.details.filter_id ? `(#${error.details.filter_id})` : ""}
              </p>
            )}
            {jiraMessages.length > 0 && (
              <ul class="mt-2 list-disc space-y-1 pl-4 font-mono text-xs text-ink-muted">
                {jiraMessages.map((msg, idx) => (
                  <li key={`${idx}-${msg}`}>{msg}</li>
                ))}
              </ul>
            )}
            <p class="pt-1 font-mono text-[11px] tracking-wide text-ink-muted uppercase">
              {t.codeLabel} {error.code}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          class="inline-flex shrink-0 items-center justify-center rounded-lg border border-status-rose/50 bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-raised"
        >
          {t.tryAgain}
        </button>
      </div>
    </div>
  );
}
