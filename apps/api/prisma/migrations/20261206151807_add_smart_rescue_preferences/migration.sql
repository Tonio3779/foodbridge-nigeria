-- AlterTable
ALTER TABLE "Organization" ADD COLUMN     "capacityUnit" TEXT,
ADD COLUMN     "maxCollectionQuantity" DECIMAL(12,2),
ADD COLUMN     "preferredCategories" "DonationCategory"[] DEFAULT ARRAY[]::"DonationCategory"[];
