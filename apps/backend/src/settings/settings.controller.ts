import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Headers } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { ApiTokenGuard } from '../auth/guards/api-token.guard';
import { Environment } from '@settings-platform/types';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  async findAll(
    @Query('environment') environment: Environment = Environment.DEVELOPMENT,
    @Headers('x-api-token') apiToken?: string,
  ) {
    const includePrivate = !!apiToken && apiToken === process.env.API_TOKEN;
    return this.settingsService.findAll(environment, includePrivate);
  }

  @Get(':key')
  async findOne(
    @Param('key') key: string,
    @Query('environment') environment: Environment = Environment.DEVELOPMENT,
    @Headers('x-api-token') apiToken?: string,
  ) {
    const includePrivate = !!apiToken && apiToken === process.env.API_TOKEN;
    return this.settingsService.findOne(key, environment, includePrivate);
  }

  @Post()
  @UseGuards(ApiTokenGuard)
  async create(@Body() createSettingDto: CreateSettingDto) {
    return this.settingsService.create(createSettingDto);
  }

  @Patch(':id')
  @UseGuards(ApiTokenGuard)
  async update(
    @Param('id') id: string,
    @Body() updateSettingDto: UpdateSettingDto,
    @Headers('x-api-token') apiToken?: string,
  ) {
    return this.settingsService.update(id, updateSettingDto, apiToken || 'system');
  }

  @Delete(':id')
  @UseGuards(ApiTokenGuard)
  async remove(@Param('id') id: string) {
    await this.settingsService.remove(id);
    return { message: 'Setting deleted successfully' };
  }

  @Get(':id/history')
  @UseGuards(ApiTokenGuard)
  async getHistory(@Param('id') id: string) {
    return this.settingsService.getHistory(id);
  }
}
