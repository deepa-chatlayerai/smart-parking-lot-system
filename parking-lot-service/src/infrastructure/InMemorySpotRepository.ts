import ISpotRepository from "../interfaces/ISpotRepository.js";
import VehicleType from "../enums/VehicleType.js";
import SpotStatus from "../enums/SpotStatus.js";
import ParkingSpot from "../Models/ParkingSpot.js";

class InMemorySpotRepository implements ISpotRepository {
  private spots: Map<string, ParkingSpot> = new Map();

  addSpot(spot: ParkingSpot): void {
    this.spots.set(spot.getId(), spot);
  }

  findAvailableByType(vehicleType: VehicleType): ParkingSpot[] {
    return Array.from(this.spots.values()).filter(
      (s) => s.getSpotType() === vehicleType && s.isAvailable(),
    );
  }

  updateStatus(spotId: string, status: SpotStatus, version: number): boolean {
    const spot = this.spots.get(spotId);
    if (!spot || spot.getVersion() !== version) return false;
    // Status updated through the spot's park/unpark methods
    return true;
  }

  findByFloorAndType(
    floorNumber: number,
    vehicleType: VehicleType,
  ): ParkingSpot[] {
    return Array.from(this.spots.values()).filter(
      (s) =>
        s.getFloorNumber() === floorNumber && s.getSpotType() === vehicleType,
    );
  }

  findById(spotId: string): ParkingSpot | undefined {
    return this.spots.get(spotId);
  }
}

export default InMemorySpotRepository;
