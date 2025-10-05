import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class MattermostService {
  private webhookUrl: any = process.env.MATTERMOST_INCOMING_WEBHOOK;
  private baseUrl = 'https://matermost.finosys-sbs.com/api/v4';
  private botToken = process.env.MATTERMOST_BOT_TOKEN;

  //using webhooks
  async sendMessageWithHook(channel: string, message: string) {
    const payload = {
      channel: channel,          // Example: "town-square"
      username: 'TicketBot',     // Set username as in your C# code
      text: message              // The message content
    };

    try {
      const response = await axios.post(this.webhookUrl, payload);
      console.log('Message sent to Mattermost:', response.status);
    } catch (error) {
      console.error('Failed to send message to Mattermost:', error.message);
    }
  }

  //more interactive using PAToken of the Bot User

  async getChannelID(teamName:string,channelName:string) {
    try {
      const teamResponse = await axios.get(
        `${this.baseUrl}/teams/name/${teamName}`,
        {
          headers: {
            Authorization: `Bearer ${this.botToken}`,
            'Content-Type': 'application/json',
          },
        },
      )
      const teamId = teamResponse.data.id;
      const response = await axios.get(
        `${this.baseUrl}/teams/${teamId}/channels/name/${channelName}`,
        {
          headers: {
            Authorization: `Bearer ${this.botToken}`,
            'Content-Type': 'application/json',
          },
        },
      );
      console.log('Channel ID:', response.data.id);
      return response.data.id;
    } catch (error) {
      console.error('Error getting channel ID:', error.message);
    }
  }
  async sendMessageWithREST(teamName: string,channelName:string, message: string) {
    try {
      const channelId = await this.getChannelID(teamName,channelName);
      const response = await axios.post(
        `${this.baseUrl}/posts`,
        {
          channel_id: channelId,
          message: message,
        },
        {
          headers: {
            Authorization: `Bearer ${this.botToken}`,
            'Content-Type': 'application/json',
          },
        },
      );
      console.log('Message sent:', response.data.id);
    } catch (error) {
      console.error('Error sending message to Mattermost:', error.message);
    }
  }

  async getChannelIdFromName(teamId: string, channelName: string): Promise<string> {
  const response = await axios.get(`${this.baseUrl}/teams/${teamId}/channels/name/${channelName}`, {
    headers: { Authorization: `Bearer ${this.botToken}` },
  });
  return response.data.id;
}

async getUserIdFromUsername(username: string): Promise<string> {
  const response = await axios.get(`${this.baseUrl}/users/username/${username}`, {
    headers: { Authorization: `Bearer ${this.botToken}` },
  });
  return response.data.id;
}
}
