import { type SalesOrderHeader } from "#cds-models/sales";
import { SalesOrderHeaderModel } from "@/srv/models/sales-order-header.js";
import { type BeforeCreateValidationResult, type ISalesOrderHeader } from "./protocols.js";
import { SalesOrderItemModel } from "@/srv/models/sales-order-item.js";
import { ProductRepository } from "@/srv/repositories/product/implementation.js";
import type { ProductModel } from "@/srv/models/product.js";
import { CustomerRepository } from "@/srv/repositories/customer/implementation.js";

export class SalesOrderHeaderService implements ISalesOrderHeader {
  constructor(
    private productRepository: ProductRepository,
    private customerRepository: CustomerRepository,
  ) {}

  public async beforeCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null> {
    const customerId = data.customer_id as string;

    const productIds = data.items?.map((item) => item.product_id as string) || [];
    const products = await this.productRepository.findByIds(productIds);
    if (!products || products.length === 0) {
      return {
        hasError: true,
        error: new Error("Products not found"),
      };
    }

    const salesOrderItems = data.items?.map((item) =>
      SalesOrderItemModel.create({
        productId: item.product_id as string,
        quantity: item.quantity as number,
        price: item.price as number,
        products: products as ProductModel[],
      }),
    );

    const salesOrderHeader = SalesOrderHeaderModel.create({
      customerId,
      items: salesOrderItems as SalesOrderItemModel[],
    });

    const customer = await this.customerRepository.findById(customerId);

    const isSalesOrderHeaderValid = salesOrderHeader.validateCreationPayload({
      customer_id: customerId,
    });

    if (!customer) {
      return {
        hasError: true,
        error: new Error("Customer not found"),
      };
    }

    if (isSalesOrderHeaderValid.hasError) {
      return isSalesOrderHeaderValid;
    }

    return {
      hasError: false,
      totalAmount: salesOrderHeader.calculateTotalAmount(),
    };
  }
}
