import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { AuthenticatedRequest } from "../auth/auth.types";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateSpaceBookingDto } from "./dto/create-space-booking.dto";
import { SpaceBookingsService } from "./space-bookings.service";

@Controller("space-bookings")
@UseGuards(JwtAuthGuard)
export class SpaceBookingsController {
  constructor(private readonly spaceBookingsService: SpaceBookingsService) {}

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateSpaceBookingDto,
  ) {
    return this.spaceBookingsService.create(request.user.sub, dto);
  }
}
