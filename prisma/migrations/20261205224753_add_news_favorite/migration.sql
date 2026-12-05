-- CreateTable
CREATE TABLE "NewsFavorite" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "newsId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NewsFavorite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NewsFavorite_userId_idx" ON "NewsFavorite"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "NewsFavorite_userId_newsId_key" ON "NewsFavorite"("userId", "newsId");

-- AddForeignKey
ALTER TABLE "NewsFavorite" ADD CONSTRAINT "NewsFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsFavorite" ADD CONSTRAINT "NewsFavorite_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES "News"("id") ON DELETE CASCADE ON UPDATE CASCADE;
