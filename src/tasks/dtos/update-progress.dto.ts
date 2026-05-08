import { IsInt, IsNotEmpty, Max, Min } from 'class-validator';

export class UpdateProgressDto {
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Max(100)
  progress!: number;
}
