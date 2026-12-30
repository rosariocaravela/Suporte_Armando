# Database migrations

`schema.sql` contains the non-destructive table definitions for the selected database. `DB_NAME` selects that database; the server creates it if necessary before applying the schema. The migration runner records the existing schema as `0000-existing-schema` and applies future SQL files once, in filename order.

Name new files `NNNN_short-description.sql`, for example `0001_add-user-preferences.sql`. Review and back up the target database before applying migrations with `npm run db:migrate`. Migrations are not executed automatically when the server starts; the API checks for its required migration and reports the command to apply it when missing.

When running `schema.sql` manually, first select the intended database. Never point staging commands at the production database.
