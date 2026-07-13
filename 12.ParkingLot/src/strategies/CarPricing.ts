import BasePricing from "./BasePricing.js";

class CarPricing extends BasePricing {
  getRatePerHour(): number {
    return 20;
  }

  getMinCharge(): number {
    return 20;
  }
}

export default CarPricing;
