import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Role } from '../enums/role.enum';

export type JwtPayload = {
  sub: string; // userId
  email: string;
  role: Role;
  name: string;
};

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): JwtPayload => {
    const req = ctx.switchToHttp().getRequest();

    return req.user;
  },
);

/*
    const user = request.user;

    return data ? user[data] : user;
    ارجاع property معينة من user لو data موجود، وإلا ارجاع user كامل  
*/
