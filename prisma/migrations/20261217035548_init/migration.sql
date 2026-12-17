-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('PRE_REGISTRATION', 'ACTIVE_EVENT', 'RAFFLE_CLOSED');

-- CreateEnum
CREATE TYPE "LetterType" AS ENUM ('FREE', 'PERSONALIZED');

-- CreateEnum
CREATE TYPE "LetterStatus" AS ENUM ('PENDING_PICKUP', 'DELIVERED', 'VOID');

-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('STAFF', 'ADMIN');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('DELIVER', 'REPRINT', 'VOID', 'EDIT_CUSTOMIZATION', 'EVENT_STATUS_CHANGE', 'RAFFLE_DRAW', 'LOGIN');

-- CreateEnum
CREATE TYPE "CounterSeries" AS ENUM ('FOLIO', 'ORDER');

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "prizeName" TEXT NOT NULL,
    "personalizedPrice" INTEGER NOT NULL DEFAULT 10,
    "maxFreePerPhone" INTEGER NOT NULL DEFAULT 3,
    "raffleRules" TEXT NOT NULL,
    "raffleDrawAt" TIMESTAMP(3),
    "status" "EventStatus" NOT NULL DEFAULT 'PRE_REGISTRATION',
    "eventDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Participant" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Participant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LetterEntry" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "participantId" TEXT,
    "type" "LetterType" NOT NULL,
    "pickupCode" TEXT NOT NULL,
    "folioCode" TEXT,
    "orderNumber" TEXT,
    "childName" TEXT,
    "customization" JSONB,
    "reyesMessage" TEXT,
    "status" "LetterStatus" NOT NULL DEFAULT 'PENDING_PICKUP',
    "feePaid" BOOLEAN NOT NULL DEFAULT false,
    "paidAmount" INTEGER NOT NULL DEFAULT 0,
    "reprintCount" INTEGER NOT NULL DEFAULT 0,
    "printedAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "deliveredById" TEXT,
    "voidReason" TEXT,
    "voidedAt" TIMESTAMP(3),
    "voidedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LetterEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffUser" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "pinHash" TEXT NOT NULL,
    "role" "StaffRole" NOT NULL DEFAULT 'STAFF',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StaffUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "action" "AuditAction" NOT NULL,
    "letterId" TEXT,
    "staffId" TEXT,
    "reason" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FolioCounter" (
    "eventId" TEXT NOT NULL,
    "series" "CounterSeries" NOT NULL,
    "lastValue" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "FolioCounter_pkey" PRIMARY KEY ("eventId","series")
);

-- CreateTable
CREATE TABLE "RaffleDraw" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "winningLetterId" TEXT NOT NULL,
    "drawOrder" INTEGER NOT NULL,
    "totalEligible" INTEGER NOT NULL,
    "eligibleHash" TEXT NOT NULL,
    "randomMethod" TEXT NOT NULL DEFAULT 'crypto.randomInt',
    "drawnById" TEXT NOT NULL,
    "drawnAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "RaffleDraw_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Participant_phone_key" ON "Participant"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "LetterEntry_pickupCode_key" ON "LetterEntry"("pickupCode");

-- CreateIndex
CREATE UNIQUE INDEX "LetterEntry_folioCode_key" ON "LetterEntry"("folioCode");

-- CreateIndex
CREATE UNIQUE INDEX "LetterEntry_orderNumber_key" ON "LetterEntry"("orderNumber");

-- CreateIndex
CREATE INDEX "LetterEntry_status_idx" ON "LetterEntry"("status");

-- CreateIndex
CREATE INDEX "LetterEntry_eventId_status_idx" ON "LetterEntry"("eventId", "status");

-- CreateIndex
CREATE INDEX "LetterEntry_eventId_participantId_type_idx" ON "LetterEntry"("eventId", "participantId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "StaffUser_username_key" ON "StaffUser"("username");

-- CreateIndex
CREATE INDEX "AuditLog_letterId_idx" ON "AuditLog"("letterId");

-- CreateIndex
CREATE INDEX "AuditLog_action_createdAt_idx" ON "AuditLog"("action", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RaffleDraw_eventId_drawOrder_key" ON "RaffleDraw"("eventId", "drawOrder");

-- CreateIndex
CREATE UNIQUE INDEX "RaffleDraw_eventId_winningLetterId_key" ON "RaffleDraw"("eventId", "winningLetterId");

-- AddForeignKey
ALTER TABLE "LetterEntry" ADD CONSTRAINT "LetterEntry_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LetterEntry" ADD CONSTRAINT "LetterEntry_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LetterEntry" ADD CONSTRAINT "LetterEntry_deliveredById_fkey" FOREIGN KEY ("deliveredById") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LetterEntry" ADD CONSTRAINT "LetterEntry_voidedById_fkey" FOREIGN KEY ("voidedById") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_letterId_fkey" FOREIGN KEY ("letterId") REFERENCES "LetterEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "StaffUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FolioCounter" ADD CONSTRAINT "FolioCounter_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaffleDraw" ADD CONSTRAINT "RaffleDraw_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaffleDraw" ADD CONSTRAINT "RaffleDraw_winningLetterId_fkey" FOREIGN KEY ("winningLetterId") REFERENCES "LetterEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RaffleDraw" ADD CONSTRAINT "RaffleDraw_drawnById_fkey" FOREIGN KEY ("drawnById") REFERENCES "StaffUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
