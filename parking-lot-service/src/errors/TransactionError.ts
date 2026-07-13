import { ParkingError } from "./ParkingError";

export class TransactionError extends ParkingError {
  constructor(message: string) {
    super("TRANSACTION_ERROR", message);
    this.name = "TransactionError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
