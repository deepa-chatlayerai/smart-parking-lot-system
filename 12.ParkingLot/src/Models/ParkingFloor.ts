import VehicleType from "../enums/VehicleType.js";
import ParkingSpot from "./ParkingSpot.js";

class ParkingFloor {
  private floorNumber: number;
  private spots: Map<string, ParkingSpot> = new Map();
  private availableCount: Map<VehicleType, number> = new Map();
  private totalCapacity: Map<VehicleType, number> = new Map();

  constructor(floorNumber: number) {
    this.floorNumber = floorNumber;
    // Initialize counts to 0 for all types
    Object.values(VehicleType).forEach((type) => {
      this.availableCount.set(type, 0);
      this.totalCapacity.set(type, 0);
    });
  }

  getFloorNumber(): number {
    return this.floorNumber;
  }

  addSpot(spot: ParkingSpot): void {
    this.spots.set(spot.getId(), spot);
    const type = spot.getSpotType();
    this.availableCount.set(type, (this.availableCount.get(type) || 0) + 1);
    this.totalCapacity.set(type, (this.totalCapacity.get(type) || 0) + 1);
  }

  getAvailableSpots(type: VehicleType): ParkingSpot[] {
    return Array.from(this.spots.values()).filter(
      (spot) => spot.getSpotType() === type && spot.isAvailable(),
    );
  }

  getAvailableCount(type: VehicleType): number {
    return this.availableCount.get(type) || 0;
  }

  getTotalCapacity(type: VehicleType): number {
    return this.totalCapacity.get(type) || 0;
  }

  decrementAvailable(type: VehicleType): void {
    const count = this.availableCount.get(type) || 0;
    this.availableCount.set(type, Math.max(0, count - 1));
  }

  incrementAvailable(type: VehicleType): void {
    const count = this.availableCount.get(type) || 0;
    const total = this.totalCapacity.get(type) || 0;
    this.availableCount.set(type, Math.min(total, count + 1));
  }
}

export default ParkingFloor;
