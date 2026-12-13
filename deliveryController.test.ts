import assert from "node:assert/strict";
import { test } from "node:test";
import { rescheduleDeliveries, type Database } from "./deliveryController.ts";

test("rescheduling returns success", async () => {
  const responses: unknown[][] = [[{ id: "delivery-1", slotId: "slot-1" }], [{ available: true }], []];
  const db: Database = {
    async query<T>() {
      return (responses.shift() ?? []) as T[];
    },
  };

  const result = await rescheduleDeliveries(db, "demo-customer", "2030-05-12");

  assert.equal(result.status, 200);
});
