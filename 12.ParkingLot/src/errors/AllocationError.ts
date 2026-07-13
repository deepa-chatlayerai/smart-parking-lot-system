import { ParkingError } from "./ParkingError";

export class AllocationError extends ParkingError {
  constructor(message: string) {
    super("ALLOCATION_ERROR", message);
    this.name = "AllocationError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
