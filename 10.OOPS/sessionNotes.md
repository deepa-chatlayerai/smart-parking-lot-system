Session1 :

Object-Oriented Programming in Different Languages
The session then moved into OOP and how different languages support it differently.

OOP is a paradigm, not a single language feature. Languages choose how much of it to expose and how strictly to enforce it.

Examples given:

C++ supports many OOP features, including multiple inheritance
Java supports OOP but does not allow multiple inheritance of classes
JavaScript has weaker and less direct OOP machinery because it was originally designed as a functional language
Key insight: OOP does not feel the same in every language; the language decides which OOP features are strong, limited, or absent.

Recommendation for learning OOP
The recommendation was:

learn OOP in Java if possible
if staying in the JavaScript ecosystem, prefer TypeScript over plain JavaScript
TypeScript was presented as more disciplined and structured, with better support for explicit types and more Java-like object modeling.

TypeScript tooling note
A small TypeScript example was shown:

console.log("Hello World");
The dev command used was:

npm run dev
The point was simply to show that TypeScript can compile and run a .ts file cleanly.

Key insight: TypeScript makes OOP-style learning more structured than plain JavaScript.

Why We Need OOP
OOP was introduced as a way to work with objects rather than only functions.

The contrast was:

function-based programming: create functions, call them, forget them
object-based programming: model real entities as objects and manipulate them in a more structured way
The motivation is cleaner object creation, clearer state handling, and reusable behavior.

OOP is like a traffic light: if you follow the rules, your code stays orderly and efficient.

Key insight: OOP exists to make object creation and object manipulation more organized, reusable, and controlled.

Ways to Create Objects in JavaScript
JavaScript supports several object-creation styles, and they all relate to the same underlying idea: defining a schema or blueprint.

1. Object literal syntax
   const obj = {
   name: "Ukarsh",
   age: 20,
   city: "New York"
   };
   This is the most flexible option. You can add any keys you want, which makes it easy but less structured.

Watch out: Object literals do not enforce a common shape, so different objects may end up with different properties.

2. Constructor function
   function Person(name, age, city) {
   this.name = name;
   this.age = age;
   this.city = city;
   }

const person1 = new Person("Ukarsh", 20, "New York");
const person2 = new Person("Animesh", 22, "Delhi");
Constructor functions enforce a common structure. They are basically reusable blueprints for objects.

Key insight: A constructor function is a reusable object blueprint that helps enforce a schema.

3. Class
   class Vehicle {
   constructor(name, color, wheels) {
   this.name = name;
   this.color = color;
   this.wheels = wheels;
   }
   }

const ferrari = new Vehicle("Ferrari", "Red", 4);
const wagonR = new Vehicle("WagonR", "White", 4);
Classes are the more formal, modern way to define object blueprints.

Key insight: Classes and constructor functions serve closely related purposes — both create objects from a blueprint.

Class vs constructor function
The important teaching point was that:

classes define how object instances are created
constructor functions do the same conceptually
older JavaScript class syntax could be transformed into constructor-function style behind the scenes
Key takeaway: Objects are instances; classes and constructor functions are the blueprints.

Instance vs Static Members
A major OOP distinction discussed here is between instance members and static members.

Instance
An instance is an object created from a class. For example, a WagonR object is an instance of a Vehicle class.

Instance members
Instance members belong to each object individually. If a property is specific to one object, it is stored on the instance.

Examples:

name
age
city
You access them through the object:

user.name
Static members
A static member belongs to the class itself, not to individual objects.

You access it directly on the class:

User.count
This is useful for data that should be shared across all instances.

Key insight: A static property is shared by the class; an instance property lives on each object.

Example: User.count
A User class was introduced with the idea of:

name as an instance property
count as a static property
a method like greet()
The point was to track how many users exist through a shared class-level value.

When to use static
Static/class-level values are useful for:

banking or finance constants
shared configuration values
system-wide counters
anything that should not vary per object
The banking example used a common base repo rate concept: if the same value applies to everyone, it belongs at the class level.

Key insight: Use static when the value is common to all instances and should be accessed from the class, not each object.

Terminology
The session used:

instance property = property on a specific object
class property / static property = property on the class itself
It also noted that methods like apply, call, and bind exist as built-in function-related tools in this context.

Upcoming OOP Topics
The remaining OOP curriculum was outlined as:

Encapsulation
Abstraction
Polymorphism
Inheritance
Prototypal inheritance in JavaScript
Composition
These were planned as follow-up topics rather than fully covered here.

Key insight: The OOP coverage is continuing, and the next topics build on the class/instance/static foundation.

Miscellaneous Notes
There was also a brief logistics discussion:

some security topics such as 2FA, OTP authentication, and broader security coverage were queued for later
the remaining low-level design content was expected to include SOLID principles, design patterns, and a parking lot design problem
one final catch-up session was planned for any unfinished topics
There was also a note about wanting a smoother TypeScript workflow so files can be run more easily without manual steps.

Quick Reference
When to use WebSockets
chat apps
live collaboration
trading feeds
interactive multiplayer systems
any persistent, low-latency, two-way communication
When not to use WebSockets
mostly one-way updates
large-scale broadcast where polling is enough
server heartbeat / health coordination at large fleet scale
Alternatives
Polling: simpler, good for one-way or scale-heavy updates
Gossip protocol: better for large-scale server health coordination
CRDT: better for collaborative document syncing and conflict resolution
Core WebSocket concepts
persistent TCP connection
bidirectional messaging
frames
open until explicitly closed
expensive at scale because each connection uses server resources
Chat server essentials
store active connections in memory
accept or reject connections based on origin/request checks
listen for messages on each connection
broadcast to all connections except the sender
remove closed connections and notify others
JavaScript OOP basics
Object literal: flexible, unstructured
Constructor function: reusable blueprint
Class: modern blueprint syntax
Instance property: belongs to one object
Static property: belongs to the class, shared by all instances
Remember these code patterns
const ws = new WebSocket(url);
function Person(name, age, city) {
this.name = name;
this.age = age;
this.city = city;
}
class Vehicle {
constructor(name, color, wheels) {
this.name = name;
this.color = color;
this.wheels = wheels;
}
}
console.log("Hello World");
npm run dev
High-level decision rules
choose WebSockets when low latency and persistent two-way communication matter
choose polling when the data is mostly one-way and scale matters more
choose gossip for large-scale server health coordination
choose CRDTs for collaborative docs that must merge concurrent edits safely
Key takeaway: The important skill is matching the communication pattern and scale to the right mechanism, then using classes and static/instance structure cleanly when modeling objects.

---

Session 2:

This session covered core object-oriented programming ideas and how they connect in practice: encapsulation, abstraction, inheritance, polymorphism, interfaces, composition, and the JavaScript prototype chain.
A lot of the teaching used concrete examples like a bank account, coffee machine, animals/shapes, and robots to show when to hide details, when to reuse behavior, and when to enforce contracts.
It also touched on language differences across JavaScript, TypeScript, Java, and .NET.

Encapsulation: protecting state with access control
Encapsulation means bundling data and the functions that operate on that data into one unit, while hiding internal details from outside code. The practical goal is to stop outside code from directly corrupting an object’s state.

If internal fields are exposed directly, anything can mutate them arbitrarily. That makes the object brittle. Encapsulation instead lets you expose only the actions you want people to use, such as deposit() or withdraw(), rather than letting them edit balance freely.

Key insight: Encapsulation is about preventing outside code from directly corrupting an object’s state.

Access modifiers and visibility
The bank account example used access modifiers:

public: accessible from outside the class
private: accessible only inside the class itself
This kind of access control is native to languages like Java and .NET; TypeScript supports similar behavior. In plain JavaScript, enforcement is not built in the same way.

Bank account example
A simple account was described with:

a public owner
a private balance
a private PIN
class BankAccount {
public owner: string;
private balance: number;
private pin: number;

constructor(owner: string, pin: number) {
this.owner = owner;
this.pin = pin;
this.balance = 0;
}

withdraw(amount: number) {
if (this.pin !== pin) {
console.log("Invalid PIN");
return;
}
// withdraw logic
}
}
Because owner is public, outside code can read or change it. But balance and PIN are private, so TypeScript will block direct access from outside the class. Outside code cannot increment or overwrite those fields directly.

Inside the class, methods can still safely manipulate the private state. That is the point: the object stays in control of its own data.

Getters and setters
A private property can still be exposed safely through getters and setters. These give you controlled read/write access without opening the field directly.

A getter was shown like this:

get availableBalance() {
return this.balance;
}
Then outside code can read:

console.log(utkarshAccount.availableBalance);
A setter can be used for controlled updates:

set pinChange(newPin) {
this.pin = newPin;
}
Then:

utkarshAccount.pinChange = 1234;
Key insight: Use getters and setters when you want to protect internal state but still allow safe reading or updating through controlled paths.

Why it matters
Encapsulation adds guardrails. It helps you enforce rules like:

a deposit should not be negative
a deposit may need a maximum limit
a PIN should not be freely readable or writable from outside
Watch out: If a value is sensitive or must obey rules, do not let outside code change it directly.

Key takeaway: Encapsulation protects data by forcing all meaningful access through the class’s own methods.

Abstraction: hiding implementation details behind a simple interface
Abstraction is about exposing only what the user needs and hiding the implementation details. The user should interact with a simple interface while the complicated internal work stays out of sight.

Key insight: Abstraction hides the “how” and exposes only the “what.”

Coffee machine example
The coffee machine analogy captured this well. From the outside, you want to say “make coffee.” Internally, the machine might:

boil water
grind coffee beans
brew coffee
But the user does not need to know the internal steps. They only care that coffee gets made.

Car example
The same idea appears in driving:

you use the wheel, accelerator, brake, and gears
you do not need to know fuel injection, spark timing, or cylinder behavior
The internal mechanism exists, but it is abstracted away.

Real APIs that hide complexity
A few JavaScript APIs were mentioned as real examples of abstraction:

JSON.stringify() converts an object to a string without exposing how serialization works internally
array.sort() sorts arrays without requiring you to know the algorithm
fetch() hides lower-level networking details
Fetch vs XMLHttpRequest
fetch() was described as an abstraction over lower-level request handling. It hides connection details and a lot of response handling. XMLHttpRequest exposes more of that process and is useful for understanding how networking and error handling work internally.

You could also build a wrapper like myFetch, but the key point is the same: abstraction gives you a cleaner surface.

Key insight: Abstraction is the idea; encapsulation is the mechanism used to enforce it.

Watch out: Don’t expose internal helper steps as public methods if users only need the final action.

Key takeaway: Abstraction keeps the interface simple by hiding the messy internal process.

Encapsulation vs abstraction
These two concepts were discussed together because they reinforce each other.

Encapsulation = protect data and control access to it
Abstraction = hide implementation details and expose a simple interface
In practice:

getters/setters are an encapsulation tool
private helper methods and simple public methods support abstraction
The design question is always:

what should outside users actually need?
what should stay hidden?
which parts must be private?
For a coffee machine, users need makeCoffee(), not boilWater().
For an account, users may need a safe balance view and a controlled PIN change, but not direct field access.

Key takeaway: Encapsulation enforces the boundaries that abstraction depends on.

Inheritance: reusing shared properties and behaviors
Inheritance means one class acquires properties and behaviors from another class. The idea was explained with the parent/child analogy: the child gets some things from the parent, but still has its own features.

Key insight: Inheritance helps avoid repeating the same code in multiple classes.

Properties and behaviors
Here, properties are class fields/attributes, and behaviors are methods.

Inheritance allows a child class to reuse both:

the parent’s properties
the parent’s methods
Animal example
The Animal, Dog, and Cat example showed why inheritance matters.

Animal is the broader category:

animals eat
animals sleep
animals move
So Animal becomes the parent class or superclass.

Dog and Cat are more specific:

each still has name
each still eats and sleeps
each also has its own unique behavior or properties, like breed
If Dog and Cat each define eat() and sleep() separately, the code is duplicated. Inheritance moves the shared behavior into Animal.

Key insight: If multiple classes share the same blueprint, pull the common part into a parent class.

extends and constructor flow
Inheritance is expressed with extends, such as:

Dog extends Animal
Cat extends Animal
When a child class extends a parent class, the child constructor must call the parent constructor using super.

super points to the parent class
super() calls the parent constructor
the parent constructor must run before the child finishes initializing
If you omit super in this setup, you get an error like:
“constructor for derived class must contain a super call”

Walkthrough: Dog extends Animal
The parent class needs a name.
The child class needs:

the inherited name
its own breed
So the flow is:

child constructor receives name and breed
super(name) sends name to the parent constructor
parent initializes this.name
child initializes this.breed
The result:

name lives in the parent part of the object
breed lives in the child part
Shared methods are not copied
Two dog objects were created, such as Labrador("Tommy") and Pug("Jerry"). Their inherited methods like eat() and sleep() were shown to work.

The methods were also compared as references and found to be the same function reference, which shows that inherited methods are shared rather than duplicated per instance.

Key insight: Inherited methods are shared through the prototype chain, so multiple objects can use the same function instead of copying it.

Benefits and caution
Inheritance gives you:

less repeated code
easier maintenance
shared behavior in one place
memory savings because methods are reused
Watch out: Inheritance is best when the relationship is truly is-a. Don’t use it just because it’s available.

Key takeaway: Use inheritance to reuse meaningful shared behavior, not to force unrelated things into one hierarchy.

Polymorphism: one operation, many forms
Polymorphism means “one thing can take many forms.” The word was broken down as:

poly = many
morph = form
Key insight: Polymorphism is about the same operation or interface producing different behavior depending on the object.

A good intuition was the power button on a TV remote: same button, different effect depending on the device.

Shapes example
Different shapes all have an area, but each shape computes it differently:

circle → πr²
rectangle → width × height
square → side × side
triangle → base × height / 2
So the same conceptual action, area, leads to different implementations depending on the object.

Polymorphism is what makes that pattern useful: you can call the same method and let the object determine the correct behavior.

Overloading and overriding
Polymorphism was linked to two classic mechanisms:

overloading
overriding
The important distinction made was that JavaScript does not support Java-style function overloading. If you define the same function name again, the later definition replaces the earlier one.

TypeScript adds structure and type safety, but it still does not fully reproduce Java’s overloading model in the same way. Overriding, however, is supported.

Key insight: If you want to learn OOP concepts like overloading and overriding deeply, Java is a cleaner reference point than JavaScript.

Key takeaway: Polymorphism lets the same call produce different behavior, but JavaScript is limited compared with Java in overloading support.

Interfaces: enforcing a contract
An interface is a contract or schema that says what methods or properties something must have, without necessarily defining how they work.

Key insight: Interfaces are about enforcing a required shape or behavior, not just describing it loosely.

Why interfaces matter
Interfaces are useful when you want:

uniformity
guarantees
enforcement
For example, if several shapes need to provide:

area()
perimeter()
then an interface ensures every shape exposes those members.

Shape interface example
The shape example made the need for enforcement clear:

a Circle has a radius
a Rectangle has length and width
each shape computes area differently
An interface can require that all shapes provide area() and perimeter(), while each class implements its own version.

extends vs implements
The difference between inheritance and interfaces was emphasized:

extends = inheritance
implements = interface contract
With implements, the class must define every required method. If it does not, compilation fails with an error like:

Class circle incorrectly implements interface shape
This is the strict enforcement that classes alone do not provide.

Why a class alone is not enough
The circle/perimeter example showed the problem: a child class can inherit a parent method that returns 0, even though the circle has a valid radius. The object exists, but the behavior is wrong because the child never supplied its own implementation.

That’s the weakness of using a class as a pseudo-contract: it can compile while still leaving missing behavior hidden.

Watch out: Avoid dummy parent methods like return 0 when the method is really meant to be required per child class.

When to use what
Use a class when behavior is generalized and shared implementation makes sense
Use an interface when you want every implementation to provide its own version of required methods
Key takeaway: Interfaces enforce the shape of the behavior; classes are better for shared implementation.

Composition: combining parts instead of inheriting everything
Composition means building an object by combining smaller parts or properties instead of inheriting from a parent class. The core contrast is:

inheritance = “is-a”
composition = “has-a”
Key insight: Composition gives flexibility because you assemble behavior from parts instead of inheriting a fixed bundle.

Why composition matters
Inheritance can be restrictive. You may only need a few capabilities, but the parent class gives you everything it has. That can create unnecessary baggage and tight coupling.

The “banana vs jungle” analogy captured this well: if you only need a banana, getting the whole jungle is not efficient.

Robot example
Inheritance works for clear specializations:

cleaning robot is a robot
flying robot is a robot
But it gets awkward when one object needs multiple capabilities, like a robot that can both fly and clean. A single inheritance tree becomes rigid and hard to scale.

Composition with single-purpose classes
The composition approach was to create focused parts:

Mover → moves
Flyer → flies
Cleaner → cleans
Then assemble robots from the capabilities they need.

Examples:

a super cleaning robot has:
mover
flyer
cleaner
a move-clean robot has:
mover
cleaner
This is a has-a relationship. You add only the capabilities required by the object.

Trade-off
Inheritance gives structure and a clear identity
Composition gives flexibility and scales better when feature combinations multiply
The session noted that composition is often favored in larger systems, though inheritance is still common in older codebases and legacy design.

Key takeaway: Use composition when you need to combine capabilities flexibly, especially if many feature combinations are possible.

JavaScript prototypes: the hidden mechanism behind object behavior
JavaScript objects are backed by a prototype chain. Many built-in behaviors come from this hidden structure rather than being written directly on each object.

Key insight: In JavaScript, objects are backed by prototypes, and many built-in methods come from this chain.

What a prototype is
A prototype is an object attached behind the scenes that provides additional properties and methods.

If you create a person object with fields like name and age, it also has a prototype attached to it. That prototype provides inherited behavior.

toString() example
When you call:

person.toString()
the method is not on the person object itself. JavaScript resolves it through the prototype chain.

The same idea applies to methods like:

constructor
hasOwnProperty
toString
valueOf
These are standard object behaviors inherited through the prototype chain.

Why this matters
This mechanism is what allows JavaScript objects to behave like objects even when they do not explicitly define every method.

The prototype chain was described as:

your object
its prototype
that prototype’s prototype
and so on
This topic was presented as important background for JavaScript, but not something to over-focus on unless you need deeper language knowledge.

Key takeaway: JavaScript’s object behavior is powered by prototypes, and inherited methods like toString() come from that chain.

Base keyword and .NET inheritance
In .NET, base plays the same role that super plays in Java: it refers to the base class from a derived class.

Key insight: Languages may use different keywords, but the inheritance idea is the same: reach into the parent class from the child class.

The practical takeaway was simply:

use base in .NET
use super in Java-style inheritance
Event propagation: bubbling and capturing
The session briefly mentioned event bubbling and event capturing as important browser behavior.

Capturing: the event travels from outer elements down toward the target
Bubbling: the event travels from the target back up through its ancestors
Key insight: Event propagation is a real browser concept worth knowing if you work with frontend JavaScript.

Key takeaway: Events move through the DOM in a defined direction, and you should know both capturing and bubbling.

Multiple inheritance and the diamond problem
Multiple inheritance means a class inherits from more than one parent class. It sounds convenient, but it introduces ambiguity.

The classic issue is the diamond problem:

Animal has a greet() method
Machine also has a greet() method
RobotDog inherits from both
if RobotDog.greet() is called, which parent implementation should it use?
That ambiguity is why many languages avoid multiple inheritance of classes.

Language support
The session noted:

JavaScript, Java, and .NET do not allow multiple inheritance of classes
C++ does allow it
C++ handles the ambiguity with internal resolution mechanisms, but the main study point is simply that multiple inheritance exists and the diamond problem is the reason it is often restricted.

Key takeaway: Multiple inheritance creates method-resolution ambiguity, especially in the diamond problem.

Quick Reference
OOP concepts at a glance
Encapsulation: protect data; keep sensitive fields private; use getters/setters or methods to control access
Abstraction: hide implementation details; expose a simple interface
Inheritance: reuse shared properties and methods with extends
Polymorphism: same operation, different behavior depending on the object
Interfaces: enforce a required contract with implements
Composition: build objects from parts; “has-a” rather than “is-a”
Keywords and rules
public → accessible outside the class
private → accessible only inside the class
super() → calls the parent constructor
extends → inheritance
implements → interface contract
base → .NET equivalent for referring to the parent class
Design rules to remember
Put shared behavior in the parent only when the relationship is truly is-a
Use an interface when every implementation must provide its own version of a method
Avoid parent “dummy” implementations like return 0 for required behavior
Prefer composition when you need to mix capabilities flexibly
Keep internal steps private if users only need the final action
JavaScript-specific reminders
JavaScript does not support Java-style function overloading
Overriding is supported
Built-in object methods often come from the prototype chain
toString(), hasOwnProperty(), and similar methods are inherited, not usually defined directly on your object
Useful mental models
Encapsulation = guardrails
Abstraction = hide the how
Inheritance = reuse a shared blueprint
Interface = required contract
Composition = assemble from parts
Prototype = hidden source of inherited behavior in JavaScript
