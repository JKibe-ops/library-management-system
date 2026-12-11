import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { AuthenticatedRequest } from "../auth/auth.types";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { BorrowRequestsService } from "./borrow-requests.service";

@Controller("borrow-requests")
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.create(request.user.sub, dto);
  }
}
