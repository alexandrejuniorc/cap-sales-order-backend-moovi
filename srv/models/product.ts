interface ProductProps {
  id: string;
  name: string;
  price: number;
  stock: number;
}

export class ProductModel {
  constructor(private props: ProductProps) {}

  public static create(props: ProductProps): ProductModel {
    return new ProductModel(props);
  }

  get id(): string {
    return this.props.id;
  }

  set id(id: string) {
    this.props.id = id;
  }

  get name(): string {
    return this.props.name;
  }

  set name(name: string) {
    this.props.name = name;
  }

  get price(): number {
    return this.props.price;
  }

  set price(price: number) {
    this.props.price = price;
  }

  get stock(): number {
    return this.props.stock;
  }

  set stock(stock: number) {
    this.props.stock = stock;
  }
}
