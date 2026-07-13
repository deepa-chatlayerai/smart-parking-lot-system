import VehicleType from "../enums/VehicleType";

interface ISpotAllocator {
  allocate(vehicleType: VehicleType): any | null; // Returns ParkingSpot (defined in task 2)
  release(spot: any): void; // Accepts ParkingSpot (defined in task 2)
}

export default ISpotAllocator;
