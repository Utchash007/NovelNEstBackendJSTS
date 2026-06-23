# API Paths

All API routes in this project are exposed under `/api/` through the app URL configurations. I did not run the project; this list is taken from the URL patterns and view code only.

## Global Auth And User Routes

| Path | Method | Functionality |
| --- | --- | --- |
| `/api/users/` | `GET`, `POST` | Default router CRUD for users. List users or create a new user through `UserViewSet`. |
| `/api/users/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Default router detail CRUD for a single user record. |
| `/api/users/get_user/?id=...` | `GET` | Fetch user records filtered by `id`. Returns serialized Django `User` rows. |
| `/api/token/` | `POST` | Obtain a JWT access/refresh token pair. |
| `/api/token/refresh/` | `POST` | Refresh a JWT token. |
| `/api/token/verify/` | `POST` | Verify a JWT token. |

## Novel Routes

| Path | Method | Functionality |
| --- | --- | --- |
| `/api/novels/` | `GET`, `POST` | Default router CRUD for the `Novel` table. |
| `/api/novels/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Default router detail CRUD for a single novel. |
| `/api/novels/novel/?novel_id=...` | `GET` | Return a novel filtered by `novel_id`. |
| `/api/novels/search/?novel_name=...` | `GET` | Case-insensitive search by novel name. Returns `404` if nothing matches. |
| `/api/novels/top/` | `GET` | Return the top 5 novels ordered by `read_count` descending. |
| `/api/novels/novel_fantasy/` | `GET` | Return novels where `fantasy` is enabled. |
| `/api/novels/novel_isekai/` | `GET` | Return novels where `isekai` is enabled. |
| `/api/novels/novel_adventure/` | `GET` | Return novels where `adventure` is enabled. |
| `/api/novels/novel_action/` | `GET` | Return novels where `action` is enabled. |
| `/api/novels/novel_slice_of_life/` | `GET` | Return novels where `slice_of_life` is enabled. |
| `/api/novels/novel_genre/?genre=...` | `GET` | Return novels by genre name. Accepted values are `fantasy`, `isekai`, `adventure`, `action`, and `slice_of_life`. |
| `/api/novels/advanced_search/?action=...&adventure=...&fantasy=...&isekai=...&slice_of_life=...&novel_name=...` | `GET` | Combined search using selected genre flags plus a novel name filter. |

## Chapter And Novel Info Routes

| Path | Method | Functionality |
| --- | --- | --- |
| `/api/chapter/` | `GET`, `POST` | Default router CRUD for the `NovelChapter` table. |
| `/api/chapter/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Default router detail CRUD for a single chapter row. |
| `/api/chapter/chapters/?novel_id=...` | `GET` | Return all chapters for a given novel. |
| `/api/chapter/contents/?novel_id=...&cpt_no=...` | `GET` | Return chapter content for a specific novel and chapter number. |
| `/api/chapter/chapter_rank/?novel_id=...&cpt_no=...` | `GET` | Return `First`, `Middle`, or `Last` based on the chapter number compared with the global min/max chapter numbers. |
| `/api/novel-info/` | `GET`, `POST` | Router registration exists, but the class only defines custom actions and does not provide its own queryset or serializer. |
| `/api/novel-info/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Router-generated detail route for the same registration; the viewset is custom-action oriented rather than CRUD-oriented. |
| `/api/novel-info/chapters/?novel_id=...` | `GET` | Return chapter data serialized for the novel-info view. |
| `/api/update_novel/` | `GET`, `POST` | Router registration exists, but the viewset is used for a custom action rather than normal CRUD. |
| `/api/update_novel/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Router-generated detail route for the same registration. |
| `/api/update_novel/read_count_update/?novel_id=...` | `GET` | Increment a novel's `read_count` and return the updated novel row. |
| `/api/authors/` | `GET`, `POST` | Default router CRUD for the `Authors` table. |
| `/api/authors/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Default router detail CRUD for a single author row. |
| `/api/authors/get_authors/?novel_id=...` | `GET` | Return author rows for the given novel. |

## User Records Routes

| Path | Method | Functionality |
| --- | --- | --- |
| `/api/bookmarks/` | `GET`, `POST` | Router registration for bookmark-related access. The registered viewset mainly exposes custom actions rather than a full CRUD implementation. |
| `/api/bookmarks/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Router-generated detail route for the same registration. |
| `/api/bookmarks/get_bookmark/?id=...&novel_id=...` | `GET` | Return bookmarks for a specific user and novel. |
| `/api/bookmarks/get/?id=...` | `GET` | Return all bookmarks for a user. |
| `/api/user_history/` | `GET`, `POST` | Default router CRUD for the `ReadHistory` table. |
| `/api/user_history/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Default router detail CRUD for a single read-history row. |
| `/api/history/` | `GET`, `POST` | Router registration exists for the custom history viewset; it is primarily used through the custom action below. |
| `/api/history/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Router-generated detail route for the same registration. |
| `/api/history/get_history/?id=...` | `GET` | Return the latest read-history entry per novel for the given user. |

## Rating Routes

| Path | Method | Functionality |
| --- | --- | --- |
| `/api/rating/` | `GET`, `POST` | Default router CRUD for the `Rating` table. |
| `/api/rating/{pk}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Default router detail CRUD for a single rating row. |
| `/api/rating/user_rating/` | `POST` | Multipurpose rating endpoint. With `parameter=1` it fetches an existing user rating; with `parameter=2` it creates or updates a rating; otherwise it returns the average rating for a novel. |
| `/api/rating/avgrate/?novel_id=...` | `GET` | Return the average rating for a novel. |

## Notes

- `myproject/urls.py` includes all app URLConfs at the project root, so the effective paths above are the live API paths.
- Some registered viewsets such as `novel-info`, `update_novel`, `bookmarks`, and `history` are custom-action oriented and do not define normal CRUD fields in the view class itself.
- The code does not define any additional API URL files beyond the four app URLConfs listed above.