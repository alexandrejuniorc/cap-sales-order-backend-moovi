interface SalesOrderLogProps {
  id: string;
  headerId: string;
  userData: string;
  orderData: string;
}

export class SalesOrderLog {
  constructor(private props: SalesOrderLogProps) {}

  public static create(props: Omit<SalesOrderLogProps, "id">): SalesOrderLog {
    return new SalesOrderLog({ ...props, id: crypto.randomUUID() });
  }

  get id(): string {
    return this.props.id;
  }

  set id(id: string) {
    this.props.id = id;
  }

  get headerId(): string {
    return this.props.headerId;
  }

  set headerId(headerId: string) {
    this.props.headerId = headerId;
  }

  get userData(): string {
    return this.props.userData;
  }

  set userData(userData: string) {
    this.props.userData = userData;
  }

  get orderData(): string {
    return this.props.orderData;
  }

  set orderData(orderData: string) {
    this.props.orderData = orderData;
  }
}
