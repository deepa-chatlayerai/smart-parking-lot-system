import VehicleType from "./enums/VehicleType.js";
import { Vehicle } from "./Models/index.js";
import { buildFromConfig } from "./Config/ParkingLotConfig.js";
import { ParkingLotConfig } from "./types/index.js";
import {
  UUIDv7Generator,
  InMemoryTransactionRepository,
  ConcurrencyManager,
} from "./infrastructure/index.js";
import {
  SpotAllocator,
  TicketService,
  PricingService,
  NotificationService,
  ParkingLotService,
} from "./services/index.js";
import { DisplayBoard, MobileNotifications } from "./observers/index.js";

console.log("=== Smart Parking Lot System ===\n");

// 1. Define parking lot configuration (3 floors)
const config: ParkingLotConfig = {
  floors: [
    {
      floorNumber: 1,
      spots: {
        [VehicleType.MOTORCYCLE]: 10,
        [VehicleType.CAR]: 20,
        [VehicleType.BUS]: 5,
      },
    },
    {
      floorNumber: 2,
      spots: {
        [VehicleType.MOTORCYCLE]: 10,
        [VehicleType.CAR]: 20,
        [VehicleType.BUS]: 5,
      },
    },
    {
      floorNumber: 3,
      spots: {
        [VehicleType.MOTORCYCLE]: 15,
        [VehicleType.CAR]: 25,
        [VehicleType.BUS]: 3,
      },
    },
  ],
};

// 2. Build floors and spots from config
const { floors, spots } = buildFromConfig(config);

// 3. Initialize infrastructure
const concurrencyManager = new ConcurrencyManager();
spots.forEach((spot) =>
  concurrencyManager.registerSpot(spot.getId(), spot.getVersion()),
);

const transactionRepo = new InMemoryTransactionRepository();
const idGenerator = new UUIDv7Generator();

// 4. Initialize services
const spotAllocator = new SpotAllocator(floors, concurrencyManager);
const ticketService = new TicketService(idGenerator);
const pricingService = new PricingService();
const notificationService = new NotificationService();

// 5. Register observers
notificationService.register(new DisplayBoard("Main Display Board"));
notificationService.register(new MobileNotifications("Owner's Mobile"));
notificationService.register(new MobileNotifications("Manager's Mobile"));

// 6. Create the main service
const parkingLot = new ParkingLotService(
  spotAllocator,
  ticketService,
  pricingService,
  notificationService,
  transactionRepo,
  floors,
);

// 7. Show initial availability
console.log("\nInitial Availability:");
console.log(JSON.stringify(parkingLot.getAvailability(), null, 2));

// 8. Park some vehicles
console.log("\n--- Parking Vehicles ---\n");

const motorcycle = new Vehicle(VehicleType.MOTORCYCLE, "MH-01-1234");
const car = new Vehicle(VehicleType.CAR, "MH-02-5678");
const bus = new Vehicle(VehicleType.BUS, "KA-03-9012");
const car2 = new Vehicle(VehicleType.CAR, "DL-04-3456");

const ticket1 = parkingLot.checkIn(motorcycle);
console.log(`\nParked motorcycle: Ticket ${ticket1.getId()}`);

const ticket2 = parkingLot.checkIn(car);
console.log(`Parked car: Ticket ${ticket2.getId()}`);

const ticket3 = parkingLot.checkIn(bus);
console.log(`Parked bus: Ticket ${ticket3.getId()}`);

const ticket4 = parkingLot.checkIn(car2);
console.log(`Parked car2: Ticket ${ticket4.getId()}`);

// 9. Show updated availability
console.log("\n\nAvailability after parking:");
console.log(JSON.stringify(parkingLot.getAvailability(), null, 2));

// 10. Check out vehicles (simulate some time passing)
console.log("\n\n--- Checking Out Vehicles ---\n");

// Small delay to simulate time passing (so fee isn't 0)
setTimeout(() => {
  const result1 = parkingLot.checkOut(ticket1.getId());
  console.log(
    `\nCheckout motorcycle: Duration=${result1.durationHours}h, Fee=₹${result1.fee}`,
  );

  const result2 = parkingLot.checkOut(ticket2.getId());
  console.log(
    `Checkout car: Duration=${result2.durationHours}h, Fee=₹${result2.fee}`,
  );

  // 11. Show final availability
  console.log("\n\nFinal Availability:");
  console.log(JSON.stringify(parkingLot.getAvailability(), null, 2));

  // 12. Try invalid operations
  console.log("\n\n--- Error Handling Demo ---");

  try {
    parkingLot.checkOut("invalid-ticket-id");
  } catch (e: any) {
    console.log(`\nInvalid ticket checkout: ${e.message}`);
  }

  try {
    // Try to park a vehicle that's already parked
    parkingLot.checkIn(bus);
  } catch (e: any) {
    console.log(`Duplicate check-in: ${e.message}`);
  }

  try {
    new Vehicle(VehicleType.CAR, "");
  } catch (e: any) {
    console.log(`Empty plate validation: ${e.message}`);
  }

  console.log("\n\n=== Demo Complete ===");
}, 100);
