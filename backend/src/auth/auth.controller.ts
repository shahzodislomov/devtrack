
import { Body, Controller, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { Public, SignInService } from '@nestjs/authentication';
import { signInSchema, signUpSchema, type SignInDto, type SignUpDto } from './auth.schema.js';
import { CredentialsService } from './credential.service.js';

@Public()
@Controller('auth')
export class AuthController {
    constructor(
        private readonly credentialsService: CredentialsService,
        private readonly signInService: SignInService,
    ) { }

    @Post('sign-up')
    async signUp(@Body({ schema: signUpSchema }) body: SignUpDto) {
        const user = await this.credentialsService.register(body.email, body.password, body.name);
        const { session } = await this.signInService.signIn(user.id, { method: 'password' });
        return { user, mfaRequired: session.mfa === 'pending' };
    }

    @Post('sign-in')
    @HttpCode(200)
    async signIn(@Body({ schema: signInSchema }) body: SignInDto) {
        const user = await this.credentialsService.verify(body.email, body.password);
        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }
        const { session } = await this.signInService.signIn(user.id, { method: 'password' });
        return { user, mfaRequired: session.mfa === 'pending' };
    }

    @Post('sign-out')
    @HttpCode(204)
    async signOut() {
        if (!(await this.signInService.signOut())) {
            throw new UnauthorizedException();
        }
    }
}
