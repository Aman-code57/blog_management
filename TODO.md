# TODO: Add Like and Comment Functionality to Blogs

## Backend Changes
- [ ] Add like endpoints in backend/app.py:
  - POST /blogs/{blog_id}/like (toggle like/unlike)
  - GET /blogs/{blog_id}/likes (get likes count)
- [ ] Add comment endpoints in backend/app.py:
  - POST /blogs/{blog_id}/comments (add comment)
  - GET /blogs/{blog_id}/comments (get comments)
  - DELETE /comments/{comment_id} (delete comment)
- [ ] Modify get_blogs and get_blog to include likes_count and comments_count

## Frontend Changes
- [ ] Update Homepage.jsx:
  - Add like button with count
  - Add comment section (form, list, delete)
- [ ] Update BlogRead.jsx:
  - Add like button with count
  - Add comment section (form, list, delete)
- [ ] Ensure AuthContext is used for user authentication in components

## Testing
- [ ] Test backend endpoints with Postman or curl
- [ ] Run frontend and verify UI functionality
- [ ] Check error handling for unauthenticated users
