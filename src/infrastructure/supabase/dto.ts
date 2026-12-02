import { Record } from "../../domain/record"

export class RecordDto {
	constructor(
		public id: number,
		public title: string,
		public time: number,
	) {}
}

export const toRecordDomain = (dto: RecordDto): Record =>
	new Record(dto.id, dto.title, dto.time)
