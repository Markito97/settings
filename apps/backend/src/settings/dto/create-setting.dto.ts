import { IsString, IsEnum, IsBoolean, IsNotEmpty } from 'class-validator';
import { Environment } from '@settings-platform/types';

export class CreateSettingDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsEnum(Environment)
  environment: Environment;

  @IsNotEmpty()
  value: any;

  @IsBoolean()
  is_public: boolean;
}
