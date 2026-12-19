import { Record } from "../../domain/record"

export class RecordDto {
	constructor(
		public id: number,
		public title: string,
		public time: number,
	) {}
}

export const toRecordDomain = (dto: RecordDto): Record => {
	try {
		return Record.create(dto.id, dto.title, dto.time)
	}
	catch (error) {
		throw new Error(`Failed to convert RecordDto to Record: ${error}`)
	}
}

