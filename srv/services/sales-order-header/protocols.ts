import { type SalesOrderHeader } from "#cds-models/sales";
import type { User } from "@sap/cds";

import type { ValidationResult } from "@/srv/@types/index.js";

export interface BeforeCreateValidationResult extends ValidationResult {
  totalAmount?: number;
}

export interface ISalesOrderHeaderService {
  beforeCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null>;
  afterCreate(data: SalesOrderHeader, loggedUser: User): Promise<void>;
}
