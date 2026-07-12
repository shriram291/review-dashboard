CREATE TABLE "reviews" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "reviews_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"rating" integer NOT NULL,
	"title" text,
	"body" text NOT NULL,
	"author" varchar(255) NOT NULL,
	"date" timestamp with time zone NOT NULL,
	"source" varchar(100) NOT NULL,
	"asin" varchar(20) NOT NULL,
	"reviewId" varchar(100) NOT NULL UNIQUE,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
