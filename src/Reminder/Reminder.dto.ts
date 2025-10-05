export class CreateReminderDto {
  user_id?: string;
  channel_id?: string;
  team_id?: string;
  content?: string;
  remind_at?: Date;
  channel_name?:string;
  team_name?:string;
}
