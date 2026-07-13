export interface CheckOutResult {
  ticketId: string;
  vehicle: any; // Vehicle type (defined in task 2)
  spot: any; // ParkingSpot type (defined in task 2)
  entryTime: Date;
  exitTime: Date;
  durationHours: number;
  fee: number;
}
