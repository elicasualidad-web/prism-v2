# Auth-Gated App Testing Playbook
## Step 1: Create Test User & Session
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({user_id: userId, email: 'test.user.' + Date.now() + '@example.com', name: 'Test User', picture: 'https://via.placeholder.com/150', onboarded: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString()});
db.user_sessions.insertOne({user_id: userId, session_token: sessionToken, expires_at: new Date(Date.now() + 7*24*60*60*1000).toISOString(), created_at: new Date().toISOString()});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
## Step 2: Test backend API
curl -X GET "$API_URL/api/auth/me" -H "Authorization: Bearer $SESSION_TOKEN"
## Step 3: Browser testing
Set session_token cookie and navigate to the app.
