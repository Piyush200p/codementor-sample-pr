import { formatDate2 } from "./date.ts";

type Delivery = { id: string; slotId: string };

export interface Database {
  query<T>(sql: string, params: string[]): Promise<T[]>;
}

export async function rescheduleDeliveries(db: Database, customerId: string, newDate: string) {
  const deliveries = await db.query<Delivery>(
    'SELECT id, slot_id AS "slotId" FROM deliveries WHERE customer_id = $1',
    [customerId],
  );
  const updated: Array<{ id: string; date: string }> = [];

  for (const d of deliveries) {
    const slots = await db.query<{ available: boolean }>(
      "SELECT available FROM delivery_slots WHERE slot_id = $1 AND date = $2",
      [d.slotId, newDate],
    );

    if (slots[0]?.available) {
      await db.query("UPDATE deliveries SET scheduled_date = $1 WHERE id = $2", [newDate, d.id]);
      updated.push({ id: d.slotId, date: formatDate2(new Date(newDate)) });
    }
  }

  return { status: 200, updated };
}
