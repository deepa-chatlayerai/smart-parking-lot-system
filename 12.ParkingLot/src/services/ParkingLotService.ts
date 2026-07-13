import VehicleType from "../enums/VehicleType.js";
import Vehicle from "../Models/Vehicle.js";
import ParkingSpot from "../Models/ParkingSpot.js";
import ParkingFloor from "../Models/ParkingFloor.js";
import Transaction from "../Models/Transaction.js";
import SpotAllocator from "./SpotAllocator.js";
import TicketService from "./TicketService.js";
import PricingService from "./PricingService.js";
import NotificationService from "./NotificationService.js";
import InMemoryTransactionRepository from "../infrastructure/InMemoryTransactionRepository.js";
import {
  AllocationError,
  ValidationError,
  TransactionError,
} from "../errors/index.js";
import { CheckOutResult } from "../types/CheckOutResult.js";
import { FloorAvailability } from "../types/FloorAvailability.js";
import { ParkingEvent } from "../types/ParkingEvent.js";

class ParkingLotService {
  private spotAllocator: SpotAllocator;
  private ticketService: TicketService;
  private pricingService: PricingService;
  private notificationService: NotificationService;
  private transactionRepo: InMemoryTransactionRepository;
  private floors: ParkingFloor[];

  constructor(
    spotAllocator: SpotAllocator,
    ticketService: TicketService,
    pricingService: PricingService,
    notificationService: NotificationService,
    transactionRepo: InMemoryTransactionRepository,
    floors: ParkingFloor[],
  ) {
    this.spotAllocator = spotAllocator;
    this.ticketService = ticketService;
    this.pricingService = pricingService;
    this.notificationService = notificationService;
    this.transactionRepo = transactionRepo;
    this.floors = floors;
  }

  checkIn(vehicle: Vehicle): Transaction {
    // 1. Check for duplicate active session
    const existingActive = this.transactionRepo.findActiveByPlate(
      vehicle.getPlateNumber(),
    );
    if (existingActive) {
      throw new ValidationError(
        "Vehicle is already parked with an active session",
      );
    }

    // 2. Allocate a spot
    const spot = this.spotAllocator.allocate(vehicle.getType());
    if (!spot) {
      throw new AllocationError(
        `No available spot for vehicle type: ${vehicle.getType()}`,
      );
    }

    // 3. Park the vehicle on the spot
    const parked = spot.park(vehicle);
    if (!parked) {
      throw new AllocationError("Failed to park vehicle on allocated spot");
    }

    // 4. Update floor availability
    const floor = this.floors.find(
      (f) => f.getFloorNumber() === spot.getFloorNumber(),
    );
    if (floor) {
      floor.decrementAvailable(vehicle.getType());
    }

    // 5. Generate ticket ID and create transaction
    const ticketId = this.ticketService.generateTicketId();
    const pricingStrategy = this.pricingService.getStrategy(vehicle.getType());
    const transaction = new Transaction(
      ticketId,
      vehicle,
      spot,
      new Date(),
      pricingStrategy,
    );

    // 6. Persist transaction
    try {
      this.transactionRepo.save(transaction);
    } catch (error) {
      // Rollback: unpark vehicle and restore availability
      spot.unpark();
      if (floor) {
        floor.incrementAvailable(vehicle.getType());
      }
      throw new TransactionError("Failed to persist parking transaction");
    }

    // 7. Notify observers
    const event: ParkingEvent = {
      type: "VEHICLE_PARKED",
      floorNumber: spot.getFloorNumber(),
      vehicleType: vehicle.getType(),
      spotId: spot.getId(),
      availability: this.getAvailability(),
      timestamp: new Date(),
    };
    this.notificationService.notifyAll(event);

    return transaction;
  }

  checkOut(ticketId: string): CheckOutResult {
    // 1. Find the transaction
    if (!ticketId) {
      throw new ValidationError("A valid ticket is required");
    }

    const transaction = this.transactionRepo.findByTicketId(ticketId);
    if (!transaction) {
      throw new ValidationError("Ticket not found or already processed");
    }

    if (transaction.getExitTime() !== null) {
      throw new ValidationError("Ticket has already been processed");
    }

    // 2. Set exit time
    const exitTime = new Date();
    transaction.setExitTime(exitTime);

    // 3. Calculate fee
    const fee = transaction.calculateFee();

    // 4. Release the spot
    const spot = transaction.getSpot();
    spot.unpark();
    this.spotAllocator.release(spot);

    // 5. Update floor availability
    const vehicle = transaction.getVehicle();
    const floor = this.floors.find(
      (f) => f.getFloorNumber() === spot.getFloorNumber(),
    );
    if (floor) {
      floor.incrementAvailable(vehicle.getType());
    }

    // 6. Notify observers
    const event: ParkingEvent = {
      type: "VEHICLE_EXITED",
      floorNumber: spot.getFloorNumber(),
      vehicleType: vehicle.getType(),
      spotId: spot.getId(),
      availability: this.getAvailability(),
      timestamp: new Date(),
    };
    this.notificationService.notifyAll(event);

    // 7. Return CheckOutResult
    return {
      ticketId: transaction.getId(),
      vehicle: vehicle,
      spot: spot,
      entryTime: transaction.getEntryTime(),
      exitTime: exitTime,
      durationHours: transaction.getDurationHours(),
      fee: fee,
    };
  }

  getAvailability(): FloorAvailability[] {
    return this.floors.map((floor) => ({
      floorNumber: floor.getFloorNumber(),
      available: {
        [VehicleType.MOTORCYCLE]: floor.getAvailableCount(
          VehicleType.MOTORCYCLE,
        ),
        [VehicleType.CAR]: floor.getAvailableCount(VehicleType.CAR),
        [VehicleType.BUS]: floor.getAvailableCount(VehicleType.BUS),
      },
    }));
  }
}

export default ParkingLotService;
