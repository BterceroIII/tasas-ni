import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';

export const ADMIN_KEY_HEADER = 'x-admin-key';

/** Without ADMIN_API_KEY in the environment nobody can enter. */
@Injectable()
export class AdminKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expected = this.config.get<string>('ADMIN_API_KEY');
    const received = context
      .switchToHttp()
      .getRequest<Request>()
      .header(ADMIN_KEY_HEADER);

    if (!expected || !received || !isEqual(expected, received)) {
      throw new UnauthorizedException(
        'La clave de administración no es válida',
      );
    }
    return true;
  }
}

/** Takes the same time for any key, so the time does not give hints. */
function isEqual(a: string, b: string): boolean {
  const hash = (text: string) => createHash('sha256').update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}
