import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateSettingDto {
  @IsOptional()
  value?: any;

  @IsOptional()
  @IsBoolean()
  is_public?: boolean;
}
