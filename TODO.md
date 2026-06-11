1. Change the returned data to match the new schema

2. Create some sort of seeding so that every game made on a single date will be the same
-- Replace all Math.random() calls with a seeded number call using the date
-- Ensure that CRON will work with this

3. Fix the current cron job for stats to use correct timezone
-- Add all of the previous days to the file too?

Add sqlite implementation to store game results

Find a good way to store the large txt files in the repo
-- git large file storage??
-- just build on server start??

Check for memory leaks

Clean trie/game:
-- Trial a heap implementation too with timing to compare across multiple boards

Add singleton pattern for Game? With the ability to add nwe boards and run the game again?
