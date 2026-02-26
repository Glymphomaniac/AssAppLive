import requests
import sys
from datetime import datetime
import json

class AssAppLiveAPITester:
    def __init__(self, base_url="https://app-restoration-10.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.errors = []

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                    self.errors.append(f"{name}: Expected {expected_status}, got {response.status_code} - {error_data}")
                except:
                    error_text = response.text
                    print(f"   Error: {error_text}")
                    self.errors.append(f"{name}: Expected {expected_status}, got {response.status_code} - {error_text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.errors.append(f"{name}: Exception - {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "api/", 200)

    def test_tiers_endpoint(self):
        """Test tiers endpoint"""
        return self.run_test("Tiers Info", "GET", "api/tiers", 200)

    def test_poolparty_current(self):
        """Test current pool party endpoint"""
        return self.run_test("Current Pool Party", "GET", "api/poolparty/current", 200)

    def test_user_creation(self):
        """Test user creation"""
        test_user_data = {
            "username": f"testuser_{datetime.now().strftime('%H%M%S')}",
            "email": f"test_{datetime.now().strftime('%H%M%S')}@example.com",
            "tier": "pride"
        }
        success, response = self.run_test("Create User", "POST", "api/users", 200, test_user_data)
        if success and response:
            return response.get('id'), response
        return None, None

    def test_darkstar_status(self, user_id):
        """Test Dark Star Verified status check"""
        return self.run_test("Dark Star Status", "GET", f"api/darkstar/status/{user_id}", 200)

    def test_darkstar_application(self, user_id, username):
        """Test Dark Star Verified application"""
        app_data = {
            "user_id": user_id,
            "username": username,
            "photo_data": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
        }
        return self.run_test("Dark Star Application", "POST", "api/darkstar/apply", 200, app_data)

    def test_nearby_users(self):
        """Test Ass Radar nearby users"""
        return self.run_test("Nearby Users", "GET", "api/radar/nearby?lat=40.7128&lng=-74.0060&radius_km=50", 200)

    def test_booty_leaderboard(self):
        """Test Booty Vote leaderboard"""
        return self.run_test("Booty Leaderboard", "GET", "api/booty/leaderboard", 200)

    def test_video_queue(self):
        """Test video theater queue"""
        return self.run_test("Video Queue", "GET", "api/theater/queue", 200)

    def print_summary(self):
        """Print test summary"""
        print(f"\n{'='*50}")
        print(f"📊 TEST SUMMARY")
        print(f"{'='*50}")
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.errors:
            print(f"\n❌ ERRORS:")
            for error in self.errors:
                print(f"   • {error}")
        
        return self.tests_passed == self.tests_run

def main():
    print("🚀 Starting ASS App Live API Tests")
    print("="*50)
    
    tester = AssAppLiveAPITester()
    
    # Test core endpoints
    tester.test_api_root()
    tester.test_tiers_endpoint()
    tester.test_poolparty_current()
    
    # Test user functionality
    user_id, user_data = tester.test_user_creation()
    if user_id and user_data:
        print(f"\n✅ Created test user: {user_data.get('username')} (ID: {user_id})")
        tester.test_darkstar_status(user_id)
        tester.test_darkstar_application(user_id, user_data.get('username'))
    
    # Test other features
    tester.test_nearby_users()
    tester.test_booty_leaderboard()
    tester.test_video_queue()
    
    # Print summary
    all_passed = tester.print_summary()
    return 0 if all_passed else 1

if __name__ == "__main__":
    sys.exit(main())