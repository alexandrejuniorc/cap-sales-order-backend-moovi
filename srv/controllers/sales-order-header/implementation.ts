import { type SalesOrderHeader } from "#cds-models/sales";
import { type BeforeCreateValidationResult } from "@/srv/services/sales-order-header/protocols.js";
import { type ISalesOrderHeaderController } from "./protocols.js";

export class SalesOrderHeaderController implements ISalesOrderHeaderController {
  constructor(private readonly salesOrderHeaderService: ISalesOrderHeaderController) {}

  public async beforeCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null> {
    return await this.salesOrderHeaderService.beforeCreate(data);
  }

  public async afterCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null> {
    return await this.salesOrderHeaderService.afterCreate(data);
  }
}
