import type { ValidationResult } from "../@types/index.js";
import { type ProductModel } from "./product.js";

interface SalesOrderItemProps {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  products: ProductModel[];
}

interface ValidateCreationPayloadRequest {
  product_id: SalesOrderItemProps["productId"];
}

export class SalesOrderItemModel {
  constructor(private props: SalesOrderItemProps) {}

  public static create(props: Omit<SalesOrderItemProps, "id">): SalesOrderItemModel {
    return new SalesOrderItemModel({ ...props, id: crypto.randomUUID() });
  }

  get id(): string {
    return this.props.id;
  }

  set id(value: string) {
    this.props.id = value;
  }

  get productId(): string {
    return this.props.productId;
  }

  set productId(value: string) {
    this.props.productId = value;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  set quantity(value: number) {
    this.props.quantity = value;
  }

  get price(): number {
    return this.props.price;
  }

  set price(value: number) {
    this.props.price = value;
  }

  get products(): ProductModel[] {
    return this.props.products;
  }

  set products(value: ProductModel[]) {
    this.props.products = value;
  }

  public validateCreationPayload(data: ValidateCreationPayloadRequest): ValidationResult {
    const product = this.products.find((product) => product.id === data.product_id);

    if (!product) {
      return {
        hasError: true,
        error: new Error(`Product with ID ${data.product_id} does not exist`),
      };
    }

    const quantity = this.quantity ?? 0;
    const stock = product.stock ?? 0;

    if (quantity <= 0) {
      return {
        hasError: true,
        error: new Error(`Quantity for product ${product.id} must be greater than zero`),
      };
    }

    if (stock < quantity) {
      return {
        hasError: true,
        error: new Error(
          `Product (${product.id} - ${product.name}) has insufficient stock: requested ${quantity}, available ${stock}`,
        ),
      };
    }

    return {
      hasError: false,
    };
  }
}
