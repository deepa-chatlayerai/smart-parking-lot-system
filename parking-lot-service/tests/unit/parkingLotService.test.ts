import { describe, it, expect, beforeEach } from "vitest";
import VehicleType from "../../src/enums/VehicleType.js";
import { Vehicle, ParkingFloor, ParkingSpot } from "../../src/Models/index.js";
import { buildFromConfig } from "../../src/Config/ParkingLotConfig.js";
import { ParkingLotConfig } from "../../src/types/index.js";
import {
  UUIDv7Generator,
  InMemoryTransactionRepository,
  ConcurrencyManager,
} from "../../src/infrastructure/index.js";
import {
  SpotAllocator,
  TicketService,
  PricingService,
  NotificationService,
  ParkingLotService,
} from "../../src/services/index.js";

describe("ParkingLotService", () => {
  let service: ParkingLotService;

  beforeEach(() => {
    const config: ParkingLotConfig = {
      floors: [
        {
          floorNumber: 1,
          spots: {
            [VehicleType.MOTORCYCLE]: 2,
            [VehicleType.CAR]: 2,
            [VehicleType.BUS]: 1,
          },
        },
        {
          floorNumber: 2,
          spots: {
            [VehicleType.MOTORCYCLE]: 2,
            [VehicleType.CAR]: 2,
            [VehicleType.BUS]: 1,
          },
        },
      ],
    };

    const { floors, spots } = buildFromConfig(config);
    const concurrencyManager = new ConcurrencyManager();
    spots.forEach((s) =>
      concurrencyManager.registerSpot(s.getId(), s.getVersion()),
    );

    const transactionRepo = new InMemoryTransactionRepository();
    const spotAllocator = new SpotAllocator(floors, concurrencyManager);
    const ticketService = new TicketService(new UUIDv7Generator());
    const pricingService = new PricingService();
    const notificationService = new NotificationService();

    service = new ParkingLotService(
      spotAllocator,
      ticketService,
      pricingService,
      notificationService,
      transactionRepo,
      floors,
    );
  });

  describe("checkIn", () => {
    it("should park a motorcycle and return a transaction", () => {
      const vehicle = new Vehicle(VehicleType.MOTORCYCLE, "MH-01-1234");
      const transaction = service.checkIn(vehicle);

      expect(transaction).toBeDefined();
      expect(transaction.getId()).toHaveLength(36); // UUID v7 format
      expect(transaction.getVehicle().getPlateNumber()).toBe("MH-01-1234");
      expect(transaction.getSpot().getFloorNumber()).toBe(1); // lowest floor first
      expect(transaction.getSpot().getSpotType()).toBe(VehicleType.MOTORCYCLE);
    });

    it("should allocate on lowest floor first", () => {
      const car1 = new Vehicle(VehicleType.CAR, "KA-01-0001");
      const car2 = new Vehicle(VehicleType.CAR, "KA-01-0002");
      const car3 = new Vehicle(VehicleType.CAR, "KA-01-0003");

      const t1 = service.checkIn(car1);
      const t2 = service.checkIn(car2);
      const t3 = service.checkIn(car3); // floor 1 full for CAR, goes to floor 2

      expect(t1.getSpot().getFloorNumber()).toBe(1);
      expect(t2.getSpot().getFloorNumber()).toBe(1);
      expect(t3.getSpot().getFloorNumber()).toBe(2);
    });

    it("should reject duplicate active session for same plate", () => {
      const vehicle = new Vehicle(VehicleType.CAR, "MH-02-5678");
      service.checkIn(vehicle);

      expect(() => service.checkIn(vehicle)).toThrow(
        "Vehicle is already parked",
      );
    });

    it("should throw when lot is full for a vehicle type", () => {
      // Only 1 BUS spot per floor, 2 floors = 2 total
      const bus1 = new Vehicle(VehicleType.BUS, "KA-03-001");
      const bus2 = new Vehicle(VehicleType.BUS, "KA-03-002");
      const bus3 = new Vehicle(VehicleType.BUS, "KA-03-003");

      service.checkIn(bus1);
      service.checkIn(bus2);

      expect(() => service.checkIn(bus3)).toThrow("No available spot");
    });

    it("should reject empty plate number", () => {
      expect(() => new Vehicle(VehicleType.CAR, "")).toThrow(
        "License plate number cannot be empty",
      );
    });

    it("should reject plate number exceeding 10 characters", () => {
      expect(() => new Vehicle(VehicleType.CAR, "12345678901")).toThrow(
        "cannot exceed 10 characters",
      );
    });
  });

  describe("checkOut", () => {
    it("should calculate fee and release spot", () => {
      const vehicle = new Vehicle(VehicleType.CAR, "MH-02-5678");
      const transaction = service.checkIn(vehicle);

      const result = service.checkOut(transaction.getId());

      expect(result.fee).toBeGreaterThanOrEqual(0);
      expect(result.durationHours).toBeGreaterThanOrEqual(1); // minimum 1 hour
      expect(result.ticketId).toBe(transaction.getId());
      expect(result.vehicle.getPlateNumber()).toBe("MH-02-5678");
    });

    it("should reject invalid ticket ID", () => {
      expect(() => service.checkOut("nonexistent-id")).toThrow(
        "Ticket not found",
      );
    });

    it("should reject empty ticket ID", () => {
      expect(() => service.checkOut("")).toThrow("valid ticket is required");
    });

    it("should reject checkout of already-processed ticket", () => {
      const vehicle = new Vehicle(VehicleType.MOTORCYCLE, "MH-01-999");
      const transaction = service.checkIn(vehicle);
      service.checkOut(transaction.getId());

      expect(() => service.checkOut(transaction.getId())).toThrow(
        "already been processed",
      );
    });

    it("should restore availability after checkout", () => {
      const vehicle = new Vehicle(VehicleType.CAR, "DL-04-3456");
      const transaction = service.checkIn(vehicle);

      const beforeCheckout = service.getAvailability();
      const floor1CarBefore = beforeCheckout[0].available[VehicleType.CAR];

      service.checkOut(transaction.getId());

      const afterCheckout = service.getAvailability();
      const floor1CarAfter = afterCheckout[0].available[VehicleType.CAR];

      expect(floor1CarAfter).toBe(floor1CarBefore + 1);
    });
  });

  describe("getAvailability", () => {
    it("should return availability for all floors", () => {
      const availability = service.getAvailability();

      expect(availability).toHaveLength(2);
      expect(availability[0].floorNumber).toBe(1);
      expect(availability[1].floorNumber).toBe(2);
      expect(availability[0].available[VehicleType.MOTORCYCLE]).toBe(2);
      expect(availability[0].available[VehicleType.CAR]).toBe(2);
      expect(availability[0].available[VehicleType.BUS]).toBe(1);
    });

    it("should decrement after parking", () => {
      const vehicle = new Vehicle(VehicleType.MOTORCYCLE, "MH-01-111");
      service.checkIn(vehicle);

      const availability = service.getAvailability();
      expect(availability[0].available[VehicleType.MOTORCYCLE]).toBe(1);
    });
  });
});
