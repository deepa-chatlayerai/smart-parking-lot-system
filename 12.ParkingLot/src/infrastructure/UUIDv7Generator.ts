import ITicketIdGenerator from "../interfaces/ITicketIdGenerator.js";

class UUIDv7Generator implements ITicketIdGenerator {
  private lastTimestamp: number = 0;
  private sequence: number = 0;

  generate(): string {
    let timestamp = Date.now();
    let retries = 0;
    const MAX_RETRIES = 3;

    // Handle clock regression with retry logic
    while (timestamp < this.lastTimestamp && retries < MAX_RETRIES) {
      retries++;
      timestamp = Date.now();
    }

    if (timestamp < this.lastTimestamp) {
      // After retries exhausted, use last known timestamp
      timestamp = this.lastTimestamp;
    }

    if (timestamp === this.lastTimestamp) {
      this.sequence++;
      if (this.sequence > 0xfff) {
        // Overflow — wait for next millisecond
        while (Date.now() <= this.lastTimestamp) {}
        timestamp = Date.now();
        this.sequence = 0;
      }
    } else {
      this.sequence = 0;
    }

    this.lastTimestamp = timestamp;

    // Build UUID v7:
    // Bytes 0-5: 48-bit timestamp
    // Byte 6: version (7) in high nibble + 4 bits of seq
    // Byte 7: 8 bits of seq
    // Byte 8: variant (10) in high 2 bits + 6 random bits
    // Bytes 9-15: 56 random bits

    const timestampHex = timestamp.toString(16).padStart(12, "0");
    const seqHex = this.sequence.toString(16).padStart(3, "0");

    // Random bits for remaining bytes
    const randomBits = this.getRandomHex(16);

    // Format: xxxxxxxx-xxxx-7xxx-yxxx-xxxxxxxxxxxx
    const timeLow = timestampHex.slice(0, 8);
    const timeMid = timestampHex.slice(8, 12);
    const verAndSeqHigh = "7" + seqHex.slice(0, 3);
    const variantAndRand =
      (0x80 | Math.floor(Math.random() * 0x3f)).toString(16).padStart(2, "0") +
      randomBits.slice(0, 2);
    const node = randomBits.slice(2, 14);

    return `${timeLow}-${timeMid}-${verAndSeqHigh}-${variantAndRand}-${node}`;
  }

  private getRandomHex(length: number): string {
    let hex = "";
    for (let i = 0; i < length; i++) {
      hex += Math.floor(Math.random() * 16).toString(16);
    }
    return hex;
  }
}

export default UUIDv7Generator;
