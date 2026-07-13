import VehicleType from "../enums/VehicleType";

export interface FloorAvailability {
  floorNumber: number;
  available: {
    [VehicleType.MOTORCYCLE]: number;
    [VehicleType.CAR]: number;
    [VehicleType.BUS]: number;
  };
}
