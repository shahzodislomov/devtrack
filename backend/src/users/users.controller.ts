import { Body, Controller, Get, Patch } from '@nestjs/common';
import { CurrentUser, SignInService } from '@nestjs/authentication';
import { updateUserSchema, type UpdateUserDto } from './users.schema.js';
import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
        private readonly signInService: SignInService,
    ) { }

    @Get('me')
    getCurrentUser(@CurrentUser('id') userId: string) {
        return this.usersService.findById(userId);
    }

    @Patch('me')
    async updateCurrentUser(
        @CurrentUser('id') userId: string,
        @Body({ schema: updateUserSchema }) body: UpdateUserDto,
    ) {
        const user = await this.usersService.updateUser(body, userId);
        if (body.password) {
            await this.signInService.signOutEverywhere(userId);
        }
        return user;
    }
}
