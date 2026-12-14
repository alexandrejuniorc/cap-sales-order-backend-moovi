import { type SalesOrderHeader } from "#cds-models/sales";
import type { ValidationResult } from "@/srv/@types/index.js";

export interface BeforeCreateValidationResult extends ValidationResult {
  totalAmount?: number;
}

export interface ISalesOrderHeaderService {
  beforeCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null>;
  afterCreate(data: SalesOrderHeader): Promise<void>;
}
