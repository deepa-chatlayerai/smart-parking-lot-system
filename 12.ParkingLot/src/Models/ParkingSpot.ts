import VehicleType from "../enums/VehicleType.js";
import SpotStatus from "../enums/SpotStatus.js";
import Vehicle from "./Vehicle.js";

class ParkingSpot {
  private id: string;
  private floorNumber: number;
  private spotNumber: number;
  private spotType: VehicleType;
  private status: SpotStatus;
  private vehicle: Vehicle | null;
  private version: number;

  constructor(
    id: string,
    floorNumber: number,
    spotNumber: number,
    spotType: VehicleType,
  ) {
    this.id = id;
    this.floorNumber = floorNumber;
    this.spotNumber = spotNumber;
    this.spotType = spotType;
    this.status = SpotStatus.AVAILABLE;
    this.vehicle = null;
    this.version = 0;
  }

  getId(): string {
    return this.id;
  }

  getFloorNumber(): number {
    return this.floorNumber;
  }

  getSpotNumber(): number {
    return this.spotNumber;
  }

  getSpotType(): VehicleType {
    return this.spotType;
  }

  getStatus(): SpotStatus {
    return this.status;
  }

  getVehicle(): Vehicle | null {
    return this.vehicle;
  }

  getVersion(): number {
    return this.version;
  }

  isAvailable(): boolean {
    return this.status === SpotStatus.AVAILABLE;
  }

  canFit(vehicle: Vehicle): boolean {
    if (!this.isAvailable()) return false;
    return vehicle.getType() === this.spotType;
  }

  park(vehicle: Vehicle): boolean {
    if (!this.canFit(vehicle)) return false;
    this.vehicle = vehicle;
    this.status = SpotStatus.OCCUPIED;
    this.version++;
    return true;
  }

  unpark(): Vehicle | null {
    const parkedVehicle = this.vehicle;
    this.vehicle = null;
    this.status = SpotStatus.AVAILABLE;
    this.version++;
    return parkedVehicle;
  }
}

export default ParkingSpot;
