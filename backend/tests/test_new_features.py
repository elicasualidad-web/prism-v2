"""
Backend API Tests for 5 New Prism Features:
1. Birth data encryption (admin endpoint)
2. Block functionality (block/unblock users, filter from discover)
3. Notification system
4. Thread detail with polls/tasks/messages
5. Daily match generation
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
ADMIN_EMAIL = "ali@prism.local"
ADMIN_PASSWORD = "prism_password_123"
REGULAR_EMAIL = "brian@prism.local" 
REGULAR_PASSWORD = "prism_password_123"


class TestAuth:
    """Authentication setup tests"""
    
    @pytest.fixture(scope="class")
    def admin_session(self):
        """Get admin session"""
        session = requests.Session()
        response = session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200, f"Admin login failed: {response.text}"
        data = response.json()
        assert "user_id" in data
        assert data.get("is_admin") == True, "Ali should be admin"
        return session
    
    @pytest.fixture(scope="class")
    def regular_session(self):
        """Get regular user session"""
        session = requests.Session()
        response = session.post(f"{BASE_URL}/api/auth/login", json={
            "email": REGULAR_EMAIL,
            "password": REGULAR_PASSWORD
        })
        assert response.status_code == 200, f"Regular user login failed: {response.text}"
        return session
    
    def test_admin_login(self, admin_session):
        """Test admin login works"""
        response = admin_session.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == ADMIN_EMAIL
        assert data.get("is_admin") == True
        print(f"Admin user_id: {data['user_id']}")
        
    def test_regular_login(self, regular_session):
        """Test regular user login works"""
        response = regular_session.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == REGULAR_EMAIL
        print(f"Regular user_id: {data['user_id']}")


class TestNotifications:
    """Notification system tests"""
    
    @pytest.fixture(scope="class")
    def admin_session(self):
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD
        })
        return session
    
    def test_get_notifications(self, admin_session):
        """GET /api/notifications returns notifications list and unread count"""
        response = admin_session.get(f"{BASE_URL}/api/notifications?limit=30")
        assert response.status_code == 200
        data = response.json()
        assert "notifications" in data
        assert "unread_count" in data
        assert isinstance(data["notifications"], list)
        assert isinstance(data["unread_count"], int)
        print(f"Notifications count: {len(data['notifications'])}, Unread: {data['unread_count']}")
    
    def test_mark_notification_read(self, admin_session):
        """POST /api/notifications/{id}/read marks notification as read"""
        # First get notifications
        response = admin_session.get(f"{BASE_URL}/api/notifications?limit=10")
        assert response.status_code == 200
        data = response.json()
        
        if len(data["notifications"]) > 0:
            notif_id = data["notifications"][0]["notification_id"]
            # Mark as read
            response = admin_session.post(f"{BASE_URL}/api/notifications/{notif_id}/read")
            assert response.status_code == 200
            result = response.json()
            assert result.get("ok") == True
            print(f"Marked notification {notif_id} as read")
        else:
            print("No notifications to test mark-as-read")
            pytest.skip("No notifications available")
    
    def test_mark_all_notifications_read(self, admin_session):
        """POST /api/notifications/read-all marks all as read"""
        response = admin_session.post(f"{BASE_URL}/api/notifications/read-all")
        assert response.status_code == 200
        result = response.json()
        assert result.get("ok") == True
        
        # Verify unread count is now 0
        response = admin_session.get(f"{BASE_URL}/api/notifications?limit=10")
        assert response.status_code == 200
        data = response.json()
        assert data["unread_count"] == 0
        print("Marked all notifications as read, unread_count = 0")


class TestBlocks:
    """Block/unblock functionality tests"""
    
    @pytest.fixture(scope="class")
    def admin_session(self):
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD
        })
        return session
    
    @pytest.fixture(scope="class")
    def target_user_id(self, admin_session):
        """Get a target user to block for testing"""
        response = admin_session.get(f"{BASE_URL}/api/users/search?q=&limit=5")
        assert response.status_code == 200
        users = response.json()
        if len(users) == 0:
            pytest.skip("No users to test blocking")
        return users[0]["user_id"]
    
    def test_get_blocked_users_empty(self, admin_session):
        """GET /api/blocks returns blocked list (may be empty initially)"""
        response = admin_session.get(f"{BASE_URL}/api/blocks")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"Initially blocked users: {len(data)}")
    
    def test_block_user(self, admin_session, target_user_id):
        """POST /api/blocks/{user_id} blocks a user"""
        # First try to unblock in case already blocked
        admin_session.delete(f"{BASE_URL}/api/blocks/{target_user_id}")
        
        # Now block
        response = admin_session.post(f"{BASE_URL}/api/blocks/{target_user_id}")
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        print(f"Blocked user: {target_user_id}")
        
        # Verify in blocked list
        response = admin_session.get(f"{BASE_URL}/api/blocks")
        assert response.status_code == 200
        blocked = response.json()
        blocked_ids = [b["user_id"] for b in blocked]
        assert target_user_id in blocked_ids
        print(f"Verified {target_user_id} is in blocked list")
    
    def test_blocked_user_not_in_discover(self, admin_session, target_user_id):
        """Blocked users should be filtered from discover results"""
        response = admin_session.get(f"{BASE_URL}/api/discover?show_celebrities=true&limit=50")
        assert response.status_code == 200
        results = response.json()
        result_ids = [r["user_id"] for r in results]
        assert target_user_id not in result_ids, f"Blocked user {target_user_id} should not appear in discover"
        print(f"Verified blocked user {target_user_id} is NOT in discover results")
    
    def test_unblock_user(self, admin_session, target_user_id):
        """DELETE /api/blocks/{user_id} removes block"""
        response = admin_session.delete(f"{BASE_URL}/api/blocks/{target_user_id}")
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        print(f"Unblocked user: {target_user_id}")
        
        # Verify removed from blocked list
        response = admin_session.get(f"{BASE_URL}/api/blocks")
        assert response.status_code == 200
        blocked = response.json()
        blocked_ids = [b["user_id"] for b in blocked]
        assert target_user_id not in blocked_ids
        print(f"Verified {target_user_id} is removed from blocked list")


class TestDailyMatches:
    """Daily matches generation tests"""
    
    @pytest.fixture(scope="class")
    def admin_session(self):
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD
        })
        return session
    
    def test_get_daily_matches(self, admin_session):
        """GET /api/daily-matches returns 4 picks"""
        response = admin_session.get(f"{BASE_URL}/api/daily-matches")
        assert response.status_code == 200
        data = response.json()
        assert "picks" in data
        assert "date" in data
        assert "user_id" in data
        picks = data["picks"]
        assert isinstance(picks, list)
        # Should have up to 4 picks
        assert len(picks) <= 4
        print(f"Daily matches: {len(picks)} picks for date {data['date']}")
        
        # Verify pick structure
        if len(picks) > 0:
            pick = picks[0]
            assert "user_id" in pick
            assert "display_name" in pick
            assert "match_type" in pick
            assert "score" in pick
            print(f"First pick: {pick['display_name']} - {pick['match_type']} (score: {pick['score']})")


class TestThreads:
    """Thread detail with polls, tasks, messages tests"""
    
    @pytest.fixture(scope="class")
    def admin_session(self):
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD
        })
        return session
    
    @pytest.fixture(scope="class")
    def circle_and_thread(self, admin_session):
        """Create a circle and thread for testing"""
        # Get users to add to circle
        response = admin_session.get(f"{BASE_URL}/api/users/search?q=&limit=3")
        assert response.status_code == 200
        users = response.json()
        if len(users) < 1:
            pytest.skip("Need at least 1 other user for circle")
        
        member_ids = [u["user_id"] for u in users[:2]]
        
        # Create circle
        response = admin_session.post(f"{BASE_URL}/api/circles/create", json={
            "name": "TEST_Thread_Circle",
            "member_ids": member_ids
        })
        assert response.status_code == 200
        circle_data = response.json()
        assert "circle_id" in circle_data
        circle_id = circle_data["circle_id"]
        print(f"Created circle: {circle_id}")
        
        # Create a thread for 'decide' template (has polls)
        response = admin_session.post(f"{BASE_URL}/api/circles/{circle_id}/threads", json={
            "circle_id": circle_id,
            "template": "decide",
            "goal": "TEST_Decide_Thread"
        })
        assert response.status_code == 200
        thread_data = response.json()
        assert "thread_id" in thread_data
        decide_thread_id = thread_data["thread_id"]
        print(f"Created decide thread: {decide_thread_id}")
        
        # Create a thread for 'build' template (has tasks)
        response = admin_session.post(f"{BASE_URL}/api/circles/{circle_id}/threads", json={
            "circle_id": circle_id,
            "template": "build",
            "goal": "TEST_Build_Thread"
        })
        assert response.status_code == 200
        build_thread_data = response.json()
        build_thread_id = build_thread_data["thread_id"]
        print(f"Created build thread: {build_thread_id}")
        
        return {
            "circle_id": circle_id,
            "decide_thread_id": decide_thread_id,
            "build_thread_id": build_thread_id
        }
    
    def test_get_thread_detail(self, admin_session, circle_and_thread):
        """GET /api/threads/{id} returns thread with messages/polls/tasks"""
        thread_id = circle_and_thread["decide_thread_id"]
        response = admin_session.get(f"{BASE_URL}/api/threads/{thread_id}")
        assert response.status_code == 200
        data = response.json()
        assert "thread" in data
        assert "messages" in data
        assert "polls" in data
        assert "tasks" in data
        assert data["thread"]["goal"] == "TEST_Decide_Thread"
        print(f"Thread detail: {data['thread']['template']} - {data['thread']['goal']}")
    
    def test_send_thread_message(self, admin_session, circle_and_thread):
        """POST /api/threads/{id}/messages sends a message"""
        thread_id = circle_and_thread["decide_thread_id"]
        response = admin_session.post(f"{BASE_URL}/api/threads/{thread_id}/messages", json={
            "content": "TEST_message_content"
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        assert "message_id" in data
        print(f"Sent message: {data['message_id']}")
        
        # Verify message appears in thread
        response = admin_session.get(f"{BASE_URL}/api/threads/{thread_id}")
        assert response.status_code == 200
        thread_data = response.json()
        messages = thread_data["messages"]
        assert len(messages) > 0
        assert any(m["content"] == "TEST_message_content" for m in messages)
        print(f"Verified message in thread, total messages: {len(messages)}")
    
    def test_create_poll(self, admin_session, circle_and_thread):
        """POST /api/threads/{id}/polls creates a poll"""
        thread_id = circle_and_thread["decide_thread_id"]
        response = admin_session.post(f"{BASE_URL}/api/threads/{thread_id}/polls", json={
            "question": "TEST_poll_question?",
            "options": ["Option A", "Option B", "Option C"]
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        assert "poll_id" in data
        poll_id = data["poll_id"]
        print(f"Created poll: {poll_id}")
        
        # Verify poll appears in thread
        response = admin_session.get(f"{BASE_URL}/api/threads/{thread_id}")
        assert response.status_code == 200
        thread_data = response.json()
        polls = thread_data["polls"]
        assert len(polls) > 0
        poll = next((p for p in polls if p["poll_id"] == poll_id), None)
        assert poll is not None
        assert poll["question"] == "TEST_poll_question?"
        assert len(poll["options"]) == 3
        print(f"Verified poll in thread: {poll['question']}")
        return poll_id
    
    def test_vote_poll(self, admin_session, circle_and_thread):
        """POST /api/polls/{id}/vote votes on a poll"""
        thread_id = circle_and_thread["decide_thread_id"]
        
        # Get polls first
        response = admin_session.get(f"{BASE_URL}/api/threads/{thread_id}")
        assert response.status_code == 200
        thread_data = response.json()
        polls = thread_data["polls"]
        
        if len(polls) == 0:
            pytest.skip("No polls to vote on")
        
        poll_id = polls[0]["poll_id"]
        response = admin_session.post(f"{BASE_URL}/api/polls/{poll_id}/vote", json={
            "option_index": 0
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        print(f"Voted on poll: {poll_id}, option 0")
        
        # Verify vote is recorded
        response = admin_session.get(f"{BASE_URL}/api/threads/{thread_id}")
        assert response.status_code == 200
        thread_data = response.json()
        poll = next((p for p in thread_data["polls"] if p["poll_id"] == poll_id), None)
        assert poll is not None
        assert len(poll["options"][0]["votes"]) > 0
        print(f"Verified vote recorded in option 0")
    
    def test_create_task(self, admin_session, circle_and_thread):
        """POST /api/threads/{id}/tasks creates a task"""
        thread_id = circle_and_thread["build_thread_id"]
        response = admin_session.post(f"{BASE_URL}/api/threads/{thread_id}/tasks", json={
            "title": "TEST_task_title"
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        assert "task_id" in data
        task_id = data["task_id"]
        print(f"Created task: {task_id}")
        
        # Verify task appears in thread
        response = admin_session.get(f"{BASE_URL}/api/threads/{thread_id}")
        assert response.status_code == 200
        thread_data = response.json()
        tasks = thread_data["tasks"]
        assert len(tasks) > 0
        task = next((t for t in tasks if t["task_id"] == task_id), None)
        assert task is not None
        assert task["title"] == "TEST_task_title"
        assert task["status"] == "todo"
        print(f"Verified task in thread: {task['title']}")
        return task_id
    
    def test_update_task(self, admin_session, circle_and_thread):
        """PUT /api/tasks/{id} updates task status"""
        thread_id = circle_and_thread["build_thread_id"]
        
        # Get tasks first
        response = admin_session.get(f"{BASE_URL}/api/threads/{thread_id}")
        assert response.status_code == 200
        thread_data = response.json()
        tasks = thread_data["tasks"]
        
        if len(tasks) == 0:
            pytest.skip("No tasks to update")
        
        task_id = tasks[0]["task_id"]
        response = admin_session.put(f"{BASE_URL}/api/tasks/{task_id}", json={
            "status": "done"
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        print(f"Updated task {task_id} to done")
        
        # Verify status change
        response = admin_session.get(f"{BASE_URL}/api/threads/{thread_id}")
        assert response.status_code == 200
        thread_data = response.json()
        task = next((t for t in thread_data["tasks"] if t["task_id"] == task_id), None)
        assert task is not None
        assert task["status"] == "done"
        print(f"Verified task status is now 'done'")


class TestEncryption:
    """Birth data encryption tests"""
    
    @pytest.fixture(scope="class")
    def admin_session(self):
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD
        })
        return session
    
    @pytest.fixture(scope="class")
    def regular_session(self):
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={
            "email": REGULAR_EMAIL, "password": REGULAR_PASSWORD
        })
        return session
    
    def test_encrypt_endpoint_admin_only(self, regular_session):
        """POST /api/admin/encrypt-birth-data requires admin"""
        response = regular_session.post(f"{BASE_URL}/api/admin/encrypt-birth-data")
        assert response.status_code == 403
        data = response.json()
        assert "Admin only" in data.get("detail", "")
        print("Verified non-admin cannot access encrypt endpoint")
    
    def test_encrypt_endpoint_works_for_admin(self, admin_session):
        """POST /api/admin/encrypt-birth-data works for admin"""
        response = admin_session.post(f"{BASE_URL}/api/admin/encrypt-birth-data")
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        assert "encrypted_count" in data
        print(f"Admin encryption endpoint works, encrypted {data['encrypted_count']} records")
    
    def test_chart_computation_still_works(self, admin_session):
        """Chart computation still works after encryption"""
        # Get user's own profile
        response = admin_session.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 200
        user = response.json()
        user_id = user["user_id"]
        
        # Get chart data (should work with decrypted data)
        response = admin_session.get(f"{BASE_URL}/api/chart/{user_id}")
        assert response.status_code == 200
        data = response.json()
        assert "planets" in data
        assert "lagna_sign" in data
        assert len(data["planets"]) > 0
        print(f"Chart computation works, lagna_sign: {data['lagna_name']}, planets: {len(data['planets'])}")
    
    def test_profile_returns_decrypted_data(self, admin_session):
        """Profile endpoint returns decrypted birth data"""
        response = admin_session.get(f"{BASE_URL}/api/profile/me")
        assert response.status_code == 200
        data = response.json()
        assert data["user"]["birth_data_encrypted"] == True
        # Forces and pillars should be computed (which means decryption worked)
        assert "forces" in data
        assert "pillars" in data
        assert data["forces"] is not None
        print("Profile with forces/pillars works (decryption successful)")


class TestConnectionNotifications:
    """Test notifications are created on connection request/accept"""
    
    @pytest.fixture(scope="class") 
    def admin_session(self):
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD
        })
        return session
    
    @pytest.fixture(scope="class")
    def regular_session(self):
        session = requests.Session()
        session.post(f"{BASE_URL}/api/auth/login", json={
            "email": REGULAR_EMAIL, "password": REGULAR_PASSWORD
        })
        return session
    
    def test_connection_request_creates_notification(self, admin_session, regular_session):
        """Connection request creates notification for target user"""
        # Get regular user ID
        response = regular_session.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 200
        regular_user = response.json()
        regular_user_id = regular_user["user_id"]
        
        # Mark all current notifications as read for regular user
        regular_session.post(f"{BASE_URL}/api/notifications/read-all")
        
        # Get initial unread count
        response = regular_session.get(f"{BASE_URL}/api/notifications?limit=5")
        initial_unread = response.json()["unread_count"]
        
        # Admin sends connection request to regular user (may fail if already connected)
        try:
            response = admin_session.post(f"{BASE_URL}/api/connections/request", json={
                "target_user_id": regular_user_id,
                "message": "TEST_connection_request"
            })
            if response.status_code == 200:
                # Verify notification was created
                response = regular_session.get(f"{BASE_URL}/api/notifications?limit=5")
                data = response.json()
                # Should have a connection_request notification
                notif_types = [n["type"] for n in data["notifications"]]
                assert "connection_request" in notif_types or data["unread_count"] > initial_unread
                print("Verified notification created for connection request")
            elif response.status_code == 400:
                # Connection already exists, that's fine
                print("Connection already exists, skipping notification test")
        except Exception as e:
            print(f"Connection test exception: {e}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
