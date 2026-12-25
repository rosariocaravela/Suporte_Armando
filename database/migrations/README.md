# Database migrations

`schema.sql` remains the non-destructive bootstrap for the existing schema. The migration runner records that schema as `0000-existing-schema` and applies future SQL files once, in filename order.

Name new files `NNNN_short-description.sql`, for example `0001_add-user-preferences.sql`. Review and back up the target database before applying migrations with `npm run db:migrate`. Migrations are not executed automatically when the server starts.
