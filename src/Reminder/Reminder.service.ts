import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { ReminderEntity } from './Reminder.entity';
import { Cron } from '@nestjs/schedule';
import { MattermostService } from 'src/mattermost.servvice';
import { CreateReminderDto } from './Reminder.dto';

@Injectable()
export class ReminderService {
  constructor(
     @InjectRepository(ReminderEntity)
    private reminderRepo:Repository<ReminderEntity>,
 
    private mattermostService: MattermostService, // Inject your existing service
  ) {}

   async saveDetailForMe(userId:string,channel_id:string,team_id:string,content:string,remindAt:Date,createdAt:Date) {
    
    try {
      const reminder = await this.reminderRepo.create({
        user_id: userId,
        channel_id: channel_id,
        team_id: team_id,
        content: content,
        remind_at: remindAt,
        created_at: createdAt,
        is_sent: false
    
      })
      await this.reminderRepo.save(reminder)  
    } catch (error) {
      console.log('ran to me error');
    }
  }
async saveDetailForOthers(
  who: string, // extracted from agent: username or channel
  content: string,
  remindAt: Date,
  createdAt: Date,
  team_id: string
) {
  let user_id = '';
  let channel_id = '';
  let userRemind = false;
  let channelRemind = false;

  const whoLower = who.toLowerCase();

  // Determine if it's a channel or user
  if (whoLower.includes('channel') || who.startsWith('#')) {
    channelRemind = true;

    // Extract channel name safely
    const channelName = who
      .replace(/channel|on|#|in/gi, '')
      .trim();

    channel_id = await this.mattermostService.getChannelIdFromName(team_id, channelName);
  } else {
    userRemind = true;

    // Extract username safely
    const username = who.replace('@', '').trim();

    user_id = await this.mattermostService.getUserIdFromUsername(username);
  }

  const reminder = this.reminderRepo.create({
    user_id,
    channel_id,
    team_id,
    content,
    remind_at: remindAt,
    created_at: createdAt,
    is_sent: false,
    userRemind,
    channelRemind,
  });

  await this.reminderRepo.save(reminder);
}


}
