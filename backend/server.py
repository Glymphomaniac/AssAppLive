from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Request, Response
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import resend
import httpx
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Resend Email Setup
resend.api_key = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')

app = FastAPI(title="ASS App Live API")
api_router = APIRouter(prefix="/api")

# Email sending helper
async def send_welcome_email(to_email: str, username: str):
    """Send welcome email to new user"""
    try:
        html_content = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #050505; padding: 40px; border-radius: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #FF0055; font-size: 36px; margin: 0;">ASS APP LIVE</h1>
                <p style="color: #00F0FF; font-size: 14px; letter-spacing: 2px;">ALL-INCLUSIVE. EVERYONE WELCOME.</p>
            </div>
            
            <div style="background: rgba(255,255,255,0.05); border-radius: 15px; padding: 30px; margin-bottom: 20px;">
                <h2 style="color: #D4AF37; margin-top: 0;">Welcome, {username}! 🎉</h2>
                <p style="color: #ffffff; line-height: 1.6;">
                    You're officially part of the ASS App Live community! We're thrilled to have you.
                </p>
                <p style="color: #ffffff; line-height: 1.6;">
                    <strong style="color: #00F0FF;">What's next?</strong><br>
                    • Complete your profile with photos and videos<br>
                    • Check out the Ass Radar to find people nearby<br>
                    • Apply for Dark Star Verified status<br>
                    • Join the Community Theater
                </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
                <a href="{os.environ.get('APP_URL', 'https://assapp.world')}" style="display: inline-block; background: #FF0055; color: white; padding: 15px 40px; text-decoration: none; border-radius: 30px; font-weight: bold;">ENTER THE APP</a>
            </div>
            
            <p style="color: #666; font-size: 12px; text-align: center; margin-top: 30px;">
                © 2024 ASS App Live. All rights reserved.
            </p>
        </div>
        """
        
        params = {
            "from": SENDER_EMAIL,
            "to": [to_email],
            "subject": f"Welcome to ASS App Live, {username}! 🎉",
            "html": html_content
        }
        
        # Run sync SDK in thread to keep FastAPI non-blocking
        email = await asyncio.to_thread(resend.Emails.send, params)
        logging.info(f"Welcome email sent to {to_email}, id: {email.get('id')}")
        return True
    except Exception as e:
        logging.error(f"Failed to send welcome email to {to_email}: {str(e)}")
        return False

# Email: Complete Registration Reminder
async def send_complete_registration_email(to_email: str, username: str):
    """Send reminder email to user with incomplete profile"""
    try:
        html_content = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #050505; padding: 40px; border-radius: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #FF0055; font-size: 36px; margin: 0;">ASS APP LIVE</h1>
                <p style="color: #00F0FF; font-size: 14px; letter-spacing: 2px;">COMPLETE YOUR PROFILE</p>
            </div>
            
            <div style="background: rgba(255,255,255,0.05); border-radius: 15px; padding: 30px; margin-bottom: 20px;">
                <h2 style="color: #D4AF37; margin-top: 0;">Hey {username}!</h2>
                <p style="color: #ffffff; line-height: 1.6;">
                    We noticed your profile isn't complete yet. Complete your profile to unlock the full ASS App Live experience!
                </p>
                <p style="color: #ffffff; line-height: 1.6;">
                    <strong style="color: #00F0FF;">What you're missing out on:</strong><br>
                    - Get discovered by other members<br>
                    - Join the Ass Radar<br>
                    - Apply for Dark Star Verified<br>
                    - Get invited to exclusive Pool Parties
                </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
                <a href="{os.environ.get('APP_URL', 'https://assapp.world')}/profile" style="display: inline-block; background: #FF0055; color: white; padding: 15px 40px; text-decoration: none; border-radius: 30px; font-weight: bold;">COMPLETE MY PROFILE</a>
            </div>
            
            <p style="color: #666; font-size: 12px; text-align: center; margin-top: 30px;">
                2024 ASS App Live. All rights reserved.
            </p>
        </div>
        """
        
        params = {
            "from": SENDER_EMAIL,
            "to": [to_email],
            "subject": f"Complete your ASS App Live profile, {username}!",
            "html": html_content
        }
        
        email = await asyncio.to_thread(resend.Emails.send, params)
        logging.info(f"Complete registration email sent to {to_email}, id: {email.get('id')}")
        return True
    except Exception as e:
        logging.error(f"Failed to send complete registration email to {to_email}: {str(e)}")
        return False

# ============== GOOGLE OAUTH ==============

EMERGENT_AUTH_URL = os.environ.get('EMERGENT_AUTH_URL', 'https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data')

@api_router.post("/auth/google/session")
async def process_google_session(request: Request, response: Response):
    """Exchange session_id from Emergent OAuth for user data and set cookie"""
    try:
        body = await request.json()
        session_id = body.get("session_id")
        
        if not session_id:
            raise HTTPException(status_code=400, detail="session_id is required")
        
        # Call Emergent Auth to get user data
        async with httpx.AsyncClient() as client:
            auth_response = await client.get(
                EMERGENT_AUTH_URL,
                headers={"X-Session-ID": session_id}
            )
            
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            user_data = auth_response.json()
        
        email = user_data.get("email")
        picture = user_data.get("picture", "")
        session_token = user_data.get("session_token")
        
        if not email or not session_token:
            raise HTTPException(status_code=400, detail="Invalid user data from OAuth")
        
        # Check if user exists
        existing_user = await db.users.find_one({"email": email}, {"_id": 0})
        
        if existing_user:
            # Update existing user with latest OAuth data
            user_id = existing_user.get("id")
            await db.users.update_one(
                {"email": email},
                {"$set": {
                    "profile_pic": picture if not existing_user.get("profile_pic") else existing_user.get("profile_pic"),
                    "oauth_provider": "google"
                }}
            )
        else:
            # Create new user from OAuth
            user_id = str(uuid.uuid4())
            username = email.split("@")[0]  # Use email prefix as username
            
            # Check for username collision
            username_exists = await db.users.find_one({"username": username})
            if username_exists:
                username = f"{username}_{str(uuid.uuid4())[:6]}"
            
            # Check if user qualifies as a Founding Member (first 357 signups)
            founding_member_count = await db.users.count_documents({"is_founding_member": True})
            is_founding_member = founding_member_count < TOTAL_FOUNDING_SPOTS
            
            new_user = {
                "id": user_id,
                "username": username,
                "email": email,
                "tier": "taint",
                "bio": "",
                "profile_pic": picture,
                "gallery": [],
                "videos": [],
                "reputation_score": 50.0,
                "total_ratings": 0,
                "location": None,
                "oauth_provider": "google",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "is_founding_member": is_founding_member,
                "founding_member_number": founding_member_count + 1 if is_founding_member else None
            }
            await db.users.insert_one(new_user)
            existing_user = new_user
            
            # Send welcome email (non-blocking)
            asyncio.create_task(send_welcome_email(email, username))
        
        # Store session
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        await db.user_sessions.delete_many({"user_id": existing_user.get("id")})  # Clear old sessions
        await db.user_sessions.insert_one({
            "user_id": existing_user.get("id"),
            "session_token": session_token,
            "expires_at": expires_at.isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        
        # Set httpOnly cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            secure=True,
            samesite="none",
            path="/",
            max_age=7 * 24 * 60 * 60  # 7 days
        )
        
        # Return user data (exclude sensitive fields)
        user_response = {k: v for k, v in existing_user.items() if k not in ["password", "_id"]}
        return {"user": user_response, "message": "Login successful"}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Google OAuth error: {str(e)}")
        raise HTTPException(status_code=500, detail="Authentication failed")

@api_router.get("/auth/google/login")
async def google_login(request: Request, redirect_url: str = None):
    """Redirect to Emergent Google OAuth"""
    from starlette.responses import RedirectResponse
    
    # Use provided redirect_url or default to profile
    if not redirect_url:
        # Let the auth service handle the redirect back to origin
        redirect_url = "https://auth.emergentagent.com/callback"
    
    auth_url = f"https://auth.emergentagent.com/?redirect={redirect_url}"
    return RedirectResponse(url=auth_url, status_code=302)

@api_router.get("/auth/me")
async def get_current_user(request: Request):
    """Get current user from session token"""
    # Check cookie first, then Authorization header
    session_token = request.cookies.get("session_token")
    
    if not session_token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            session_token = auth_header[7:]
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Find session
    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiry
    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user = await db.users.find_one({"id": session.get("user_id")}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user by clearing session"""
    session_token = request.cookies.get("session_token")
    
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/", secure=True, samesite="none")
    return {"message": "Logged out successfully"}

# ============== FACEBOOK OAUTH ==============
# Note: Facebook OAuth requires a Facebook App ID and Secret
# For now, this creates a placeholder that redirects to signup

FACEBOOK_APP_ID = os.environ.get('FACEBOOK_APP_ID', '')
FACEBOOK_APP_SECRET = os.environ.get('FACEBOOK_APP_SECRET', '')

@api_router.get("/auth/facebook/login")
async def facebook_login(redirect_uri: str):
    """Initiate Facebook OAuth flow"""
    if not FACEBOOK_APP_ID:
        # If no Facebook app configured, redirect to regular signup with message
        raise HTTPException(
            status_code=501, 
            detail="Facebook login coming soon! Please use Google or email signup."
        )
    
    # Facebook OAuth URL
    fb_auth_url = (
        f"https://www.facebook.com/v18.0/dialog/oauth?"
        f"client_id={FACEBOOK_APP_ID}"
        f"&redirect_uri={redirect_uri}"
        f"&scope=email,public_profile"
        f"&state={redirect_uri}"
    )
    return {"redirect_url": fb_auth_url}

@api_router.post("/auth/facebook/callback")
async def facebook_callback(request: Request, response: Response):
    """Handle Facebook OAuth callback"""
    try:
        body = await request.json()
        code = body.get("code")
        redirect_uri = body.get("redirect_uri")
        
        if not code or not FACEBOOK_APP_ID:
            raise HTTPException(status_code=400, detail="Invalid callback")
        
        # Exchange code for access token
        async with httpx.AsyncClient() as client:
            token_response = await client.get(
                "https://graph.facebook.com/v18.0/oauth/access_token",
                params={
                    "client_id": FACEBOOK_APP_ID,
                    "client_secret": FACEBOOK_APP_SECRET,
                    "redirect_uri": redirect_uri,
                    "code": code
                }
            )
            
            if token_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Failed to get Facebook token")
            
            token_data = token_response.json()
            access_token = token_data.get("access_token")
            
            # Get user info
            user_response = await client.get(
                "https://graph.facebook.com/me",
                params={
                    "fields": "id,name,email,picture.type(large)",
                    "access_token": access_token
                }
            )
            
            if user_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Failed to get Facebook user info")
            
            fb_user = user_response.json()
        
        email = fb_user.get("email")
        picture = fb_user.get("picture", {}).get("data", {}).get("url", "")
        
        if not email:
            raise HTTPException(status_code=400, detail="Email not provided by Facebook")
        
        # Create or update user (same as Google flow)
        existing_user = await db.users.find_one({"email": email}, {"_id": 0})
        
        if existing_user:
            user_id = existing_user.get("id")
            await db.users.update_one(
                {"email": email},
                {"$set": {
                    "profile_pic": picture if not existing_user.get("profile_pic") else existing_user.get("profile_pic"),
                    "oauth_provider": "facebook"
                }}
            )
        else:
            user_id = str(uuid.uuid4())
            username = email.split("@")[0]
            
            username_exists = await db.users.find_one({"username": username})
            if username_exists:
                username = f"{username}_{str(uuid.uuid4())[:6]}"
            
            new_user = {
                "id": user_id,
                "username": username,
                "email": email,
                "tier": "taint",
                "bio": "",
                "profile_pic": picture,
                "gallery": [],
                "videos": [],
                "reputation_score": 50.0,
                "total_ratings": 0,
                "location": None,
                "oauth_provider": "facebook",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            await db.users.insert_one(new_user)
            existing_user = new_user
            asyncio.create_task(send_welcome_email(email, username))
        
        # Store session
        session_token = str(uuid.uuid4())
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        await db.user_sessions.delete_many({"user_id": existing_user.get("id")})
        await db.user_sessions.insert_one({
            "user_id": existing_user.get("id"),
            "session_token": session_token,
            "expires_at": expires_at.isoformat(),
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            secure=True,
            samesite="none",
            path="/",
            max_age=7 * 24 * 60 * 60
        )
        
        user_response = {k: v for k, v in existing_user.items() if k not in ["password", "_id"]}
        return {"user": user_response, "message": "Login successful"}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Facebook OAuth error: {str(e)}")
        raise HTTPException(status_code=500, detail="Authentication failed")

# ============== APPLE SIGN IN ==============
# Note: Apple Sign In requires Apple Developer credentials
# For now, this creates a placeholder

APPLE_CLIENT_ID = os.environ.get('APPLE_CLIENT_ID', '')
APPLE_TEAM_ID = os.environ.get('APPLE_TEAM_ID', '')
APPLE_KEY_ID = os.environ.get('APPLE_KEY_ID', '')

@api_router.get("/auth/apple/login")
async def apple_login(redirect_uri: str):
    """Initiate Apple Sign In flow"""
    if not APPLE_CLIENT_ID:
        raise HTTPException(
            status_code=501, 
            detail="Apple Sign In coming soon! Please use Google or email signup."
        )
    
    # Apple OAuth URL
    apple_auth_url = (
        f"https://appleid.apple.com/auth/authorize?"
        f"client_id={APPLE_CLIENT_ID}"
        f"&redirect_uri={redirect_uri}"
        f"&response_type=code id_token"
        f"&scope=name email"
        f"&response_mode=form_post"
    )
    return {"redirect_url": apple_auth_url}

@api_router.post("/auth/apple/callback")
async def apple_callback(request: Request, response: Response):
    """Handle Apple Sign In callback"""
    # Apple Sign In implementation would go here
    # Requires JWT token verification with Apple's public keys
    raise HTTPException(
        status_code=501, 
        detail="Apple Sign In callback not yet implemented"
    )

# ============== MATCHING SYSTEM ==============

class LikeCreate(BaseModel):
    liker_id: str
    liked_id: str

class Match(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user1_id: str
    user2_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

@api_router.post("/likes")
async def like_user(input: LikeCreate):
    """Like a user - creates a match if mutual"""
    liker_id = input.liker_id
    liked_id = input.liked_id
    
    if liker_id == liked_id:
        raise HTTPException(status_code=400, detail="Cannot like yourself")
    
    # Check if already liked
    existing_like = await db.likes.find_one({
        "liker_id": liker_id,
        "liked_id": liked_id
    })
    
    if existing_like:
        raise HTTPException(status_code=400, detail="Already liked this user")
    
    # Store the like
    like_doc = {
        "id": str(uuid.uuid4()),
        "liker_id": liker_id,
        "liked_id": liked_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.likes.insert_one(like_doc)
    
    # Check for mutual like (match)
    mutual_like = await db.likes.find_one({
        "liker_id": liked_id,
        "liked_id": liker_id
    })
    
    if mutual_like:
        # Create a match!
        match_doc = {
            "id": str(uuid.uuid4()),
            "user1_id": min(liker_id, liked_id),  # Consistent ordering
            "user2_id": max(liker_id, liked_id),
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        # Check if match already exists
        existing_match = await db.matches.find_one({
            "user1_id": match_doc["user1_id"],
            "user2_id": match_doc["user2_id"]
        })
        
        if not existing_match:
            await db.matches.insert_one(match_doc)
            
            # Get matched user details for response
            matched_user = await db.users.find_one({"id": liked_id}, {"_id": 0, "password": 0})
            
            return {
                "message": "It's a match!",
                "is_match": True,
                "match_id": match_doc["id"],
                "matched_user": matched_user
            }
    
    return {"message": "Like sent", "is_match": False}

@api_router.delete("/likes/{liked_id}")
async def unlike_user(liked_id: str, liker_id: str):
    """Remove a like"""
    result = await db.likes.delete_one({
        "liker_id": liker_id,
        "liked_id": liked_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Like not found")
    
    return {"message": "Like removed"}

@api_router.get("/likes/sent/{user_id}")
async def get_sent_likes(user_id: str):
    """Get all users this user has liked"""
    likes = await db.likes.find({"liker_id": user_id}, {"_id": 0}).to_list(100)
    liked_user_ids = [like["liked_id"] for like in likes]
    
    if liked_user_ids:
        users = await db.users.find(
            {"id": {"$in": liked_user_ids}}, 
            {"_id": 0, "password": 0}
        ).to_list(100)
        return users
    return []

@api_router.get("/likes/received/{user_id}")
async def get_received_likes(user_id: str):
    """Get all users who have liked this user"""
    likes = await db.likes.find({"liked_id": user_id}, {"_id": 0}).to_list(100)
    liker_ids = [like["liker_id"] for like in likes]
    
    if liker_ids:
        users = await db.users.find(
            {"id": {"$in": liker_ids}}, 
            {"_id": 0, "password": 0}
        ).to_list(100)
        return users
    return []

@api_router.get("/matches/{user_id}")
async def get_user_matches(user_id: str):
    """Get all matches for a user"""
    matches = await db.matches.find({
        "$or": [
            {"user1_id": user_id},
            {"user2_id": user_id}
        ]
    }, {"_id": 0}).to_list(100)
    
    # Bulk fetch all matched users to avoid N+1 query
    other_user_ids = [
        match["user2_id"] if match["user1_id"] == user_id else match["user1_id"]
        for match in matches
    ]
    
    users_dict = {}
    if other_user_ids:
        users = await db.users.find(
            {"id": {"$in": other_user_ids}}, 
            {"_id": 0, "password": 0}
        ).to_list(100)
        users_dict = {u["id"]: u for u in users}
    
    # Build result with matched user details
    result = []
    for match in matches:
        other_user_id = match["user2_id"] if match["user1_id"] == user_id else match["user1_id"]
        other_user = users_dict.get(other_user_id)
        if other_user:
            result.append({
                "match_id": match["id"],
                "matched_at": match["created_at"],
                "user": other_user
            })
    
    return result

@api_router.delete("/matches/{match_id}")
async def unmatch(match_id: str, user_id: str):
    """Remove a match (unmatch)"""
    match = await db.matches.find_one({"id": match_id}, {"_id": 0})
    
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    # Verify user is part of this match
    if user_id not in [match["user1_id"], match["user2_id"]]:
        raise HTTPException(status_code=403, detail="Not authorized to unmatch")
    
    # Delete the match
    await db.matches.delete_one({"id": match_id})
    
    # Also delete the likes between these users
    await db.likes.delete_many({
        "$or": [
            {"liker_id": match["user1_id"], "liked_id": match["user2_id"]},
            {"liker_id": match["user2_id"], "liked_id": match["user1_id"]}
        ]
    })
    
    return {"message": "Unmatched successfully"}

# ============== INCOMPLETE PROFILE CHECK ==============

@api_router.post("/users/{user_id}/send-completion-reminder")
async def send_completion_reminder(user_id: str):
    """Send completion reminder email to user with incomplete profile"""
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if profile is incomplete
    is_incomplete = (
        not user.get("profile_pic") or
        not user.get("bio") or
        len(user.get("gallery", [])) == 0
    )
    
    if not is_incomplete:
        return {"message": "Profile is complete", "sent": False}
    
    # Send reminder email
    success = await send_complete_registration_email(user.get("email"), user.get("username"))
    return {"message": "Reminder sent" if success else "Failed to send", "sent": success}

@api_router.get("/admin/incomplete-profiles")
async def get_incomplete_profiles():
    """Get all users with incomplete profiles (for admin batch email)"""
    users = await db.users.find({
        "$or": [
            {"profile_pic": None},
            {"profile_pic": ""},
            {"bio": None},
            {"bio": ""},
            {"gallery": {"$size": 0}}
        ]
    }, {"_id": 0, "password": 0}).to_list(500)
    return users

@api_router.post("/admin/send-bulk-completion-reminders")
async def send_bulk_completion_reminders():
    """Send completion reminders to all users with incomplete profiles"""
    users = await get_incomplete_profiles()
    sent_count = 0
    
    for user in users:
        try:
            success = await send_complete_registration_email(user.get("email"), user.get("username"))
            if success:
                sent_count += 1
        except Exception as e:
            logging.error(f"Failed to send reminder to {user.get('email')}: {str(e)}")
    
    return {"message": f"Sent {sent_count} reminders", "total_incomplete": len(users), "sent": sent_count}

# ============== MODELS ==============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: str
    tier: str = "taint"  # taint, couples, just_the_tip, dark_star_verified
    bio: Optional[str] = None
    profile_pic: Optional[str] = None
    gallery: List[str] = []  # Array of image URLs/base64
    videos: List[str] = []  # Array of video URLs
    reputation_score: float = 50.0  # Starting score out of 100
    total_ratings: int = 0
    location: Optional[dict] = None  # {lat, lng}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    tier: str = "taint"

class UserProfileUpdate(BaseModel):
    bio: Optional[str] = None
    profile_pic: Optional[str] = None

class UserRating(BaseModel):
    rater_id: str
    target_id: str
    score: int  # 1-5 stars
    comment: Optional[str] = None

class DarkStarApplication(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    username: str
    photo_data: str  # base64 encoded
    status: str = "pending"  # pending, approved, denied
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    reviewed_at: Optional[datetime] = None
    can_reapply_at: Optional[datetime] = None

class DarkStarApplicationCreate(BaseModel):
    user_id: str
    username: str
    photo_data: str

class PoolPartyVote(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    voter_id: str
    voter_tier: str
    nominee_id: str
    nominee_username: str
    party_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PoolPartyVoteCreate(BaseModel):
    voter_id: str
    voter_tier: str
    nominee_id: str
    nominee_username: str
    party_id: str

class PoolParty(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    date: datetime
    attendees: List[dict] = []  # [{user_id, username, tier, is_voted_in}]
    status: str = "upcoming"  # upcoming, active, completed

class VideoQueueItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    username: str
    video_url: str
    status: str = "queued"  # queued, playing, completed
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VideoQueueCreate(BaseModel):
    username: str
    video_url: Optional[str] = None
    user_id: Optional[str] = None

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    room: str  # threesomes, couples_chat, single_ready_to_mingle
    user_id: str
    username: str
    message: Optional[str] = None
    video_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessageCreate(BaseModel):
    room: str
    user_id: str
    username: str
    message: Optional[str] = None
    video_url: Optional[str] = None

class BootyVote(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    voter_id: str
    target_id: str
    vote_type: str  # up, down
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BootyVoteCreate(BaseModel):
    voter_id: str
    target_id: str
    vote_type: str

# ============== ROUTES ==============

# Health check endpoint for Kubernetes
@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# DarkStar Founders Counter
@api_router.get("/darkstar/founders-count")
async def get_darkstar_founders_count():
    count = await db.users.count_documents({"tier": "dark_star_verified"})
    remaining = max(0, 1000 - count)
    return {"total_spots": 1000, "claimed": count, "remaining": remaining}

# Founding Members Counter - First 357 signups get founding member status
TOTAL_FOUNDING_SPOTS = 357

@api_router.get("/founding-members/count")
async def get_founding_members_count():
    """Get the number of founding member spots remaining"""
    count = await db.users.count_documents({"is_founding_member": True})
    remaining = max(0, TOTAL_FOUNDING_SPOTS - count)
    return {
        "total_spots": TOTAL_FOUNDING_SPOTS, 
        "claimed": count, 
        "remaining": remaining,
        "spots_available": remaining > 0
    }

# Suggestion Box
class SuggestionCreate(BaseModel):
    text: str
    page: str = "general"

@api_router.post("/suggestions")
async def submit_suggestion(input: SuggestionCreate):
    suggestion = {
        "id": str(uuid.uuid4()),
        "text": input.text,
        "page": input.page,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.suggestions.insert_one(suggestion)
    return {"message": "Suggestion received", "id": suggestion["id"]}

@api_router.get("/suggestions")
async def get_suggestions(limit: int = 100):
    suggestions = await db.suggestions.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return suggestions

# ============== ADMIN ENDPOINTS ==============

@api_router.get("/admin/users")
async def admin_get_all_users():
    users = await db.users.find({}, {"_id": 0, "password": 0}).sort("created_at", -1).to_list(1000)
    for u in users:
        if isinstance(u.get('created_at'), str):
            u['created_at'] = datetime.fromisoformat(u['created_at'])
    return users

@api_router.delete("/admin/users/{user_id}")
async def admin_delete_user(user_id: str):
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted"}

# User Block/Unblock
@api_router.post("/admin/users/{user_id}/block")
async def admin_block_user(user_id: str):
    """Block a user"""
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"blocked": True, "blocked_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User blocked"}

@api_router.post("/admin/users/{user_id}/unblock")
async def admin_unblock_user(user_id: str):
    """Unblock a user"""
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"blocked": False}, "$unset": {"blocked_at": ""}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User unblocked"}

# Get Booty Vote Submissions for Admin
@api_router.get("/booty-vote-submissions")
async def get_booty_vote_submissions():
    """Get all booty vote submissions for admin review"""
    submissions = await db.booty_submissions.find({}, {"_id": 0}).sort("votes", -1).to_list(500)
    return submissions

@api_router.delete("/booty-vote-submissions/{submission_id}")
async def delete_booty_submission(submission_id: str):
    """Delete a booty vote submission"""
    result = await db.booty_submissions.delete_one({"id": submission_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Submission not found")
    return {"message": "Submission deleted"}

# Delete Suggestion
@api_router.delete("/suggestions/{suggestion_id}")
async def delete_suggestion(suggestion_id: str):
    """Delete a suggestion"""
    result = await db.suggestions.delete_one({"id": suggestion_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Suggestion not found")
    return {"message": "Suggestion deleted"}

# Dark Star Applications (Admin version - simple endpoint for admin use)
@api_router.post("/darkstar/apply-simple")
async def apply_darkstar_simple(photo: str, email: str = None):
    # Simple endpoint for admin/basic Dark Star applications
    app = {
        "id": str(uuid.uuid4()),
        "photo": photo,
        "email": email or "darkstarverified@assapp.world",
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.darkstar_applications.insert_one(app)
    return {"message": "Application submitted", "id": app["id"]}

@api_router.get("/admin/darkstar-applications")
async def admin_get_darkstar_apps():
    apps = await db.darkstar_applications.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return apps

@api_router.post("/admin/darkstar-applications/{app_id}/approve")
async def admin_approve_darkstar(app_id: str):
    app = await db.darkstar_applications.find_one({"id": app_id})
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Update application status
    await db.darkstar_applications.update_one(
        {"id": app_id},
        {"$set": {"status": "approved", "reviewed_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    # If user exists, upgrade their tier
    if app.get('user_id'):
        await db.users.update_one(
            {"id": app['user_id']},
            {"$set": {"tier": "dark_star_verified"}}
        )
    
    return {"message": "Application approved"}

@api_router.post("/admin/darkstar-applications/{app_id}/deny")
async def admin_deny_darkstar(app_id: str):
    await db.darkstar_applications.update_one(
        {"id": app_id},
        {"$set": {"status": "denied", "reviewed_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Application denied"}

# Pool Party Applications
@api_router.get("/admin/poolparty-applications")
async def admin_get_poolparty_apps():
    apps = await db.poolparty_applications.find({}, {"_id": 0}).sort("votes", -1).to_list(500)
    return apps

@api_router.post("/poolparty/apply")
async def apply_poolparty(username: str, user_id: str = None):
    app = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "username": username,
        "votes": 0,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.poolparty_applications.insert_one(app)
    return {"message": "Application submitted", "id": app["id"]}

@api_router.post("/poolparty/vote/{app_id}")
async def vote_poolparty_app(app_id: str):
    result = await db.poolparty_applications.update_one(
        {"id": app_id},
        {"$inc": {"votes": 1}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"message": "Vote recorded"}

@api_router.post("/admin/poolparty-applications/{app_id}/approve")
async def admin_approve_poolparty(app_id: str):
    await db.poolparty_applications.update_one(
        {"id": app_id},
        {"$set": {"status": "approved", "reviewed_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Application approved"}

@api_router.post("/admin/poolparty-applications/{app_id}/deny")
async def admin_deny_poolparty(app_id: str):
    await db.poolparty_applications.update_one(
        {"id": app_id},
        {"$set": {"status": "denied", "reviewed_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Application denied"}

@api_router.get("/")
async def root():
    return {"message": "Welcome to ASS App Live API", "version": "1.0.0"}

# --- Users ---
@api_router.post("/users", response_model=User)
async def create_user(input: UserCreate):
    # Check if email already exists
    existing_email = await db.users.find_one({"email": input.email})
    if existing_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if username already exists
    existing_username = await db.users.find_one({"username": input.username})
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already taken. Please choose a different username.")
    
    # Check if user qualifies as a Founding Member (first 357 signups)
    founding_member_count = await db.users.count_documents({"is_founding_member": True})
    is_founding_member = founding_member_count < TOTAL_FOUNDING_SPOTS
    
    user = User(
        username=input.username,
        email=input.email,
        tier=input.tier,
        bio="",
        gallery=[],
        videos=[],
        reputation_score=50.0,
        total_ratings=0
    )
    doc = user.model_dump()
    doc['password'] = input.password  # In production, hash this!
    doc['created_at'] = doc['created_at'].isoformat()
    doc['is_founding_member'] = is_founding_member  # Mark as founding member if eligible
    doc['founding_member_number'] = founding_member_count + 1 if is_founding_member else None
    await db.users.insert_one(doc)
    
    # Send welcome email (non-blocking)
    asyncio.create_task(send_welcome_email(input.email, input.username))
    
    return user

@api_router.post("/auth/login")
async def login(email: str, password: str):
    logging.info(f"Login attempt for email: {email}")
    
    # Admin bypass
    if email == "marlon@assapp.world" and password == "123":
        admin_user = {
            "id": "admin-001",
            "username": "Marlon",
            "email": "marlon@assapp.world",
            "is_admin": True,
            "tier": "darkstar",
            "reputation_score": 1000,
            "profile_complete": True,
            "bio": "",
            "profile_pic": None,
            "gallery": [],
            "videos": [],
            "total_ratings": 0,
            "location": None
        }
        return {"user": admin_user, "message": "Login successful"}
    
    user = await db.users.find_one({"email": email}, {"_id": 0})
    logging.info(f"User found: {user is not None}")
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    logging.info(f"Stored password: '{user.get('password')}', Input: '{password}'")
    if user.get('password') != password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    user.pop('password', None)
    return {"user": user, "message": "Login successful"}

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if isinstance(user.get('created_at'), str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    return user

@api_router.get("/users/by-email/{email}")
async def get_user_by_email(email: str):
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if isinstance(user.get('created_at'), str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    return user

@api_router.patch("/users/{user_id}/profile")
async def update_user_profile(user_id: str, update: UserProfileUpdate):
    update_data = {k: v for k, v in update.model_dump().items() if v is not None}
    if update_data:
        result = await db.users.update_one({"id": user_id}, {"$set": update_data})
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Profile updated"}

class GalleryUpload(BaseModel):
    image_data: str

class VideoUpload(BaseModel):
    video_url: str

@api_router.post("/users/{user_id}/gallery")
async def add_to_gallery(user_id: str, upload: GalleryUpload):
    result = await db.users.update_one(
        {"id": user_id}, 
        {"$push": {"gallery": upload.image_data}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Image added to gallery"}

@api_router.delete("/users/{user_id}/gallery/{index}")
async def remove_from_gallery(user_id: str, index: int):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "gallery": 1})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    gallery = user.get('gallery', [])
    if 0 <= index < len(gallery):
        gallery.pop(index)
        await db.users.update_one({"id": user_id}, {"$set": {"gallery": gallery}})
    return {"message": "Image removed"}

@api_router.post("/users/{user_id}/videos")
async def add_video(user_id: str, upload: VideoUpload):
    result = await db.users.update_one(
        {"id": user_id}, 
        {"$push": {"videos": upload.video_url}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Video added"}

@api_router.post("/users/{user_id}/rate")
async def rate_user(user_id: str, rating: UserRating):
    # Check if already rated
    existing = await db.user_ratings.find_one({
        "rater_id": rating.rater_id,
        "target_id": rating.target_id
    })
    if existing:
        raise HTTPException(status_code=400, detail="You already rated this user")
    
    # Save rating
    rating_doc = {
        "id": str(uuid.uuid4()),
        "rater_id": rating.rater_id,
        "target_id": rating.target_id,
        "score": min(5, max(1, rating.score)),  # Clamp 1-5
        "comment": rating.comment,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.user_ratings.insert_one(rating_doc)
    
    # Update user's reputation score
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user:
        current_score = user.get('reputation_score', 50.0)
        total_ratings = user.get('total_ratings', 0)
        # Calculate new average (score is 1-5, convert to 0-100 scale)
        new_rating_normalized = (rating.score - 1) * 25  # 1=0, 5=100
        new_score = ((current_score * total_ratings) + new_rating_normalized) / (total_ratings + 1)
        await db.users.update_one(
            {"id": user_id}, 
            {"$set": {"reputation_score": new_score, "total_ratings": total_ratings + 1}}
        )
    
    return {"message": "Rating submitted"}

@api_router.get("/users/{user_id}/ratings")
async def get_user_ratings(user_id: str):
    ratings = await db.user_ratings.find({"target_id": user_id}, {"_id": 0}).to_list(50)
    return ratings

@api_router.get("/users", response_model=List[User])
async def get_users(tier: Optional[str] = None, limit: int = 50, skip: int = 0):
    query = {"tier": tier} if tier else {}
    users = await db.users.find(query, {"_id": 0}).skip(skip).to_list(limit)
    for u in users:
        if isinstance(u.get('created_at'), str):
            u['created_at'] = datetime.fromisoformat(u['created_at'])
    return users

@api_router.patch("/users/{user_id}/tier")
async def update_user_tier(user_id: str, tier: str):
    result = await db.users.update_one({"id": user_id}, {"$set": {"tier": tier}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Tier updated", "tier": tier}

@api_router.patch("/users/{user_id}/location")
async def update_user_location(user_id: str, lat: float, lng: float):
    result = await db.users.update_one({"id": user_id}, {"$set": {"location": {"lat": lat, "lng": lng}}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Location updated"}

# --- Ass Radar ---
@api_router.get("/radar/nearby")
async def get_nearby_users(lat: float, lng: float, radius_km: float = 50):
    # For demo, return users with location data
    users = await db.users.find(
        {"location": {"$ne": None}}, 
        {"_id": 0, "id": 1, "username": 1, "tier": 1, "profile_pic": 1, "location": 1}
    ).to_list(100)
    nearby = []
    for u in users:
        if u.get('location'):
            # Simple distance check (in production use geospatial queries)
            nearby.append({
                "id": u['id'],
                "username": u['username'],
                "tier": u['tier'],
                "profile_pic": u.get('profile_pic'),
                "location": u['location']
            })
    return nearby

# --- Dark Star Verified Applications ---
@api_router.post("/darkstar/apply", response_model=DarkStarApplication)
async def apply_darkstar(input: DarkStarApplicationCreate):
    # Check for existing pending/recent denied application
    existing = await db.darkstar_applications.find_one({
        "user_id": input.user_id,
        "$or": [
            {"status": "pending"},
            {"status": "denied", "can_reapply_at": {"$gt": datetime.now(timezone.utc).isoformat()}}
        ]
    }, {"_id": 0})
    
    if existing:
        if existing['status'] == 'pending':
            raise HTTPException(status_code=400, detail="You already have a pending application")
        else:
            raise HTTPException(status_code=400, detail="You must wait 72 hours before reapplying")
    
    application = DarkStarApplication(**input.model_dump())
    doc = application.model_dump()
    doc['submitted_at'] = doc['submitted_at'].isoformat()
    doc['notify_email'] = 'darkstarverified@assapp.world'  # All submissions sent here
    await db.darkstar_applications.insert_one(doc)
    
    # Log for email notification (in production, integrate email service)
    logger.info(f"Dark Star Application submitted by {input.username} - Notify: darkstarverified@assapp.world")
    
    return application

@api_router.get("/darkstar/applications", response_model=List[DarkStarApplication])
async def get_darkstar_applications(status: Optional[str] = None):
    query = {"status": status} if status else {}
    apps = await db.darkstar_applications.find(query, {"_id": 0}).to_list(100)
    for app in apps:
        if isinstance(app.get('submitted_at'), str):
            app['submitted_at'] = datetime.fromisoformat(app['submitted_at'])
        if isinstance(app.get('reviewed_at'), str):
            app['reviewed_at'] = datetime.fromisoformat(app['reviewed_at'])
        if isinstance(app.get('can_reapply_at'), str):
            app['can_reapply_at'] = datetime.fromisoformat(app['can_reapply_at'])
    return apps

@api_router.post("/darkstar/review/{application_id}")
async def review_darkstar_application(application_id: str, approved: bool):
    now = datetime.now(timezone.utc)
    update_data = {
        "status": "approved" if approved else "denied",
        "reviewed_at": now.isoformat()
    }
    
    if not approved:
        update_data["can_reapply_at"] = (now + timedelta(hours=72)).isoformat()
    
    result = await db.darkstar_applications.update_one(
        {"id": application_id},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # If approved, upgrade user tier
    if approved:
        app = await db.darkstar_applications.find_one({"id": application_id}, {"_id": 0})
        if app:
            await db.users.update_one({"id": app['user_id']}, {"$set": {"tier": "dark_star_verified"}})
    
    return {"message": "Application reviewed", "status": update_data['status']}

@api_router.get("/darkstar/status/{user_id}")
async def get_user_darkstar_status(user_id: str):
    app = await db.darkstar_applications.find_one(
        {"user_id": user_id},
        {"_id": 0},
        sort=[("submitted_at", -1)]
    )
    if not app:
        return {"status": "none", "can_apply": True}
    
    if app['status'] == 'pending':
        return {"status": "pending", "can_apply": False}
    elif app['status'] == 'approved':
        return {"status": "approved", "can_apply": False}
    else:  # denied
        can_reapply_at = app.get('can_reapply_at')
        if can_reapply_at:
            if isinstance(can_reapply_at, str):
                can_reapply_at = datetime.fromisoformat(can_reapply_at)
            can_apply = datetime.now(timezone.utc) > can_reapply_at
            return {
                "status": "denied",
                "can_apply": can_apply,
                "can_reapply_at": can_reapply_at.isoformat() if not can_apply else None
            }
        return {"status": "denied", "can_apply": True}

# --- Pool Party ---

# --- Booty Vote Submission ---
class BootySubmission(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    username: str
    photo: str
    votes: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BootySubmissionCreate(BaseModel):
    user_id: str
    username: str
    photo: str

@api_router.post("/booty/submit")
async def submit_booty(input: BootySubmissionCreate):
    submission = BootySubmission(**input.model_dump())
    doc = submission.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.booty_submissions.insert_one(doc)
    return {"message": "Booty submitted!", "id": submission.id}

@api_router.get("/booty/submissions")
async def get_booty_submissions(limit: int = 50):
    submissions = await db.booty_submissions.find({}, {"_id": 0}).sort("votes", -1).to_list(limit)
    return submissions

@api_router.post("/booty/vote/{submission_id}")
async def vote_booty(submission_id: str, vote_type: str = "up"):
    increment = 1 if vote_type == "up" else -1
    result = await db.booty_submissions.update_one(
        {"id": submission_id},
        {"$inc": {"votes": increment}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Submission not found")
    return {"message": "Vote recorded"}

@api_router.get("/poolparty/current")
async def get_current_pool_party():
    party = await db.pool_parties.find_one({"status": "upcoming"}, {"_id": 0})
    if not party:
        # Create a demo party
        party = PoolParty(
            name="Summer Splash 2026",
            date=datetime.now(timezone.utc) + timedelta(days=60)
        ).model_dump()
        party['date'] = party['date'].isoformat()
        await db.pool_parties.insert_one(party)
    return party

@api_router.post("/poolparty/vote", response_model=PoolPartyVote)
async def vote_for_pool_party(input: PoolPartyVoteCreate):
    # Check if already voted
    existing = await db.pool_party_votes.find_one({
        "voter_id": input.voter_id,
        "party_id": input.party_id
    }, {"_id": 0})
    
    if existing:
        raise HTTPException(status_code=400, detail="You have already voted for this party")
    
    vote = PoolPartyVote(**input.model_dump())
    doc = vote.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.pool_party_votes.insert_one(doc)
    return vote

@api_router.get("/poolparty/votes/{party_id}")
async def get_pool_party_votes(party_id: str):
    # Use aggregation to count votes efficiently
    pipeline = [
        {"$match": {"party_id": party_id}},
        {"$group": {
            "_id": {"nominee_id": "$nominee_id", "nominee_username": "$nominee_username"},
            "votes": {"$sum": 1}
        }},
        {"$project": {
            "_id": 0,
            "nominee_id": "$_id.nominee_id",
            "nominee_username": "$_id.nominee_username",
            "votes": 1
        }},
        {"$sort": {"votes": -1}},
        {"$limit": 100}
    ]
    results = await db.pool_party_votes.aggregate(pipeline).to_list(100)
    return results

@api_router.get("/poolparty/attendees/{party_id}")
async def get_pool_party_attendees(party_id: str):
    # Get Dark Star Verified members (automatic attendees)
    dark_stars = await db.users.find({"tier": "dark_star_verified"}, {"_id": 0}).to_list(100)
    
    # Get top voted members from other tiers
    votes = await get_pool_party_votes(party_id)
    top_voted = votes[:10] if len(votes) > 10 else votes
    
    attendees = []
    for ds in dark_stars:
        attendees.append({
            "user_id": ds['id'],
            "username": ds['username'],
            "tier": "dark_star_verified",
            "is_voted_in": False
        })
    
    for v in top_voted:
        attendees.append({
            "user_id": v['nominee_id'],
            "username": v['nominee_username'],
            "tier": "voted",
            "is_voted_in": True,
            "votes": v['votes']
        })
    
    return attendees

# --- Video Theater ---
@api_router.post("/theater/queue", response_model=VideoQueueItem)
async def add_to_video_queue(input: VideoQueueCreate):
    item = VideoQueueItem(**input.model_dump())
    doc = item.model_dump()
    doc['submitted_at'] = doc['submitted_at'].isoformat()
    await db.video_queue.insert_one(doc)
    return item

@api_router.get("/theater/queue")
async def get_video_queue():
    items = await db.video_queue.find({"status": {"$in": ["queued", "playing"]}}, {"_id": 0}).to_list(50)
    for item in items:
        if isinstance(item.get('submitted_at'), str):
            item['submitted_at'] = datetime.fromisoformat(item['submitted_at'])
    return items

@api_router.patch("/theater/queue/{item_id}/status")
async def update_queue_status(item_id: str, status: str):
    result = await db.video_queue.update_one({"id": item_id}, {"$set": {"status": status}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Queue item not found")
    return {"message": "Status updated", "status": status}

# --- Theater Live Chat (persistent) ---
class TheaterChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TheaterChatCreate(BaseModel):
    username: str
    message: str

@api_router.get("/theater/chat")
async def get_theater_chat(limit: int = 100):
    messages = await db.theater_chat.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    for msg in messages:
        if isinstance(msg.get('created_at'), str):
            msg['created_at'] = datetime.fromisoformat(msg['created_at'])
    return list(reversed(messages))

@api_router.post("/theater/chat")
async def send_theater_chat(input: TheaterChatCreate):
    msg = TheaterChatMessage(username=input.username, message=input.message)
    doc = msg.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.theater_chat.insert_one(doc)
    return {"id": msg.id, "username": msg.username, "message": msg.message, "created_at": msg.created_at.isoformat()}

# --- Private Chat ---
@api_router.post("/chat/message", response_model=ChatMessage)
async def send_chat_message(input: ChatMessageCreate):
    msg = ChatMessage(**input.model_dump())
    doc = msg.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.chat_messages.insert_one(doc)
    return msg

@api_router.get("/chat/messages/{room}")
async def get_chat_messages(room: str, limit: int = 50):
    messages = await db.chat_messages.find({"room": room}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    for msg in messages:
        if isinstance(msg.get('created_at'), str):
            msg['created_at'] = datetime.fromisoformat(msg['created_at'])
    return list(reversed(messages))

# --- Booty Vote ---
@api_router.post("/booty/vote", response_model=BootyVote)
async def cast_booty_vote(input: BootyVoteCreate):
    vote = BootyVote(**input.model_dump())
    doc = vote.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.booty_votes.insert_one(doc)
    return vote

@api_router.get("/booty/leaderboard")
async def get_booty_leaderboard():
    pipeline = [
        {"$group": {
            "_id": "$target_id",
            "up_votes": {"$sum": {"$cond": [{"$eq": ["$vote_type", "up"]}, 1, 0]}},
            "down_votes": {"$sum": {"$cond": [{"$eq": ["$vote_type", "down"]}, 1, 0]}}
        }},
        {"$project": {
            "user_id": "$_id",
            "_id": 0,
            "up_votes": 1,
            "down_votes": 1,
            "score": {"$subtract": ["$up_votes", "$down_votes"]}
        }},
        {"$sort": {"score": -1}},
        {"$limit": 20}
    ]
    results = await db.booty_votes.aggregate(pipeline).to_list(20)
    
    # Bulk fetch all users in one query (fixes N+1 problem)
    user_ids = [r['user_id'] for r in results]
    users_dict = {}
    if user_ids:
        users = await db.users.find({"id": {"$in": user_ids}}, {"_id": 0, "id": 1, "username": 1, "profile_pic": 1}).to_list(100)
        for user in users:
            users_dict[user['id']] = user
    
    # Enrich results with user data
    for r in results:
        user = users_dict.get(r['user_id'])
        if user:
            r['username'] = user.get('username', 'Unknown')
            r['profile_pic'] = user.get('profile_pic')
    
    return results

# --- Tiers Info ---
@api_router.get("/tiers")
async def get_tiers():
    return [
        {
            "id": "pride",
            "name": "Pride",
            "price": 0,
            "features": ["Basic profile", "View community theater (queue)"]
        },
        {
            "id": "taint",
            "name": "Taint",
            "price": 9.99,
            "features": ["Pride features", "Community theater access", "Submit videos (queue)"]
        },
        {
            "id": "couples",
            "name": "Couples",
            "price": 14.99,
            "features": ["Taint features", "Couples-only events", "Joint profile"]
        },
        {
            "id": "just_the_tip",
            "name": "Just the Tip",
            "price": 29.99,
            "features": ["All features", "Ass Radar with pics + SMS", "Private video chat", "2 extra pool party votes"]
        },
        {
            "id": "dark_star_verified",
            "name": "Dark Star Verified",
            "price": "Invite Only",
            "features": ["EVERYTHING FREE", "All access", "No restrictions", "VIP at pool parties", "Elite status"]
        }
    ]

# ============== FACEFUCK SOCIAL FEED ==============
class FeedPost(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    username: str
    user_avatar: Optional[str] = None
    content: str = ""
    image: Optional[str] = None  # Base64 image
    likes: List[str] = []  # List of user IDs who liked
    comments: List[dict] = []  # List of {user_id, username, text, created_at}
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class CreatePostInput(BaseModel):
    user_id: str
    username: str
    user_avatar: Optional[str] = None
    content: str = ""
    image: Optional[str] = None

class CommentInput(BaseModel):
    user_id: str
    username: str
    text: str

@api_router.get("/feed/posts")
async def get_feed_posts(limit: int = 50):
    """Get all feed posts, sorted by newest first"""
    posts = await db.feed_posts.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return posts

@api_router.post("/feed/posts")
async def create_feed_post(post: CreatePostInput):
    """Create a new feed post"""
    new_post = FeedPost(
        user_id=post.user_id,
        username=post.username,
        user_avatar=post.user_avatar,
        content=post.content,
        image=post.image
    )
    doc = new_post.model_dump()
    await db.feed_posts.insert_one(doc)
    return {"message": "Post created", "post_id": new_post.id}

@api_router.post("/feed/posts/{post_id}/like")
async def like_feed_post(post_id: str, user_id: str):
    """Like or unlike a post"""
    post = await db.feed_posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    likes = post.get("likes", [])
    if user_id in likes:
        # Unlike
        likes.remove(user_id)
        action = "unliked"
    else:
        # Like
        likes.append(user_id)
        action = "liked"
    
    await db.feed_posts.update_one({"id": post_id}, {"$set": {"likes": likes}})
    return {"message": f"Post {action}", "likes_count": len(likes)}

@api_router.post("/feed/posts/{post_id}/comment")
async def comment_on_post(post_id: str, comment: CommentInput):
    """Add a comment to a post"""
    post = await db.feed_posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    new_comment = {
        "id": str(uuid.uuid4()),
        "user_id": comment.user_id,
        "username": comment.username,
        "text": comment.text,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.feed_posts.update_one(
        {"id": post_id}, 
        {"$push": {"comments": new_comment}}
    )
    return {"message": "Comment added", "comment": new_comment}

@api_router.delete("/feed/posts/{post_id}")
async def delete_feed_post(post_id: str, user_id: str):
    """Delete a post (only by owner)"""
    post = await db.feed_posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    if post["user_id"] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.feed_posts.delete_one({"id": post_id})
    return {"message": "Post deleted"}


# ============== CCBILL PAYMENT INTEGRATION ==============
import hashlib
import hmac

# CCBill Configuration
CCBILL_ACCOUNT = os.environ.get('CCBILL_ACCOUNT_NUMBER', '')
CCBILL_SUBACCOUNT = os.environ.get('CCBILL_SUBACCOUNT_NUMBER', '')
CCBILL_FLEX_FORM_ID = os.environ.get('CCBILL_FLEX_FORM_ID', '')
CCBILL_SALT = os.environ.get('CCBILL_SALT', '')

# Membership Tiers and Pricing
MEMBERSHIP_TIERS = {
    "dark_star_monthly": {
        "name": "Dark Star Verified - Monthly",
        "price": 29.99,
        "currency": "USD",
        "period": 30,
        "tier": "dark_star_verified"
    },
    "dark_star_yearly": {
        "name": "Dark Star Verified - Annual",
        "price": 199.99,
        "currency": "USD",
        "period": 365,
        "tier": "dark_star_verified"
    },
    "just_the_tip_monthly": {
        "name": "Just the Tip - Monthly",
        "price": 9.99,
        "currency": "USD",
        "period": 30,
        "tier": "just_the_tip"
    },
    "tax_peek": {
        "name": "Tax on that Ass - One-Time Peek",
        "price": 2.00,
        "currency": "USD",
        "period": 1,  # Single view access
        "tier": "tax_peek",
        "is_one_time": True
    }
}

class PaymentRecord(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    subscription_id: Optional[str] = None
    transaction_id: Optional[str] = None
    tier: str
    amount: float
    currency: str = "USD"
    status: str = "pending"  # pending, active, cancelled, expired
    payment_provider: str = "ccbill"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    expires_at: Optional[str] = None

@api_router.get("/payments/tiers")
async def get_membership_tiers():
    """Get available membership tiers and pricing"""
    return MEMBERSHIP_TIERS

@api_router.get("/payments/checkout-url")
async def get_checkout_url(user_id: str, tier_id: str):
    """Generate CCBill checkout URL for a user and tier"""
    if tier_id not in MEMBERSHIP_TIERS:
        raise HTTPException(status_code=400, detail="Invalid tier")
    
    tier = MEMBERSHIP_TIERS[tier_id]
    
    # Check if CCBill is configured
    if not CCBILL_FLEX_FORM_ID:
        # Return mock URL for development
        return {
            "checkout_url": f"/membership/success?mock=true&user_id={user_id}&tier={tier_id}",
            "tier": tier,
            "note": "CCBill not configured - using mock checkout"
        }
    
    # Build CCBill FlexForms URL with dynamic pricing
    base_url = f"https://api.ccbill.com/wap-frontflex/flexforms/{CCBILL_FLEX_FORM_ID}"
    
    # Price in cents
    price_in_cents = int(tier["price"] * 100)
    
    # Custom variables to pass through
    params = {
        "clientAccnum": CCBILL_ACCOUNT,
        "clientSubacc": CCBILL_SUBACCOUNT,
        "formPrice": f"{tier['price']:.2f}",
        "formPeriod": str(tier["period"]),
        "currencyCode": "840",  # USD
        "X-user_id": user_id,
        "X-tier_id": tier_id
    }
    
    query_string = "&".join([f"{k}={v}" for k, v in params.items()])
    checkout_url = f"{base_url}?{query_string}"
    
    return {
        "checkout_url": checkout_url,
        "tier": tier
    }

@api_router.post("/payments/ccbill-webhook")
async def ccbill_webhook(request: Request):
    """Handle CCBill webhook notifications (postback URL)"""
    try:
        # Get data from webhook
        content_type = request.headers.get("content-type", "")
        
        if "application/json" in content_type:
            data = await request.json()
        else:
            # URL encoded form data
            form = await request.form()
            data = dict(form)
        
        logging.info(f"CCBill webhook received: {data}")
        
        # Extract key fields
        event_type = data.get("eventType", data.get("eventGroupType", ""))
        transaction_id = data.get("transactionId", data.get("subscription_id", ""))
        subscription_id = data.get("subscriptionId", data.get("subscription_id", ""))
        user_id = data.get("X-user_id", data.get("x_user_id", ""))
        tier_id = data.get("X-tier_id", data.get("x_tier_id", ""))
        amount = float(data.get("billedAmount", data.get("initialPrice", 0)))
        
        # Handle different event types
        if event_type in ["NewSaleSuccess", "NewSaleSuccess", "RenewalSuccess"]:
            # Successful payment - upgrade user
            if user_id and tier_id and tier_id in MEMBERSHIP_TIERS:
                tier_info = MEMBERSHIP_TIERS[tier_id]
                
                # Calculate expiration
                expires_at = (datetime.now(timezone.utc) + timedelta(days=tier_info["period"])).isoformat()
                
                # Update user tier
                await db.users.update_one(
                    {"id": user_id},
                    {"$set": {
                        "tier": tier_info["tier"],
                        "subscription_id": subscription_id,
                        "subscription_expires": expires_at,
                        "payment_active": True
                    }}
                )
                
                # Record payment
                payment = PaymentRecord(
                    user_id=user_id,
                    subscription_id=subscription_id,
                    transaction_id=transaction_id,
                    tier=tier_info["tier"],
                    amount=amount,
                    status="active",
                    expires_at=expires_at
                )
                await db.payments.insert_one(payment.model_dump())
                
                logging.info(f"User {user_id} upgraded to {tier_info['tier']}")
        
        elif event_type in ["Cancellation", "Chargeback", "Refund"]:
            # Subscription cancelled - downgrade user
            if subscription_id:
                await db.users.update_many(
                    {"subscription_id": subscription_id},
                    {"$set": {
                        "tier": "taint",  # Free tier
                        "payment_active": False
                    }}
                )
                
                # Update payment record
                await db.payments.update_one(
                    {"subscription_id": subscription_id},
                    {"$set": {"status": "cancelled"}}
                )
                
                logging.info(f"Subscription {subscription_id} cancelled")
        
        return {"status": "ok"}
    
    except Exception as e:
        logging.error(f"CCBill webhook error: {str(e)}")
        return {"status": "error", "message": str(e)}

@api_router.get("/payments/user/{user_id}")
async def get_user_payments(user_id: str):
    """Get payment history for a user"""
    payments = await db.payments.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return payments

@api_router.get("/payments/status/{user_id}")
async def get_subscription_status(user_id: str):
    """Check if user has active subscription"""
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "tier": user.get("tier", "taint"),
        "payment_active": user.get("payment_active", False),
        "subscription_expires": user.get("subscription_expires"),
        "is_premium": user.get("tier") in ["dark_star_verified", "just_the_tip"]
    }




# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
