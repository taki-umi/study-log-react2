import { Record } from "./record"

export class Records {
  constructor(public records: Record[]) {}

  getRecordList(): Record[] {
    return this.records
  }

  getRecordById(id: number): Record | undefined {
    return this.records.find((record) => record.id === id)
  }

  getTotalTime(): number {
    return this.records.reduce((total, record) => total + record.time, 0)
  }
}