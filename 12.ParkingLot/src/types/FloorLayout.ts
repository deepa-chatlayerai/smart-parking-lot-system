import VehicleType from "../enums/VehicleType";

export interface FloorLayout {
  floorNumber: number;
  spots: {
    [VehicleType.MOTORCYCLE]: number;
    [VehicleType.CAR]: number;
    [VehicleType.BUS]: number;
  };
}

export interface ParkingLotConfig {
  floors: FloorLayout[];
}
