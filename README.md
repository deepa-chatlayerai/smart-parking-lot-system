# Smart Parking Lot System

A low-level design (LLD) implementation of a multi-floor smart parking lot backend system in TypeScript.

## Problem Statement

Design the backend system for a smart parking lot in an urban area with multiple floors and numerous parking spots. The system automatically assigns parking spots based on vehicle size and availability, tracks parking duration, and calculates fees upon exit.

## Features

- **Multi-floor parking structure** — Configurable floors with spots per vehicle type
- **Vehicle type support** — MOTORCYCLE, CAR, BUS with type-matched allocation
- **Automatic spot allocation** — Lowest floor first, lowest spot number priority
- **Check-in / Check-out** — Entry/exit time tracking with ticket generation
- **Fee calculation** — Strategy pattern with configurable rates per vehicle type
- **Real-time availability updates** — Observer pattern (DisplayBoard, MobileNotifications)
- **Concurrency handling** — Optimistic locking with retry logic
- **UUID v7 ticket IDs** — Time-ordered, globally unique identifiers

## Design Patterns Used

| Pattern        | Where                                                   | Why                                                           |
| -------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
| **Strategy**   | Pricing (MotorcyclePricing, CarPricing, BusPricing)     | Swap pricing algorithms without changing ticket/service logic |
| **Observer**   | NotificationService → DisplayBoard, MobileNotifications | Decouple event broadcasting from core parking logic           |
| **Factory**    | PricingService creates strategies by vehicle type       | Centralize object creation based on type                      |
| **Singleton**  | (Replaced with DI)                                      | ParkingLotService uses dependency injection for testability   |
| **Repository** | InMemorySpotRepository, InMemoryTransactionRepository   | Decouple domain from persistence; swap for real DB later      |

## Project Structure

```
parking-lot-service/
├── src/
│   ├── Config/              # Layout configuration and validation
│   ├── enums/               # VehicleType, SpotStatus
│   ├── errors/              # Custom error hierarchy
│   ├── infrastructure/      # UUID generator, repositories, concurrency
│   ├── interfaces/          # All contracts (IObserver, IPricingStrategy, etc.)
│   ├── Models/              # Vehicle, ParkingSpot, ParkingFloor, Transaction
│   ├── observers/           # DisplayBoard, MobileNotifications
│   ├── services/            # SpotAllocator, PricingService, ParkingLotService
│   ├── strategies/          # MotorcyclePricing, CarPricing, BusPricing
│   ├── types/               # TypeScript type definitions
│   └── index.ts             # Entry point / demo
├── tests/                   # Unit, property, and integration tests
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Pricing

| Vehicle Type | Rate per Hour | Minimum Charge |
| ------------ | ------------- | -------------- |
| MOTORCYCLE   | ₹10           | ₹10            |
| CAR          | ₹20           | ₹20            |
| BUS          | ₹50           | ₹100           |

**Formula:** `fee = ratePerHour × ceil(durationInHours) + minimumCharge`

## Database Schema (Design)

```
┌─────────────────┐     ┌─────────────────┐
│  PARKING_FLOOR  │     │  PARKING_SPOT   │
├─────────────────┤     ├─────────────────┤
│ floor_number PK │────▶│ spot_id PK      │
│ motorcycle_cap  │     │ floor_number FK │
│ car_capacity    │     │ spot_number     │
│ bus_capacity    │     │ vehicle_type    │
└─────────────────┘     │ status          │
                        │ version         │
                        └────────┬────────┘
                                 │
┌─────────────────┐     ┌───────┴─────────┐
│    VEHICLE      │     │  TRANSACTION    │
├─────────────────┤     ├─────────────────┤
│ plate_number PK │────▶│ ticket_id PK    │
│ vehicle_type    │     │ vehicle_plate FK│
└─────────────────┘     │ spot_id FK      │
                        │ entry_time      │
                        │ exit_time       │
                        │ fee             │
                        │ status          │
                        └─────────────────┘
```

## How to Run

```bash
cd parking-lot-service

# Install dependencies
npm install

# Build and run
npm run dev

# Run tests
npm test
```

## Sample Output

```
=== Smart Parking Lot System ===

Initial Availability:
  Floor 1: MOTORCYCLE=10, CAR=20, BUS=5
  Floor 2: MOTORCYCLE=10, CAR=20, BUS=5
  Floor 3: MOTORCYCLE=15, CAR=25, BUS=3

--- Parking Vehicles ---
[Main Display Board] VEHICLE_PARKED - Floor 1, Spot 1-M-001
Parked motorcycle: Ticket 019f57d3-ff61-7000-9486-57139109edd8

--- Checking Out Vehicles ---
Checkout motorcycle: Duration=1h, Fee=₹20
Checkout car: Duration=1h, Fee=₹40

--- Error Handling ---
Invalid ticket checkout: Ticket not found or already processed
Duplicate check-in: Vehicle is already parked with an active session
```

## Key Design Decisions

1. **Optimistic locking over pessimistic** — Low contention expected; avoids lock overhead
2. **UUID v7 for ticket IDs** — Time-ordering for range queries + global uniqueness
3. **Repository pattern** — In-memory implementations now; swap for real DB without changing domain
4. **Dependency injection over Singleton** — ParkingLotService receives dependencies for testability
5. **Per-floor spot allocation** — Lowest floor priority mimics real parking lot behavior

## Technologies

- TypeScript 5.4
- Vitest (testing)
- fast-check (property-based testing)
