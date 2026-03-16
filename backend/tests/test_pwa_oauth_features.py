"""
Test PWA and OAuth features for ASS App Live
Tests: Google login redirect, Facebook/Apple placeholder APIs, manifest, service worker
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestGoogleOAuth:
    """Test Google OAuth redirect endpoint"""
    
    def test_google_login_redirect(self):
        """Test /api/auth/google/login returns 302 redirect to auth.emergentagent.com"""
        response = requests.get(f"{BASE_URL}/api/auth/google/login", allow_redirects=False)
        
        # Should return 302 redirect
        assert response.status_code == 302, f"Expected 302, got {response.status_code}"
        
        # Check redirect location
        location = response.headers.get('location', '')
        assert 'auth.emergentagent.com' in location, f"Expected redirect to auth.emergentagent.com, got {location}"
        
        # Check redirect URL contains proper redirect parameter
        assert 'redirect=' in location, f"Missing redirect parameter in {location}"
        print(f"✓ Google login redirects to: {location}")


class TestPlaceholderOAuth:
    """Test Facebook and Apple OAuth placeholder endpoints"""
    
    def test_facebook_login_returns_501(self):
        """Test /api/auth/facebook/login returns 501 'coming soon'"""
        response = requests.get(f"{BASE_URL}/api/auth/facebook/login", params={"redirect_uri": "http://test.com"})
        
        # Should return 501 Not Implemented
        assert response.status_code == 501, f"Expected 501, got {response.status_code}"
        
        data = response.json()
        assert 'coming soon' in data.get('detail', '').lower(), f"Expected 'coming soon' message, got {data}"
        print(f"✓ Facebook login returns 501: {data.get('detail')}")
    
    def test_apple_login_returns_501(self):
        """Test /api/auth/apple/login returns 501 'coming soon'"""
        response = requests.get(f"{BASE_URL}/api/auth/apple/login", params={"redirect_uri": "http://test.com"})
        
        # Should return 501 Not Implemented
        assert response.status_code == 501, f"Expected 501, got {response.status_code}"
        
        data = response.json()
        assert 'coming soon' in data.get('detail', '').lower(), f"Expected 'coming soon' message, got {data}"
        print(f"✓ Apple login returns 501: {data.get('detail')}")


class TestPWAAssets:
    """Test PWA manifest and service worker availability"""
    
    def test_manifest_json_loads(self):
        """Test /manifest.json returns valid PWA manifest"""
        response = requests.get(f"{BASE_URL}/manifest.json")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        
        # Check required PWA manifest fields
        assert data.get('name') == 'ASS APP LIVE', f"Unexpected name: {data.get('name')}"
        assert data.get('short_name') == 'ASSAPP', f"Unexpected short_name: {data.get('short_name')}"
        assert data.get('start_url') == '/', f"Unexpected start_url: {data.get('start_url')}"
        assert data.get('display') == 'standalone', f"Unexpected display: {data.get('display')}"
        assert data.get('background_color') == '#050505', f"Unexpected background_color"
        assert data.get('theme_color') == '#FF0055', f"Unexpected theme_color"
        
        # Check icons array exists
        assert 'icons' in data, "Missing icons array"
        assert len(data['icons']) > 0, "Icons array is empty"
        
        print(f"✓ Manifest.json is valid with name: {data['name']}")
    
    def test_service_worker_loads(self):
        """Test /service-worker.js returns valid service worker"""
        response = requests.get(f"{BASE_URL}/service-worker.js")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        content = response.text
        
        # Check for v5 service worker markers
        assert 'SW v5' in content or 'v5' in content, "Service worker doesn't appear to be v5"
        assert 'skipWaiting' in content, "Missing skipWaiting in service worker"
        assert 'clients.claim' in content, "Missing clients.claim in service worker"
        
        print("✓ Service worker v5 is available and contains proper handlers")


class TestGoogleSessionEndpoint:
    """Test Google session exchange endpoint"""
    
    def test_google_session_requires_session_id(self):
        """Test /api/auth/google/session requires session_id"""
        response = requests.post(f"{BASE_URL}/api/auth/google/session", json={})
        
        # Should return 400 for missing session_id
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        
        data = response.json()
        assert 'session_id' in data.get('detail', '').lower(), f"Expected session_id error, got {data}"
        print(f"✓ Google session endpoint validates session_id")


class TestHealthEndpoint:
    """Test basic health endpoint"""
    
    def test_health_check(self):
        """Test /health returns healthy status"""
        response = requests.get(f"{BASE_URL}/health")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ Health endpoint returns 200")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
