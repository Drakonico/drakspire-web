import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { CONTENT, DEFAULT_LOCALE, type Locale } from "../../data/i18n";
import { fetchMembers, fetchRecommendation } from "../../lib/api";
import { getSavedAccountId, setSavedAccountId } from "../../lib/storage";
import {
  ApiClientError,
  type Member,
  type RecommendationResponse,
} from "../../lib/types";
import ActiveTasksBanner from "./ActiveTasksBanner";
import CategoryEvaluations from "./CategoryEvaluations";
import EmptyBacklogState from "./EmptyBacklogState";
import ErrorBanner from "./ErrorBanner";
import MemberSelector from "./MemberSelector";
import RecommendationCard from "./RecommendationCard";
import UpcomingTasksList from "./UpcomingTasksList";

interface RecommendationWorkspaceProps {
  locale?: Locale;
}

export default function RecommendationWorkspace({
  locale = DEFAULT_LOCALE,
}: RecommendationWorkspaceProps) {
  const content = CONTENT[locale];
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [loadingRecommendation, setLoadingRecommendation] = useState(false);
  const [data, setData] = useState<RecommendationResponse | null>(null);
  const [error, setError] = useState<ApiClientError | null>(null);

  const recAbortRef = useRef<AbortController | null>(null);

  const loadRecommendation = useCallback(
    async (accountId: string) => {
      if (!accountId) {
        setData(null);
        return;
      }

      recAbortRef.current?.abort();
      const controller = new AbortController();
      recAbortRef.current = controller;

      setLoadingRecommendation(true);
      setError(null);

      try {
        const result = await fetchRecommendation(accountId, controller.signal);
        setData(result);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setData(null);
        setError(
          err instanceof ApiClientError
            ? err
            : new ApiClientError(
                "UNKNOWN_ERROR",
                content.workspace.unknownRecommendationError,
              ),
        );
      } finally {
        if (recAbortRef.current === controller) {
          setLoadingRecommendation(false);
        }
      }
    },
    [content.workspace.unknownRecommendationError],
  );

  const loadMembers = useCallback(async () => {
    setLoadingMembers(true);
    setError(null);

    try {
      const response = await fetchMembers();
      setMembers(response.members);

      const saved = getSavedAccountId();
      const matched = saved
        ? response.members.find((m) => m.account_id === saved)
        : undefined;
      const initialId =
        matched?.account_id ?? response.members[0]?.account_id ?? "";

      setSelectedAccountId(initialId);
      if (initialId) {
        setSavedAccountId(initialId);
        void loadRecommendation(initialId);
      } else {
        setData(null);
      }
    } catch (err) {
      setMembers([]);
      setSelectedAccountId("");
      setData(null);
      setError(
        err instanceof ApiClientError
          ? err
          : new ApiClientError(
              "UNKNOWN_ERROR",
              content.workspace.unknownMembersError,
            ),
      );
    } finally {
      setLoadingMembers(false);
    }
  }, [content.workspace.unknownMembersError, loadRecommendation]);

  useEffect(() => {
    void loadMembers();
    return () => {
      recAbortRef.current?.abort();
    };
  }, [loadMembers]);

  const handleSelectMember = (accountId: string) => {
    setSelectedAccountId(accountId);
    setSavedAccountId(accountId);
    void loadRecommendation(accountId);
  };

  const handleRefresh = () => {
    if (selectedAccountId) {
      void loadRecommendation(selectedAccountId);
    } else {
      void loadMembers();
    }
  };

  const handleRetry = () => {
    if (members.length === 0) {
      void loadMembers();
    } else if (selectedAccountId) {
      void loadRecommendation(selectedAccountId);
    }
  };

  return (
    <div class="space-y-6">
      <MemberSelector
        content={content}
        members={members}
        selectedAccountId={selectedAccountId}
        loadingMembers={loadingMembers}
        loadingRecommendation={loadingRecommendation}
        onSelect={handleSelectMember}
        onRefresh={handleRefresh}
      />

      <div aria-live="polite" class="space-y-6">
        {error && (
          <ErrorBanner content={content} error={error} onRetry={handleRetry} />
        )}

        {!error && loadingRecommendation && (
          <div
            role="status"
            class="rounded-xl border border-border bg-surface p-6 sm:p-7"
          >
            <div class="h-4 w-32 animate-pulse rounded bg-surface-raised" />
            <div class="mt-4 h-7 w-3/4 animate-pulse rounded bg-surface-raised" />
            <div class="mt-3 h-4 w-1/2 animate-pulse rounded bg-surface-raised" />
            <p class="mt-5 font-mono text-xs text-ink-muted">
              {content.workspace.evaluating}
            </p>
          </div>
        )}

        {!error && !loadingRecommendation && data && (
          <>
            <ActiveTasksBanner content={content} tasks={data.active_tasks} />

            {data.status === "recommended" && data.recommendation ? (
              <>
                <RecommendationCard
                  content={content}
                  recommendation={data.recommendation}
                />
                <UpcomingTasksList
                  content={content}
                  tasks={data.upcoming_tasks ?? []}
                />
              </>
            ) : (
              <EmptyBacklogState
                content={content}
                evaluations={data.category_evaluations}
              />
            )}

            <CategoryEvaluations
              content={content}
              evaluations={data.category_evaluations}
            />
          </>
        )}

        {!error &&
          !loadingMembers &&
          !loadingRecommendation &&
          !data &&
          members.length === 0 && (
            <div class="rounded-xl border border-border bg-surface p-6 text-sm text-ink-secondary">
              {content.workspace.noMembersBefore}
              <code class="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs text-ink">
                team.jira_group_id
              </code>
              {content.workspace.noMembersMiddle}
              <code class="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs text-ink">
                team.members
              </code>
              {content.workspace.noMembersAfter}
              <code class="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs text-ink">
                config.yaml
              </code>
              {content.workspace.noMembersEnd}
            </div>
          )}
      </div>
    </div>
  );
}
