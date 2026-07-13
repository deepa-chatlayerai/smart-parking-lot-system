import IFloorRepository from "../interfaces/IFloorRepository.js";
import ParkingFloor from "../Models/ParkingFloor.js";

class InMemoryFloorRepository implements IFloorRepository {
  private floors: Map<number, ParkingFloor> = new Map();

  addFloor(floor: ParkingFloor): void {
    this.floors.set(floor.getFloorNumber(), floor);
  }

  findAll(): ParkingFloor[] {
    return Array.from(this.floors.values()).sort(
      (a, b) => a.getFloorNumber() - b.getFloorNumber(),
    );
  }

  findByNumber(floorNumber: number): ParkingFloor | null {
    return this.floors.get(floorNumber) || null;
  }
}

export default InMemoryFloorRepository;
