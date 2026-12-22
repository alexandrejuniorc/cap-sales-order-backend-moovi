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
    const result = await salesOrderHeaderController.beforeCreate(req.data);
    if (result?.hasError) {
      req.reject(400, result.error?.message);
    }

    req.data.totalAmount = result?.totalAmount;
  });

  srv.after("CREATE", "SalesOrderHeaders", async (_: SalesOrderHeaders, request: Request) => {
    await salesOrderHeaderController.afterCreate(request.data, request.user);
  });
};
