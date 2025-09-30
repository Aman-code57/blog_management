from datetime import datetime, timedelta
from jose import JWTError, jwt
import bcrypt
import random
import string
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models import User
from fastapi_mail import FastMail, MessageSchema

SECRET_KEY = "your-secret-key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 120

def verify_password(plain_password, hashed_password):
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def get_password_hash(password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def authenticate_user(db: Session, username: str, password: str):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        return False
    if not verify_password(password, user.password):
        return False
    return user

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=120)
    to_encode.update({"exp": expire})
    if "user_id" in data:
        to_encode.update({"user_id": data["user_id"]})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(token: str, db: Session):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise credentials_exception
    return user

def generate_otp():
    return ''.join(random.choices(string.digits, k=6))

def generate_reset_token():
    return ''.join(random.choices(string.ascii_letters + string.digits, k=32))

async def send_otp(db: Session, email: str, mail: FastMail):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    otp = generate_otp()
    expires = (datetime.utcnow() + timedelta(minutes=10)).isoformat()
    user.otp = otp
    user.otp_expires = expires
    db.commit()

    # Send OTP via email
    message = MessageSchema(
        subject="Your OTP for Password Reset",
        recipients=[email],
        body=f"Your OTP is: {otp}. It expires in 10 minutes.",
        subtype="plain"
    )
    await mail.send_message(message)

    return {"message": "OTP sent"}

def verify_otp(db: Session, email: str, otp: str):
    user = db.query(User).filter(User.email == email).first()
    if not user or user.otp != otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    if datetime.fromisoformat(user.otp_expires) < datetime.utcnow():
        raise HTTPException(status_code=400, detail="OTP expired")
    reset_token = generate_reset_token()
    expires = (datetime.utcnow() + timedelta(hours=1)).isoformat()
    user.reset_token = reset_token
    user.reset_expires = expires
    user.otp = None
    user.otp_expires = None
    db.commit()
    return {"reset_token": reset_token}

def reset_password_with_otp(db: Session, reset_token: str, new_password: str):
    user = db.query(User).filter(User.reset_token == reset_token).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid reset token")
    if datetime.fromisoformat(user.reset_expires) < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Reset token expired")
    user.password = get_password_hash(new_password)
    user.reset_token = None
    user.reset_expires = None
    db.commit()
    return {"message": "Password reset successfully"}

def reset_password(db: Session, reset_token: str, new_password: str):
    return reset_password_with_otp(db, reset_token, new_password)
