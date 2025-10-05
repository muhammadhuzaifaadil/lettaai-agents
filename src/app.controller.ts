import { Controller, Post, Body } from '@nestjs/common';
import { LettaService } from './letta.service';
import { MattermostService } from './mattermost.servvice';
import { matterhookdto } from './mattermosthook.dto';
import { ReminderService } from './Reminder/Reminder.service';
import * as chrono from 'chrono-node';
import { PostService } from './mattermostPost/mattermostpost.service';

@Controller()
export class AppController {
  constructor(
    private readonly lettaService: LettaService,
    private readonly mattermostService: MattermostService,
    private readonly reminderService: ReminderService,
      private readonly postService: PostService,
  ) {}

  @Post('mattermost-webhook')

  async handleMattermostMessage(@Body() body: matterhookdto) {
    const validToken = process.env.MATTERMOST_OUTGOING_WEBHOOK_TOKEN;

       if (body.token !== validToken) {
      console.warn('❌ Invalid token received from Mattermost');
      return { text: 'Unauthorized request' };
    }
    const message = body.text;
    const userId = body.user_id;
    const teamName = body.team_domain;
    const channelName = body.channel_name;
    // Only act when @supervisor is mentioned
    if (!message.toLowerCase().includes('@supervisor-ai')) return;
    if(message.includes('remind me'))
    {
      const parsedDate = chrono.parseDate(message);

    if (!parsedDate) {
      console.warn('⚠️ Could not parse reminder time from message');
    } else {
      await this.reminderService.saveDetailForMe(
        userId,
        body.channel_id,
        body.team_id,
        message,
        parsedDate, // parsed "today 3pm", "next monday", etc
        new Date()  // current server time
      );
    }
    }
    else if (message.toLowerCase().includes('remind') && !message.toLowerCase().includes('remind me')) {
  const lettaParsedJson = await this.lettaService.extractReminderDetails(message);

  if (!lettaParsedJson) {
    console.warn('⚠️ Letta could not extract reminder details.');
  } else {
    const { who, what, when } = lettaParsedJson;

    const parsedDate = chrono.parseDate(when);
    if (!parsedDate) {
      console.warn('⚠️ Could not parse time from Letta\'s extracted time string.');
    } else {
      await this.reminderService.saveDetailForOthers(
        who, // could be user_id or channel_id
        message, 
        parsedDate,
        new Date(),
        body.team_id
      );
    }
  }
}
    else if(message.toLowerCase().includes('summarize'))
    {
        const lettaParsedJson = await this.lettaService.extractSummarizeDetails(message);
       if (!lettaParsedJson) {
    console.warn('⚠️ Letta could not extract reminder details.');
  }
  else{
        const { channelName, when } = lettaParsedJson;
        const parsedDate = chrono.parseDate(when);
        if(!parsedDate){
          console.warn('⚠️ Could not parse time from Letta\'s extracted time string.');
        }
        const startOfDay = new Date(parsedDate?parsedDate.setHours(0, 0, 0, 0):new Date().setHours(0, 0, 0, 0));
        const startTimestamp = startOfDay.getTime();
        const endOfDay = new Date();
        const endTimestamp = endOfDay.getTime(); 
        const channelId = await this.mattermostService.getChannelIdFromName(body.team_id,channelName);
        const messages = await this.postService.getMessagesByChannelAndDateRange(channelId, startTimestamp, endTimestamp);
        //  const summary = messages.map(m => `- ${m.message}`).join('\n');
        // await this.mattermostService.sendMessageWithREST(body.team_domain,channelName, summary);
        const messageTexts = messages.map(m => m.message);
        const summary = await this.lettaService.summarizeMessages(userId, messageTexts);
        await this.mattermostService.sendMessageWithREST(teamName, body.channel_name, summary);
        
  }
    }
    else{
    const reply = await this.lettaService.runAgent(userId, message);
    await this.mattermostService.sendMessageWithREST(teamName,channelName,reply);
    return reply;
  }
  }
}
