import { Body, Controller, Post, UseGuards, Get, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from './jwt-auth.guard'; // Adjust path as needed

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('signup')
  async signup(@Body() createUserDto: CreateUserDto) {
    const existing = await this.usersService.findByEmail(createUserDto.email);
    if (existing) {
      return { message: 'User already exists' };
    }
    return await this.usersService.create(createUserDto);
  }

  @Post('login')
  async login(@Body() body: { email: string; matNo: string }) {
    return await this.usersService.login(body.email, body.matNo);
  }

@Get()
@UseGuards(JwtAuthGuard)
findAll(@Req() req) {
  console.log('Authenticated user:', req.user);
  return this.usersService.findAllExcept(req.user.userId); // ✅ Correct path to user ID
}


}
