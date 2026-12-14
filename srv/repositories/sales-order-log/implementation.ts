import cds from "@sap/cds";

import type { SalesOrderLogModel } from "@/srv/models/sales-order-log.js";
import type { ISalesOrderLogRepository } from "./protocols.js";

export class SalesOrderLogRepository implements ISalesOrderLogRepository {
  public async create(data: SalesOrderLogModel[]): Promise<void> {
    const logs = data.map((log) => log.toObject());
    await cds.create("sales.SalesOrderLogs").entries(logs);
  }
}
