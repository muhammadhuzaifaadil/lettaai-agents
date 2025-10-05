import { Controller, Post, Body } from '@nestjs/common';
import { ReminderService } from './Reminder.service';
import { ReminderEntity } from './Reminder.entity';
import { CreateReminderDto } from './Reminder.dto';

@Controller('reminders')
export class ReminderController {
  constructor(private readonly reminderService: ReminderService) {}

  // @Post()
  // async create(@Body() dto: CreateReminderDto) {
  //   return this.reminderService.saveDetailForMe(dto.user_id,dto.channel_id,dto.team_id,dto.content,dto.remind_at,dto.);
  // }
}
