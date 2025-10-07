# Blog Management System Documentation

## Project Overview
This project is a Blog Management System that allows users to register, login, create, read, update, and delete blog posts. Users can also like blogs, add comments, and manage their profiles. The system supports OTP-based email verification and password reset functionality.

## Technologies Used

### Backend
- FastAPI: Web framework for building APIs
- Uvicorn: ASGI server for running FastAPI
- SQLAlchemy: ORM for database interactions
- PyMySQL: MySQL database driver
- Passlib: Password hashing
- Python-JOSE: JWT token handling
- FastAPI-Mail: Email sending for OTP
- Python-Dotenv: Environment variable management

### Frontend
- React: UI library
- Vite: Frontend build tool
- React Router: Client-side routing
- React Toastify: Notifications
- React Icons: Icon library

## Backend Overview
The backend is built with FastAPI and provides RESTful API endpoints for user authentication, blog management, comments, likes, and password reset.

### Key Features
- User registration and login with JWT authentication
- Create, read, update, delete blogs with optional image and video uploads
- Like and unlike blogs
- Add and delete comments on blogs
- OTP-based email verification and password reset

### Database Models
- User: Stores user information, hashed password, OTP, and reset tokens
- Blog: Stores blog posts with title, content, media URLs, and author reference
- Comment: Stores comments linked to blogs and users
- Like: Stores likes linking users and blogs (unique per user-blog pair)

### API Endpoints Summary
- `/register`: Register a new user
- `/login`: User login and token generation
- `/blogs/`: Get all blogs, create new blog
- `/blogs/{blog_id}`: Get, update, delete a specific blog
- `/blogs/{blog_id}/like`: Like or unlike a blog
- `/blogs/{blog_id}/comments`: Get or add comments to a blog
- `/comments/{comment_id}`: Delete a comment
- `/api/send-otp`: Send OTP to email
- `/api/verify-otp`: Verify OTP
- `/api/reset-password-with-otp`: Reset password using OTP
- `/api/reset-password`: Reset password with token

## Frontend Overview
The frontend is built with React and Vite, providing a responsive UI for interacting with the backend API.

### Key Components
- `Homepage`: Displays list of blogs, allows liking and commenting
- `Profile`: User's blogs with edit and delete functionality
- `CreateBlog`: Form to create new blog posts
- `Login`, `Register`: Authentication forms
- `ForgotPassword`, `OTPForgotPassword`, `ResetPassword`: Password recovery flow
- `BlogRead`: Detailed view of a single blog post
- `About`: Information about the project

### Routing
Client-side routing is handled by React Router with protected routes for authenticated users.

## Setup and Installation

### Backend
1. Navigate to the `backend` directory.
2. Create a virtual environment and activate it.
3. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
4. Set environment variables for email configuration in a `.env` file.
5. Run the backend server:
   ```
   uvicorn app:app --reload
   ```

### Frontend
1. Navigate to the project root directory.
2. Install dependencies:
   ```
   npm install
   ```
3. Run the frontend development server:
   ```
   npm run dev
   ```

## Usage
- Register a new user and login.
- Create, edit, and delete blog posts.
- Like and comment on blogs.
- Use password recovery features if needed.

## File Structure
- `backend/`: FastAPI backend source code and static uploads
- `src/`: React frontend source code and components
- `public/`: Public assets for frontend
- `README.md`: Project readme (basic)
- `documentation.md`: This detailed project documentation

## Additional Notes
- Uploaded images and videos are stored in `backend/public/uploads`.
- Email settings for OTP are configured via environment variables.
- Ensure backend is running on `http://localhost:8000` and frontend on `http://localhost:5173` for default setup.

---

This documentation provides an overview and guide to the Blog Management System project.
