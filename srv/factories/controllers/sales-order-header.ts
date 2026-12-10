import { SalesOrderHeaderController } from "@/srv/controllers/sales-order-header/implementation.js";
import type { ISalesOrderHeaderController } from "@/srv/controllers/sales-order-header/protocols.js";
import { salesOrderHeaderService } from "../services/sales-order-header.js";

const makeSalesOrderHeaderController = (): ISalesOrderHeaderController => {
  return new SalesOrderHeaderController(salesOrderHeaderService);
};

export const salesOrderHeaderController = makeSalesOrderHeaderController();
