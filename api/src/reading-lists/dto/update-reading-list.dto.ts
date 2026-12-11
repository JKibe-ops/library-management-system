import { ArrayMaxSize, ArrayUnique, IsArray, IsString, MaxLength } from "class-validator";

export class UpdateReadingListDto {
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  @MaxLength(30, { each: true })
  bookIds!: string[];
}
