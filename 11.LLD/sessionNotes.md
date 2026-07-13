Session 1 : LLD

Session Overview
This session covered the boundary between high-level design (HLD) and low-level design (LLD), then moved into the core SOLID principles most useful in LLD: SRP, OCP, LSP, ISP, and dependency inversion/injection.
It also introduced the big picture of design patterns — especially the Strategy pattern — and showed when and why patterns help with extensibility and maintainability.
A recurring theme was: keep responsibilities separated, depend on abstractions, and refactor when code starts accumulating unrelated behavior.

LLD, HLD, and Why Design Principles Matter
Low-level design is about the code-level structure of a software system: how a service, class, or module is implemented internally. You are no longer deciding broad system components; you are deciding how the actual code is organized and behaves.

HLD and LLD were contrasted clearly:

HLD is about system-wide structure: services, databases, communication paths, and trade-offs between them.
LLD is about what happens inside one service: how APIs are exposed, how controllers and services are arranged, and how internal components talk to each other.
For example, in HLD you think in terms of boxes and connections:

a User service talks to an Order service
the Order service talks to a database
communication might be through HTTP, gRPC, Kafka, or SQS
In LLD, you zoom into one service and ask:

how is the controller layer structured?
where does the business logic live?
how are internal responsibilities split?
Key insight: HLD asks, “How do services and systems connect?” LLD asks, “How is the internal code of one service organized?”

The reason LLD needs principles is simple: code that works today can become hard to patch and reason about as it grows. Old behavior must keep working, and new features should not break everything. That is why LLD is guided by design principles.

Why duplication is dangerous
A major warning was about duplicated logic scattered across functions or services. If X, Y, and Z all implement nearly the same logic, debugging becomes confusing:

what function should be changed?
which copy is the correct one?
why is behavior inconsistent?
“What function to change?”
Hard to debug.

Watch out: A service getting bigger is not always a sign of real complexity — sometimes it is just repeated code and bad separation.

Key takeaway: LLD is about making code predictable and maintainable by structuring responsibilities cleanly.

Single Responsibility Principle (SRP)
Single Responsibility Principle says a class or function should have only one reason to change. In practical terms, it should do one focused job and not mix unrelated behavior.

The intuition is that code becomes harder to maintain when one unit does too much. If one class both represents data, sends emails, and saves to the database, then changing one behavior can affect the others.

Key insight: If a function or class starts taking on multiple jobs, split it up.

Example: a simple sum function
A good sum function has one job: mathematical addition. If you start adding logging or API calls into the same function, it no longer has one responsibility.

sum
The issue is not that logging or API calls are bad — it is that they are different intents mixed into one place.

Example: a User class
A User class should primarily represent a user object, with properties like:

name
password
email
It is fine when it just handles user representation and basic accessors like getName() and setName().

The design goes wrong when you add unrelated behavior such as:

sending a welcome email
saving the user to the database
Now the class has multiple responsibilities:

representation
email sending
persistence
Key insight: A class should not drift away from the purpose for which it was created.

How to fix it
The solution is to separate responsibilities into different classes/services:

User — keeps user data and basic representation
EmailNotification — handles email-related behavior, such as sending the welcome email
UserService — handles user-related operations like saving or coordinating user logic
The key idea is separation, not inheritance. You do not force everything into one class and hope it stays manageable.

Practical way to think about SRP
Do not count responsibilities mechanically. Instead ask:

Are these behaviors trying to achieve the same goal?
Do they belong together conceptually?
Would changing one force changes in the others?
For example, sending an email, sending an SMS, and sending a letter are different channels, but they share the same goal: sending a message. If the system grows, they may deserve separate classes/implementations.

Key insight: SRP is often violated in real projects; the skill is spotting it early and splitting things before the class becomes hard to maintain.

Watch out: In real systems, classes often have dependencies and get messy. The point is not perfection — it is to recognize when a class is accumulating too many responsibilities.

Key takeaway: SRP keeps each class or function focused on one clear job.

Open/Closed Principle (OCP)
Open/Closed Principle means a module or class should be:

open for extension
closed for modification
That means when new behavior is needed, you should ideally add it without constantly editing existing, working code.

Key insight: OCP matters especially when the same feature keeps gaining new variants over time.

Payment processing example
A naïve payment processor might use a big if/else chain:

class PaymentProcessor {
processPayment(amount: number, type: string) {
if (type === "upi") {
console.log("Processing UPI payment");
} else if (type === "card") {
console.log("Processing card payment");
} else if (type === "paypal") {
console.log("Processing PayPal payment");
} else if (type === "bitcoin") {
console.log("Processing Bitcoin payment");
}
}
}
This works initially, but every new payment method forces you to edit the same function again. Over time:

the function bloats
maintenance becomes harder
existing behavior is more likely to break
The better direction is to create separate payment implementations and choose one when needed, instead of hardcoding every variant into one large function.

Strategy-style thinking behind OCP
The session repeatedly connected OCP to designs where you add new classes rather than modifying old logic. For payment systems, movement logic, pricing rules, and other “many variants of one action” problems, you want the core code to remain stable while new implementations are added around it.

Key insight: New behavior should usually come in as a new class or implementation, not as one more branch in an old function.

Watch out: A “do-everything” function tends to bloat over time, which hurts maintainability.

Key takeaway: OCP protects stable code by making future extensions additive instead of invasive.

Liskov Substitution Principle (LSP)
Liskov Substitution Principle says a child class should be usable anywhere its parent is expected without breaking correctness.

A simpler way to say it:

if code works with the parent type,
it should also work with the child type,
and the behavior should still make sense.
Key insight: A subclass should not surprise the code that uses it.

Bird, Sparrow, Penguin
The classic example was Bird as a parent class.

A common mistake is assuming:

all birds fly
That works for a sparrow, but not for a penguin or ostrich.

If Bird includes a required fly() behavior, then a penguin inheriting from Bird becomes a problem because the design expects behavior it cannot support.

The issue is not that penguins are not birds — they are. The issue is that the parent abstraction included behavior that not all subclasses can satisfy.

Why this becomes a real problem
Once that bad assumption exists, special-case handling spreads through the codebase:

one exception may seem manageable
but as the system grows, more code depends on the flawed abstraction
maintenance becomes painful
Key insight: Bad abstraction choices create repeated special-case handling throughout the codebase.

Watch out: If the parent class assumes something only some children can do, the inheritance design is wrong.

Key takeaway: LSP is about making inheritance safe and unsurprising — subclasses must fit the parent contract.

Interface Segregation Principle (ISP)
Interface Segregation Principle says interfaces should be small and focused. Do not force a client to implement methods it does not need.

Key insight: If something is getting too broad, break it up.

Bird and movement abstraction
A method like fly() becomes flaky if not every “bird” can fly. If you force every bird-like object to support flying, you create awkward implementations and fragile behavior.

The fix is to introduce a more general abstraction:

a bird moves
Then you can specialize movement:

FlyingBird → moves by flying
WalkingBird → moves by walking
Examples:

Sparrow → flying bird
Penguin → walking bird
This gives you a stable method like move() while allowing different behavior underneath.

Key insight: A good abstraction turns a risky, behavior-specific method into a predictable one.

Worker example
A larger interface like Worker can become bad when it assumes every implementer can do everything.

Originally, you might imagine:

human worker: work, eat, sleep
animal worker: work, eat, sleep
robot worker: work, but not eat or sleep
If everything is placed in one interface, the robot is forced to implement nonsense methods.

The better design is to split it into smaller interfaces:

IWorker
IEater
ISleeper
Then:

HumanWorker implements all three
AnimalWorker implements all three
RobotWorker implements only IWorker
Rule of thumb: “Anything that is getting bigger, break that thing.”

Practical threshold for splitting
A useful heuristic was given:

if a class does not need more than half of an interface’s methods, that is a strong signal to split it
if only 10–30% is irrelevant, you may not need to refactor yet
if more than 50% is irrelevant, refactor it
Watch out: Do not split interfaces for tiny mismatches. Split them when the interface is mostly irrelevant to an implementation.

Key takeaway: ISP keeps interfaces lean so implementations only depend on the behavior they actually need.

Dependency Inversion, Dependency Injection, and Inversion of Control
These ideas were explained together because they are closely related.

Inversion of Control (IoC)
Inversion of Control means your code does not directly control when something gets called. Instead, you hand that control to a framework, platform, or container.

The idea is: you register what should happen, and something else decides when to call it.

Key insight: Inversion of control means you hand control of execution to something else.

An analogy used was a function like getData():

instead of calling it yourself
you give it to a platform such as Google Cloud
the platform calls it when an event happens, like a user visiting your site
So the execution flow is “inverted” — the platform is in charge of triggering your code.

Dependency Injection
Dependency injection means a class receives the objects it depends on instead of creating them itself.

The main example was a UserService that needs database access to:

fetch a user
save a user
Rather than writing SQL directly, UserService depends on a database service.

The dependency is injected through the constructor:

UserService gets the DB service as an argument when it is created
it stores and uses that dependency later
This is constructor injection, a common form of dependency injection.

Key insight: Control is inverted because UserService owns the timing and usage of the dependency, instead of the dependency driving the logic.

Dependency inversion principle
The stronger design goal is that high-level code should depend on abstractions, not concrete implementations.

For example:

UserService should depend on an interface like IDatabaseService
concrete implementations can be MySQLService or PostgresService
That way:

the same UserService code can work with different databases
you can swap implementations later
you can choose implementations at runtime
Why abstraction matters
If UserService directly depends on MySQLService, then switching to Postgres or Cassandra requires rewriting or duplicating code. With an abstraction:

the consumer knows only the contract
the underlying implementation can change freely
This matters in real systems where:

premium customers might use one backend
non-premium customers another
teams may switch database providers over time
different clients may need different execution paths
Key insight: The consumer should depend on an abstraction, not a concrete class.

Key takeaway: Dependency inversion and injection make systems easier to swap, test, and evolve without rewriting business logic.

SOLID in Practice: How to Decide When to Refactor
The session also focused on practical decision-making, not just definitions.

How to spot a class that needs refactoring
A strong signal is behavior change. If adding a feature changes a class’s behavior in an uncomfortable way, that often means the class is doing too much and may violate SRP.

This is especially tricky with business objects, because real responsibilities are not always obvious. You need a clear understanding of the domain before deciding what should be split.

Practical rule of thumb
The speaker’s strongest practical emphasis was on:

SRP
ISP
Dependency Injection
These were treated as the most commonly useful principles in day-to-day design.

Open/Closed in practice
OCP was acknowledged, but not treated as something people follow rigidly all the time. The practical message was that code often starts rough, especially in early startup/MVP phases, and then gets refactored as the product grows.

Over-abstraction warning
Watch out: Applying SOLID everywhere can become overkill. If you constantly abstract without need, you may spend more time on architecture than on business logic.

Key takeaway: Use SOLID to improve maintainability, but don’t let it turn into unnecessary abstraction.

Design Patterns: The Big Picture
Design patterns were introduced as reusable structures for solving common object-oriented design problems. The session emphasized that patterns help you write code that is:

extensible
maintainable
understandable
Rule of thumb: Patterns exist to make codebases easier to grow, not just to make code look elegant.

The main categories discussed were:

Creational patterns — how objects are created
Behavioral patterns — how objects behave and communicate
Structural patterns — how objects are combined into larger systems
Creational patterns
Creational patterns focus on object creation.

The key reason this matters is that object creation has real system consequences:

multiple services can compete for the same database row
extra objects consume more memory
more RAM usage can mean more cost and worse performance
Key insight: Object creation affects resource usage and contention, not only code organization.

Behavioral patterns
Behavioral patterns are about:

how objects behave
how they communicate
how responsibilities are assigned
how algorithms are shared across objects
Examples mentioned included:

Iterator
Mediator
Key insight: Behavioral patterns are about collaboration: how objects communicate and divide responsibilities.

Structural patterns
Structural patterns deal with combining objects into larger structures — how individual components are assembled into a more complex whole.

The bridge analogy was used to motivate this idea: a bridge is not just one thing, but a structured combination of parts.

Key insight: Structural patterns are about composition — how multiple objects are arranged to form a bigger, usable whole.

Key takeaway: The three pattern families are: create objects well, organize behavior well, and assemble objects well.

Strategy Pattern
The Strategy Pattern was the most important pattern covered in detail. It is a behavioral pattern used when a system can behave in multiple ways depending on the rule you choose.

Key insight: If there are multiple ways to do the same thing, think “strategy” first.

Core intuition
A strategy is a swappable algorithm. The object using it does not need to know the details; it only needs a common interface.

This is useful when:

the behavior changes by context
you want to avoid big conditional blocks
you want to add new behavior without rewriting the caller
Why it is so common
Strategy fits problems where the same goal has different valid implementations:

payment flows
routing or movement logic
business rules that vary by customer or plan
game rules
pricing rules
The session specifically used several examples.

Splitwise-style expense splitting
Different ways to split an expense:

Equal split — five people share a ₹100 expense equally
Exact split — one person owes ₹20, another ₹30, etc.
Percentage split — assign percentages like 3%, 5%, etc.
Instead of using if equal / else if exact / else if percentage, you create separate strategies for each splitting rule.

Snakes and Ladders / dice rules
A game may have different ways to determine a move:

use the maximum of two dice
use the minimum
use the sum
Each rule is a separate strategy.

Ticket booking pricing
Different pricing modes can also be modeled as strategies:

default pricing
search pricing
normal pricing
VIP pricing
Payment processing
A payment processor can accept:

UPI payment strategy
card payment strategy
Bitcoin payment strategy
The processor remains unchanged while new strategies are added as new classes. This also supports dependency injection, because the strategy is supplied from outside.

PaymentProcessor
-> accepts IPaymentMethod
-> can work with UPIPaymentStrategy
-> can work with CardPaymentStrategy
-> can work with BitcoinPaymentStrategy
Key insight: Strategy pattern helps you stay open for extension while avoiding repeated modification of the same class.

How to recognize it
Look for problems where:

one action has multiple valid ways to perform it
the choice varies by case, customer, rule, or context
new variants are likely to be added later
Watch out: If every new variant forces you to edit the same class, the design is probably wrong for future growth.

Key takeaway: Strategy is the “multiple ways to do the same thing” pattern.

Practical Learning Advice and Pattern Study
The session also emphasized how to study patterns effectively:

learn them through examples, not theory alone
keep a repository of implementations
run and inspect code repeatedly
use them in small projects before interview prep
A recommended resource was Refactoring Guru, especially for seeing concrete pattern examples like Iterator and Mediator.

The broader advice was that only a handful of patterns are used frequently in practice and interviews, so it is better to understand those deeply than to memorize everything superficially.

Key takeaway: Patterns become useful when you can recognize the problem shape and map it to a familiar solution.

Quick Reference
LLD vs HLD
HLD: services, databases, communication between systems
LLD: code-level structure inside one service
HLD = boxes and connections
LLD = controllers, services, internal responsibilities
SRP
One class/function = one reason to change
If behavior starts piling up, split responsibilities
User should not also send emails and save to DB
OCP
Open for extension, closed for modification
Avoid large if/else chains for growing variants
Add new implementations instead of editing stable code repeatedly
LSP
Subclass must be usable wherever parent is expected
Don’t put assumptions in parent that only some children satisfy
Classic warning sign: Bird with fly() when penguins exist
ISP
Split large interfaces into focused ones
Don’t force implementations to support irrelevant methods
Example split: IWorker, IEater, ISleeper
Dependency Injection / Inversion of Control
DI: receive dependencies instead of creating them
IoC: framework/platform decides when to call your code
Depend on abstractions like IDatabaseService, not concrete DB classes
Design patterns
Creational: object creation
Behavioral: communication and responsibility sharing
Structural: combining objects into larger systems
Strategy Pattern
Use when one task has multiple valid ways to be done
Great for payments, splits, pricing, game rules, movement rules
Avoid hardcoded branches; use interchangeable implementations

---

Session 2 :

This session focused on low-level design (LLD) and the core SOLID principles, then moved into several classic design patterns: Strategy, Observer / Pub-Sub, Factory, Singleton, and Builder.
The examples were mostly practical and object-oriented, using familiar domains like payment systems, workers, notifications, transport objects, app config, and burgers.
A recurring theme was: use interfaces to define contracts, then keep concrete behavior flexible, replaceable, and easier to maintain as the system grows.

Low-Level Design and SOLID as the Foundation
Low-Level Design (LLD) is about designing code well at the class, object, and method level, especially in object-oriented stacks like Java, .NET, TypeScript, and similar backend environments. The main concern is not just whether the code works, but whether it stays clean, testable, and flexible when the application grows.

Key insight: LLD is not just about “making code work”; it is about organizing code so it stays clean when the system grows.

The session treated SOLID as the basic design vocabulary for good LLD. Each principle was shown through a concrete example so you can see what goes wrong when responsibilities get mixed, or when a design becomes too rigid.

S — Single Responsibility Principle
A class, function, or object should have one responsibility. If one object starts doing multiple unrelated jobs, it becomes harder to maintain and test.

A User object should represent user data such as name, email, gender, and address. It should not also send welcome emails or save itself to the database. Those are separate concerns.

A better design is to split responsibilities into separate pieces:

User — holds user data
EmailNotification — sends emails
UserService — coordinates saving and other user-related operations
Key insight: If a class starts doing “extra jobs,” it is usually becoming harder to maintain and test.

O — Open/Closed Principle
Code should be open for extension but closed for modification. You should be able to add new behavior without rewriting existing logic.

The payment processor example showed why a growing if / else if chain becomes a problem. If you add UPI, card, PayPal, and later Bitcoin, the same function keeps changing.

A cleaner design is to define a common interface such as Payment, then implement it in:

UPIPayment
CardPayment
PayPalPayment
BitcoinPayment
The processor depends on the interface, so it can support new payment types without changing its own code.

Key insight: Repeated if/else branches for type-specific behavior are a sign that the design probably wants polymorphism instead.

L — Liskov Substitution Principle
A child class should be usable anywhere its parent class is expected, without breaking behavior.

The classic example was Bird with a fly() method. That design breaks for birds like:

Sparrow — flies
Penguin — does not fly
If penguin.fly() is expected to work, the hierarchy is wrong. A better design is to model behavior more realistically:

FlyingBird — flies
WalkingBird — walks
Then Sparrow fits FlyingBird, and Penguin fits WalkingBird.

Key insight: A child class should not “fake” behavior it cannot truly support.

I — Interface Segregation Principle
Interfaces should be small and focused. A class should not be forced to implement methods it does not need.

The worker example showed the problem with one large interface that includes things like working, eating, sleeping, and walking. That may fit humans, but not robots.

A better approach is to split the interface into smaller ones:

work-related interface
eat-related interface
sleep-related interface
Then:

HumanWorker can implement all of them
RobotWorker can implement only the work-related one
Key insight: Large “god interfaces” create unnecessary methods and force unnatural implementations.

Watch out: In real systems, it is not always obvious how to split interfaces cleanly. You need a solid understanding of the business logic before you decide what belongs together.

Multiple Interfaces vs. Multiple Class Inheritance
The session also noted that in Java-like OOP:

a class can implement multiple interfaces
but cannot extend multiple classes
That is why interfaces are often used to compose capabilities, while class inheritance is reserved for a single strong “is-a” relationship.

Rule of thumb: Use interfaces to compose capabilities; use class inheritance for a single “is-a” relationship.

D — Dependency Inversion Principle
The Dependency Inversion Principle (DIP) says high-level code should not depend directly on low-level concrete classes. Instead, both should depend on abstractions.

The example used a UserService that needs to save and fetch users. It should not depend directly on MySQLService, because that hard-couples the service to one database implementation.

A better design is:

define an abstraction like IDatabase
implement it with MySQLService, PostgresService, etc.
inject the database into UserService, usually through the constructor
This is also an example of dependency injection: one service is passed into another rather than created internally.

Key insight: Depend on an interface, not a concrete implementation. This makes the higher-level service stable even when low-level implementations change.

Watch out: If your service creates its own dependencies directly, switching to another implementation later becomes painful.

Why SOLID matters overall
SOLID makes code more flexible through abstraction, but it can also feel heavier at first. The main lesson is that once you get used to seeing these patterns, you start recognizing where code is becoming too coupled, too broad, or too rigid.

Key takeaway: SOLID gives you the core rules for keeping object-oriented code clean, flexible, and easy to evolve.

Strategy Pattern
The Strategy pattern is used when you have multiple ways to do the same job and want to swap those ways without changing the main caller. The core structure is:

define a common interface
create multiple implementations of that interface
let the caller choose which implementation to use at runtime
Key insight: If you see a lot of branching for “same goal, different behavior,” your first thought should often be the strategy pattern.

The pattern is especially useful when you see if/else or switch logic that varies by type or rule. Instead of hard-coding those branches, you move the varying part into separate strategy classes.

Payment processing example
A payment system may support:

UPI
Card
PayPal
Bitcoin
The processor itself should not care how each payment method works internally. It should only know that each one can perform the same core action through a shared contract.

So you define an interface and then implement it differently for each payment type. The caller chooses the strategy at runtime, and the payment processor simply uses the interface.

Splitwise-style expense splitting example
The session also used expense splitting as a strategy example. Different ways to split the same expense can be modeled as separate strategies:

Equal split — split ₹100 among 5 people as ₹20 each
Exact split — assign exact amounts to each person
Percentage split — assign percentages like 20%, 20%, etc.
Each one is a different strategy, but all of them follow the same contract.

Cache eviction example
The pattern also fits eviction policies in a cache:

LRU — least recently used
LFU — least frequently used
The cache needs a way to decide what to evict, but that decision can vary. By extracting eviction into a strategy, the cache stays generic and new policies can be added later without changing the cache itself.

Key insight: Whenever the “decision rule” itself can vary, strategy is a strong candidate.

How to recognize strategy
Think strategy when you see:

one action with multiple implementations
runtime selection of behavior
branching based on type, category, or rule
code that could become a big if/else chain
“If there is branching, first think strategy.”

Key takeaway: Strategy helps you swap behavior cleanly when one task has several possible algorithms or policies.

Observer Pattern / Pub-Sub
The Observer pattern is a publish–subscribe design where one subject or publisher notifies many observers or subscribers when something happens.

Key insight: Observer helps one-to-many communication without hard-coding every receiver into the sender.

The mental model is simple:

a subject holds the state or event
multiple observers register interest
when the subject changes, it notifies all subscribed observers
This is the same basic idea behind YouTube subscriptions, notification systems, and many event-driven architectures.

YouTube-style example
A channel is the publisher, users are observers, and a video upload is the event.

The flow is:

Create a channel.
Create users.
Users subscribe to the channel.
The channel uploads a video.
All subscribed users are notified.
If a user unsubscribes, they stop receiving notifications.

The user object can be modeled as an implementation of an observer interface. That is what makes the system extensible: today the observer is a user, tomorrow it might be an email notifier, push notifier, or even a machine subscriber.

Key insight: The observer interface is what lets different kinds of subscribers plug into the same notification flow.

Why loose coupling matters
A bad design would hard-code notification calls inside the upload function. That creates tight coupling: if you add a new notification channel later, you must edit the publisher logic.

The observer pattern avoids this by letting the subject keep a list of observers and broadcast updates to them. The subject only knows about the interface, not the concrete subscriber classes.

Watch out: If adding a new subscriber requires changing the publisher’s code, the design is too tightly coupled.

Real-world alerting and pub-sub systems
The same pattern shows up in:

social media notifications
product availability alerts
YouTube subscriptions
incident alerts
SNS fan-out flows
systems involving PagerDuty, email, or calls
The session also linked this idea to pub-sub in distributed systems:

SNS is the clearest publish-subscribe example
SQS can also be part of event flows
Kafka can participate in similar fan-out patterns, though it is not the same as SNS
A useful mental model is:

publish once
subscribe many
Video upload pipeline example
The YouTube upload flow was used as a system design example. One upload event can fan out into multiple downstream workflows:

Transcoding / resizing — create 720p, 480p, and other versions
Content review / moderation — check for policy issues or objectionable material
other downstream services that need to react to the upload
This shows why pub-sub is so useful in larger systems: one event can trigger multiple independent actions without the uploader knowing about all of them.

React comparison
The session also mentioned that a similar idea appears in React. When state updates, the parts of the UI that depend on that state must be notified or re-rendered. Conceptually, the state acts like the publisher and the dependent UI parts act like subscribers.

Key takeaway: Observer / pub-sub lets one event fan out to many independent listeners while keeping the publisher loosely coupled.

Factory Pattern
The Factory pattern centralizes object creation so the client does not directly decide which concrete class to instantiate. The client asks for an object, the factory chooses the correct concrete class, and the client works with the result through a common interface.

Key insight: Move the decision of object creation out of the client and into a factory.

This avoids hard coupling between client code and concrete classes.

Transport example
The session used a transport domain to show why direct instantiation is messy. Suppose the system supports:

Truck
Ship
Drone
If the client creates these directly, it must know all concrete types and maintain branching logic to choose among them. That means:

tight coupling
repeated creation logic
changes every time a new transport type is added
A better approach is to define a common interface, such as ITransport, with a method like deliver(). Then Truck, Ship, and Drone all implement that interface.

The factory becomes the single place that decides which concrete object to return based on a requested type.

Static factory method
The session also mentioned using a static factory method, so the client can call creation logic directly on the class, without creating a factory instance first.

For example, the client can ask TransportFactory for a transport object and receive the correct implementation back.

Factory with extra enforcement
The factory example was extended further: when someone creates a transport like a truck, you may also want to enforce creation of related objects, such as its papers / legal documents. If the client creates the object directly, that rule can be bypassed. If the client uses the factory, the factory can enforce it.

Key insight: With a factory, you can enforce extra setup whenever an object is created.

Abstract Factory mention
The session briefly mentioned Abstract Factory as a “factory of factories”:

it creates a factory
that factory creates the object
This was only mentioned in passing and not developed further.

Key takeaway: Factory keeps object-creation logic centralized, hides concrete class choices, and can enforce related setup when objects are created.

Singleton Pattern
The Singleton pattern ensures that only one instance of a class exists and that every caller gets that same instance back. It is useful when you want one shared source of truth for application-wide state.

Key insight: If two places get the same singleton instance, changing it in one place affects what the other place sees.

The examples used were:

a database connection / database client
a logger
an app config / settings object
Why singleton helps
If an application has one shared config object, every page or feature reads the same settings. That means a theme or language change made in one part of the app is visible everywhere else.

The session used a dark mode example:

Home page sets theme to dark
About page reads the same config object
About page also sees dark
If each page had its own config object, one page could be dark while another stayed light, which would be inconsistent and confusing.

Enforcing a single instance
The session described the usual structure:

a private constructor to prevent direct creation
a private static field to store the instance
a getInstance() method that creates the object once if needed, then returns the same one thereafter
A typical flow is:

First call: instance is null, so create it and store it
Later calls: return the stored instance
AppConfig example
The config object was described with settings like:

this.setting = {
theme: "light",
language: "English"
}
The point was that this settings object should be shared across the whole app so every page reads and updates the same state.

Important caveat
The session noted that singleton becomes trickier in multithreaded languages like Java, because two threads can try to create the instance at the same time. That requires special handling. The discussion did not focus on threading in JavaScript.

Key insight: The basic singleton idea is simple, but concurrency can make the implementation much harder.

Key takeaway: Singleton gives you one shared instance for global state like config, logging, or database access.

Builder Pattern
The Builder Pattern is used when you need to construct a complex object step by step, especially when there are many optional parts.

Key insight: Builder is useful when object creation has many choices and optional parts.

The session used a burger analogy: instead of forcing one huge constructor with many arguments, you build the object gradually by choosing size, patty count, cheese, lettuce, sauce, onions, and so on.

Why the naive approach is bad
The bad design was a caller that has to pass a long chain of booleans or repeated condition checks. That makes the API messy, hard to understand, and difficult to extend when more options are added.

The caller should not need to remember a huge list of low-level details. A good API should be easy to use and scale as the object becomes more configurable.

Builder flow
The builder pattern gives you a fluent, step-by-step API that ends with a final build() call:

burgerBuilder
.setSize("small")
.addCheese()
.addLettuce()
.build();
The basic idea is:

the builder maintains the object being constructed
each method updates one part of the internal state
each method returns this so you can chain calls
build() returns the finished object
What this means
Inside the builder, this refers to the builder instance, not the object being built.

this = the current builder object
this.burger = the internal object under construction
That is why returning this enables chaining on the same instance.

Burger example walkthrough
The builder starts with a default burger, often with:

size = large
ingredients = empty list
Then each method changes the same internal burger:

setSize("small") changes the size
addCheese() adds cheese
addLettuce() adds lettuce
addTomatoes() adds tomatoes
build() returns the final burger
The session emphasized that the builder does not create a new burger on every step; it modifies one internal object gradually.

Why builder is better
Builder gives you:

readable construction steps
easier handling of optional fields
less confusion about argument order
a cleaner API for clients
Pattern familiarity
The session also noted that singleton and builder are among the most common patterns in application code, and that the best way to learn them is to implement them manually at least once.

Key takeaway: Builder makes complex object creation readable and flexible by letting you configure the object step by step and finish with build().

Quick Reference
LLD: design code so it stays maintainable as the system grows.
SOLID:
S: one responsibility per class/object
O: extend behavior without modifying existing code
L: child classes must be substitutable for parents
I: keep interfaces small and focused
D: depend on abstractions, not concrete classes
Strategy: use when one job has multiple interchangeable behaviors and branching is growing.
Observer / Pub-Sub: one publisher notifies many subscribers; useful for alerts, notifications, uploads, fan-out.
Factory: centralize object creation and keep client code away from concrete instantiation.
Singleton: one shared instance for global state like config, logger, or database access.
Builder: create complex objects step by step with fluent method chaining and .build()
Rule of thumb: if you see a lot of branching, think strategy; if you see one-to-many notifications, think observer; if object creation is messy, think factory or builder; if you need one shared state object, think singleton.

---

Session 3 :

This revision covers a set of core design patterns and how to recognize when each one actually helps: Strategy, Observer, Factory, Singleton, Builder, Decorator, and Chain of Responsibility. It also connects those patterns to SOLID principles and to LLD interview thinking using a parking-lot style system design example.

The main theme throughout is practical judgment: patterns are useful when they reduce real complexity, but they can become unnecessary overhead if the problem is small.

Design Patterns: the big picture and when to use them
Design patterns are reusable ways to structure code around recurring problems. They are not the same thing as SOLID principles: SOLID gives you design rules, while patterns give you common implementation structures that often help apply those rules in practice.

A recurring reminder was that patterns should solve real complexity. If there is only one simple path, adding a pattern can make the code harder to understand rather than easier.

Key insight: Use patterns to manage complexity, not to decorate simple code.

This is also why the same idea kept coming up across multiple patterns: if the system is tiny, direct code is often better; if the system has multiple interchangeable behaviors, multiple consumers, or complicated object creation, a pattern starts to pay off.

How to think about patterns in practice
Strategy helps when you have multiple interchangeable algorithms and need to choose at runtime.
Observer helps when one change must be broadcast to many listeners.
Factory helps when object creation should be centralized and hidden from the client.
Singleton helps when the app must share exactly one instance.
Builder helps when an object should be assembled step by step.
Decorator helps when you need to wrap and extend behavior dynamically.
Chain of Responsibility helps when a request should flow through a series of handlers.
Key insight: Pattern choice is mostly about matching the shape of the problem.

Key takeaway: Good design comes from matching the pattern to the real problem, not from forcing a pattern into every class.

Strategy Pattern
The Strategy pattern is used when you have multiple algorithms for the same task and want to choose among them at runtime.

The key idea is that the app already exists while the decision is being made. That makes it different from compile-time decisions, where the code structure is fixed before the program runs.

Key insight: Strategy is about selecting one of several interchangeable behaviors while the app is running.

Why it matters
Without Strategy, teams often end up with long if/else or switch blocks scattered through the codebase. That works for a small case, but it becomes messy when the number of algorithms grows.

Instead, Strategy keeps each algorithm separate, gives them a common contract, and lets the client choose one implementation as needed.

Examples discussed
The session used practical runtime examples:

Expense splitting

equal split
split by number of people
split by percentage
POS payment choice

UPI
card
These are all cases where the choice happens while the user is already interacting with the system.

How it is implemented
The usual mechanism is an interface:

define a common contract
implement multiple strategies under it
choose the right one at runtime
Key insight: Interfaces are central to Strategy because they make interchangeable algorithms look the same to the client.

When not to use Strategy
Do not use Strategy when:

there is only one algorithm
there are only a couple of simple branches
the abstraction adds more overhead than value
Watch out: If you are only choosing between one or two trivial cases, Strategy can become unnecessary complexity.

Key takeaway
Strategy is for runtime selection among multiple interchangeable algorithms, especially when you want to avoid hardcoded branching logic.

Observer Pattern
The Observer pattern is used when one change needs to be fanned out to many independent listeners. It is essentially a pub-sub model: one publisher changes, and all registered observers are notified.

Key insight: Observer is most valuable when one source must notify many consumers without tightly coupling to them.

Intuition
Think of a YouTube-style subscription flow:

a user subscribes to a channel
later the channel uploads a new video
every subscriber receives the update
That is the core observer idea: one source of truth, many subscribers, automatic notification.

Why it matters
Observer avoids manual checking and direct coupling. The publisher does not need to know the details of every subscriber; it just broadcasts updates to whoever registered interest.

That makes it useful when:

many parts of the system depend on one event source
maintainability matters
the notification flow would otherwise become messy
When not to use Observer
Do not overuse it when:

there is only one consumer
there are just one or two simple receivers
In those cases, a direct function call or a direct HTTP request is simpler.

Watch out: Small systems often become harder, not easier, if you introduce Observer too early.

Key takeaway
Observer is the right fit when one event or state change should reach many independent listeners without tight coupling.

Factory Pattern
The Factory pattern centralizes object creation so the client does not have to instantiate concrete classes directly.

The big idea is simple: the client should ask for an object, not worry about how that object is created.

Key insight: The factory takes creation responsibility away from the client and keeps object construction in one place.

Why it matters
If client code creates objects directly, it must know:

which concrete class to instantiate
what extra setup is required
what business rules apply at creation time
That spreads creation logic across the codebase and makes maintenance harder.

Transport example
The session used a transport system with:

ship
truck
drone
If the client directly creates these objects, it may bypass required creation rules. For example, a truck might need paperwork or some creation-time enforcement.

If each class handles both:

its own transport behavior, and
its own creation-related setup,
then those classes start doing too much and can violate Single Responsibility Principle.

Factory solution
A transport factory centralizes creation:

client code talks to the factory
the factory decides which transport object to create
the factory can also handle creation-related setup
This keeps client code lightweight and hides implementation details.

Key insight: Prefer one controlled place for unavoidable creation complexity rather than spreading it across every class.

When to use Factory
Use it when:

there are multiple objects to create
the correct object depends on conditions
you want to hide creation from the client
creation has rules or extra setup
When not to use Factory
Do not use it when there is only one obvious object and no meaningful decision-making.

Watch out: If the only choice is new Truck(), a factory can be overkill.

Factory and SOLID
The instructor tied this back to SRP:

the factory should ideally focus on creation
if it starts doing unrelated work, the design gets messy
Key takeaway: Use Factory when object creation itself is a source of complexity, not when the client can safely create the object directly.

Singleton Pattern
The Singleton pattern ensures that only one instance of a class exists across the entire application, and every request for that object returns the same instance.

Key insight: Singleton is about enforcing one shared instance, not just making creation convenient.

Why it matters
Singleton is useful when multiple instances would cause inconsistent state, such as:

a shared database connection manager
an application config object
App config example
The config object might hold:

theme
language
If different pages create different config objects, the app can behave inconsistently:

one page in dark mode
another page in light mode
different languages in different parts of the UI
That is exactly the kind of problem Singleton prevents.

How it works
The typical structure is:

Keep a private/static reference to the instance.
On getInstance(), check whether it already exists.
If not, create it once.
If yes, return the same instance.
if instance is null:
instance = new Object()
return instance
To enforce this:

use a private constructor
expose a getInstance method
That prevents other code from directly creating new objects.

Walkthrough
Home page calls AppConfig.getInstance()
no instance exists yet
a new config object is created and stored
Home page changes theme to dark
About page calls AppConfig.getInstance()
same instance is returned
About page sees the same config state
When to use Singleton
Use it for exactly one shared object, such as:

application config
shared connection manager
Watch out: If different modules create their own config objects, you lose consistency across the app.

Key takeaway: Singleton is a guardrail against accidental duplication of important shared state.

Builder Pattern
The Builder pattern is for constructing an object step by step, especially when there are many optional parts or configuration choices.

The classic example was a burger:

size
patties
cheese
lettuce
tomato
onions
sauces
The problem is not the internal construction logic itself; the main issue is that client code becomes hard to read if it has to pass a long list of positional arguments or booleans.

Key insight: Builder improves the client API by replacing confusing flags with readable, step-by-step method calls.

Why it matters
A bad call might look like:

large burger, 2 patties, true, true, true, true
Even if it works, the caller has no easy way to remember what each true means.

Builder makes the intent obvious:

set size
add cheese
add tomato
build
How it works
Builder methods usually:

mutate the same underlying object
return this
allow chaining
end with build(), which returns the finished object
That means you can write something like:

burgerBuilder
.setSize('small')
.addCheese()
.addTomato()
.build()
The role of this
The key mechanism is that each method returns the current builder object.

Key insight: Returning this is what makes chaining possible.

In the context of the builder:

this refers to the current builder instance
because the method returns that same object, the next method in the chain can run on it
The instruction to understand it was simple:

if you want to know what this means, look at the call site
the object before the dot is what binds this
Walkthrough
Create a default burger object.
Call setSize().
The builder updates the same object.
The method returns the builder again.
Call addCheese(), addTomato(), etc.
Call build() to get the final burger.
After build(), you should get the finished burger object, not the builder itself.

Where it shows up
The builder idea was connected to:

burger customization
food-ordering style customization
business objects with multiple optional features
CRM/cloud-style configuration, where a customer may want only some products or modules
When to think Builder
Builder is a strong candidate when:

you are assembling one object gradually
there are many optional pieces
the final API should read naturally
Watch out: The problem is usually not the conditionals inside the builder; it is making the client side confusing.

Key takeaway
Builder is for readable step-by-step construction of a single object, with this enabling fluent chaining.

Decorator Pattern
The Decorator pattern wraps an object with another object to add behavior or data without changing the original class.

Key insight: Decorator adds responsibility by layering wrappers around an existing object.

Why it matters
Decorator is especially useful when you need to add behavior dynamically or when you do not own the original class.

That matters for:

third-party objects
third-party builders
classes you cannot modify directly
If the original object is not yours, you cannot just add a new method to it. In that case, wrapping it is the clean way to extend behavior.

Coffee example
The coffee example was used to show both the problem and the solution.

Without a decorator, combinations can explode:

plain coffee
coffee with milk
coffee with sugar
coffee with milk and sugar
then add caramel
then add whipped cream
and so on
Every extra feature multiplies the combinations if each variant becomes its own class.

That creates class explosion.

With decorator:

you keep one base object
each add-on wraps the previous object
you can compose features dynamically
Cost example
The final cost was built step by step:

coffee = 10
milk = 5
sugar = 3
So:

10 + 5 = 15
15 + 3 = 18
The important idea is that each wrapper adds to the existing result instead of replacing it.

Why it helps
Decorator preserves the same overall interface, so the wrapped object can still be treated like the original object.

That means the client can keep using it normally while extra behavior is layered on top.

Builder vs Decorator
The two patterns can look similar because both involve adding things step by step, but their intent is different:

Builder = construct one object incrementally
Decorator = wrap an object to extend behavior
Builder is about assembly.
Decorator is about layering.

When to use Decorator
Use it when:

subclasses would explode combinatorially
behavior must be added dynamically
the original class is fixed or third-party
you want to avoid modifying the base class
Drawback
Decorator can be visually awkward because wrappers nest inside each other.

Watch out: The nesting can make code harder to read than builder-style construction.

Key takeaway
Decorator is the right choice when you need to layer behavior around an object, especially if the original class cannot be modified.

Chain of Responsibility
The Chain of Responsibility pattern passes a request through a sequence of handlers. Each handler either processes the request or forwards it to the next one.

Key insight: A handler should try to handle the request first, and only forward it if it cannot.

Why it matters
This pattern is useful when the correct handler depends on the request:

approval workflows
logging pipelines
validation chains
middleware-style processing
Instead of hardcoding a giant branching function, you organize responsibility as a chain.

Approval example
The session used an expense approval flow:

small requests may be auto-approved
a team lead can approve some amount
a manager can approve more
a director or CEO handles larger or special requests
If one handler cannot approve, it forwards to the next.

Structure of a handler
A handler typically needs:

a way to set the next handler
a way to handle the request
A good design also includes a canApprove-style check:

if the current handler can handle it, do so
otherwise, delegate to the next handler
Walkthrough
Suppose a request for 1,000 comes in:

team lead checks whether it can approve
if yes, approval stops there
if no, it passes to manager
manager checks the same way
if still no, it passes to director/CEO
The same idea can be extended to category-based approvals too, not just amount-based approvals.

Common pitfall
A bad implementation is to forward every request immediately just because a next handler exists.

That is wrong for this pattern.

Watch out: The current handler must first try to process the request; forwarding should happen only if it cannot handle it.

Why it helps
This design makes the system easier to extend:

add a new handler
insert it into the chain
avoid rewriting the whole approval function
Key takeaway
Chain of Responsibility lets a request travel through handlers until one of them can handle it, avoiding rigid centralized branching logic.

LLD Thinking: models first, then structure
For low-level design, the first step is to think in terms of models and real-world entities.

Key insight: Start with the domain objects, not with code structure.

Parking lot example: core models
The parking-lot example started with a small, practical set of objects:

Vehicle

stores the vehicle identity and relevant details
Ticket

represents the parking transaction
captures entry/exit state and other tracking info
ParkingSpot

represents a spot
tracks what vehicle it supports and whether it is occupied
The goal is to create a model that reflects the domain cleanly without overcomplicating it.

Interview strategy
For LLD interviews:

begin with a small, complete set of models
avoid overloading the design with too many classes too early
aim for a basic working solution within the time limit
There was also a reminder that interviewers often include one extra feature that changes the design significantly, so you need to understand the core model first.

Practice approach
A practical training plan was suggested:

type solutions by hand first
do several untimed questions
then practice under time pressure
Key insight: Speed comes after understanding. First learn the shape of the design.

Supporting structure
The design also mentioned common folder/grouping ideas:

exceptions
services
later, potentially config, enums, factories, strategies
Repository and storage
In these LLD exercises, the repository layer is the part that would normally talk to a database, but here persistence is simulated with in-memory data structures such as:

arrays
hash maps
Factory and strategy in the parking lot design
The parking-lot problem was also a place to apply patterns:

a factory can create different vehicle types
a strategy can handle pricing variations
Pricing was a particularly important use case:

base pricing
car pricing
default pricing
surcharge pricing
A future step was to combine factory and strategy by using a pricing factory that returns the right pricing strategy.

Complexity drivers
The design becomes harder when you add:

multiple floors
multiple entries
multiple exits
Those features increase the design complexity significantly.

Scope note
Multithreading was explicitly out of scope here.

Watch out: Concurrency questions tend to show up more in advanced or Java-heavy interviews, not usually in basic LLD rounds.

Key takeaway
For LLD, start with a small domain model, then introduce patterns like factory and strategy only where they clearly solve a design need.

Quick reference
Strategy

Use when one task has multiple interchangeable algorithms
Best for runtime selection
Common signal: avoid scattered if/else
Observer

Use when one event must notify many subscribers
Good for pub-sub and broadcast updates
Avoid when there is only one or two simple consumers
Factory

Use when object creation should be centralized
Good when the client should not know concrete classes
Avoid when there is only one obvious object to create
Singleton

Use when the app must share exactly one instance
Common for config or shared managers
Private constructor + getInstance()
Builder

Use when constructing one object step by step
Great for many optional fields
this enables chaining; build() returns the final object
Decorator

Use when you need to wrap and extend behavior
Strong when the original class is third-party or fixed
Helps avoid subclass explosion
Chain of Responsibility

Use when a request should move through multiple handlers
Each handler either handles or forwards
Good for approvals, validation, middleware
LLD interview approach

Start with domain models
Keep the first version small and complete
Add factory/strategy only when the design needs them
Use in-memory collections when repository/DB is being simulated
