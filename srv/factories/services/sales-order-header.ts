import { CustomerRepository } from "@/srv/repositories/customer/implementation.js";
import { ProductRepository } from "@/srv/repositories/product/implementation.js";
import { SalesOrderLogRepository } from "@/srv/repositories/sales-order-log/implementation.js";
import { SalesOrderHeaderService } from "@/srv/services/sales-order-header/implementation.js";
import { type ISalesOrderHeaderService } from "@/srv/services/sales-order-header/protocols.js";

const makeSalesOrderHeaderService = (): ISalesOrderHeaderService => {
  const productRepository = new ProductRepository();
  const customerRepository = new CustomerRepository();
  const salesOrderLogRepository = new SalesOrderLogRepository();

  return new SalesOrderHeaderService(productRepository, customerRepository, salesOrderLogRepository);
};

export const salesOrderHeaderService = makeSalesOrderHeaderService();
