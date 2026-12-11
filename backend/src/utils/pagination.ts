import type { Request } from "express";

export interface PaginationRequest {
  page: number;
  pageSize: number;
}

export interface PaginationMetadata {
  page: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
}

const MAX_PAGE_SIZE = 100;

const parsePositiveInteger = (
  value: unknown,
  fallback: number,
) => {
  if (typeof value !== "string") {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isSafeInteger(parsed) && parsed > 0
    ? parsed
    : fallback;
};

export const hasPaginationQuery = (
  query: Request["query"],
) =>
  query.page !== undefined ||
  query.pageSize !== undefined;

export const parsePaginationRequest = (
  query: Request["query"],
  defaultPageSize: number,
): PaginationRequest => ({
  page: parsePositiveInteger(query.page, 1),
  pageSize: Math.min(
    parsePositiveInteger(query.pageSize, defaultPageSize),
    MAX_PAGE_SIZE,
  ),
});

export const createPaginationMetadata = (
  request: PaginationRequest,
  totalRecords: number,
): PaginationMetadata => {
  const totalPages = Math.ceil(
    totalRecords / request.pageSize,
  );

  return {
    page:
      totalPages === 0
        ? 1
        : Math.min(request.page, totalPages),
    pageSize: request.pageSize,
    totalRecords,
    totalPages,
  };
};
