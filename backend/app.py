from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import SessionLocal, engine, get_db
import models, auth
from pydantic import BaseModel
import os
import shutil
from typing import Optional
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel as PydanticBaseModel
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from dotenv import load_dotenv

load_dotenv()

conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
)

mail = FastMail(conf)

models.Base.metadata.create_all(bind=engine)



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173",
        "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="public/uploads"), name="uploads")

UPLOAD_DIR = "public/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class BlogCreate(BaseModel):
    title: str
    content: str
    image_url: Optional[str] = None
    video_url: Optional[str] = None

class SendOTP(BaseModel):
    email: str

class VerifyOTP(BaseModel):
    email: str
    otp: str

class ResetPasswordOTP(BaseModel):
    reset_token: str
    new_password: str

class ResetPassword(BaseModel):
    reset_token: str
    new_password: str

@app.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(username=user.username, email=user.email, password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully"}

@app.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = auth.authenticate_user(db, user.username, user.password)
    if not db_user:
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    access_token = auth.create_access_token(data={"sub": db_user.username, "user_id": db_user.id})
    return {"access_token": access_token, "token_type": "bearer"}

from sqlalchemy.orm import joinedload

@app.get("/blogs/")
def get_blogs(db: Session = Depends(get_db)):
    blogs = db.query(models.Blog).options(joinedload(models.Blog.author)).all()
    result = []
    for blog in blogs:
        blog_dict = blog.__dict__.copy()
        blog_dict['author_username'] = blog.author.username if blog.author else None
        likes_count = db.query(models.Like).filter(models.Like.blog_id == blog.id).count()
        comments_count = db.query(models.Comment).filter(models.Comment.blog_id == blog.id).count()
        blog_dict['likes_count'] = likes_count
        blog_dict['comments_count'] = comments_count
        result.append(blog_dict)
    return result

@app.post("/blogs/")
def create_blog(
    title: str = Form(...),
    content: str = Form(...),
    image: Optional[UploadFile] = File(None),
    video: Optional[UploadFile] = File(None),
    token: str = Form(...),
    db: Session = Depends(get_db)
):
    current_user = auth.get_current_user(token, db)
    image_url = None
    video_url = None
    if image:
        image_path = os.path.join(UPLOAD_DIR, image.filename)
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        image_url = f"/uploads/{image.filename}"
    if video:
        video_path = os.path.join(UPLOAD_DIR, video.filename)
        with open(video_path, "wb") as buffer:
            shutil.copyfileobj(video.file, buffer)
        video_url = f"/uploads/{video.filename}"
    new_blog = models.Blog(
        title=title,
        content=content,
        image_url=image_url,
        video_url=video_url,
        user_id=current_user.id
    )
    db.add(new_blog)
    db.commit()
    db.refresh(new_blog)
    return new_blog

@app.get("/blogs/user/{user_id}")
def get_user_blogs(user_id: int, db: Session = Depends(get_db)):
    blogs = db.query(models.Blog).filter(models.Blog.user_id == user_id).all()
    return blogs

from fastapi import Header, HTTPException

import logging

logger = logging.getLogger("uvicorn.error")

@app.get("/blogs/{blog_id}")
def get_blog(blog_id: int, db: Session = Depends(get_db)):
    blog = db.query(models.Blog).options(joinedload(models.Blog.author)).filter(models.Blog.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    likes_count = db.query(models.Like).filter(models.Like.blog_id == blog_id).count()
    comments_count = db.query(models.Comment).filter(models.Comment.blog_id == blog_id).count()
    blog.likes_count = likes_count
    blog.comments_count = comments_count
    blog_dict = blog.__dict__.copy()
    blog_dict['author_username'] = blog.author.username if blog.author else None
    blog_dict['author_id'] = blog.user_id
    return blog_dict

@app.patch("/blogs/{blog_id}")
def update_blog(
    blog_id: int,
    title: str = Form(...),
    content: str = Form(...),
    image: Optional[UploadFile] = File(None),
    video: Optional[UploadFile] = File(None),
    token: str = Form(...),
    db: Session = Depends(get_db)
):
    logger.info(f"Update blog request received for blog_id: {blog_id}")
    try:
        current_user = auth.get_current_user(token, db)
    except Exception as e:
        logger.error(f"Error getting current user: {e}")
        raise HTTPException(status_code=401, detail="Invalid token")
    blog = db.query(models.Blog).filter(models.Blog.id == blog_id).first()
    if not blog:
        logger.warning(f"Blog not found: {blog_id}")
        raise HTTPException(status_code=404, detail="Blog not found")
    if blog.user_id != current_user.id:
        logger.warning(f"User {current_user.id} not authorized to update blog {blog_id}")
        raise HTTPException(status_code=403, detail="Not authorized to update this blog")
    blog.title = title
    blog.content = content
    if image:
        image_path = os.path.join(UPLOAD_DIR, image.filename)
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        blog.image_url = f"/uploads/{image.filename}"
    if video:
        video_path = os.path.join(UPLOAD_DIR, video.filename)
        with open(video_path, "wb") as buffer:
            shutil.copyfileobj(video.file, buffer)
        blog.video_url = f"/uploads/{video.filename}"
    db.commit()
    db.refresh(blog)
    logger.info(f"Blog updated successfully: {blog_id}")
    return blog

@app.delete("/blogs/{blog_id}")
def delete_blog(blog_id: int, authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing or invalid")
    token = authorization.split(" ")[1]
    current_user = auth.get_current_user(token, db)
    blog = db.query(models.Blog).filter(models.Blog.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    if blog.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this blog")
    db.delete(blog)
    db.commit()
    return {"message": "Blog deleted successfully"}

@app.get("/blogs/{blog_id}/comments")
def get_blog_comments(blog_id: int, db: Session = Depends(get_db)):
    comments = db.query(models.Comment).options(joinedload(models.Comment.user)).filter(models.Comment.blog_id == blog_id).all()
    result = []
    for comment in comments:
        comment_dict = comment.__dict__.copy()
        comment_dict['username'] = comment.user.username if comment.user else None
        comment_dict['parent_comment_id'] = comment.parent_comment_id
        result.append(comment_dict)
    return result

@app.post("/blogs/{blog_id}/like")
def like_blog(blog_id: int, authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing or invalid")
    token = authorization.split(" ")[1]
    current_user = auth.get_current_user(token, db)
    blog = db.query(models.Blog).filter(models.Blog.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    existing_like = db.query(models.Like).filter(models.Like.blog_id == blog_id, models.Like.user_id == current_user.id).first()
    if existing_like:
        
        db.delete(existing_like)
    else:
    
        new_like = models.Like(blog_id=blog_id, user_id=current_user.id)
        db.add(new_like)
    db.commit()
    like_count = db.query(models.Like).filter(models.Like.blog_id == blog_id).count()
    return {"likes_count": like_count}

@app.post("/blogs/{blog_id}/comments")
def add_comment(blog_id: int, comment: dict, authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing or invalid")
    token = authorization.split(" ")[1]
    current_user = auth.get_current_user(token, db)
    blog = db.query(models.Blog).filter(models.Blog.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    parent_id = comment.get("parent_id")
    if parent_id:
        parent_comment = db.query(models.Comment).filter(models.Comment.id == parent_id, models.Comment.blog_id == blog_id).first()
        if not parent_comment:
            raise HTTPException(status_code=404, detail="Parent comment not found")
    new_comment = models.Comment(content=comment["content"], blog_id=blog_id, user_id=current_user.id, parent_comment_id=parent_id)
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    return new_comment

@app.delete("/comments/{comment_id}")
def delete_comment(comment_id: int, authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing or invalid")
    token = authorization.split(" ")[1]
    current_user = auth.get_current_user(token, db)

    comment = db.query(models.Comment).options(joinedload(models.Comment.blog)).filter(models.Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")

    if comment.user_id != current_user.id and comment.blog.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this comment")

    db.delete(comment)
    db.commit()
    return {"message": "Comment deleted"}

@app.post("/api/send-otp")
async def send_otp(request: SendOTP, db: Session = Depends(get_db)):
    try:
        result = await auth.send_otp(db, request.email, mail)
        return {"status": "success", "message": result["message"]}
    except HTTPException as e:
        return {"status": "error", "message": e.detail}

@app.post("/api/verify-otp")
def verify_otp(request: VerifyOTP, db: Session = Depends(get_db)):
    try:
        result = auth.verify_otp(db, request.email, request.otp)
        return {"status": "success", "reset_token": result["reset_token"]}
    except HTTPException as e:
        return {"status": "error", "message": e.detail}

@app.post("/api/reset-password-with-otp")
def reset_password_with_otp(request: ResetPasswordOTP, db: Session = Depends(get_db)):
    try:
        result = auth.reset_password_with_otp(db, request.reset_token, request.new_password)
        return {"status": "success", "message": result["message"]}
    except HTTPException as e:
        return {"status": "error", "message": e.detail}

@app.post("/api/reset-password")
def reset_password(request: ResetPassword, db: Session = Depends(get_db)):
    try:
        result = auth.reset_password(db, request.reset_token, request.new_password)
        return {"status": "success", "message": result["message"]}
    except HTTPException as e:
        return {"status": "error", "message": e.detail}

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
