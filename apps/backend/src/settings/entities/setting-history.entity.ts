import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Setting } from './setting.entity';

@Entity('settings_history')
@Index('idx_history_setting', ['setting_id', 'changed_at'])
export class SettingHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  setting_id: string;

  @ManyToOne(() => Setting, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'setting_id' })
  setting: Setting;

  @Column({ type: 'jsonb', nullable: true })
  previous_value: any;

  @Column({ type: 'jsonb' })
  new_value: any;

  @Column({ type: 'varchar', length: 255 })
  changed_by: string;

  @CreateDateColumn()
  changed_at: Date;
}
