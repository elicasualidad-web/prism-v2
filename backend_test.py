#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Prism Platform
Tests all backend endpoints listed in the requirements:
- Health checks
- Auth endpoints
- Profile/onboarding
- Discovery and compatibility
- Connections, circles, and messaging
"""

import requests
import json
import sys
from datetime import datetime, timezone, timedelta
import os
import subprocess
import time

# Use the public endpoint from frontend .env
BASE_URL = "https://compatibility-engine.preview.emergentagent.com/api"

class PrismAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session_token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Test data
        self.test_user_email = f"test.user.{int(time.time())}@example.com"
        self.test_session_token = f"test_session_{int(time.time())}"
        self.test_user_id = f"test-user-{int(time.time())}"

    def log_result(self, test_name, success, details="", endpoint=""):
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": test_name,
            "success": success,
            "endpoint": endpoint,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {test_name}")
        if details:
            print(f"    Details: {details}")

    def make_request(self, method, endpoint, data=None, headers=None):
        """Make API request with proper headers and session token"""
        url = f"{self.base_url}{endpoint}"
        request_headers = {'Content-Type': 'application/json'}
        
        if self.session_token:
            request_headers['Authorization'] = f'Bearer {self.session_token}'
        
        if headers:
            request_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=request_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=request_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=request_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=request_headers, timeout=10)
            
            return response
        except Exception as e:
            print(f"❌ Request failed: {str(e)}")
            return None

    def create_test_user_in_db(self):
        """Create test user directly in MongoDB for auth testing"""
        print("🔧 Creating test user in MongoDB...")
        
        mongo_script = f"""
        use('test_database');
        var userId = '{self.test_user_id}';
        var sessionToken = '{self.test_session_token}';
        
        // Insert test user
        db.users.insertOne({{
            user_id: userId,
            email: '{self.test_user_email}',
            name: 'Test User',
            picture: 'https://via.placeholder.com/150',
            onboarded: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }});
        
        // Insert session
        db.user_sessions.insertOne({{
            user_id: userId,
            session_token: sessionToken,
            expires_at: new Date(Date.now() + 7*24*60*60*1000).toISOString(),
            created_at: new Date().toISOString()
        }});
        
        print('Created user: ' + userId);
        print('Session token: ' + sessionToken);
        """
        
        try:
            # Write script to temp file and execute
            with open('/tmp/create_test_user.js', 'w') as f:
                f.write(mongo_script)
            
            result = subprocess.run(['mongosh', '--file', '/tmp/create_test_user.js'], 
                                  capture_output=True, text=True, timeout=30)
            
            if result.returncode == 0:
                self.session_token = self.test_session_token
                self.user_id = self.test_user_id
                print(f"✅ Test user created: {self.user_id}")
                print(f"✅ Session token set: {self.session_token}")
                return True
            else:
                print(f"❌ MongoDB script failed: {result.stderr}")
                return False
                
        except Exception as e:
            print(f"❌ Failed to create test user: {str(e)}")
            return False

    def test_health_check(self):
        """Test GET /api/ endpoint"""
        response = self.make_request('GET', '/')
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get('status') == 'operational':
                self.log_result("Health Check", True, "API is operational", "GET /api/")
                return True
            else:
                self.log_result("Health Check", False, f"Unexpected response: {data}", "GET /api/")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Health Check", False, f"Status: {status}", "GET /api/")
        
        return False

    def test_match_types(self):
        """Test GET /api/match-types endpoint"""
        response = self.make_request('GET', '/match-types')
        
        if response and response.status_code == 200:
            data = response.json()
            expected_types = ['Anchor & Flame', 'Mirror', 'Builder Pair', 'Catalyst', 'Soft Landing',
                            'Power Dynamic', 'Explorer Pair', 'Repair-Oriented', 'Parallel Paths',
                            'Vision & Executor', 'Tension Pair', 'Growth Contract', 'Fragile Harmony']
            
            if len(data) == 13 and all(match_type in data for match_type in expected_types):
                self.log_result("Match Types", True, "All 13 match types returned", "GET /api/match-types")
                return True
            else:
                self.log_result("Match Types", False, f"Expected 13 types, got {len(data)}", "GET /api/match-types")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Match Types", False, f"Status: {status}", "GET /api/match-types")
        
        return False

    def test_auth_me_without_session(self):
        """Test GET /api/auth/me without session - should fail"""
        # Temporarily clear session token
        temp_token = self.session_token
        self.session_token = None
        
        response = self.make_request('GET', '/auth/me')
        
        # Restore session token
        self.session_token = temp_token
        
        if response and response.status_code == 401:
            self.log_result("Auth Me (Unauthenticated)", True, "Correctly returns 401", "GET /api/auth/me")
            return True
        else:
            status = response.status_code if response else "No response"
            self.log_result("Auth Me (Unauthenticated)", False, f"Expected 401, got {status}", "GET /api/auth/me")
        
        return False

    def test_auth_me_with_session(self):
        """Test GET /api/auth/me with valid session"""
        if not self.session_token:
            self.log_result("Auth Me (Authenticated)", False, "No session token available", "GET /api/auth/me")
            return False
        
        response = self.make_request('GET', '/auth/me')
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get('user_id') == self.user_id:
                self.log_result("Auth Me (Authenticated)", True, f"User authenticated: {self.user_id}", "GET /api/auth/me")
                return True
            else:
                self.log_result("Auth Me (Authenticated)", False, f"User ID mismatch", "GET /api/auth/me")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Auth Me (Authenticated)", False, f"Status: {status}", "GET /api/auth/me")
        
        return False

    def test_onboarding(self):
        """Test POST /api/profile/onboard with birth data"""
        if not self.session_token:
            self.log_result("Onboarding", False, "No session token available", "POST /api/profile/onboard")
            return False
        
        onboarding_data = {
            "birth_date": "1990-06-15",
            "birth_time": "14:30",
            "timezone": "America/New_York",
            "latitude": 40.7128,
            "longitude": -74.0060,
            "city": "New York",
            "display_name": "Test User",
            "primary_mode": "intimacy",
            "exposure_level": "dynamics"
        }
        
        response = self.make_request('POST', '/profile/onboard', onboarding_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if data.get('ok') and 'forces' in data and 'pillars' in data:
                self.log_result("Onboarding", True, "Profile computed with forces and pillars", "POST /api/profile/onboard")
                return True
            else:
                self.log_result("Onboarding", False, f"Missing expected data: {list(data.keys())}", "POST /api/profile/onboard")
        else:
            status = response.status_code if response else "No response"
            error_text = response.text if response else "No response"
            self.log_result("Onboarding", False, f"Status: {status}, Error: {error_text[:200]}", "POST /api/profile/onboard")
        
        return False

    def test_profile_me(self):
        """Test GET /api/profile/me"""
        if not self.session_token:
            self.log_result("Profile Me", False, "No session token available", "GET /api/profile/me")
            return False
        
        response = self.make_request('GET', '/profile/me')
        
        if response and response.status_code == 200:
            data = response.json()
            if 'user' in data and 'forces' in data and 'pillars' in data:
                self.log_result("Profile Me", True, "Profile data retrieved", "GET /api/profile/me")
                return True
            else:
                self.log_result("Profile Me", False, f"Missing expected data: {list(data.keys())}", "GET /api/profile/me")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Profile Me", False, f"Status: {status}", "GET /api/profile/me")
        
        return False

    def test_discover(self):
        """Test GET /api/discover"""
        if not self.session_token:
            self.log_result("Discover", False, "No session token available", "GET /api/discover")
            return False
        
        response = self.make_request('GET', '/discover?mode=intimacy&limit=10')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Discover", True, f"Returned {len(data)} matches", "GET /api/discover")
                return True
            else:
                self.log_result("Discover", False, f"Expected list, got {type(data)}", "GET /api/discover")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Discover", False, f"Status: {status}", "GET /api/discover")
        
        return False

    def test_connections_endpoints(self):
        """Test connection-related endpoints"""
        if not self.session_token:
            self.log_result("Connections", False, "No session token available", "Connections endpoints")
            return False
        
        # Test GET /api/connections
        response = self.make_request('GET', '/connections')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Get Connections", True, f"Returned {len(data)} connections", "GET /api/connections")
            else:
                self.log_result("Get Connections", False, f"Expected list, got {type(data)}", "GET /api/connections")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Get Connections", False, f"Status: {status}", "GET /api/connections")
        
        # Test GET /api/connections/pending
        response = self.make_request('GET', '/connections/pending')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Pending Connections", True, f"Returned {len(data)} pending", "GET /api/connections/pending")
            else:
                self.log_result("Pending Connections", False, f"Expected list, got {type(data)}", "GET /api/connections/pending")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Pending Connections", False, f"Status: {status}", "GET /api/connections/pending")

    def test_circles_endpoints(self):
        """Test circles-related endpoints"""
        if not self.session_token:
            self.log_result("Circles", False, "No session token available", "Circles endpoints")
            return False
        
        # Test GET /api/circles
        response = self.make_request('GET', '/circles')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Get Circles", True, f"Returned {len(data)} circles", "GET /api/circles")
            else:
                self.log_result("Get Circles", False, f"Expected list, got {type(data)}", "GET /api/circles")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Get Circles", False, f"Status: {status}", "GET /api/circles")

    def test_conversations_endpoint(self):
        """Test GET /api/conversations"""
        if not self.session_token:
            self.log_result("Conversations", False, "No session token available", "GET /api/conversations")
            return False
        
        response = self.make_request('GET', '/conversations')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_result("Get Conversations", True, f"Returned {len(data)} conversations", "GET /api/conversations")
            else:
                self.log_result("Get Conversations", False, f"Expected list, got {type(data)}", "GET /api/conversations")
        else:
            status = response.status_code if response else "No response"
            self.log_result("Get Conversations", False, f"Status: {status}", "GET /api/conversations")

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting Prism Backend API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Basic health and public endpoints (no auth required)
        print("\n📋 Testing Public Endpoints...")
        self.test_health_check()
        self.test_match_types()
        self.test_auth_me_without_session()
        
        # Create test user for authenticated endpoints
        print("\n🔐 Setting up test authentication...")
        if not self.create_test_user_in_db():
            print("❌ Cannot proceed without test user setup")
            return False
        
        # Authenticated endpoints
        print("\n🔒 Testing Authenticated Endpoints...")
        self.test_auth_me_with_session()
        self.test_onboarding()
        self.test_profile_me()
        self.test_discover()
        self.test_connections_endpoints()
        self.test_circles_endpoints()
        self.test_conversations_endpoint()
        
        # Print results summary
        print("\n" + "=" * 60)
        print("📊 TEST RESULTS SUMMARY")
        print("=" * 60)
        print(f"✅ Tests Passed: {self.tests_passed}")
        print(f"❌ Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"📊 Total Tests: {self.tests_run}")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        # Print failed tests
        failed_tests = [t for t in self.test_results if not t['success']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  • {test['test']}: {test['details']}")
        
        return success_rate >= 70  # Consider success if 70% or more tests pass

def main():
    tester = PrismAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results to file
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'tests_run': tester.tests_run,
                'tests_passed': tester.tests_passed,
                'success_rate': tester.tests_passed / tester.tests_run * 100 if tester.tests_run > 0 else 0,
                'timestamp': datetime.now().isoformat()
            },
            'results': tester.test_results
        }, f, indent=2)
    
    print(f"\n💾 Detailed results saved to /app/backend_test_results.json")
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())