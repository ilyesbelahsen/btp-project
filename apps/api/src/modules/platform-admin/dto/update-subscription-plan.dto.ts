import {
  IsBoolean,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

const MAX_PLAN_VALUE = 2_147_483_647;

export class UpdateSubscriptionPlanDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @IsInt()
  @Min(0)
  @Max(MAX_PLAN_VALUE)
  monthlyPriceCents: number;

  @IsInt()
  @Min(1)
  @Max(MAX_PLAN_VALUE)
  maxWorkers: number;

  @IsInt()
  @Min(1)
  @Max(MAX_PLAN_VALUE)
  maxActiveChantiers: number;

  @IsInt()
  @Min(1)
  @Max(MAX_PLAN_VALUE)
  maxPatrons: number;

  @IsInt()
  @Min(1)
  @Max(MAX_PLAN_VALUE)
  maxComptables: number;

  @IsInt()
  @Min(1)
  @Max(MAX_PLAN_VALUE)
  maxConducteurs: number;

  @IsInt()
  @Min(0)
  @Max(MAX_PLAN_VALUE)
  monthlyAiAnalysisLimit: number;

  @IsBoolean()
  isSellable: boolean;
}
