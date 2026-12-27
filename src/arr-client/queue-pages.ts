import type { ArrHttp } from "./http";

const QUEUE_PAGE_SIZE = 100;
const MAX_QUEUE_PAGES = 50;

type QueuePagePayload =
  | {
      readonly records?: unknown[];
      readonly totalRecords?: number;
    }
  | unknown[];

const extractQueueRecords = (raw: QueuePagePayload): unknown[] =>
  Array.isArray(raw) ? raw : (raw.records ?? []);

const readTotalRecords = (
  raw: QueuePagePayload,
  fallback: number,
): number => {
  if (Array.isArray(raw) || typeof raw.totalRecords !== "number") {
    return fallback;
  }
  return raw.totalRecords;
};

/**
 * Fetches every Radarr/Sonarr queue page. The API defaults to 10 records.
 */
export const fetchAllQueueRecords = async (
  http: ArrHttp,
  query: string,
): Promise<unknown[]> => {
  const records: unknown[] = [];
  for (let page = 1; page <= MAX_QUEUE_PAGES; page += 1) {
    const raw = await http.getJson<QueuePagePayload>(
      `/api/v3/queue?${query}&page=${page}&pageSize=${QUEUE_PAGE_SIZE}`,
    );
    const pageRecords = extractQueueRecords(raw);
    records.push(...pageRecords);
    const totalRecords = readTotalRecords(raw, records.length);
    if (
      pageRecords.length === 0 ||
      records.length >= totalRecords ||
      pageRecords.length < QUEUE_PAGE_SIZE
    ) {
      break;
    }
  }
  return records;
};
