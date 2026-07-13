export class ParkingError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "ParkingError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
