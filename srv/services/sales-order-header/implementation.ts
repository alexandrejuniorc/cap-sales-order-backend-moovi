import { type SalesOrderHeader, type SalesOrderItem } from "#cds-models/sales";
import { SalesOrderHeaderModel } from "@/srv/models/sales-order-header.js";
import { type BeforeCreateValidationResult, type ISalesOrderHeaderService } from "./protocols.js";
import { SalesOrderItemModel } from "@/srv/models/sales-order-item.js";
import { ProductRepository } from "@/srv/repositories/product/implementation.js";
import type { ProductModel } from "@/srv/models/product.js";
import { CustomerRepository } from "@/srv/repositories/customer/implementation.js";
import type { CustomerModel } from "@/srv/models/customer.js";

export class SalesOrderHeaderService implements ISalesOrderHeaderService {
  constructor(
    private productRepository: ProductRepository,
    private customerRepository: CustomerRepository,
  ) {}

  public async beforeCreate(data: SalesOrderHeader): Promise<BeforeCreateValidationResult | null> {
    const customerId = data.customer_id as string;
    const customer = await this.getCustomerById(customerId);
    if (!customer) {
      return {
        hasError: true,
        error: new Error("Customer not found"),
      };
    }

    const products = await this.getProductsByIds(data);
    if (!products || products.length === 0) {
      return {
        hasError: true,
        error: new Error("Products not found"),
      };
    }

    const salesOrderItems = this.getSalesOrderItems(data, products);
    const salesOrderHeader = this.getSalesOrderHeader(data, salesOrderItems);

    const isSalesOrderHeaderValid = salesOrderHeader.validateCreationPayload({
      customer_id: customerId,
    });
    if (isSalesOrderHeaderValid.hasError) {
      return isSalesOrderHeaderValid;
    }

    return {
      hasError: false,
      totalAmount: salesOrderHeader.calculateTotalAmount(),
    };
  }

  public async afterCreate(data: SalesOrderHeader): Promise<void> {
    const salesOrderHeaders = Array.isArray(data) ? data : ([data] as SalesOrderHeader[]);

    for (const salesOrderHeader of salesOrderHeaders) {
      const products = (await this.getProductsByIds(salesOrderHeader)) as ProductModel[];
      const salesOrderItems = salesOrderHeader.items as SalesOrderItemModel[];
      const salesOrderHeaderModel = this.getSalesOrderHeader(salesOrderHeader, salesOrderItems);

      const productsToUpdate = salesOrderHeaderModel.getProducts();

      for (const product of products) {
        const foundProduct = productsToUpdate.find((p) => p.id === product.id);
        product.sell(foundProduct?.quantity ?? 0);
        await this.productRepository.updateStock(product);
      }

      //   const salesOrderHeaderAsString = JSON.stringify(salesOrderHeader);
      //   const userWithoutSensitiveData = { id: request.user.id, roles: request.user.roles, attr: request.user.attr };
      //   const userAsString = JSON.stringify(userWithoutSensitiveData);
      //   const log = [
      //     {
      //       header_id: salesOrderHeader.id,
      //       userData: userAsString,
      //       orderData: salesOrderHeaderAsString,
      //     },
      //   ];
      //   await cds.create("sales.SalesOrderLogs").entries(log);
    }
  }

  private async getProductsByIds(data: SalesOrderHeader): Promise<ProductModel[]> {
    const productIds = data.items?.map((item) => item.product_id as string) || [];
    const products = await this.productRepository.findByIds(productIds);

    return products as ProductModel[];
  }

  private async getCustomerById(customerId: string): Promise<CustomerModel | null> {
    return (await this.customerRepository.findById(customerId)) as CustomerModel | null;
  }

  private getSalesOrderItems(data: SalesOrderHeader, products: ProductModel[]): SalesOrderItemModel[] {
    return data.items?.map((item) =>
      SalesOrderItemModel.create({
        productId: item.product_id as string,
        quantity: item.quantity as number,
        price: item.price as number,
        products: products as ProductModel[],
      }),
    ) as SalesOrderItemModel[];
  }

  private getSalesOrderHeader(data: SalesOrderHeader, items: SalesOrderItemModel[]): SalesOrderHeaderModel {
    return SalesOrderHeaderModel.create({
      customerId: data.customer_id as string,
      items: items as SalesOrderItemModel[],
    });
  }
}
