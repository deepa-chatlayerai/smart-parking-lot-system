import ITransactionRepository from "../interfaces/ITransactionRepository.js";
import Transaction from "../Models/Transaction.js";
import { ValidationError } from "../errors/index.js";

class InMemoryTransactionRepository implements ITransactionRepository {
  private transactions: Map<string, Transaction> = new Map();

  save(transaction: Transaction): Transaction {
    // Check for duplicate active session
    const existingActive = this.findActiveByPlate(
      transaction.getVehicle().getPlateNumber(),
    );
    if (existingActive && existingActive.getId() !== transaction.getId()) {
      throw new ValidationError(
        "Vehicle is already parked with an active session",
      );
    }
    this.transactions.set(transaction.getId(), transaction);
    return transaction;
  }

  findByTicketId(ticketId: string): Transaction | null {
    return this.transactions.get(ticketId) || null;
  }

  findByTimeRange(start: Date, end: Date): Transaction[] {
    return Array.from(this.transactions.values()).filter(
      (t) => t.getEntryTime() >= start && t.getEntryTime() <= end,
    );
  }

  findActiveByPlate(plateNumber: string): Transaction | null {
    for (const t of this.transactions.values()) {
      if (
        t.getVehicle().getPlateNumber() === plateNumber &&
        t.getExitTime() === null
      ) {
        return t;
      }
    }
    return null;
  }
}

export default InMemoryTransactionRepository;
