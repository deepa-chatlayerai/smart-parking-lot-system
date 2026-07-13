interface IPricingStrategy {
  calculate(durationHours: number): number;
  getRatePerHour(): number;
  getMinCharge(): number;
}

export default IPricingStrategy;
