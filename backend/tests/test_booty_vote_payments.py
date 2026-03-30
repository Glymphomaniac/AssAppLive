"""
Test suite for Booty Vote and Tax on that Ass payment features
Tests:
- Booty submissions CRUD
- Booty voting functionality
- Payment checkout URL generation (mocked CCBill)
- Payment tiers endpoint
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestBootyVoteSubmissions:
    """Test booty vote submission endpoints"""
    
    def test_get_booty_submissions(self):
        """Test fetching booty submissions"""
        response = requests.get(f"{BASE_URL}/api/booty/submissions")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ GET /api/booty/submissions - {len(data)} submissions found")
    
    def test_submit_booty(self):
        """Test submitting a new booty entry"""
        payload = {
            "user_id": "test_user_booty_123",
            "username": "TEST_BootyTester",
            "photo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        }
        response = requests.post(f"{BASE_URL}/api/booty/submit", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "id" in data
        print(f"✓ POST /api/booty/submit - Submission created with id: {data['id']}")
        return data['id']
    
    def test_vote_booty_upvote(self):
        """Test upvoting a booty submission"""
        # First create a submission
        payload = {
            "user_id": "test_user_vote_123",
            "username": "TEST_VoteTester",
            "photo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        }
        create_response = requests.post(f"{BASE_URL}/api/booty/submit", json=payload)
        assert create_response.status_code == 200
        submission_id = create_response.json()['id']
        
        # Now vote on it
        response = requests.post(f"{BASE_URL}/api/booty/vote/{submission_id}?vote_type=up")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"✓ POST /api/booty/vote/{submission_id}?vote_type=up - Upvote recorded")
    
    def test_vote_booty_downvote(self):
        """Test downvoting a booty submission"""
        # First create a submission
        payload = {
            "user_id": "test_user_downvote_123",
            "username": "TEST_DownvoteTester",
            "photo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        }
        create_response = requests.post(f"{BASE_URL}/api/booty/submit", json=payload)
        assert create_response.status_code == 200
        submission_id = create_response.json()['id']
        
        # Now downvote
        response = requests.post(f"{BASE_URL}/api/booty/vote/{submission_id}?vote_type=down")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"✓ POST /api/booty/vote/{submission_id}?vote_type=down - Downvote recorded")


class TestPaymentEndpoints:
    """Test payment/checkout endpoints"""
    
    def test_get_payment_tiers(self):
        """Test fetching available payment tiers"""
        response = requests.get(f"{BASE_URL}/api/payments/tiers")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)
        # Verify tax_peek tier exists
        assert "tax_peek" in data
        assert data["tax_peek"]["price"] == 2.00
        assert data["tax_peek"]["name"] == "Tax on that Ass - One-Time Peek"
        print(f"✓ GET /api/payments/tiers - Found {len(data)} tiers including tax_peek at $2.00")
    
    def test_get_checkout_url_tax_peek(self):
        """Test generating checkout URL for Tax on that Ass ($2 peek)"""
        response = requests.get(f"{BASE_URL}/api/payments/checkout-url?user_id=test_user_123&tier_id=tax_peek")
        assert response.status_code == 200
        data = response.json()
        assert "checkout_url" in data
        assert "tier" in data
        # Since CCBill is not configured, should return mock URL
        assert "note" in data or "mock" in data.get("checkout_url", "")
        print(f"✓ GET /api/payments/checkout-url (tax_peek) - Mock checkout URL generated")
        print(f"  Checkout URL: {data['checkout_url']}")
        print(f"  Note: {data.get('note', 'N/A')}")
    
    def test_get_checkout_url_invalid_tier(self):
        """Test checkout URL with invalid tier returns error"""
        response = requests.get(f"{BASE_URL}/api/payments/checkout-url?user_id=test_user_123&tier_id=invalid_tier")
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        print(f"✓ GET /api/payments/checkout-url (invalid tier) - Returns 400 as expected")
    
    def test_get_user_payments(self):
        """Test fetching user payment history"""
        response = requests.get(f"{BASE_URL}/api/payments/user/test_user_123")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ GET /api/payments/user/test_user_123 - {len(data)} payments found")
    
    def test_get_subscription_status_nonexistent_user(self):
        """Test subscription status for non-existent user"""
        response = requests.get(f"{BASE_URL}/api/payments/status/nonexistent_user_xyz")
        assert response.status_code == 404
        print(f"✓ GET /api/payments/status (nonexistent user) - Returns 404 as expected")


class TestBootyLeaderboard:
    """Test booty leaderboard endpoint"""
    
    def test_get_booty_leaderboard(self):
        """Test fetching booty leaderboard"""
        response = requests.get(f"{BASE_URL}/api/booty/leaderboard")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ GET /api/booty/leaderboard - {len(data)} entries in leaderboard")


class TestHealthCheck:
    """Basic health check"""
    
    def test_health_endpoint(self):
        """Test health check endpoint - note: /health may not be exposed via ingress"""
        # Try the API root instead since /health may not be routed through ingress
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        print(f"✓ API is accessible (health check via /api/)")
    
    def test_api_root(self):
        """Test API root endpoint"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"✓ GET /api/ - API root accessible")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
