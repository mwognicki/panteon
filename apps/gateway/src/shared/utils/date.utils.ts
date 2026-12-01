import dayjs from "dayjs";

export class DateUtils {
  static now() {
    return dayjs().toDate();
  }
}
