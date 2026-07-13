import ITicketIdGenerator from "../interfaces/ITicketIdGenerator.js";

class TicketService {
  private idGenerator: ITicketIdGenerator;

  constructor(idGenerator: ITicketIdGenerator) {
    this.idGenerator = idGenerator;
  }

  generateTicketId(): string {
    return this.idGenerator.generate();
  }
}

export default TicketService;
