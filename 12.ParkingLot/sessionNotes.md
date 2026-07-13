Session 1 : Parking lot

This session built a parking lot low-level design from the ground up: first scoping the problem through clarifying questions, then modeling the core entities, then adding parking spot behavior, ticketing, and pricing.
The design leaned heavily on OOP patterns — especially strategy, abstract class/interface layering, factory, and observer — to keep the system extensible without overengineering it.
A recurring interview theme was scope control: define the simplest version clearly, make reasonable assumptions, and only expand if needed.

Parking Lot LLD: How to Scope the Problem in an Interview
A parking lot design question is best treated as a low-level design problem: you are designing the internal structure of one service or module, not the communication between multiple services. The focus is on classes, responsibilities, and interactions inside the system.

Key insight: In LLD, think about the internal structure of one service — classes, entities, responsibilities, and interactions — not the cross-service communication layer.

The first thing to do in an interview is not to draw classes immediately. Instead, ask clarifying questions to define the real scope of the parking lot you are building.

Useful questions include:

How big is the parking lot?
Does it have multiple floors?
How many entry and exit points are there?
What types of vehicles must be supported?
Do we need special spot types?
Is reservation or pre-booking required?
Are there emergency handling requirements?
The reason this matters is that a simple lot with one floor and one entry/exit is very different from a system with multiple floors and gates. Once the scale increases, you need allocation and routing logic, not just storage.

“Don’t design a parking lot in the abstract — design this parking lot, with its specific constraints.”

Watch out: Trying to solve every possible future extension in one shot usually makes the design too big to finish in interview time.

Key insight: In an LLD round, a smaller cleanly-scoped solution is often stronger than an ambitious incomplete one.

Key takeaway: Start by narrowing the problem with explicit assumptions, then design around the exact operational constraints.

Core Domain Modeling: Vehicle, Parking Spot, Parking Lot, and Ticket
Once the scope is defined, the next step is to identify the core models. The foundational entities discussed were:

Vehicle
ParkingSpot
ParkingLot
Ticket
These are the backbone of the design. A clean model should reflect the parking-lot business, not unrelated details from other domains.

Vehicle
For a parking lot, the Vehicle model should stay minimal:

vehicle number
vehicle type
That is enough to identify the vehicle and decide what kind of spot it needs. Driver identity, phone number, or other personal information was treated as unnecessary for the parking lot’s core workflow.

Key insight: The ticket can be associated with the vehicle number, so you do not need extra personal identity fields in this design.

Vehicle type should be modeled as an enum, with categories such as:

bike
scooter
car
truck
The instructor also emphasized not to model based on raw physical details like wheel count if that is not the business abstraction the parking lot actually needs.

Key insight: Model the business category, not the raw physical detail, unless that detail is truly needed by the system.

ParkingLot
The ParkingLot class acts as the coordinator. It manages entry/exit flow, spot assignment, and the broader orchestration around the lot.

Ticket
The Ticket is the record that connects:

the vehicle
the assigned spot
the entry time
the exit time
pricing-related information
It is the central object for tracking a parked vehicle’s lifecycle.

Key takeaway: The domain should be modeled around parking operations, with the ticket serving as the bridge between parking and billing.

Parking Spot Model and Behavior
A ParkingSpot is not the whole lot; it is one physical parking space inside the lot. The lot contains many such spots, each with its own identity and occupancy state.

A spot should have:

an ID/number
a spot type
a reference to the current vehicle
pricing-related information or a way to access pricing
Key insight: A parking spot should know its identity, what kind of vehicles it accepts, whether it is occupied, and how pricing is determined.

The spot type can reuse the same vehicle-type categories, which keeps the model simple instead of creating duplicate enums.

Availability
A spot can answer whether it is available:

if the vehicle reference is null, it is available
otherwise, it is occupied
This is not just data storage; it is a rule derived from the spot’s state.

Can the vehicle fit?
The more important behavior is something like canFit(vehicle):

Check if the spot is available.
Check whether the vehicle type matches the spot type.
Return true only if both conditions are satisfied.
A spot being empty is necessary, but not sufficient. A car cannot go into a bike spot just because it happens to be empty.

Key insight: Capacity is type-specific in a parking system, so occupancy must be checked together with compatibility.

Park and unpark
A good model should own the behavior that belongs to it:

park a vehicle by setting the spot’s vehicle reference
unpark a vehicle by returning the parked vehicle and clearing the reference
Key insight: A good model should not just store data; it should also own the behaviors that logically belong to it.

Watch out: Don’t make the parking spot a passive data holder. It should be able to decide availability, compatibility, parking, and removal.

Key takeaway: The parking spot is a self-contained domain object that knows how to validate, occupy, and release itself.

Ticket Design, Time Tracking, and Unique IDs
The Ticket is the object that captures the full parking stay.

What a ticket stores
The ticket should contain:

unique ID
vehicle
parking spot
entry time
exit time
pricing-related data or strategy
The ticket is what lets the system later compute how long the vehicle stayed and what it should cost.

Encapsulation and immutability
Class fields should generally be private, with getters and setters controlling access. The idea is to protect internal state.

final was described as a marker for values that should not change after initialization.

Key insight: Encapsulation matters: internal state should not be directly modified from outside the class.

Entry and exit flow
On entry:

create a ticket
record vehicle details
record entry time
assign a parking spot if one is available
On exit:

update the ticket with exit time
compute the duration
compute the price
free the parking spot
If no exit time is passed, use the current time as the default.

Duration is computed in milliseconds for precision, and the result can later be converted into hours or seconds as needed.

Key insight: Entry creates the record; exit later uses that same record to compute the final charge.

Unique ticket IDs
Every ticket must have a unique ID. This becomes important if the system grows to multiple parking lots, multiple entry points, or high-volume ticket creation.

The discussion mentioned scalable ID generation options such as:

UUID
Twitter Snowflake-style distributed IDs
A simple random ID is fine for some cases, but if you need ordering or efficient range-based access, time-ordered identifiers can be better.

UUID v4 vs UUID v7
UUID v4: random; good for uniqueness, but not ordered
UUID v7: time-ordered / sequentially biased; better for range queries and creation-time locality
Key insight: UUID v4 is random; UUID v7 is time-ordered / sequential in nature.

Watch out: A naive approach like timestamp + vehicle number may work in a small setup but can break as the system scales or becomes distributed.

Key takeaway: The ticket must carry enough information for billing and tracking, and its ID strategy should be chosen with scale in mind.

Pricing Strategy, Abstract Class, and Interface Design
Pricing was treated as a separate concern from the ticket itself. The goal is to keep the ticket generic and inject pricing behavior through abstraction.

Key insight: Keep pricing logic separate from ticket data. The ticket stores the stay; pricing strategy decides the amount charged.

Strategy pattern for pricing
The ticket should not care whether the pricing is for a bike, car, or truck. It should depend on a common pricing strategy abstraction and call a shared calculate function.

That means:

the ticket stores the parking facts
the strategy computes the fare
the concrete pricing type is hidden behind the abstraction
This removes vehicle-specific branching from the ticket class.

Interface vs abstract class
The design used both:

an interface to enforce the pricing contract
an abstract class to share reusable calculation logic
The interface defines what must exist. The abstract class can provide partial implementation.

Key insight: Use an abstract class when you want common structure plus reusable logic; use an interface when you want to enforce the contract.

Base pricing and concrete pricing classes
A base pricing layer provides the shared calculation method, while child classes provide the concrete values such as:

rate per hour
minimum charges
Concrete pricing types mentioned:

CarPricing
BikePricing
TruckPricing
A future SurgePricing implementation could also fit into the same structure.

The hierarchy can be thought of like this:

I Pricing Strategy
↓
BasePricing
/ | \
Car Bike Truck
The ticket receives a pricing strategy through dependency injection and simply uses it.

Key insight: The ticket should depend on the pricing abstraction, not on any specific vehicle pricing class.

Watch out: Don’t make tickets bike-only or car-only. That couples the ticket to one concrete type and makes the design fragile.

Key takeaway: Pricing should be pluggable, with the ticket depending on an abstraction and the pricing classes carrying the vehicle-specific values.

Supporting Patterns: Observer and Factory
Several patterns were mentioned as useful supporting tools in the parking lot design.

Observer pattern
The observer pattern is a good fit when the system needs to broadcast updates such as:

vehicle entered
vehicle exited
spot availability changed
This can power:

display boards
mobile notifications
Key insight: Whenever state changes need to be broadcast to multiple listeners, observer is a natural fit.

Factory pattern
The factory pattern is useful for creating objects when the exact type depends on input or configuration.

It was mentioned as especially useful for:

creating different Vehicle objects
possibly creating different Pricing objects as the system grows
Module separation
A clean implementation can be separated into:

models
enums
observers
strategy
services
The exact folder structure is less important than keeping responsibilities separate.

Key takeaway: Use observer for notifications and factory for object creation when type selection needs to be centralized.

Interview Approach and Scope Control
A recurring message was how to behave in the interview itself.

Define scope first.
Choose the essential classes.
Use patterns only where they help.
Build something runnable.
You should be comfortable stating assumptions like:

single floor
single entry/exit
basic vehicle types only
no special reserved parking
no emergency handling
That shows prioritization and control.

Key insight: In LLD interviews, the ability to make a reasonable assumption and proceed is a skill by itself.

The recommendation was also to practice many LLD problems in a real language such as Java or TypeScript, and to make sure the solution can actually run from a main/index entry point.

Watch out: Don’t wait for the interviewer to define every detail for you. Take ownership of the scope.

Key takeaway: A well-scoped, executable design is usually better than an over-ambitious one that never gets finished.

Quick Reference
Things to remember from this session
LLD focus: internal class structure, not cross-service communication
First move in interviews: ask clarifying questions to narrow scope
Core models: Vehicle, ParkingSpot, ParkingLot, Ticket
Vehicle model: keep it minimal — vehicle number + vehicle type
ParkingSpot responsibilities: availability, fit check, park, unpark
Ticket fields: ID, vehicle, spot, entry time, exit time, pricing data/strategy
Pricing: use strategy; ticket should not know concrete vehicle types
Abstraction layering: interface for contract, abstract class for shared logic
Good patterns: observer for updates, factory for object creation
ID strategy: prefer scalable unique IDs; consider UUID v7 / Snowflake-style thinking
Scope rule: build the smallest clean version first, then expand if needed

---

Session 2 :

This session covered a full parking lot low-level design (LLD) walkthrough: scoping the problem through clarifying questions, modeling the core entities, and structuring the solution with Strategy, Factory, Observer, Builder, and Singleton patterns.
It also dug into practical implementation concerns like ticket ID generation, pricing calculation, spot allocation, memory/storage trade-offs, and multi-process concurrency.
A recurring theme was keeping the design small, working, and defensible first, then extending it carefully.

Clarifying the Problem and Setting Scope
A strong LLD answer starts with requirements clarification instead of jumping straight into code. The first move is to ask what the parking lot actually needs to support: number of floors, entry/exit points, vehicle types, spot types, pre-booking, special handling for EVs or emergency vehicles, and so on.

The reason this matters is that the “best” design is not the most feature-rich one; it is the smallest working version you can confidently explain and extend. In interview terms, a design that is incomplete is worse than a simpler one that works end to end.

Key insight: Start with a basic, functioning scope — for example, one floor, one entry, one exit — and then describe how you would extend it.

Watch out: Trying to solve every possible parking-lot feature at once usually leads to an unfinished design.

Key takeaway: Clarify scope first, then build the smallest complete solution.

Core Domain Model: Vehicle, Spot, Ticket, ParkingLot, Observers
The core model is centered around a few minimal entities:

Vehicle: carries essential parking-related details like vehicle type and number plate
ParkingSpot: represents one slot in the lot, with a spot ID, spot type, and the currently parked vehicle
Ticket: issued when a vehicle enters; ties together the vehicle, spot, and timestamps
ParkingLot: orchestrates parking and unparking
Observer / notification mechanism: handles updates such as display boards or mobile notifications
The model is intentionally lean. For parking, you do not need a rich vehicle domain object with engine specs, tire count, airbags, etc. That level of detail would make sense in a different domain, like a car showroom, but not here.

Key insight: Model the business problem you actually have; do not build a universal vehicle model.

Ticket as the parking session record
A ticket is not just a receipt. It is the object that tracks the parking session:

ticket ID
vehicle
entry time
exit time
parking spot
This makes the ticket the source of truth for duration and billing. When the vehicle exits, the system uses the ticket to compute how long the vehicle stayed and how much it should pay.

Key insight: The ticket is the bridge between entry, occupancy, exit, and billing.

ParkingSpot responsibilities
A spot must represent more than just “an empty place.” It should know whether it is available and whether a given vehicle can fit.

A spot is available when its vehicle field is null/undefined. But availability alone is not enough: the vehicle type must also match the spot type. A bike should not occupy a truck spot, and a truck should not be placed in a bike spot.

Key insight: A spot must be both empty and compatible.

Key takeaway: Keep the core model small, but give each object the responsibility that naturally belongs to it.

Behavior Close to the Model: Park, Unpark, and Orchestration
A central low-level design principle here is to keep behavior close to the object that owns the data. The parking lot should mainly coordinate; it should not contain every detail of parking logic.

Key insight: In LLD, domain logic should live near the model, while services orchestrate.

That means:

ParkingSpot should know how to park/unpark a vehicle
ParkingLot should search for spots, call into the model, and manage the flow
services should not become giant “god classes” holding all business rules
Parking flow
The parking flow was described as:

Search for a suitable spot
Check that it is empty
Check that the vehicle fits
Park the vehicle
Create a ticket
Store the ticket
Notify observers
Return the ticket
If no spot fits, the system should fail gracefully, typically by returning null or rejecting the vehicle.

Unparking flow
The reverse flow is:

Validate the ticket
Fetch the ticket by ID
Calculate cost through the ticket’s pricing strategy
Free the spot through spot.unpark()
Optionally remove/archive the ticket
Notify observers
Key insight: The parking lot coordinates; the ticket and spot hold the real business details.

Key takeaway: Keep orchestration in the parking lot, but let the domain objects do the real work.

ParkingSpot Layout and Generating Spots from Configuration
Instead of hardcoding every spot manually, the design uses a layout configuration that describes how many spots of each type the lot should have.

A simple layout can look like this:

type SpotLayout = {
bike: number;
car: number;
truck: number;
}
The layout acts like a key-value configuration:

key = vehicle type
value = number of spots
Then the system can iterate through the layout and generate actual parking spot objects.

Key insight: A plain configuration object is often enough; don’t over-engineer the layout.

Iteration with Object.entries
The generated spots come from iterating through the layout with Object.entries(...), which gives each key-value pair in turn. If the layout says bike: 10, car: 10, truck: 10, the builder creates 10 spots for each category.

This makes the implementation generic: you can change the counts without rewriting the creation logic.

Key takeaway: Build spots from a typed layout so the lot is configurable at runtime.

Patterns: Strategy, Factory, Observer, Builder, Singleton
Several patterns were discussed, mainly as tools to keep the design clean as it grows.

Strategy Pattern
Use Strategy when behavior varies by type and you are seeing repeated if/else branching. Pricing is the clearest example: cars, bikes, and trucks can each have different pricing logic.

Rule of thumb: If you see repeated branching for behavior selection, think Strategy first.

The benefit is that you can swap algorithms without tangling them inside conditionals.

Factory Pattern
Use Factory when object creation itself should be centralized or hidden from the client. In this design, the factory can create pricing objects or vehicle objects depending on type.

Key insight: Use Factory for creation, Strategy for behavior.

Observer Pattern
The parking lot can notify external systems such as a display board or mobile app. Observers implement a common update() method so the parking lot can loop through them and notify each one uniformly.

Key insight: Observer lets one event fan out to multiple receivers.

Builder Pattern
The ticket object may grow large if it accumulates many fields. If the constructor starts getting too many parameters, switch to a builder so the object is assembled step by step.

Key insight: A bloated constructor is a sign that builder would make the design cleaner.

Singleton Pattern
Singleton was discussed as a possibility for the parking lot manager, but only if the domain truly guarantees one instance. If the real world allows multiple parking lots, singleton is the wrong fit.

Key insight: Use singleton only when the problem domain actually says “there must be only one.”

Key takeaway: Patterns are tools, not goals; use the ones that match the domain and make the design easier to defend.

Pricing Design: Strategy Hierarchy and Shared Calculation
Pricing was designed using a strategy hierarchy: separate pricing classes for bike, car, and truck, all implementing a common contract such as IPricingStrategy.

The shared contract defines the ability to calculate a charge. An abstract base class can then contain shared pricing behavior while concrete subclasses provide the type-specific values such as:

rate per hour
minimum charges
For example, bike, car, and truck pricing classes may all do the same calculation structure but with different numbers.

Key insight: If the math is the same and only the values differ, move the common logic into the parent class.

Why the base class exists
The logic duplication problem is the reason for the base class. Each subclass can keep its own rate and minimum charge, while the abstract class handles the shared calculate() flow. That keeps the design DRY.

Watch out: Strategy can lead to class explosion if you create too many specialized combinations, so think carefully about how many dimensions of variation you really need.

Possible extensions
The session also mentioned a second axis of pricing like search pricing or special-event pricing, separate from base pricing. That would add another layer of strategy if needed.

Key takeaway: Put shared calculation behavior in the base class and keep only the differing inputs in the concrete pricing classes.

Ticket Generation, Storage, and Lookup
Once a vehicle is parked, a ticket is created and stored. The simplest version uses a sequential counter for ticket IDs, but the important design question is how tickets are stored and retrieved later.

If you store tickets in a list or array, then finding a ticket at exit time requires searching through the collection. That becomes expensive as the number of tickets grows.

The better fit is a hash map or similar hash-based structure:

key: ticket ID
value: ticket object
That gives much faster lookup during exit.

Key insight: Design storage around future access, not just insertion.

Active tickets versus long-term records
The in-memory ticket store should not grow forever. The design recommended keeping only a small recent window in RAM and archiving the rest to a database. Older entries can be pruned by a scheduled cleanup job.

Key insight: In-memory structures should be asset-light; long-term history belongs in durable storage.

Key takeaway: Use a hashmap for active ticket lookup, but keep memory bounded with retention and cleanup.

Ticket ID Generation at Scale
Ticket ID generation becomes a real systems question once you imagine multiple parking lots, multiple cities, or multiple server processes.

A local incrementing counter works in a single-process toy setup, but it does not scale safely across distributed instances. GPS or location-based IDs are also unreliable because nearby locations can collide and GPS accuracy is imperfect.

One practical compromise mentioned for a parking-lot app is combining:

parking lot ID
vehicle number
date string
That can be good enough for a small, domain-specific system.

For larger distributed systems, the discussion pointed to dedicated ID-generation approaches such as:

Twitter Snowflake
UUID v4
UUID v7
ticketmaster-style approaches
Range queries matter
A hidden requirement is whether IDs help with range queries. Random identifiers like UUIDv4 are excellent for uniqueness, but poor for range-based querying because generated values do not cluster in any meaningful order.

Ordered or sequence-like IDs, such as Snowflake or UUIDv7, are better when you need nearby IDs to be query-friendly.

Key insight: Think beyond uniqueness — ordering and range-query behavior matter too.

Watch out: A simple local incrementer fails in multi-process systems, and adding timestamps alone does not fully solve collision problems.

Key takeaway: Choose an ID strategy based on scale and query patterns, not just on whether it “makes IDs.”

Notifications and Observer Wiring
The system uses observers to notify external parties when parking events occur. The parking lot can add, remove, and notify observers, and each observer responds through update().

Examples include:

display board
mobile notifications
owner app
manager mobile
The notification step is flexible: in a minimal implementation it may just log to the console, but in a real system it can update multiple outputs at once.

Key insight: The parking lot acts as the subject/publisher; observers are the receivers.

Key takeaway: Use a common observer contract so notification stays decoupled from the main flow.

Concurrency, Multi-Process Safety, and Database Locking
The design also touched on what happens when the system runs in multiple processes. That changes everything.

ID generation in multi-process systems
A local incrementing ID is unsafe when multiple servers can generate IDs at the same time. Even timestamps can collide if several nodes act simultaneously. The fix is to use an external shared ID source, such as Snowflake.

Spot allocation races
Another concurrency issue is two processes trying to reserve the same parking spot. If one node sees a spot as free while another is reserving it, a race condition occurs.

The recommended database-level solution is locking, such as:

SELECT ... FOR UPDATE
SKIP LOCKED
If one process has locked a row, other processes can skip it and move on to another spot.

Key insight: For concurrent resource allocation, rely on database locking rather than in-memory assumptions.

Database concepts to know
The session highlighted a few database topics worth revising:

atomicity
isolation levels
row locking
SKIP LOCKED
Watch out: This starts moving from LLD into HLD. Know where the boundary is so you don’t spend the whole interview on scaling concerns before finishing the core design.

Key takeaway: Multi-process safety requires external coordination for IDs and database locking for shared resources.

Interview Framing and Design Judgment
A major meta-lesson was how to perform in an LLD interview.

The goal is not to produce the most elaborate architecture possible. The goal is to produce a working baseline, explain your trade-offs, and show that you know where patterns fit.

Some strong interview habits from the discussion:

ask clarifying questions first
start with one floor, one entry, one exit
keep the solution working before adding complexity
use diagrams to reason about entities and relationships
be able to explain why a given pattern was chosen
discuss trade-offs honestly
Key insight: A good interview answer balances correctness, simplicity, and pattern awareness.

Key takeaway: Build a working core, then extend thoughtfully and explain the trade-offs clearly.

Quick Reference
Clarify scope first: floors, entries/exits, spot types, vehicle types, booking rules, special vehicles
Core entities: Vehicle, ParkingSpot, Ticket, ParkingLot, Observer
Parking flow: find spot → validate fit → park → create ticket → store ticket → notify
Unpark flow: validate ticket → calculate cost → free spot → optionally archive/delete ticket → notify
Strategy: use for pricing behavior variation
Factory: use for creating pricing/vehicle objects based on type
Observer: use for display board/mobile notifications
Builder: use when ticket construction gets too many fields
Singleton: only if the domain truly has one parking lot
Ticket storage: hashmap for active tickets
Memory strategy: keep recent tickets in RAM, archive older ones
ID generation: local counter works only in simple setups; Snowflake/UUIDv7 scale better
Range queries: random IDs like UUIDv4 are poor for ordered querying
Concurrency: use DB locking / SKIP LOCKED for spot reservation races
LLD boundary: finish the core design first, then move into scale and concurrency only as needed
