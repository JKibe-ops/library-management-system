import { Module } from "@nestjs/common";
import { SpaceBookingsController } from "./space-bookings.controller";
import { SpaceBookingsService } from "./space-bookings.service";

@Module({
  controllers: [SpaceBookingsController],
  providers: [SpaceBookingsService],
})
export class SpaceBookingsModule {}
