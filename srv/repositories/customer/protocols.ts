import { type Customer } from "#cds-models/sales";

export interface ICustomerRepository {
  findById(id: string): Promise<Customer | null>;
}
