import VehicleType from "../enums/VehicleType.js";
import IPricingStrategy from "../interfaces/IPricingStrategy.js";
import MotorcyclePricing from "../strategies/MotorcyclePricing.js";
import CarPricing from "../strategies/CarPricing.js";
import BusPricing from "../strategies/BusPricing.js";
import { ValidationError } from "../errors/index.js";

class PricingService {
  private strategies: Map<VehicleType, IPricingStrategy> = new Map();

  constructor() {
    this.strategies.set(VehicleType.MOTORCYCLE, new MotorcyclePricing());
    this.strategies.set(VehicleType.CAR, new CarPricing());
    this.strategies.set(VehicleType.BUS, new BusPricing());
  }

  getStrategy(vehicleType: VehicleType): IPricingStrategy {
    const strategy = this.strategies.get(vehicleType);
    if (!strategy)
      throw new ValidationError(`Unsupported vehicle type: ${vehicleType}`);
    return strategy;
  }

  calculateFee(vehicleType: VehicleType, durationHours: number): number {
    if (durationHours <= 0)
      throw new ValidationError("Invalid parking duration");
    return this.getStrategy(vehicleType).calculate(durationHours);
  }
}

export default PricingService;
