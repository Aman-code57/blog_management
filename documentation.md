# Blog Management System Documentation

## Overview
The Blog Management System is a full-stack web application that allows users to register, login, create blogs with optional image and video uploads, and view blogs. It consists of a React frontend built with Vite and a FastAPI backend with MySQL database.

### Key Features
- User authentication (register/login) with JWT tokens
- Create and view blogs with media uploads
- User profiles to view personal blogs
- Responsive UI with CSS styling
- CORS-enabled API for frontend-backend communication

## Project Structure
```
blog-management/
├── backend/
│   ├── app.py                 # Main FastAPI application
│   ├── auth.py                # Authentication utilities (JWT, bcrypt)
│   ├── database.py            # Database configuration (MySQL)
│   ├── models.py              # SQLAlchemy models (User, Blog, Comment, Like)
│   ├── requirements.txt       # Python dependencies
│   ├── public/uploads/        # Uploaded media files
│   └── test_*.py              # Test files
├── src/
│   ├── App.jsx                # Main React app with routing
│   ├── main.jsx               # React entry point
│   ├── index.css              # Global styles
│   ├── App.css                # App-specific styles
│   ├── assets/                # Static assets (React logo)
│   └── component/
│       ├── Homepage.jsx       # Home page displaying all blogs
│       ├── Login.jsx          # Login form
│       ├── Register.jsx       # Registration form
│       ├── CreateBlog.jsx     # Blog creation form with uploads
│       ├── Profile.jsx        # User profile with personal blogs
│       └── *.css              # Component-specific styles
├── public/                    # Public assets
├── package.json               # Frontend dependencies and scripts
├── vite.config.js             # Vite configuration
├── eslint.config.js           # ESLint configuration
├── index.html                 # HTML template
├── README.md                  # Project README
├── TODO.md                    # Development tasks
└── .gitignore                 # Git ignore rules
```

## Backend

### Dependencies
The backend uses the following Python packages (from `backend/requirements.txt`):
- fastapi: Web framework for building APIs
- uvicorn: ASGI server for FastAPI
- sqlalchemy: ORM for database interactions
- pymysql: MySQL driver for SQLAlchemy
- passlib[bcrypt]: Password hashing
- python-jose[cryptography]: JWT token handling
- python-multipart: File upload support

### Database Models (`backend/models.py`)
The application uses SQLAlchemy ORM with the following models:

#### User
- id: Primary key
- username: Unique, not null
- email: Unique, not null
- password: Hashed password
- Relationships: blogs, comments, likes

#### Blog
- id: Primary key
- title: Blog title
- content: Blog text content
- image_url: Optional image path
- video_url: Optional video path
- user_id: Foreign key to User
- Relationships: author, comments, likes

#### Comment
- id: Primary key
- content: Comment text
- blog_id: Foreign key to Blog
- user_id: Foreign key to User
- Relationships: blog, user

#### Like
- id: Primary key
- blog_id: Foreign key to Blog
- user_id: Foreign key to User
- Unique constraint: One like per user per blog
- Relationships: blog, user

### Database Configuration (`backend/database.py`)
- Uses MySQL database: `mysql+pymysql://root:Rockstar%405057@127.0.0.1:3306/blog_management`
- SQLAlchemy engine and session management
- Dependency injection for database sessions

### Authentication (`backend/auth.py`)
- JWT-based authentication with HS256 algorithm
- Password hashing using bcrypt
- Token expiration: 30 minutes (configurable)
- Functions: verify_password, get_password_hash, authenticate_user, create_access_token, get_current_user

### API Endpoints (`backend/app.py`)

#### User Management
- `POST /register`: Register new user
  - Body: {username, email, password}
  - Returns: Success message or error

- `POST /login`: User login
  - Body: {username, password}
  - Returns: {access_token, token_type: "bearer"}

#### Blog Management
- `GET /blogs/`: Get all blogs
  - Returns: List of all blogs

- `POST /blogs/`: Create new blog (requires authentication)
  - Form data: title, content, token, optional image/video files
  - Returns: Created blog object

- `GET /blogs/user/{user_id}`: Get blogs by user
  - Returns: List of user's blogs

### CORS and File Uploads
- CORS middleware allows requests from `http://localhost:5173` (Vite dev server)
- File uploads stored in `backend/public/uploads/`
- Supported formats: Images and videos

## Frontend

### Dependencies
The frontend uses the following packages (from `package.json`):
- react: UI library
- react-dom: React DOM rendering
- react-router-dom: Client-side routing
- @vitejs/plugin-react: Vite React plugin
- Various dev dependencies for linting and building

### Components

#### App.jsx
Main application component with React Router setup:
- Routes: / (Home), /login, /register, /create-blog, /profile

#### Homepage.jsx
- Fetches and displays all blogs from `/blogs/`
- Navigation links to other pages
- Displays blog cards with title, content, author ID, and media

#### Login.jsx
- Form for username/password login
- API call to `/login`
- Stores JWT token in localStorage on success
- Redirects to home on login

#### Register.jsx
- Form for user registration (username, email, password)
- API call to `/register`
- Redirects to login on success

#### CreateBlog.jsx
- Form for creating blogs with title, content, optional image/video
- Requires authentication (token from localStorage)
- Uses FormData for file uploads
- API call to `/blogs/`

#### Profile.jsx
- Displays user's blogs (currently hardcoded user ID = 1)
- Fetches from `/blogs/user/{user_id}`
- Link to create new blog
- Redirects to login if no token

### Styling
- Component-specific CSS files for responsive design
- Global styles in `index.css` and `App.css`

## Installation and Setup

### Backend Setup
1. Install Python dependencies:
   ```
   cd backend
   pip install -r requirements.txt
   ```
2. Set up MySQL database named `blog_management`
3. Update database credentials in `database.py` if needed
4. Run the server:
   ```
   uvicorn app:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup
1. Install Node.js dependencies:
   ```
   npm install
   ```
2. Start the development server:
   ```
   npm run dev
   ```
   - Runs on `http://localhost:5173`

### Database Setup
- Ensure MySQL is running
- Tables are created automatically via SQLAlchemy on app startup
- Upload directory `backend/public/uploads/` is created if it doesn't exist

## Usage
1. Start both backend and frontend servers
2. Register a new account or login
3. View blogs on the homepage
4. Create new blogs with optional media uploads
5. View personal blogs in the profile section

## API Testing
The backend includes test files for database and hashing utilities. Run with:
```
python test_db.py
python test_hash.py
```

## Future Improvements
- Implement comments and likes functionality (models exist but not fully implemented)
- Proper JWT decoding in frontend for user ID extraction
- User authentication state management
- Error handling and validation improvements
- Pagination for blog listings
- User profile editing
- Admin panel for blog moderation

