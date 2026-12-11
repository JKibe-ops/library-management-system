import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSpaceBookingDto } from "./dto/create-space-booking.dto";

@Injectable()
export class SpaceBookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateSpaceBookingDto) {
    const date = new Date(`${dto.date}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dto.date) {
      throw new BadRequestException("The selected booking date is invalid");
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (date < today) {
      throw new BadRequestException("Booking date must be today or later");
    }
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException("End time must be later than start time");
    }

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const conflict = await transaction.spaceBooking.findFirst({
            where: {
              space: dto.space,
              date,
              startTime: { lt: dto.endTime },
              endTime: { gt: dto.startTime },
            },
            select: { id: true },
          });
          if (conflict) {
            throw new ConflictException("That space is already booked for part of this time.");
          }

          return transaction.spaceBooking.create({
            data: {
              userId,
              space: dto.space,
              date,
              startTime: dto.startTime,
              endTime: dto.endTime,
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        throw new ConflictException("That space was booked by another request. Please try again.");
      }
      throw error;
    }
  }
}
