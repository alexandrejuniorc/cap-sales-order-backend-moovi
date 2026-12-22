import { type SalesOrderHeader, type SalesOrderHeaders } from "#cds-models/sales";
import type { User } from "@sap/cds";
import { type BeforeCreateValidationResult } from "@/srv/services/sales-order-header/protocols.js";

export interface ISalesOrderHeaderController {
  beforeCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null>;
  afterCreate(data: SalesOrderHeaders, user: User): Promise<BeforeCreateValidationResult | null>;
}
