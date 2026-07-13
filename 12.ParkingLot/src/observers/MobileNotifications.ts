import IObserver, { ParkingEvent } from "../interfaces/IObserver.js";

class MobileNotifications implements IObserver {
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  update(event: ParkingEvent): void {
    console.log(
      `[Mobile: ${this.name}] ${event.type} | ${event.vehicleType} at spot ${event.spotId} on floor ${event.floorNumber}`,
    );
  }

  getName(): string {
    return this.name;
  }
}

export default MobileNotifications;
