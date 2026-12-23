import type { LocaleContent } from "../../data/i18n";
import type { Member } from "../../lib/types";

interface MemberSelectorProps {
  content: LocaleContent;
  members: Member[];
  selectedAccountId: string;
  loadingMembers: boolean;
  loadingRecommendation: boolean;
  onSelect: (accountId: string) => void;
  onRefresh: () => void;
}

export default function MemberSelector({
  content,
  members,
  selectedAccountId,
  loadingMembers,
  loadingRecommendation,
  onSelect,
  onRefresh,
}: MemberSelectorProps) {
  const isBusy = loadingMembers || loadingRecommendation;
  const canRefresh = !isBusy && selectedAccountId.length > 0;

  return (
    <section
      aria-label={content.a11y.engineerSelection}
      class="rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div class="min-w-0 flex-1">
          <label
            htmlFor="engineer-select"
            class="mb-2 block text-xs font-medium tracking-wider text-ink-secondary uppercase"
          >
            {content.selector.label}
          </label>
          <div class="relative">
            <select
              id="engineer-select"
              value={selectedAccountId}
              disabled={loadingMembers || members.length === 0}
              onChange={(e) => onSelect(e.currentTarget.value)}
              class="w-full appearance-none rounded-lg border border-border-strong bg-canvas px-4 py-2.5 pr-10 text-sm text-ink transition-colors hover:border-accent-cyan/60 focus:border-accent-cyan focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingMembers && (
                <option value="">{content.selector.loading}</option>
              )}
              {!loadingMembers && members.length === 0 && (
                <option value="">{content.selector.empty}</option>
              )}
              {!loadingMembers &&
                members.length > 0 &&
                selectedAccountId === "" && (
                  <option value="">{content.selector.placeholder}</option>
                )}
              {members.map((member) => (
                <option key={member.account_id} value={member.account_id}>
                  {member.display_name}
                </option>
              ))}
            </select>
            <svg
              class="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              aria-hidden="true"
            >
              <path
                d="M6 8l4 4 4-4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={!canRefresh}
          class="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-cyan px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-accent-cyan-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            class={`h-4 w-4 ${loadingRecommendation ? "animate-spin" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path
              d="M21 12a9 9 0 1 1-2.64-6.36"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M21 3v6h-6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          {loadingRecommendation
            ? content.selector.refreshing
            : content.selector.refresh}
        </button>
      </div>
    </section>
  );
}
