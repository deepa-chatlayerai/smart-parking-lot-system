import { ParkingError } from "./ParkingError";

export class ConcurrencyError extends ParkingError {
  constructor(message: string) {
    super("CONCURRENCY_ERROR", message);
    this.name = "ConcurrencyError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
