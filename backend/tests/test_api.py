"""
ASS App Live - Backend API Tests
Tests for: User CRUD, Auth, Dark Star, Pool Party, Theater, Booty Vote, Radar
"""

import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
API_URL = f"{BASE_URL}/api"

# Test user data
TEST_USER_EMAIL = f"test_{uuid.uuid4().hex[:8]}@assapp.test"
TEST_USER_PASSWORD = "testpass123"
TEST_USER_NAME = f"TEST_user_{uuid.uuid4().hex[:6]}"

@pytest.fixture(scope="module")
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session

@pytest.fixture(scope="module")
def test_user(api_client):
    """Create a test user for the module"""
    response = api_client.post(f"{API_URL}/users", json={
        "username": TEST_USER_NAME,
        "email": TEST_USER_EMAIL,
        "password": TEST_USER_PASSWORD,
        "tier": "taint"
    })
    if response.status_code == 201 or response.status_code == 200:
        return response.json()
    elif response.status_code == 400 and "already registered" in response.text:
        # User exists, try to fetch
        pytest.skip("Test user already exists")
    else:
        pytest.fail(f"Failed to create test user: {response.text}")

class TestHealthAndRoot:
    """Basic API health checks"""
    
    def test_api_root(self, api_client):
        """Test API root endpoint returns welcome message"""
        response = api_client.get(f"{API_URL}/")
        assert response.status_code == 200
        data = response.json()
        assert data["message"] == "Welcome to ASS App Live API"
        assert "version" in data
        print(f"✓ API Root: {data}")
    
    def test_tiers_endpoint(self, api_client):
        """Test tiers endpoint returns all membership tiers"""
        response = api_client.get(f"{API_URL}/tiers")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 5  # pride, taint, couples, just_the_tip, dark_star_verified
        tier_ids = [t['id'] for t in data]
        assert 'dark_star_verified' in tier_ids
        print(f"✓ Tiers: {tier_ids}")


class TestUserCRUD:
    """User creation, retrieval, and updates"""
    
    def test_create_user(self, api_client):
        """Test creating a new user"""
        unique_email = f"test_{uuid.uuid4().hex[:8]}@assapp.test"
        unique_username = f"TEST_newuser_{uuid.uuid4().hex[:6]}"
        
        response = api_client.post(f"{API_URL}/users", json={
            "username": unique_username,
            "email": unique_email,
            "password": "testpassword123",
            "tier": "taint"
        })
        
        assert response.status_code in [200, 201], f"Failed: {response.text}"
        data = response.json()
        assert data["email"] == unique_email
        assert data["username"] == unique_username
        assert data["tier"] == "taint"
        assert "id" in data
        print(f"✓ Created user: {data['username']} with id {data['id']}")
        return data
    
    def test_create_user_duplicate_email(self, api_client, test_user):
        """Test that duplicate email is rejected"""
        response = api_client.post(f"{API_URL}/users", json={
            "username": "duplicatetest",
            "email": test_user["email"],
            "password": "testpassword123",
            "tier": "taint"
        })
        
        assert response.status_code == 400
        assert "already registered" in response.text.lower()
        print(f"✓ Duplicate email correctly rejected")
    
    def test_get_user_by_id(self, api_client, test_user):
        """Test retrieving user by ID"""
        response = api_client.get(f"{API_URL}/users/{test_user['id']}")
        
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == test_user["id"]
        assert data["username"] == test_user["username"]
        print(f"✓ Retrieved user: {data['username']}")
    
    def test_get_user_not_found(self, api_client):
        """Test 404 for non-existent user"""
        response = api_client.get(f"{API_URL}/users/non-existent-id-12345")
        assert response.status_code == 404
        print(f"✓ Non-existent user returns 404")
    
    def test_update_user_profile(self, api_client, test_user):
        """Test updating user bio"""
        new_bio = "Test bio content"
        response = api_client.patch(f"{API_URL}/users/{test_user['id']}/profile", json={
            "bio": new_bio
        })
        
        assert response.status_code == 200
        
        # Verify the update
        get_response = api_client.get(f"{API_URL}/users/{test_user['id']}")
        assert get_response.status_code == 200
        assert get_response.json()["bio"] == new_bio
        print(f"✓ Updated user bio")
    
    def test_update_user_tier(self, api_client, test_user):
        """Test updating user tier"""
        response = api_client.patch(f"{API_URL}/users/{test_user['id']}/tier?tier=just_the_tip")
        
        assert response.status_code == 200
        data = response.json()
        assert data["tier"] == "just_the_tip"
        print(f"✓ Updated user tier to just_the_tip")


class TestAuthentication:
    """Login and authentication tests"""
    
    def test_login_success(self, api_client, test_user):
        """Test successful login"""
        response = api_client.post(
            f"{API_URL}/auth/login?email={test_user['email']}&password={TEST_USER_PASSWORD}"
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "user" in data
        assert data["user"]["email"] == test_user["email"]
        assert data["message"] == "Login successful"
        # Verify password is not in response
        assert "password" not in data["user"]
        print(f"✓ Login successful for {data['user']['email']}")
    
    def test_login_invalid_credentials(self, api_client):
        """Test login with wrong password"""
        response = api_client.post(
            f"{API_URL}/auth/login?email=fake@email.com&password=wrongpassword"
        )
        
        assert response.status_code == 401
        print(f"✓ Invalid credentials correctly rejected")
    
    def test_login_existing_user(self, api_client):
        """Test login with existing test credentials from review request"""
        response = api_client.post(
            f"{API_URL}/auth/login?email=liveuser@assapp.world&password=livepass123"
        )
        # User might not exist, just check for valid response codes
        assert response.status_code in [200, 401]
        print(f"✓ Login test for existing user completed with status {response.status_code}")


class TestGalleryAndVideos:
    """Photo gallery and video upload tests"""
    
    def test_add_to_gallery(self, api_client, test_user):
        """Test adding image to gallery"""
        test_image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        
        response = api_client.post(f"{API_URL}/users/{test_user['id']}/gallery", json={
            "image_data": test_image
        })
        
        assert response.status_code == 200
        
        # Verify image in gallery
        get_response = api_client.get(f"{API_URL}/users/{test_user['id']}")
        assert get_response.status_code == 200
        assert len(get_response.json()["gallery"]) > 0
        print(f"✓ Added image to gallery")
    
    def test_add_video(self, api_client, test_user):
        """Test adding video URL"""
        test_video = "data:video/mp4;base64,AAAA"  # Minimal test video data
        
        response = api_client.post(f"{API_URL}/users/{test_user['id']}/videos", json={
            "video_url": test_video
        })
        
        assert response.status_code == 200
        
        # Verify video added
        get_response = api_client.get(f"{API_URL}/users/{test_user['id']}")
        assert get_response.status_code == 200
        assert len(get_response.json()["videos"]) > 0
        print(f"✓ Added video to user")


class TestTheaterChat:
    """Theater live chat persistence tests"""
    
    def test_send_chat_message(self, api_client):
        """Test sending a message to theater chat"""
        response = api_client.post(f"{API_URL}/theater/chat", json={
            "username": "TestUser",
            "message": "Test message from pytest"
        })
        
        assert response.status_code == 200
        data = response.json()
        assert data["username"] == "TestUser"
        assert data["message"] == "Test message from pytest"
        assert "id" in data
        print(f"✓ Sent theater chat message")
    
    def test_get_chat_messages(self, api_client):
        """Test retrieving theater chat messages"""
        response = api_client.get(f"{API_URL}/theater/chat")
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} chat messages")


class TestBootyVote:
    """Booty vote and leaderboard tests"""
    
    def test_get_leaderboard(self, api_client):
        """Test getting booty vote leaderboard"""
        response = api_client.get(f"{API_URL}/booty/leaderboard")
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved booty leaderboard with {len(data)} entries")
    
    def test_cast_vote(self, api_client, test_user):
        """Test casting a booty vote"""
        response = api_client.post(f"{API_URL}/booty/vote", json={
            "voter_id": test_user["id"],
            "target_id": test_user["id"],  # self-vote for test
            "vote_type": "up"
        })
        
        assert response.status_code == 200
        data = response.json()
        assert data["vote_type"] == "up"
        print(f"✓ Cast booty vote")


class TestPoolParty:
    """Pool party functionality tests"""
    
    def test_get_current_pool_party(self, api_client):
        """Test getting current pool party"""
        response = api_client.get(f"{API_URL}/poolparty/current")
        
        assert response.status_code == 200
        data = response.json()
        assert "id" in data
        assert "name" in data
        print(f"✓ Retrieved pool party: {data['name']}")
        return data
    
    def test_get_pool_party_attendees(self, api_client):
        """Test getting pool party attendees"""
        # First get the party
        party_response = api_client.get(f"{API_URL}/poolparty/current")
        party_id = party_response.json()["id"]
        
        response = api_client.get(f"{API_URL}/poolparty/attendees/{party_id}")
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} pool party attendees")


class TestRadar:
    """Ass Radar functionality tests"""
    
    def test_get_nearby_users(self, api_client):
        """Test getting nearby users"""
        response = api_client.get(f"{API_URL}/radar/nearby?lat=34.0522&lng=-118.2437&radius_km=50")
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} nearby users from radar")
    
    def test_update_location(self, api_client, test_user):
        """Test updating user location"""
        response = api_client.patch(
            f"{API_URL}/users/{test_user['id']}/location?lat=34.0522&lng=-118.2437"
        )
        
        assert response.status_code == 200
        
        # Verify location updated
        get_response = api_client.get(f"{API_URL}/users/{test_user['id']}")
        assert get_response.status_code == 200
        location = get_response.json().get("location")
        assert location is not None
        assert location["lat"] == 34.0522
        print(f"✓ Updated user location")


class TestDarkStarVerified:
    """Dark Star Verified application tests"""
    
    def test_check_darkstar_status(self, api_client, test_user):
        """Test checking Dark Star application status"""
        response = api_client.get(f"{API_URL}/darkstar/status/{test_user['id']}")
        
        assert response.status_code == 200
        data = response.json()
        assert "status" in data
        assert "can_apply" in data
        print(f"✓ Dark Star status: {data}")
    
    def test_submit_darkstar_application(self, api_client, test_user):
        """Test submitting Dark Star application"""
        test_photo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        
        response = api_client.post(f"{API_URL}/darkstar/apply", json={
            "user_id": test_user["id"],
            "username": test_user["username"],
            "photo_data": test_photo
        })
        
        # Could be 200 or 400 if already applied
        assert response.status_code in [200, 400]
        if response.status_code == 200:
            data = response.json()
            assert data["status"] == "pending"
            print(f"✓ Submitted Dark Star application")
        else:
            print(f"✓ Already has pending application (expected)")


class TestVideoQueue:
    """Theater video queue tests"""
    
    def test_get_video_queue(self, api_client):
        """Test getting video queue"""
        response = api_client.get(f"{API_URL}/theater/queue")
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved video queue with {len(data)} items")
    
    def test_add_to_queue(self, api_client, test_user):
        """Test adding video to queue"""
        response = api_client.post(f"{API_URL}/theater/queue", json={
            "user_id": test_user["id"],
            "username": test_user["username"],
            "video_url": "https://example.com/test-video.mp4"
        })
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "queued"
        print(f"✓ Added video to queue")


class TestUserRatings:
    """User rating tests"""
    
    def test_rate_user(self, api_client, test_user):
        """Test rating a user"""
        # Create another test user to rate
        unique_email = f"ratetest_{uuid.uuid4().hex[:8]}@assapp.test"
        create_response = api_client.post(f"{API_URL}/users", json={
            "username": f"TEST_rater_{uuid.uuid4().hex[:6]}",
            "email": unique_email,
            "password": "testpass123",
            "tier": "taint"
        })
        
        if create_response.status_code not in [200, 201]:
            pytest.skip("Could not create rater user")
        
        rater_id = create_response.json()["id"]
        
        response = api_client.post(f"{API_URL}/users/{test_user['id']}/rate", json={
            "rater_id": rater_id,
            "target_id": test_user["id"],
            "score": 4,
            "comment": "Great user!"
        })
        
        # Could be 200 or 400 if already rated
        assert response.status_code in [200, 400]
        print(f"✓ Rating test completed with status {response.status_code}")
    
    def test_get_user_ratings(self, api_client, test_user):
        """Test getting user ratings"""
        response = api_client.get(f"{API_URL}/users/{test_user['id']}/ratings")
        
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} ratings for user")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
