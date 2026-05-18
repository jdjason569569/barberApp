import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserRole } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(@Query('role') role?: UserRole) {
    return await this.usersService.findAll(role);
  }

  @Post()
  async create(@Body() userData: { name: string; email: string; role: UserRole }) {
    return await this.usersService.create(userData);
  }
}
