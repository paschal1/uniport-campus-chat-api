// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatModule } from './chat/chat.module';
import { UsersModule } from './users/users.module'; // example other module
import { ConfigModule } from '@nestjs/config'; // for environment variables
import { GroupModule } from './group/group.module';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      // your TypeORM config here
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'uniport_chat',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),
    ChatModule,
    UsersModule,
    GroupModule,
  ],
})
export class AppModule {}
