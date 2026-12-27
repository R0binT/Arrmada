import type { ArrHttp } from "../http";
import { fetchAllQueueRecords } from "../queue-pages";

const createHttp = (
  getJson: ArrHttp["getJson"],
): ArrHttp => ({
  getJson,
  postJson: async () => undefined as never,
  putJson: async () => undefined as never,
  deleteJson: async () => undefined as never,
});

describe("fetchAllQueueRecords", () => {
  it("follows every queue page until totalRecords is reached", async () => {
    const getJson = jest.fn(async (path: string) => {
      if (path.includes("page=1")) {
        return {
          records: Array.from({ length: 100 }, (_, index) => ({
            id: index + 1,
          })),
          totalRecords: 101,
        };
      }
      return {
        records: [{ id: 101 }],
        totalRecords: 101,
      };
    });

    const actual = await fetchAllQueueRecords(
      createHttp(getJson as ArrHttp["getJson"]),
      "includeMovie=true",
    );

    expect(getJson).toHaveBeenCalledTimes(2);
    expect(getJson.mock.calls[0]?.[0]).toContain("page=1");
    expect(getJson.mock.calls[0]?.[0]).toContain("pageSize=100");
    expect(actual).toHaveLength(101);
    expect(actual[100]).toEqual({ id: 101 });
  });

  it("stops when a short first page is returned", async () => {
    const getJson = jest.fn(async () => ({
      records: [{ id: 9 }],
      totalRecords: 1,
    }));

    const actual = await fetchAllQueueRecords(
      createHttp(getJson as ArrHttp["getJson"]),
      "includeSeries=true",
    );

    expect(getJson).toHaveBeenCalledTimes(1);
    expect(actual).toEqual([{ id: 9 }]);
  });
});
