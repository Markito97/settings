import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, Unique } from 'typeorm';
import { Environment } from '@settings-platform/types';

@Entity('settings')
@Unique(['key', 'environment'])
@Index('idx_settings_key_env', ['key', 'environment'])
export class Setting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  key: string;

  @Column({
    type: 'enum',
    enum: Environment,
  })
  environment: Environment;

  @Column({ type: 'jsonb' })
  value: any;

  @Column({ type: 'boolean', default: false })
  @Index('idx_settings_public', { where: 'is_public = true' })
  is_public: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
