import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('posts') // exact table name in Mattermost DB
export class posts {
  @PrimaryColumn()
  id: string;

  @Column({ type: 'bigint' })
  createat: number;

  @Column()
  channelid: string;

  @Column()
  message: string;
}
