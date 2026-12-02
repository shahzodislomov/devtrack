
import { ConflictException, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';
import type { User } from '../users/user.js';

@Injectable()
export class CredentialsService {
    constructor(
        private readonly usersRepository: UsersRepository,
        private readonly passwordHasher: PasswordHasher,
    ) { }

    async register(email: string, password: string, name: string): Promise<User> {
        if (await this.usersRepository.findByEmail(email)) {
            throw new ConflictException('Email already registered');
        }

        try {
            return await this.usersRepository.create({
                email,
                name,
                passwordHash: await this.passwordHasher.hash(password),
            });
        } catch (error) {
            if (isUniqueConstraintError(error)) {
                throw new ConflictException('Email already registered');
            }
            throw error;
        }
    }

    async verify(email: string, password: string): Promise<User | null> {
        const found = await this.usersRepository.findCredentials(email);
        const valid = await this.passwordHasher.verify(password, found?.passwordHash);
        if (!valid || !found) {
            return null;
        }

        if (this.passwordHasher.needsRehash(found.passwordHash)) {
            await this.usersRepository.updatePasswordHash(
                found.user.id,
                await this.passwordHasher.hash(password),
            );
        }
        return found.user;
    }
}

function isUniqueConstraintError(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
