import { ParkingError } from "./ParkingError";

export class ValidationError extends ParkingError {
  constructor(message: string) {
    super("VALIDATION_ERROR", message);
    this.name = "ValidationError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
