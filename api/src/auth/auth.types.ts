import { Request } from "express";
import { Role } from "@prisma/client";

export interface AuthenticatedUser {
  sub: string;
  email: string;
  role: Role;
}

export interface JwtPayload extends AuthenticatedUser {}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}
