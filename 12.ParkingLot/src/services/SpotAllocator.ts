import ISpotAllocator from "../interfaces/ISpotAllocator.js";
import VehicleType from "../enums/VehicleType.js";
import ParkingSpot from "../Models/ParkingSpot.js";
import ParkingFloor from "../Models/ParkingFloor.js";
import ConcurrencyManager from "../infrastructure/ConcurrencyManager.js";

class SpotAllocator implements ISpotAllocator {
  private floors: ParkingFloor[];
  private concurrencyManager: ConcurrencyManager;
  private static MAX_RETRIES = 3;

  constructor(floors: ParkingFloor[], concurrencyManager: ConcurrencyManager) {
    this.floors = floors.sort(
      (a, b) => a.getFloorNumber() - b.getFloorNumber(),
    );
    this.concurrencyManager = concurrencyManager;
  }

  allocate(vehicleType: VehicleType): ParkingSpot | null {
    let attempts = 0;

    while (attempts < SpotAllocator.MAX_RETRIES) {
      for (const floor of this.floors) {
        const availableSpots = floor
          .getAvailableSpots(vehicleType)
          .sort((a, b) => a.getSpotNumber() - b.getSpotNumber());

        for (const spot of availableSpots) {
          const success = this.concurrencyManager.tryAllocateSpot(
            spot.getId(),
            spot.getVersion(),
          );
          if (success) {
            return spot;
          }
        }
      }
      attempts++;
    }
    return null;
  }

  release(spot: ParkingSpot): void {
    this.concurrencyManager.tryReleaseSpot(spot.getId(), spot.getVersion());
  }
}

export default SpotAllocator;
