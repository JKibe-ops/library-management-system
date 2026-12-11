import { LibrarySpace } from "@prisma/client";
import { IsEnum, IsString, Matches } from "class-validator";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateSpaceBookingDto {
  @IsEnum(LibrarySpace)
  space!: LibrarySpace;

  @IsString()
  @Matches(DATE_PATTERN, { message: "date must use YYYY-MM-DD format" })
  date!: string;

  @IsString()
  @Matches(TIME_PATTERN, { message: "startTime must use HH:MM 24-hour format" })
  startTime!: string;

  @IsString()
  @Matches(TIME_PATTERN, { message: "endTime must use HH:MM 24-hour format" })
  endTime!: string;
}
