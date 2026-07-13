import IObserver, { ParkingEvent } from "../interfaces/IObserver.js";

class DisplayBoard implements IObserver {
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  update(event: ParkingEvent): void {
    console.log(
      `\n[${this.name}] ${event.type} - Floor ${event.floorNumber}, Spot ${event.spotId}`,
    );
    console.log(`  Vehicle Type: ${event.vehicleType}`);
    console.log(`  Availability:`);
    for (const floor of event.availability) {
      console.log(
        `    Floor ${floor.floorNumber}: MOTORCYCLE=${floor.available.MOTORCYCLE}, CAR=${floor.available.CAR}, BUS=${floor.available.BUS}`,
      );
    }
  }

  getName(): string {
    return this.name;
  }
}

export default DisplayBoard;
