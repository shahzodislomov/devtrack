import { Controller, Get, Param, Patch, Body } from '@nestjs/common';
import {UsersService} from './users.service.js'
import type { UpdateUserDto } from './users.schema.js';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}
    @Get()
    async getAllUsers(){
        return this.usersService.getAllUsers()
    }
    @Patch(':id')
    async updateUser(
        @Param('id') id: string,
        @Body() body: UpdateUserDto,
    ){
        return this.usersService.updateUser(body, id)
    }
}
