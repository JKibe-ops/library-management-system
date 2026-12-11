import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { BookingsModule } from "../bookings/bookings.module";
import { SpaceBookingsController } from "./space-bookings.controller";
import { SpaceBookingsService } from "./space-bookings.service";

@Module({
  imports: [AuthModule, BookingsModule],
  controllers: [SpaceBookingsController],
  providers: [SpaceBookingsService],
})
export class SpaceBookingsModule {}
