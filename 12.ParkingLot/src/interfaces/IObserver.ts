// ParkingEvent type will be fully defined in src/types/ParkingEvent.ts (task 1.3)
export interface ParkingEvent {
  type: "VEHICLE_PARKED" | "VEHICLE_EXITED";
  floorNumber: number;
  vehicleType: string;
  spotId: string;
  availability: any[];
  timestamp: Date;
}

interface IObserver {
  update(event: ParkingEvent): void;
  getName(): string;
}

export default IObserver;
