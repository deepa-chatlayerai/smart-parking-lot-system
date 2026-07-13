interface ITransactionRepository {
  save(transaction: any): any; // Transaction type (defined in task 2)
  findByTicketId(ticketId: string): any | null; // Returns Transaction | null
  findByTimeRange(start: Date, end: Date): any[]; // Returns Transaction[]
  findActiveByPlate(plateNumber: string): any | null; // Returns Transaction | null
}

export default ITransactionRepository;
