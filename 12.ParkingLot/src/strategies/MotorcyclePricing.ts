import BasePricing from "./BasePricing.js";

class MotorcyclePricing extends BasePricing {
  getRatePerHour(): number {
    return 10;
  }

  getMinCharge(): number {
    return 10;
  }
}

export default MotorcyclePricing;
