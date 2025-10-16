import { IsInt, IsNotEmpty, IsOptional, IsString, Min, IsISO8601 } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsInt()
  @Min(0)
  stock!: number;

  @IsOptional()
  @IsISO8601()
  expiryDate?: string;
}
