import IConcurrencyManager from "../interfaces/IConcurrencyManager.js";

class ConcurrencyManager implements IConcurrencyManager {
  private spotVersions: Map<string, number> = new Map();

  registerSpot(spotId: string, initialVersion: number): void {
    this.spotVersions.set(spotId, initialVersion);
  }

  tryAllocateSpot(spotId: string, expectedVersion: number): boolean {
    const currentVersion = this.spotVersions.get(spotId);
    if (currentVersion === undefined || currentVersion !== expectedVersion) {
      return false;
    }
    this.spotVersions.set(spotId, currentVersion + 1);
    return true;
  }

  tryReleaseSpot(spotId: string, expectedVersion: number): boolean {
    const currentVersion = this.spotVersions.get(spotId);
    if (currentVersion === undefined || currentVersion !== expectedVersion) {
      return false;
    }
    this.spotVersions.set(spotId, currentVersion + 1);
    return true;
  }
}

export default ConcurrencyManager;
