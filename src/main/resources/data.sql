-- data.sql
INSERT INTO categories (name) VALUES ('אלקטרוניקה') ON CONFLICT (name) DO NOTHING;
INSERT INTO categories (name) VALUES ('פריטי אספנות') ON CONFLICT (name) DO NOTHING;
INSERT INTO categories (name) VALUES ('אופנה') ON CONFLICT (name) DO NOTHING;
INSERT INTO categories (name) VALUES ('בית וגן') ON CONFLICT (name) DO NOTHING;
INSERT INTO categories (name) VALUES ('צעצועים ותחביבים') ON CONFLICT (name) DO NOTHING;
INSERT INTO categories (name) VALUES ('אמנות') ON CONFLICT (name) DO NOTHING;