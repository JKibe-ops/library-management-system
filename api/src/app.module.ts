import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module";
import { BorrowRequestsModule } from "./borrow-requests/borrow-requests.module";
import { BookingsModule } from "./bookings/bookings.module";
import { BooksModule } from "./books/books.module";
import { GenresModule } from "./genres/genres.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ReadingListsModule } from "./reading-lists/reading-lists.module";
import { SpaceBookingsModule } from "./space-bookings/space-bookings.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    BorrowRequestsModule,
    BookingsModule,
    GenresModule,
    BooksModule,
    ReadingListsModule,
    SpaceBookingsModule,
    UsersModule,
  ],
})
export class AppModule {}
