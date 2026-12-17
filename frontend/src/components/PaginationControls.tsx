import { useTranslation } from "react-i18next";
import type { PaginationMetadata } from "../api/pagination";

interface PaginationControlsProps {
  pagination: PaginationMetadata;
  onPageChange: (page: number) => void;
}

export function PaginationControls({
  pagination,
  onPageChange,
}: PaginationControlsProps) {
  const { t } = useTranslation();
  const { page, pageSize, totalRecords, totalPages } = pagination;
  const firstRecord =
    totalRecords === 0
      ? 0
      : (page - 1) * pageSize + 1;
  const lastRecord = Math.min(
    page * pageSize,
    totalRecords,
  );
  const pageCount = Math.max(totalPages, 1);

  return (
    <nav
      aria-label={t("pagination.label")}
      className="flex flex-col gap-3 px-4 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-muted">
        {t("pagination.showing", {
          first: firstRecord,
          last: lastRecord,
          total: totalRecords,
        })}
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded-lg border border-line px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t("pagination.previous")}
        </button>
        <span className="text-xs text-muted">
          {t("pagination.pageOf", { page, count: pageCount })}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={totalPages === 0 || page >= totalPages}
          className="rounded-lg border border-line px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t("pagination.next")}
        </button>
      </div>
    </nav>
  );
}