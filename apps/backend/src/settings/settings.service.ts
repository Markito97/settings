import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Setting } from './entities/setting.entity';
import { SettingHistory } from './entities/setting-history.entity';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { Environment } from '@settings-platform/types';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting)
    private settingsRepository: Repository<Setting>,
    @InjectRepository(SettingHistory)
    private historyRepository: Repository<SettingHistory>,
    private dataSource: DataSource,
  ) {}

  async findAll(environment: Environment, includePrivate: boolean = false): Promise<Setting[]> {
    const query = this.settingsRepository
      .createQueryBuilder('setting')
      .where('setting.environment = :environment', { environment });

    if (!includePrivate) {
      query.andWhere('setting.is_public = :isPublic', { isPublic: true });
    }

    return query.getMany();
  }

  async findOne(key: string, environment: Environment, includePrivate: boolean = false): Promise<Setting> {
    const query = this.settingsRepository
      .createQueryBuilder('setting')
      .where('setting.key = :key', { key })
      .andWhere('setting.environment = :environment', { environment });

    if (!includePrivate) {
      query.andWhere('setting.is_public = :isPublic', { isPublic: true });
    }

    const setting = await query.getOne();

    if (!setting) {
      throw new NotFoundException(`Setting with key "${key}" not found for environment "${environment}"`);
    }

    return setting;
  }

  async findById(id: string): Promise<Setting> {
    const setting = await this.settingsRepository.findOne({ where: { id } });
    
    if (!setting) {
      throw new NotFoundException(`Setting with id "${id}" not found`);
    }

    return setting;
  }

  async create(createSettingDto: CreateSettingDto): Promise<Setting> {
    try {
      const setting = this.settingsRepository.create(createSettingDto);
      return await this.settingsRepository.save(setting);
    } catch (error) {
      if (error.code === '23505') { // Unique constraint violation
        throw new BadRequestException(
          `Setting with key "${createSettingDto.key}" already exists for environment "${createSettingDto.environment}"`
        );
      }
      throw error;
    }
  }

  async update(id: string, updateSettingDto: UpdateSettingDto, changedBy: string = 'system'): Promise<Setting> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get current setting
      const currentSetting = await queryRunner.manager.findOne(Setting, { where: { id } });
      
      if (!currentSetting) {
        throw new NotFoundException(`Setting with id "${id}" not found`);
      }

      // Save to history
      const history = queryRunner.manager.create(SettingHistory, {
        setting_id: id,
        previous_value: currentSetting.value,
        new_value: updateSettingDto.value !== undefined ? updateSettingDto.value : currentSetting.value,
        changed_by: changedBy,
      });
      await queryRunner.manager.save(SettingHistory, history);

      // Update setting
      if (updateSettingDto.value !== undefined) {
        currentSetting.value = updateSettingDto.value;
      }
      if (updateSettingDto.is_public !== undefined) {
        currentSetting.is_public = updateSettingDto.is_public;
      }
      
      const updatedSetting = await queryRunner.manager.save(Setting, currentSetting);

      await queryRunner.commitTransaction();
      return updatedSetting;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: string): Promise<void> {
    const result = await this.settingsRepository.delete(id);
    
    if (result.affected === 0) {
      throw new NotFoundException(`Setting with id "${id}" not found`);
    }
  }

  async getHistory(id: string): Promise<SettingHistory[]> {
    const setting = await this.findById(id);
    
    return this.historyRepository.find({
      where: { setting_id: setting.id },
      order: { changed_at: 'DESC' },
    });
  }
}
