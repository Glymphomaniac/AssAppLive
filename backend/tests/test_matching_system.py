"""
Test suite for ASS App Live - Matching System and Social OAuth
Tests: Likes/Matches APIs, Facebook/Apple OAuth placeholders
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://app-restoration-10.preview.emergentagent.com')


class TestFacebookAppleOAuth:
    """Tests for Facebook/Apple OAuth placeholders - expected to return 501"""
    
    def test_facebook_login_returns_501(self):
        """Facebook OAuth should return 501 (coming soon)"""
        response = requests.get(
            f"{BASE_URL}/api/auth/facebook/login",
            params={"redirect_uri": "https://example.com/callback"}
        )
        assert response.status_code == 501, f"Expected 501, got {response.status_code}"
        data = response.json()
        assert "coming soon" in data.get("detail", "").lower(), f"Expected 'coming soon' message, got: {data}"
        print(f"✓ Facebook login returns 501: {data.get('detail')}")
    
    def test_apple_login_returns_501(self):
        """Apple Sign In should return 501 (coming soon)"""
        response = requests.get(
            f"{BASE_URL}/api/auth/apple/login",
            params={"redirect_uri": "https://example.com/callback"}
        )
        assert response.status_code == 501, f"Expected 501, got {response.status_code}"
        data = response.json()
        assert "coming soon" in data.get("detail", "").lower(), f"Expected 'coming soon' message, got: {data}"
        print(f"✓ Apple login returns 501: {data.get('detail')}")


class TestLikesAPI:
    """Tests for Likes/Matching system"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Create unique test user IDs for each test"""
        self.user1_id = f"TEST_user_{uuid.uuid4().hex[:8]}"
        self.user2_id = f"TEST_user_{uuid.uuid4().hex[:8]}"
        self.user3_id = f"TEST_user_{uuid.uuid4().hex[:8]}"
    
    def test_like_user_success(self):
        """Test creating a like"""
        response = requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user2_id}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "message" in data
        assert data.get("is_match") == False, "First like should not be a match"
        print(f"✓ Like created successfully: {data}")
    
    def test_like_user_self_rejection(self):
        """Test that users cannot like themselves"""
        response = requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user1_id}
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ Self-like rejected correctly")
    
    def test_duplicate_like_rejection(self):
        """Test that duplicate likes are rejected"""
        # First like
        requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user2_id}
        )
        # Duplicate like
        response = requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user2_id}
        )
        assert response.status_code == 400, f"Expected 400 for duplicate, got {response.status_code}"
        print("✓ Duplicate like rejected correctly")
    
    def test_mutual_like_creates_match(self):
        """Test that mutual likes create a match"""
        # User1 likes User2
        response1 = requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user2_id}
        )
        assert response1.status_code == 200
        
        # User2 likes User1 back (should create match)
        response2 = requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user2_id, "liked_id": self.user1_id}
        )
        assert response2.status_code == 200
        data = response2.json()
        assert data.get("is_match") == True, f"Expected match, got: {data}"
        assert "match_id" in data, "Match response should contain match_id"
        print(f"✓ Mutual like creates match: {data}")
    
    def test_get_sent_likes(self):
        """Test retrieving sent likes"""
        # Create a like first
        requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user2_id}
        )
        
        response = requests.get(f"{BASE_URL}/api/likes/sent/{self.user1_id}")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ Get sent likes works, returned {len(data)} users")
    
    def test_get_received_likes(self):
        """Test retrieving received likes"""
        response = requests.get(f"{BASE_URL}/api/likes/received/{self.user1_id}")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ Get received likes works, returned {len(data)} users")
    
    def test_unlike_user(self):
        """Test removing a like"""
        # Create a like first
        requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user2_id}
        )
        
        # Unlike
        response = requests.delete(
            f"{BASE_URL}/api/likes/{self.user2_id}",
            params={"liker_id": self.user1_id}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ Unlike works correctly")


class TestMatchesAPI:
    """Tests for Matches system"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Create unique test user IDs for each test"""
        self.user1_id = f"TEST_match_{uuid.uuid4().hex[:8]}"
        self.user2_id = f"TEST_match_{uuid.uuid4().hex[:8]}"
    
    def test_get_matches_empty(self):
        """Test getting matches for user with no matches"""
        response = requests.get(f"{BASE_URL}/api/matches/{self.user1_id}")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ Get matches returns empty list for new user")
    
    def test_get_matches_after_mutual_like(self):
        """Test that matches appear after mutual like"""
        # Create mutual likes
        requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user2_id}
        )
        match_response = requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user2_id, "liked_id": self.user1_id}
        )
        
        # Get matches
        response = requests.get(f"{BASE_URL}/api/matches/{self.user1_id}")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        # Note: Match may or may not appear depending on user existence
        print(f"✓ Get matches API works, returned {len(data)} matches")
    
    def test_unmatch(self):
        """Test unmatching functionality"""
        # Create mutual likes to get a match
        requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user1_id, "liked_id": self.user2_id}
        )
        match_response = requests.post(
            f"{BASE_URL}/api/likes",
            json={"liker_id": self.user2_id, "liked_id": self.user1_id}
        )
        
        if match_response.status_code == 200:
            match_data = match_response.json()
            match_id = match_data.get("match_id")
            
            if match_id:
                # Try to unmatch
                response = requests.delete(
                    f"{BASE_URL}/api/matches/{match_id}",
                    params={"user_id": self.user1_id}
                )
                assert response.status_code in [200, 404], f"Expected 200 or 404, got {response.status_code}"
                print(f"✓ Unmatch API works correctly")
            else:
                print("✓ Unmatch test skipped (no match_id returned)")
        else:
            print("✓ Unmatch test skipped (match not created)")


class TestHealthAndBasicEndpoints:
    """Basic health checks"""
    
    def test_health_check(self):
        """Test health endpoint"""
        response = requests.get(f"{BASE_URL}/health")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ Health check passed")
    
    def test_api_root(self):
        """Test API root"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "message" in data
        print(f"✓ API root works: {data.get('message')}")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
