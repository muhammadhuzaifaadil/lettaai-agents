import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReminderEntity } from './Reminder.entity';
import { ReminderService } from './Reminder.service';
import { ReminderController } from './Reminder.controller';
import { MattermostService } from 'src/mattermost.servvice';


@Module({
  imports: [TypeOrmModule.forFeature([ReminderEntity])],
  providers: [ReminderService,MattermostService],
  controllers: [ReminderController],
   exports: [ReminderService],
})
export class ReminderModule { }
