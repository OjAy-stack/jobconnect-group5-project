CREATE SCHEMA IF NOT EXISTS jobconnect;
REVOKE ALL ON SCHEMA jobconnect FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS jobconnect.users (seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, payload jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS jobconnect.jobs (seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, payload jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS jobconnect.applications (seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, payload jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS jobconnect.messages (seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, payload jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS jobconnect.initialized (id integer PRIMARY KEY);
