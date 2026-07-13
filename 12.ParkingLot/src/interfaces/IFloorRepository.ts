interface IFloorRepository {
  findAll(): any[]; // Returns ParkingFloor[] (defined in task 2)
  findByNumber(floorNumber: number): any | null; // Returns ParkingFloor | null
}

export default IFloorRepository;
