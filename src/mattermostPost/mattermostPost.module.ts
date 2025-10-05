import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {  posts } from './posts.entity';
import { PostService } from './mattermostpost.service';

@Module({
  imports: [TypeOrmModule.forFeature([posts])],
  providers: [PostService],
  exports: [PostService],
})
export class PostModule {}
