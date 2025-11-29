#!/usr/bin/env python3

import requests
import sys
import json
import time
from datetime import datetime
import io
import os

class CogniScopeAPITester:
    def __init__(self, base_url="https://litreview-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if files:
                # Remove Content-Type for file uploads
                headers.pop('Content-Type', None)
                
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, data=data, headers=headers, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                try:
                    response_data = response.json() if response.content else {}
                    self.log_test(name, True)
                    return True, response_data
                except:
                    self.log_test(name, True)
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json()
                    error_msg += f" - {error_detail}"
                except:
                    error_msg += f" - {response.text[:200]}"
                self.log_test(name, False, error_msg)
                return False, {}

        except Exception as e:
            error_msg = f"Request failed: {str(e)}"
            self.log_test(name, False, error_msg)
            return False, {}

    def test_auth_register(self):
        """Test user registration"""
        test_user_data = {
            "name": f"Test User {int(time.time())}",
            "email": f"test_{int(time.time())}@example.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_auth_login(self):
        """Test user login with existing credentials"""
        # First register a user
        test_user_data = {
            "name": f"Login Test User {int(time.time())}",
            "email": f"login_test_{int(time.time())}@example.com",
            "password": "LoginTest123!"
        }
        
        # Register
        success, response = self.run_test(
            "User Registration for Login Test",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if not success:
            return False
            
        # Now test login
        login_data = {
            "email": test_user_data["email"],
            "password": test_user_data["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        return success and 'access_token' in response

    def test_projects_crud(self):
        """Test project CRUD operations"""
        if not self.token:
            self.log_test("Projects CRUD", False, "No authentication token")
            return False

        # Create project
        project_data = {
            "name": f"Test Project {int(time.time())}",
            "description": "Test project for API testing"
        }
        
        success, response = self.run_test(
            "Create Project",
            "POST",
            "projects",
            200,
            data=project_data
        )
        
        if not success or 'id' not in response:
            return False
            
        project_id = response['id']
        print(f"   Created project ID: {project_id}")

        # Get all projects
        success, response = self.run_test(
            "Get All Projects",
            "GET",
            "projects",
            200
        )
        
        if not success:
            return False

        # Get specific project
        success, response = self.run_test(
            "Get Specific Project",
            "GET",
            f"projects/{project_id}",
            200
        )
        
        if not success:
            return False

        # Delete project
        success, response = self.run_test(
            "Delete Project",
            "DELETE",
            f"projects/{project_id}",
            200
        )
        
        return success

    def test_document_upload(self):
        """Test document upload functionality"""
        if not self.token:
            self.log_test("Document Upload", False, "No authentication token")
            return False

        # First create a project
        project_data = {
            "name": f"Doc Test Project {int(time.time())}",
            "description": "Project for document testing"
        }
        
        success, response = self.run_test(
            "Create Project for Document Test",
            "POST",
            "projects",
            200,
            data=project_data
        )
        
        if not success or 'id' not in response:
            return False
            
        project_id = response['id']

        # Create a simple PDF content for testing
        pdf_content = b"%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Test PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000206 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n299\n%%EOF"
        
        files = {
            'file': ('test_document.pdf', io.BytesIO(pdf_content), 'application/pdf')
        }
        
        success, response = self.run_test(
            "Upload Document",
            "POST",
            f"projects/{project_id}/documents",
            200,
            files=files
        )
        
        if not success:
            return False
            
        document_id = response.get('id')
        print(f"   Uploaded document ID: {document_id}")

        # Get documents
        success, response = self.run_test(
            "Get Project Documents",
            "GET",
            f"projects/{project_id}/documents",
            200
        )
        
        if not success:
            return False

        # Wait a bit for processing
        time.sleep(2)

        # Check document status
        success, response = self.run_test(
            "Get Documents After Processing",
            "GET",
            f"projects/{project_id}/documents",
            200
        )

        return success

    def test_chat_functionality(self):
        """Test chat functionality"""
        if not self.token:
            self.log_test("Chat Functionality", False, "No authentication token")
            return False

        # Create a project first
        project_data = {
            "name": f"Chat Test Project {int(time.time())}",
            "description": "Project for chat testing"
        }
        
        success, response = self.run_test(
            "Create Project for Chat Test",
            "POST",
            "projects",
            200,
            data=project_data
        )
        
        if not success or 'id' not in response:
            return False
            
        project_id = response['id']

        # Test chat without documents (should get appropriate response)
        chat_data = {
            "message": "What are the main findings in the uploaded papers?"
        }
        
        success, response = self.run_test(
            "Send Chat Message (No Documents)",
            "POST",
            f"projects/{project_id}/chat",
            200,
            data=chat_data
        )
        
        if not success:
            return False

        # Get chat history
        success, response = self.run_test(
            "Get Chat History",
            "GET",
            f"projects/{project_id}/chat",
            200
        )
        
        return success

    def test_analytics(self):
        """Test analytics functionality"""
        if not self.token:
            self.log_test("Analytics", False, "No authentication token")
            return False

        # Create a project first
        project_data = {
            "name": f"Analytics Test Project {int(time.time())}",
            "description": "Project for analytics testing"
        }
        
        success, response = self.run_test(
            "Create Project for Analytics Test",
            "POST",
            "projects",
            200,
            data=project_data
        )
        
        if not success or 'id' not in response:
            return False
            
        project_id = response['id']

        # Get analytics
        success, response = self.run_test(
            "Get Project Analytics",
            "GET",
            f"projects/{project_id}/analytics",
            200
        )
        
        if success:
            print(f"   Analytics data: {response}")
        
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting CogniScope API Tests")
        print(f"📍 Base URL: {self.base_url}")
        print("=" * 60)

        # Test authentication
        if not self.test_auth_register():
            print("❌ Registration failed, stopping tests")
            return False

        if not self.test_auth_login():
            print("❌ Login test failed")

        # Test core functionality
        if not self.test_projects_crud():
            print("❌ Projects CRUD failed")

        if not self.test_document_upload():
            print("❌ Document upload failed")

        if not self.test_chat_functionality():
            print("❌ Chat functionality failed")

        if not self.test_analytics():
            print("❌ Analytics failed")

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return False

def main():
    tester = CogniScopeAPITester()
    success = tester.run_all_tests()
    
    # Save test results
    results = {
        "timestamp": datetime.now().isoformat(),
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "success_rate": (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
        "test_details": tester.test_results
    }
    
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())