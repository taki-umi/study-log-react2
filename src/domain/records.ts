import { Record } from "./record"

export class Records {
  constructor(private readonly records: Record[]) {}

  getRecordList(): Record[] {
    return this.records
  }

  addRecord(record: Record): Records {
    return new Records([...this.records, record])
  }

  updateRecord(updatedRecord: Record): Records {
    const updatedRecords = this.records.map((record) =>
      record.id === updatedRecord.id ? updatedRecord : record,
    )
    return new Records(updatedRecords)
  }

  deleteRecord(recordId: number): Records {
    const updatedRecords = this.records.filter((record) => record.id !== recordId)
    return new Records(updatedRecords)
  }

  getRecordById(id: number): Record | undefined {
    return this.records.find((record) => record.id === id)
  }

  getTotalTime(): number {
    return this.records.reduce((total, record) => total + record.time, 0)
  }
}