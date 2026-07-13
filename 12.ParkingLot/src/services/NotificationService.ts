import IObserver, { ParkingEvent } from "../interfaces/IObserver.js";

class NotificationService {
  private observers: IObserver[] = [];

  register(observer: IObserver): void {
    this.observers.push(observer);
  }

  unregister(observer: IObserver): void {
    this.observers = this.observers.filter(
      (o) => o.getName() !== observer.getName(),
    );
  }

  notifyAll(event: ParkingEvent): void {
    for (const observer of this.observers) {
      try {
        observer.update(event);
      } catch {
        // Non-blocking: skip failed observer and continue
        console.error(`Observer ${observer.getName()} failed to process event`);
      }
    }
  }
}

export default NotificationService;
