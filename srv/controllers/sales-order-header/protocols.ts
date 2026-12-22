import { type SalesOrderHeader } from "#cds-models/sales";
import { type BeforeCreateValidationResult } from "@/srv/services/sales-order-header/protocols.js";

export interface ISalesOrderHeaderController {
  beforeCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null>;
  afterCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null>;
}
