import cds from "@sap/cds";

import { type Product } from "#cds-models/sales";
import { type IProductRepository } from "./protocols.js";
import { ProductModel } from "@/srv/models/product.js";

export class ProductRepository implements IProductRepository {
  public async findByIds(ids: string[]): Promise<Product[] | null> {
    const PRODUCTS_EXISTS_QUERY = SELECT.from("sales.Products").where({
      id: { in: ids },
    });
    const products = (await cds.run(PRODUCTS_EXISTS_QUERY)) as Product[];

    if (!products || products.length === 0) {
      return null;
    }

    return products.map((product) =>
      ProductModel.create({
        id: product?.id as string,
        name: product?.name as string,
        price: product?.price as number,
        stock: product?.stock as number,
      }),
    );
  }

  public async updateStock(data: Product): Promise<void> {
    await cds
      .update("sales.Products")
      .where({ id: data.id })
      .with({ stock: { "-=": data.stock } });
  }
}
