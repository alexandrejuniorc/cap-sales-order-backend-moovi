import { type SalesOrderItemModel } from "./sales-order-item.js";

interface SalesOrderHeaderProps {
  id: string;
  customerId: string;
  totalAmount: number;
  items: SalesOrderItemModel[];
}

interface ValidateCreationPayloadRequest {
  customer_id: SalesOrderHeaderProps["customerId"];
}

interface ValidateCreationPayloadResponse {
  hasError: boolean;
  error?: Error;
}

export class SalesOrderHeaderModel {
  constructor(private props: SalesOrderHeaderProps) {}

  public static create(props: Omit<SalesOrderHeaderProps, "totalAmount">): SalesOrderHeaderModel {
    return new SalesOrderHeaderModel({ ...props, totalAmount: 0 });
  }

  get id(): string {
    return this.props.id;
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

  public validateCreationPayload(data: ValidateCreationPayloadRequest): ValidateCreationPayloadResponse {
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
    this.totalAmount = 0;

    this.items.forEach((item) => {
      this.totalAmount += (item.price as number) * (item.quantity as number);
    });

    return this.totalAmount;
  }

  public calculateDiscount(): number {
    const IS_BETTER_THAN_30_THOUSAND = this.totalAmount > 30000;
    if (IS_BETTER_THAN_30_THOUSAND) {
      const discount = this.totalAmount * (10 / 100);
      this.totalAmount -= discount;
    }

    return this.totalAmount;
  }

  private validateCustomer(customerId: string): ValidateCreationPayloadResponse {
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

  private validateItems(items: SalesOrderItemModel[]): ValidateCreationPayloadResponse {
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

  private validateItemsContent(items: SalesOrderItemModel[]): ValidateCreationPayloadResponse {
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
