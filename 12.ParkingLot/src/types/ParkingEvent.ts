import VehicleType from "../enums/VehicleType";
import { FloorAvailability } from "./FloorAvailability";

export interface ParkingEvent {
  type: "VEHICLE_PARKED" | "VEHICLE_EXITED";
  floorNumber: number;
  vehicleType: VehicleType;
  spotId: string;
  availability: FloorAvailability[];
  timestamp: Date;
}
