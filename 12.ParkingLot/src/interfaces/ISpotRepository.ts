import VehicleType from "../enums/VehicleType";
import SpotStatus from "../enums/SpotStatus";

interface ISpotRepository {
  findAvailableByType(vehicleType: VehicleType): any[]; // Returns ParkingSpot[] (defined in task 2)
  updateStatus(spotId: string, status: SpotStatus, version: number): boolean;
  findByFloorAndType(floorNumber: number, vehicleType: VehicleType): any[]; // Returns ParkingSpot[] (defined in task 2)
}

export default ISpotRepository;
