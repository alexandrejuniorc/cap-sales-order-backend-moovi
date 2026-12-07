interface SalesOrderHeaderProps {
  id: string;
  customerId: string;
}

interface ValidateCreationPayloadRequest {
  customer_id: SalesOrderHeaderProps["customerId"];
  items: any[];
}

interface ValidateCreationPayloadResponse {
  hasError: boolean;
  error?: Error;
}

export class SalesOrderHeaderModel {
  constructor(private props: SalesOrderHeaderProps) {}

  get id(): string {
    return this.props.id;
  }

  set id(id: string) {
    this.props.id = id;
  }

  get customerId(): string {
    return this.props.customerId;
  }

  set customerId(customerId: string) {
    this.props.customerId = customerId;
  }

  public validateCreationPayload(data: ValidateCreationPayloadRequest): ValidateCreationPayloadResponse {
    if (!data.customer_id) {
      return {
        hasError: true,
        error: new Error("Customer ID is required"),
      };
    }

    if (!data.items || data.items.length === 0) {
      return {
        hasError: true,
        error: new Error("At least one item is required"),
      };
    }

    return {
      hasError: false,
    };
  }
}
