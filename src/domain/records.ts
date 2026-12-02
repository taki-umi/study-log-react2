import { Record } from "./record"

export class Records {
  constructor(public records: Record[]) {}

  getRecordList(): Record[] {
    return this.records
  }

  getTotalTime(): number {
    return this.records.reduce((total, record) => total + record.time, 0)
  }
}