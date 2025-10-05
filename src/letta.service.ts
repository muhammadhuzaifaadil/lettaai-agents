import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { response } from 'express';
import { async } from 'rxjs';
import { Repository } from 'typeorm';
import { ReminderEntity } from './Reminder/Reminder.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class LettaService {
  
  private apiKey = process.env.LETTA_API_KEY;
  private agentId = process.env.LETTA_AGENT_ID;


  async runAgent(userId: string, input: string): Promise<string> {
    const response = await axios.post(
      `https://api.letta.com/v1/agents/${this.agentId}/messages`,
      {
        user_id: userId,
        messages: [
          {
            role: 'user',
            content: input,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      },
    );

    // Extract assistant message
    const assistantMessage = response.data.messages.find(
      (msg: any) => msg.message_type === 'assistant_message'
    );

    return assistantMessage?.content?.trim() || 'No response from Letta agent.';
  }
async summarizeMessages(userId: string, messages: string[]): Promise<string> {
  const combined = messages.join('\n');

  const response = await axios.post(
    `https://api.letta.com/v1/agents/${this.agentId}/messages`,
    {
      user_id: userId,
      messages: [
        {
          role: 'user',
          content: `Please summarize the following messages,give main details only to summarize,and do not repeat anything:\n\n${combined}`,
        },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
    },
  );

  const assistantMessage = response.data.messages.find(
    (msg: any) => msg.message_type === 'assistant_message'
  );

  return assistantMessage?.content?.trim() || 'No summary received.';
}

async extractReminderDetails(message: string): Promise<{
    who: string;
    what: string;
    when: string;
  }> {
    const response = await axios.post(
      `https://api.letta.com/v1/agents/${this.agentId}/messages`,
      {
        user_id: 'system-parser',
        messages: [
          {
            role: 'user',
            content: `Extract who to remind, what the task is, and when, from this message: "${message}". Return format: Who: __, What: __, When: __.`,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const assistantMessage = response.data.messages.find(
      (msg: any) => msg.message_type === 'assistant_message',
    );

    const content = assistantMessage?.content;

    // Try regex-based structured extraction first
    const parsed = this.extractFromStructuredText(content);
    if (parsed) return parsed;

    // Fallback: Try to parse as JSON if format changes
    const fallbackJson = this.safeExtractJson(content);
    if (fallbackJson?.who && fallbackJson?.what && fallbackJson?.when) {
      return fallbackJson;
    }

    throw new Error('Unable to extract structured reminder data from response.');
  }
async extractSummarizeDetails(message: string): Promise<{
  channelName: string;
  when: string;
}> {
  const response = await axios.post(
    `https://api.letta.com/v1/agents/${this.agentId}/messages`,
    {
      user_id: 'system-parser',
      messages: [
        {
          role: 'user',
          content: `Extract from when to summarize and the channel name from this message: "${message}". Return format: Channel: __, When: __.`,
        },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
    },
  );

  const assistantMessage = response.data.messages.find(
    (msg: any) => msg.message_type === 'assistant_message',
  );

  const content = assistantMessage?.content;

  // First try to parse using structured text
  const parsed = this.extractSummarizeStructured(content);
  if (parsed) return parsed;

  // Fallback: Try to extract as JSON
  const fallbackJson = this.safeExtractJson(content);
  if (fallbackJson?.channel && fallbackJson?.when) {
    return {
      channelName: fallbackJson.channel,
      when: fallbackJson.when,
    };
  }

  throw new Error('Unable to extract summarize details from response.');
}
  private extractFromStructuredText(text: string): {
    who: string;
    what: string;
    when: string;
  } | null {
    const regex = /Who:\s*(.*?),\s*What:\s*(.*?),\s*When:\s*(.*?)\./i;
    const match = text?.match(regex);
    if (match) {
      return {
        who: match[1].trim(),
        what: match[2].trim(),
        when: match[3].trim(),
      };
    }
    return null;
  }
private extractSummarizeStructured(text: string): {
  channelName: string;
  when: string;
} | null {
  const regex = /Channel:\s*(.*?),\s*When:\s*(.*?)\./i;
  const match = text?.match(regex);
  if (match) {
    return {
      channelName: match[1].trim(),
      when: match[2].trim(),
    };
  }
  return null;
}
  private safeExtractJson(text: string): any {
    try {
      const jsonMatch = text?.match(/{[\s\S]*}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch (e) {
      return null;
    }
  }
}
