import { Injectable, OnModuleInit } from '@nestjs/common';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    // Application boot hote hi database engine activate ho jayega
    await this.$connect();
  }
}