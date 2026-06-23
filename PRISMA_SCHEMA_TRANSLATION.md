# Prisma Schema Translation

This file maps the current Django schema into a Prisma-oriented model layout.

## Core Tables To Carry Over

- `User` for fresh authentication
- `Novel`
- `NovelChapter`
- `Authors`
- `Rating`
- `Bookmark`
- `ReadHistory`

## Suggested Prisma Model Shape

### User

- Create a fresh `User` model for authentication and authorization.
- Do not map this model to Django's `auth_user` or the old `myapp.AuthUser` table if the database is being rebuilt.
- Fields to carry over:
  - password
  - last login
  - superuser flag
  - username
  - first name
  - last name
  - email
  - staff flag
  - active flag
  - date joined

### Novel

- Primary key: `novel_id`
- Fields to carry over:
  - novel name
  - status
  - intro
  - image link
  - rating
  - action
  - adventure
  - fantasy
  - isekai
  - slice of life
  - read count

### NovelChapter

- Primary key: `descript_id`
- Fields to carry over:
  - novel ID
  - chapter number
  - chapter title
  - chapter text

### Authors

- Primary key: `novel_id`
- Fields to carry over:
  - author

### Rating

- Primary key: `rating_id`
- Relations:
  - user relation
  - novel relation
- Fields to carry over:
  - user rating

### Bookmark

- Primary key: `bookmark_id`
- Fields to carry over:
  - user ID
  - novel ID
  - chapter number

### ReadHistory

- Primary key: `timeline`
- Fields to carry over:
  - user ID
  - novel ID
  - chapter number

## Relationship Decisions Needed

- Convert `Rating` to real Prisma relations.
- Decide whether `Bookmark`, `ReadHistory`, and `NovelChapter` should also become real relations or remain scalar ID fields for compatibility.
- Decide whether `Authors.novel_id` should stay as a primary key or become a true one-to-one relation to `Novel`.

## Suggested Prisma Mapping Notes

- Use `@map` for column names that differ from Prisma's naming style.
- Use `@@map` for existing table names so the current database can be reused.
- If the migration should be clean rather than compatible, rename the tables to standard Node conventions and move data separately.

## Legacy Tables To Review

The Django-generated introspection file also shows these tables:

- `auth_group`
- `auth_permission`
- `auth_user`
- `auth_group_permissions`
- `auth_user_groups`
- `auth_user_user_permissions`
- `django_admin_log`
- `django_content_type`
- `django_migrations`
- `django_session`
- `user_backup`

These should not be part of the new authentication design. Only migrate them if you need a one-time import of historical records.
