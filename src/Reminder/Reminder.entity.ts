import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

// @Entity('Reminder')
// export class ReminderEntity {
//     @PrimaryGeneratedColumn()
//     id: number;

//     @Column({ type: 'text' })
//     user_id: string;

//     @Column({ type: 'text' })
//     channel_id: string;

//     @Column({ type: 'text' })
//     team_id: string;

//     @Column({ type: 'text' })
//     content: string;

//     @Column({ type: 'timestamp' })
//     remind_at: Date;

//     @CreateDateColumn({ type: 'timestamp' })
//     created_at: Date;

//     @Column({ type: 'boolean', default: false })
//     is_sent: boolean;
// }

@Entity('Reminder')
export class ReminderEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text', nullable: true })
  user_id: string;

  @Column({ type: 'text', nullable: true })
  channel_id: string;

  @Column({ type: 'text' })
  team_id: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'timestamp' })
  remind_at: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @Column({ type: 'boolean', default: false })
  is_sent: boolean;

  @Column({ type: 'boolean', default: false })
  userRemind: boolean; // 👈 tells if reminder is for a user

  @Column({ type: 'boolean', default: false })
  channelRemind: boolean; // 👈 tells if reminder is for a channel
}
