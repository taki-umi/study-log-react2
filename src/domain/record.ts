export class Record {
  static TITLE_MAX = 20;

  private constructor(
    public id: number,
    public title: string,
    public time: number,
  ) {}

  static create(id: number, title: string, time: number): Record {
    if (title.length > Record.TITLE_MAX || title.length < 1) {
      throw new Error("タイトルは1文字以上20文字以下である必要があります")
    }
    if (time < 0) {
      throw new Error("時間は0以上である必要があります")
    }
    return new Record(id, title, time)
  }
}