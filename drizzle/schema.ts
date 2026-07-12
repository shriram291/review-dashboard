import { defineRelations } from "drizzle-orm";
import {
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const reviews = pgTable("reviews", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  rating: integer().notNull(),
  title: text(),
  body: text().notNull(),
  author: varchar({ length: 255 }).notNull(),
  date: timestamp({ withTimezone: true }).notNull(),
  source: varchar({ length: 100 }).notNull(),
  asin: varchar({ length: 20 }).notNull(),
  reviewId: varchar({ length: 100 }).unique().notNull(),
  sentiment: varchar({ length: 50 }),
  tags: text().array(),
  createdAt: timestamp().defaultNow().notNull(),
});

export const reviewsRelations = defineRelations({ reviews }, () => ({}));
