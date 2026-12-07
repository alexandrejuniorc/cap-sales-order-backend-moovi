import cds from "@sap/cds";

import { type Customer } from "#cds-models/sales";
import { type ICustomerRepository } from "./protocols.js";
import { CustomerModel } from "@/srv/models/customer.js";

export class CustomerRepository implements ICustomerRepository {
  public async findById(id: string): Promise<Customer | null> {
    const CUSTOMER_EXISTS_QUERY = SELECT.one.from("sales.Customers").where({ id });
    const customerExists = await cds.run(CUSTOMER_EXISTS_QUERY);

    if (!customerExists) {
      return null;
    }

    return CustomerModel.create({
      id: customerExists.id as string,
      firstName: customerExists.name as string,
      lastName: customerExists.last_name as string,
      email: customerExists.email as string,
    });
  }
}
