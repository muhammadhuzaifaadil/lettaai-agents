import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { posts } from './posts.entity';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(posts)
    private postRepo: Repository<posts>,
  ) {}

  async getMessagesByChannelAndDateRange(channelId: string, from: number, to: number) {
    return this.postRepo.find({
      where: {
        channelid: channelId,
        createat: Between(from, to),
      },
      order: { createat: 'ASC' },
    });
  }
}
