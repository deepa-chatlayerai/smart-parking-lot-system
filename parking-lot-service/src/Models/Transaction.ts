import Vehicle from "./Vehicle.js";
import ParkingSpot from "./ParkingSpot.js";
import IPricingStrategy from "../interfaces/IPricingStrategy.js";
import { ValidationError } from "../errors/index.js";

class Transaction {
  private ticketId: string;
  private vehicle: Vehicle;
  private spot: ParkingSpot;
  private entryTime: Date;
  private exitTime: Date | null;
  private fee: number | null;
  private pricingStrategy: IPricingStrategy;

  constructor(
    ticketId: string,
    vehicle: Vehicle,
    spot: ParkingSpot,
    entryTime: Date,
    pricingStrategy: IPricingStrategy,
  ) {
    this.ticketId = ticketId;
    this.vehicle = vehicle;
    this.spot = spot;
    this.entryTime = entryTime;
    this.exitTime = null;
    this.fee = null;
    this.pricingStrategy = pricingStrategy;
  }

  getId(): string {
    return this.ticketId;
  }

  getVehicle(): Vehicle {
    return this.vehicle;
  }

  getSpot(): ParkingSpot {
    return this.spot;
  }

  getEntryTime(): Date {
    return this.entryTime;
  }

  getExitTime(): Date | null {
    return this.exitTime;
  }

  getFee(): number | null {
    return this.fee;
  }

  setExitTime(time: Date): void {
    if (time.getTime() <= this.entryTime.getTime()) {
      throw new ValidationError("Exit time must be after entry time");
    }
    this.exitTime = time;
  }

  getDurationHours(): number {
    if (!this.exitTime) {
      throw new ValidationError("Exit time not set");
    }
    const ms = this.exitTime.getTime() - this.entryTime.getTime();
    return Math.max(1, Math.ceil(ms / 3600000));
  }

  calculateFee(): number {
    const duration = this.getDurationHours();
    this.fee = Number(this.pricingStrategy.calculate(duration).toFixed(2));
    return this.fee;
  }
}

export default Transaction;
