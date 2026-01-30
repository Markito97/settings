export enum Environment {
  DEVELOPMENT = 'development',
  PRODUCTION = 'production'
}

export interface Setting {
  id: string;
  key: string;
  environment: Environment;
  value: any;
  is_public: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface SettingHistory {
  id: string;
  setting_id: string;
  previous_value: any;
  new_value: any;
  changed_by: string;
  changed_at: Date;
}

export interface CreateSettingDto {
  key: string;
  environment: Environment;
  value: any;
  is_public: boolean;
}

export interface UpdateSettingDto {
  value?: any;
  is_public?: boolean;
}
