import { type Product } from "#cds-models/sales";

export interface IProductRepository {
  findByIds(ids: string[]): Promise<Product[] | null>;
  updateStock(data: Product): Promise<void>;
}
