import { CustomerRepository } from "@/srv/repositories/customer/implementation.js";
import { ProductRepository } from "@/srv/repositories/product/implementation.js";
import { SalesOrderHeaderService } from "@/srv/services/sales-order-header/implementation.js";
import { type ISalesOrderHeaderService } from "@/srv/services/sales-order-header/protocols.js";

const makeSalesOrderHeaderService = (): ISalesOrderHeaderService => {
  return new SalesOrderHeaderService(new ProductRepository(), new CustomerRepository());
};

export const salesOrderHeaderService = makeSalesOrderHeaderService();
