import IPricingStrategy from "../interfaces/IPricingStrategy.js";

abstract class BasePricing implements IPricingStrategy {
  abstract getRatePerHour(): number;
  abstract getMinCharge(): number;

  calculate(durationHours: number): number {
    const hours = Math.max(1, Math.ceil(durationHours));
    return Number(
      (this.getRatePerHour() * hours + this.getMinCharge()).toFixed(2),
    );
  }
}

export default BasePricing;
