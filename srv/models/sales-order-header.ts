import type { ValidationResult } from "../@types/index.js";
import { type SalesOrderItemModel } from "./sales-order-item.js";

interface SalesOrderHeaderProps {
  id?: string;
  customerId: string;
  totalAmount: number;
  items: SalesOrderItemModel[];
}

interface ValidateCreationPayloadRequest {
  customer_id: SalesOrderHeaderProps["customerId"];
}

export class SalesOrderHeaderModel {
  constructor(private props: SalesOrderHeaderProps) {}

  public static create(props: Omit<SalesOrderHeaderProps, "totalAmount">): SalesOrderHeaderModel {
    return new SalesOrderHeaderModel({ ...props, id: props.id ?? crypto.randomUUID(), totalAmount: 0 });
  }

  get id(): string | undefined {
    return this.props!.id;
  }

  get customerId(): string {
    return this.props.customerId;
  }

  get items(): SalesOrderItemModel[] {
    return this.props.items;
  }

  get totalAmount(): number {
    return this.props.totalAmount;
  }

  set totalAmount(value: number) {
    this.props.totalAmount = value;
  }

  public validateCreationPayload(data: ValidateCreationPayloadRequest): ValidationResult {
    const customer = this.validateCustomer(data.customer_id);
    if (customer.hasError) {
      return customer;
    }

    const items = this.validateItems(this.items);
    if (items.hasError) {
      return items;
    }

    const itemsContent = this.validateItemsContent(this.items);
    if (itemsContent.hasError) {
      return itemsContent;
    }

    return {
      hasError: false,
    };
  }

  public calculateTotalAmount(): number {
    let totalAmount = 0;

    this.items.forEach((item) => {
      totalAmount += (item.price as number) * (item.quantity as number);
    });

    return totalAmount;
  }

  public calculateDiscount(): number {
    let totalAmount = this.calculateTotalAmount();
    const IS_BETTER_THAN_30_THOUSAND = totalAmount > 30000;
    if (IS_BETTER_THAN_30_THOUSAND) {
      const discount = totalAmount * (10 / 100);
      totalAmount -= discount;
    }

    return totalAmount;
  }

  public getProducts(): { id: string; quantity: number }[] {
    return this.items.map((item) => ({
      id: item.productId,
      quantity: item.quantity,
    }));
  }

  public toString(): string {
    return JSON.stringify(this.props);
  }

  private validateCustomer(customerId: string): ValidationResult {
    if (!customerId) {
      return {
        hasError: true,
        error: new Error("Customer ID is required"),
      };
    }

    return {
      hasError: false,
    };
  }

  private validateItems(items: SalesOrderItemModel[]): ValidationResult {
    if (!items || items.length === 0) {
      return {
        hasError: true,
        error: new Error("At least one item is required"),
      };
    }

    return {
      hasError: false,
    };
  }

  private validateItemsContent(items: SalesOrderItemModel[]): ValidationResult {
    const itemsWithErrors: string[] = [];

    items.forEach((item) => {
      const validationResponse = item.validateCreationPayload({ product_id: item.productId });

      if (validationResponse.hasError) {
        itemsWithErrors.push(validationResponse.error?.message as string);
      }
    });

    if (itemsWithErrors.length > 0) {
      return {
        hasError: true,
        error: new Error(`Validation errors in items: \n - ${itemsWithErrors.join("\n - ")}`),
      };
    }

    return {
      hasError: false,
    };
  }
}
