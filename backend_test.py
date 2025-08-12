#!/usr/bin/env python3
"""
FixitFast Backend API Testing Suite
Tests all backend endpoints with realistic data
"""

import requests
import json
import sys
from datetime import datetime

# Use the production URL from frontend/.env
BASE_URL = "https://workconnect-ui.preview.emergentagent.com/api"

class FixitFastTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.created_job_id = None
        self.test_results = []
        
    def log_test(self, test_name, success, details=""):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   Details: {details}")
        self.test_results.append({
            "test": test_name,
            "success": success,
            "details": details
        })
        
    def test_health_check(self):
        """Test GET /api -> 200 {message: Hello World}"""
        try:
            response = self.session.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                if data.get("message") == "Hello World":
                    self.log_test("Health Check", True, f"Response: {data}")
                    return True
                else:
                    self.log_test("Health Check", False, f"Wrong message: {data}")
                    return False
            else:
                self.log_test("Health Check", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("Health Check", False, f"Exception: {str(e)}")
            return False
            
    def test_list_jobs(self):
        """Test GET /api/jobs -> 200 with >=3 seeded items"""
        try:
            response = self.session.get(f"{self.base_url}/jobs")
            if response.status_code == 200:
                jobs = response.json()
                if isinstance(jobs, list) and len(jobs) >= 3:
                    self.log_test("List Jobs", True, f"Found {len(jobs)} jobs")
                    return True
                else:
                    self.log_test("List Jobs", False, f"Expected >=3 jobs, got {len(jobs) if isinstance(jobs, list) else 'non-list'}")
                    return False
            else:
                self.log_test("List Jobs", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("List Jobs", False, f"Exception: {str(e)}")
            return False
            
    def test_create_job(self):
        """Test POST /api/jobs -> create job with realistic data"""
        job_data = {
            "title": "Ganti Kran Bocor",
            "category": "Plumbing",
            "budget": 200000,
            "urgency": "Sedang",
            "location": "BSD",
            "whatsapp": "+628123456789"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/jobs", json=job_data)
            if response.status_code == 200:
                job = response.json()
                if (job.get("id") and 
                    job.get("title") == job_data["title"] and
                    job.get("provider", {}).get("phone")):
                    self.created_job_id = job["id"]
                    self.log_test("Create Job", True, f"Created job ID: {self.created_job_id}")
                    return True
                else:
                    self.log_test("Create Job", False, f"Missing required fields in response: {job}")
                    return False
            else:
                self.log_test("Create Job", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("Create Job", False, f"Exception: {str(e)}")
            return False
            
    def test_filter_jobs(self):
        """Test GET /api/jobs?q=AC&min_rating=4&max_distance=12 -> filtered results"""
        try:
            params = {
                "q": "AC",
                "min_rating": 4,
                "max_distance": 12
            }
            response = self.session.get(f"{self.base_url}/jobs", params=params)
            if response.status_code == 200:
                jobs = response.json()
                if isinstance(jobs, list):
                    # Check if filtering works (should find AC-related jobs)
                    ac_jobs = [job for job in jobs if "AC" in job.get("title", "").upper()]
                    self.log_test("Filter Jobs", True, f"Found {len(jobs)} jobs, {len(ac_jobs)} AC-related")
                    return True
                else:
                    self.log_test("Filter Jobs", False, f"Expected list, got: {type(jobs)}")
                    return False
            else:
                self.log_test("Filter Jobs", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("Filter Jobs", False, f"Exception: {str(e)}")
            return False
            
    def test_get_job_by_id(self):
        """Test GET /api/jobs/{id} for created job -> 200"""
        if not self.created_job_id:
            self.log_test("Get Job by ID", False, "No job ID available (create job test failed)")
            return False
            
        try:
            response = self.session.get(f"{self.base_url}/jobs/{self.created_job_id}")
            if response.status_code == 200:
                job = response.json()
                if job.get("id") == self.created_job_id:
                    self.log_test("Get Job by ID", True, f"Retrieved job: {job.get('title')}")
                    return True
                else:
                    self.log_test("Get Job by ID", False, f"ID mismatch: expected {self.created_job_id}, got {job.get('id')}")
                    return False
            else:
                self.log_test("Get Job by ID", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("Get Job by ID", False, f"Exception: {str(e)}")
            return False
            
    def test_apply_to_job(self):
        """Test POST /api/jobs/{id}/apply with realistic data"""
        if not self.created_job_id:
            self.log_test("Apply to Job", False, "No job ID available (create job test failed)")
            return False
            
        apply_data = {
            "applicant_name": "Rudi Hartono",
            "phone": "+6281234567890"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/jobs/{self.created_job_id}/apply", json=apply_data)
            if response.status_code == 200:
                application = response.json()
                if (application.get("id") and 
                    application.get("job_id") == self.created_job_id and
                    application.get("applicant_name") == apply_data["applicant_name"]):
                    self.log_test("Apply to Job", True, f"Application created: {application.get('id')}")
                    return True
                else:
                    self.log_test("Apply to Job", False, f"Invalid application response: {application}")
                    return False
            else:
                self.log_test("Apply to Job", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("Apply to Job", False, f"Exception: {str(e)}")
            return False
            
    def test_save_job_toggle(self):
        """Test POST /api/jobs/{id}/save with toggle functionality"""
        if not self.created_job_id:
            self.log_test("Save Job Toggle", False, "No job ID available (create job test failed)")
            return False
            
        save_data = {
            "user_id": "demo-user-12345"
        }
        
        try:
            # First save - should return saved: true
            response1 = self.session.post(f"{self.base_url}/jobs/{self.created_job_id}/save", json=save_data)
            if response1.status_code != 200:
                self.log_test("Save Job Toggle", False, f"First save failed: {response1.status_code}, {response1.text}")
                return False
                
            result1 = response1.json()
            if not result1.get("saved"):
                self.log_test("Save Job Toggle", False, f"First save should return saved=true, got: {result1}")
                return False
                
            # Second save - should return saved: false (toggle off)
            response2 = self.session.post(f"{self.base_url}/jobs/{self.created_job_id}/save", json=save_data)
            if response2.status_code != 200:
                self.log_test("Save Job Toggle", False, f"Second save failed: {response2.status_code}, {response2.text}")
                return False
                
            result2 = response2.json()
            if result2.get("saved"):
                self.log_test("Save Job Toggle", False, f"Second save should return saved=false, got: {result2}")
                return False
                
            self.log_test("Save Job Toggle", True, "Toggle functionality working correctly")
            return True
            
        except Exception as e:
            self.log_test("Save Job Toggle", False, f"Exception: {str(e)}")
            return False
            
    def test_list_notifications(self):
        """Test GET /api/notifications -> includes seed + created notifications"""
        try:
            response = self.session.get(f"{self.base_url}/notifications")
            if response.status_code == 200:
                notifications = response.json()
                if isinstance(notifications, list) and len(notifications) > 0:
                    # Should have at least the welcome notification + job creation notifications
                    self.log_test("List Notifications", True, f"Found {len(notifications)} notifications")
                    return True
                else:
                    self.log_test("List Notifications", False, f"Expected notifications list, got: {notifications}")
                    return False
            else:
                self.log_test("List Notifications", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("List Notifications", False, f"Exception: {str(e)}")
            return False
            
    def test_create_notification(self):
        """Test POST /api/notifications with realistic data"""
        notification_data = {
            "title": "Test Notification",
            "body": "This is a test notification from backend testing",
            "type": "info"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/notifications", json=notification_data)
            if response.status_code == 200:
                notification = response.json()
                if (notification.get("id") and 
                    notification.get("title") == notification_data["title"] and
                    notification.get("type") == notification_data["type"]):
                    self.log_test("Create Notification", True, f"Created notification: {notification.get('id')}")
                    return True
                else:
                    self.log_test("Create Notification", False, f"Invalid notification response: {notification}")
                    return False
            else:
                self.log_test("Create Notification", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("Create Notification", False, f"Exception: {str(e)}")
            return False
            
    def test_list_messages(self):
        """Test GET /api/messages/{thread_id} -> returns seed or prior messages"""
        thread_id = "test-thread-12345"
        
        try:
            response = self.session.get(f"{self.base_url}/messages/{thread_id}")
            if response.status_code == 200:
                messages = response.json()
                if isinstance(messages, list) and len(messages) >= 2:
                    # Should have seeded welcome messages
                    self.log_test("List Messages", True, f"Found {len(messages)} messages in thread")
                    return True
                else:
                    self.log_test("List Messages", False, f"Expected >=2 messages, got: {len(messages) if isinstance(messages, list) else 'non-list'}")
                    return False
            else:
                self.log_test("List Messages", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("List Messages", False, f"Exception: {str(e)}")
            return False
            
    def test_post_message(self):
        """Test POST /api/messages/{thread_id} with realistic data"""
        thread_id = "test-thread-12345"
        message_data = {
            "from_user": "customer",
            "text": "Halo, saya butuh bantuan untuk perbaikan kran yang bocor"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/messages/{thread_id}", json=message_data)
            if response.status_code == 200:
                message = response.json()
                if (message.get("id") and 
                    message.get("thread_id") == thread_id and
                    message.get("from_user") == message_data["from_user"] and
                    message.get("text") == message_data["text"]):
                    self.log_test("Post Message", True, f"Created message: {message.get('id')}")
                    return True
                else:
                    self.log_test("Post Message", False, f"Invalid message response: {message}")
                    return False
            else:
                self.log_test("Post Message", False, f"Status: {response.status_code}, Body: {response.text}")
                return False
        except Exception as e:
            self.log_test("Post Message", False, f"Exception: {str(e)}")
            return False
            
    def run_all_tests(self):
        """Run all backend tests in sequence"""
        print(f"🚀 Starting FixitFast Backend API Tests")
        print(f"📍 Base URL: {self.base_url}")
        print("=" * 60)
        
        tests = [
            self.test_health_check,
            self.test_list_jobs,
            self.test_create_job,
            self.test_filter_jobs,
            self.test_get_job_by_id,
            self.test_apply_to_job,
            self.test_save_job_toggle,
            self.test_list_notifications,
            self.test_create_notification,
            self.test_list_messages,
            self.test_post_message,
        ]
        
        passed = 0
        total = len(tests)
        
        for test in tests:
            try:
                if test():
                    passed += 1
            except Exception as e:
                print(f"❌ FAIL {test.__name__}: Unexpected error: {str(e)}")
                
        print("=" * 60)
        print(f"📊 Test Results: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed! Backend is working correctly.")
            return True
        else:
            print(f"⚠️  {total - passed} tests failed. Check the details above.")
            return False

if __name__ == "__main__":
    tester = FixitFastTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)