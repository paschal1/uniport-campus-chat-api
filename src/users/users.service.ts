import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm'; // ✅ make sure Not is imported
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService, // ✅ Injected
  ) {}

  async create(data: CreateUserDto) {
    const user = this.usersRepository.create(data);
    await this.usersRepository.save(user);
    return { message: 'User created', user };
  }

  async findByEmail(email: string) {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findAllExcept(id: number) {
    return this.usersRepository.find({
      where: { id: Not(id) },
      select: ['id', 'fullName', 'email'],
    });
  }

  async login(email: string, matNo: string) {
    const user = await this.usersRepository.findOne({
      where: { email, matNo },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const payload = {
      sub: user.id,
      email: user.email,
      matNo: user.matNo,
    };

    const token = this.jwtService.sign(payload); // ✅ Make sure JWT_SECRET is set

    return {
      message: 'Login successful',
      access_token: token,
      user,
    };
  }
}
