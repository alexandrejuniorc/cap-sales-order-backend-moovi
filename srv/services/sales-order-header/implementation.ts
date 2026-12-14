import { type SalesOrderHeader } from "#cds-models/sales";
import type { CustomerModel } from "@/srv/models/customer.js";
import { LoggedUserModel } from "@/srv/models/logged-user.js";
import type { ProductModel } from "@/srv/models/product.js";
import { SalesOrderHeaderModel } from "@/srv/models/sales-order-header.js";
import { SalesOrderItemModel } from "@/srv/models/sales-order-item.js";
import { SalesOrderLogModel } from "@/srv/models/sales-order-log.js";
import { CustomerRepository } from "@/srv/repositories/customer/implementation.js";
import { ProductRepository } from "@/srv/repositories/product/implementation.js";
import type { SalesOrderLogRepository } from "@/srv/repositories/sales-order-log/implementation.js";
import type { User } from "@sap/cds";
import { type BeforeCreateValidationResult, type ISalesOrderHeaderService } from "./protocols.js";

export class SalesOrderHeaderService implements ISalesOrderHeaderService {
  constructor(
    private productRepository: ProductRepository,
    private customerRepository: CustomerRepository,
    private salesOrderLogRepository: SalesOrderLogRepository,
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

  public async afterCreate(data: SalesOrderHeader, loggedUser: User): Promise<void> {
    const salesOrderHeaders: SalesOrderHeader[] = Array.isArray(data) ? data : ([data] as SalesOrderHeader[]);
    const logs: SalesOrderLogModel[] = [];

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

      const user = this.getLoggedUser(loggedUser);
      const log = this.getSalesOrderLog(salesOrderHeader, user);

      logs.push(log);

      await this.salesOrderLogRepository.create(logs);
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

  private getLoggedUser(loggedUser: User): LoggedUserModel {
    return LoggedUserModel.create({
      id: loggedUser.id,
      roles: loggedUser.roles as string[],
      attr: loggedUser.attr,
    });
  }

  private getSalesOrderLog(data: SalesOrderHeader, loggedUser: LoggedUserModel): SalesOrderLogModel {
    return SalesOrderLogModel.create({
      headerId: data.id as string,
      orderData: JSON.stringify(data),
      userData: JSON.stringify(loggedUser),
    });
  }
}
