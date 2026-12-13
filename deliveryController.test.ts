import assert from "node:assert/strict";
import { test } from "node:test";
import { rescheduleDeliveries, type Database } from "./deliveryController.ts";

function mockAvailableDelivery(): Database {
  const responses: unknown[][] = [[{ id: "delivery-1", slotId: "slot-1" }], [{ available: true }], []];
  return {
    async query<T>() {
      return (responses.shift() ?? []) as T[];
    },
  };
}

test("rescheduling returns success", async () => {
  const db = mockAvailableDelivery();
  const result = await rescheduleDeliveries(db, "demo-customer", "2030-05-12");

  assert.equal(result.status, 200);
});

test("the response identifies the delivery that was updated", async () => {
  const result = await rescheduleDeliveries(mockAvailableDelivery(), "demo-customer", "2030-05-12");

  assert.deepEqual(result.updated, [{ id: "delivery-1", date: "2030-05-12" }]);
});

test("a malformed date is rejected before querying the database", async () => {
  const available = mockAvailableDelivery();
  let queries = 0;
  const db: Database = {
    query<T>(sql: string, params: string[]) {
      queries += 1;
      return available.query<T>(sql, params);
    },
  };

  const result = await rescheduleDeliveries(db, "demo-customer", "not-a-date");

  assert.deepEqual({ status: result.status, queries }, { status: 400, queries: 0 });
});
