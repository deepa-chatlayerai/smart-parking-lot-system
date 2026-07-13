import BasePricing from "./BasePricing.js";

class BusPricing extends BasePricing {
  getRatePerHour(): number {
    return 50;
  }

  getMinCharge(): number {
    return 100;
  }
}

export default BusPricing;
