import { Transform } from "class-transformer";
import {
  IsInt,
  IsISBN,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class CreateBookDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  author!: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsISBN()
  isbn!: string;

  @IsInt()
  @Min(0)
  @Max(1000000)
  totalCopies!: number;

  @IsString()
  @IsNotEmpty()
  genreId!: string;
}
