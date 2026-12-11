-- CreateEnum
CREATE TYPE "BorrowStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'BORROWED', 'RETURNED');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED');

-- AlterTable
ALTER TABLE "BorrowRequest" ADD COLUMN "dueDate" TIMESTAMP(3),
ADD COLUMN "fineAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN "returnedAt" TIMESTAMP(3);

UPDATE "BorrowRequest"
SET "dueDate" = "createdAt" + INTERVAL '14 days';

ALTER TABLE "BorrowRequest" ALTER COLUMN "dueDate" SET NOT NULL;
ALTER TABLE "BorrowRequest" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "BorrowRequest"
ALTER COLUMN "status" TYPE "BorrowStatus" USING "status"::text::"BorrowStatus";
ALTER TABLE "BorrowRequest" ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE "Space" (
    "id" TEXT NOT NULL,
    "code" "LibrarySpace" NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Space_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Space_code_key" ON "Space"("code");

-- Seed the catalog spaces before migrating existing reservations.
INSERT INTO "Space" ("id", "code", "name") VALUES
('space-quiet-room', 'QUIET_ROOM', 'Quiet study room'),
('space-group-room', 'GROUP_ROOM', 'Group study room'),
('space-study-desk', 'STUDY_DESK', 'Individual study desk');

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
    "date" DATE NOT NULL,
    "startTime" VARCHAR(5) NOT NULL,
    "endTime" VARCHAR(5) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

INSERT INTO "Booking" ("id", "userId", "spaceId", "date", "startTime", "endTime", "createdAt")
SELECT
  "SpaceBooking"."id",
  "SpaceBooking"."userId",
  "Space"."id",
  "SpaceBooking"."date",
  "SpaceBooking"."startTime",
  "SpaceBooking"."endTime",
  "SpaceBooking"."createdAt"
FROM "SpaceBooking"
JOIN "Space" ON "Space"."code"::text = "SpaceBooking"."space"::text;

-- CreateIndex
CREATE INDEX "Booking_spaceId_date_status_idx" ON "Booking"("spaceId", "date", "status");

-- CreateIndex
CREATE INDEX "Booking_userId_date_idx" ON "Booking"("userId", "date");

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Drop the legacy table after migrating existing reservations.
DROP TABLE "SpaceBooking";

-- DropEnum
DROP TYPE "BorrowRequestStatus";
