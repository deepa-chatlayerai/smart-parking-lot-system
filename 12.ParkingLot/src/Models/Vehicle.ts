import VehicleType from "../enums/VehicleType.js";
import { ValidationError } from "../errors/index.js";

class Vehicle {
  private vehicleType: VehicleType;
  private plateNumber: string;

  constructor(vehicleType: VehicleType, plateNumber: string) {
    this.vehicleType = vehicleType;
    this.plateNumber = plateNumber;
    this.validate();
  }

  getType(): VehicleType {
    return this.vehicleType;
  }

  getPlateNumber(): string {
    return this.plateNumber;
  }

  validate(): boolean {
    if (!this.plateNumber || this.plateNumber.length === 0) {
      throw new ValidationError("License plate number cannot be empty");
    }
    if (this.plateNumber.length > 10) {
      throw new ValidationError(
        "License plate number cannot exceed 10 characters",
      );
    }
    if (!Object.values(VehicleType).includes(this.vehicleType)) {
      throw new ValidationError("Invalid vehicle type");
    }
    return true;
  }
}

export default Vehicle;
