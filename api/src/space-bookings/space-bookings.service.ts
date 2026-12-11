import { Injectable } from "@nestjs/common";
import { CreateSpaceBookingDto } from "./dto/create-space-booking.dto";
import { BookingsService } from "../bookings/bookings.service";

@Injectable()
export class SpaceBookingsService {
  constructor(private readonly bookingsService: BookingsService) {}

  async create(userId: string, dto: CreateSpaceBookingDto) {
    return this.bookingsService.createForSpaceCode(userId, dto.space, dto);
  }
}
