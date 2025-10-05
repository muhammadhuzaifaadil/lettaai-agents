import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { LettaService } from './letta.service';
import { MattermostService } from './mattermost.servvice';
import { ReminderModule } from './Reminder/Reminder.module';
import { ScheduleModule } from '@nestjs/schedule';
import { ReminderEntity } from './Reminder/Reminder.entity';
import {  PostModule } from './mattermostPost/mattermostPost.module';
import { posts } from './mattermostPost/posts.entity';

@Module({
  imports: [

    ReminderModule,
    PostModule,
    ScheduleModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: '172.188.112.81',
      port: 5432,
      username: 'mmuser',
      password: 'StrongPasswordHere',
      database: 'mattermost',
      entities: [ReminderEntity,posts],
      synchronize: false,
    }),
  ],
  controllers: [AppController],
  providers: [LettaService, MattermostService],
})
export class AppModule {}