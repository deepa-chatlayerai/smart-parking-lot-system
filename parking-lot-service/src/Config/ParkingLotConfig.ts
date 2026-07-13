import VehicleType from "../enums/VehicleType.js";
import ParkingSpot from "../Models/ParkingSpot.js";
import ParkingFloor from "../Models/ParkingFloor.js";
import { FloorLayout, ParkingLotConfig } from "../types/index.js";
import { ValidationError } from "../errors/index.js";

const TYPE_PREFIX: Record<VehicleType, string> = {
  [VehicleType.MOTORCYCLE]: "M",
  [VehicleType.CAR]: "C",
  [VehicleType.BUS]: "B",
};

function validateConfig(config: ParkingLotConfig): void {
  if (!config.floors || config.floors.length === 0) {
    throw new ValidationError("Configuration must have at least one floor");
  }
  for (const floor of config.floors) {
    if (floor.floorNumber < 1 || floor.floorNumber > 10) {
      throw new ValidationError(
        `Floor number must be between 1 and 10, got ${floor.floorNumber}`,
      );
    }
    for (const type of Object.values(VehicleType)) {
      const count = floor.spots[type];
      if (count === undefined || count < 1 || count > 5000) {
        throw new ValidationError(
          `Spots for ${type} on floor ${floor.floorNumber} must be between 1 and 5000`,
        );
      }
    }
  }
}

function buildFromConfig(config: ParkingLotConfig): {
  floors: ParkingFloor[];
  spots: ParkingSpot[];
} {
  validateConfig(config);

  const floors: ParkingFloor[] = [];
  const spots: ParkingSpot[] = [];

  for (const layout of config.floors) {
    const floor = new ParkingFloor(layout.floorNumber);

    for (const type of Object.values(VehicleType)) {
      const count = layout.spots[type];
      const prefix = TYPE_PREFIX[type];

      for (let i = 1; i <= count; i++) {
        const spotId = `${layout.floorNumber}-${prefix}-${i.toString().padStart(3, "0")}`;
        const spot = new ParkingSpot(spotId, layout.floorNumber, i, type);
        floor.addSpot(spot);
        spots.push(spot);
      }
    }

    floors.push(floor);
  }

  return { floors, spots };
}

export { validateConfig, buildFromConfig, TYPE_PREFIX };
