import { IsInt, IsNotEmpty, Max, Min } from 'class-validator';

export class UpdateThresholdDto {
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Max(100)
  threshold!: number;
}
