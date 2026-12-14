import type { SalesOrderLogModel } from "@/srv/models/sales-order-log.js";

export interface ISalesOrderLogRepository {
  create(data: SalesOrderLogModel[]): Promise<void>;
}
