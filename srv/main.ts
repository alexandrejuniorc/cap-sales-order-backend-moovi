import cds, { type Service, type Request } from "@sap/cds";
import {
  type Customers,
  type Product,
  type SalesOrderHeaders,
  type SalesOrderItem,
  type SalesOrderItems,
} from "#cds-models/sales";
import { customerController } from "./factories/controllers/customer.js";
import { salesOrderHeaderController } from "./factories/controllers/sales-order-header.js";

export default (srv: Service) => {
  srv.before("READ", "*", (req: Request) => {
    const isUser = req.user.is("user");
    const isAdmin = req.user.is("admin");

    if (!isUser && !isAdmin) {
      req.reject(403, "Access denied: You do not have permission to read this data.");
    }
  });

  srv.before(["WRITE", "UPDATE", "DELETE"], "*", (req: Request) => {
    const isAdmin = req.user.is("admin");

    if (!isAdmin) {
      req.reject(403, "Access denied: You do not have permission to modify this data.");
    }
  });

  srv.after("READ", "Customers", (results: Customers, request: Request) => {
    request.results = customerController.afterRead(results);
  });

  srv.before("CREATE", "SalesOrderHeaders", async (req: Request) => {
    console.log({ before: req.data.totalAmount });

    const result = await salesOrderHeaderController.beforeCreate(req.data);
    if (result?.hasError) {
      req.reject(400, result.error?.message);
    }

    req.data.totalAmount = result?.totalAmount;
    console.log({ after: req.data.totalAmount });
  });

  srv.after("CREATE", "SalesOrderHeaders", async (results: SalesOrderHeaders, request: Request) => {
    const salesOrderHeaders = Array.isArray(request.data) ? request.data : ([request.data] as SalesOrderHeaders);

    for (const salesOrderHeader of salesOrderHeaders) {
      const salesOrderItems = salesOrderHeader.items as SalesOrderItems;

      for (const salesOrderItem of salesOrderItems) {
        await cds
          .update("sales.Products")
          .where({ id: salesOrderItem.product_id })
          .with({ stock: { "-=": salesOrderItem.quantity } });
      }

      const salesOrderHeaderAsString = JSON.stringify(salesOrderHeader);
      const userWithoutSensitiveData = { id: request.user.id, roles: request.user.roles, attr: request.user.attr };
      const userAsString = JSON.stringify(userWithoutSensitiveData);
      const log = [
        {
          header_id: salesOrderHeader.id,
          userData: userAsString,
          orderData: salesOrderHeaderAsString,
        },
      ];

      await cds.create("sales.SalesOrderLogs").entries(log);
    }
  });
};
