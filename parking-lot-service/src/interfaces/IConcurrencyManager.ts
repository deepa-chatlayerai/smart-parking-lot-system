interface IConcurrencyManager {
  tryAllocateSpot(spotId: string, expectedVersion: number): boolean;
  tryReleaseSpot(spotId: string, expectedVersion: number): boolean;
}

export default IConcurrencyManager;
