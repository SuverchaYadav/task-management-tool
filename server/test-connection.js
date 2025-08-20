import http from 'http';

// Test health endpoint
const testHealth = () => {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/health',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    console.log(`Health check status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('Health response:', JSON.parse(data));
      testRegistration();
    });
  });

  req.on('error', (error) => {
    console.error('Health check error:', error.message);
  });

  req.end();
};

// Test user registration
const testRegistration = () => {
  const userData = JSON.stringify({
    name: 'Test User',
    email: 'test@example.com',
    password: 'testpassword123'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': userData.length
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Registration status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('Registration response:', response);
        
        if (response.success) {
          console.log('✅ User registered successfully!');
          console.log('User ID:', response.data.user.id);
          console.log('User name:', response.data.user.name);
          console.log('User email:', response.data.user.email);
          console.log('Token received:', response.data.token ? 'Yes' : 'No');
          
          // Now test login
          testLogin();
        } else {
          console.log('❌ Registration failed:', response.message);
        }
      } catch (error) {
        console.error('Error parsing registration response:', error);
        console.log('Raw response:', data);
      }
    });
  });

  req.on('error', (error) => {
    console.error('Registration error:', error.message);
  });

  req.write(userData);
  req.end();
};

// Test user login
const testLogin = () => {
  const loginData = JSON.stringify({
    email: 'test@example.com',
    password: 'testpassword123'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': loginData.length
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Login status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('Login response:', response);
        
        if (response.success) {
          console.log('✅ User login successful!');
          console.log('User ID:', response.data.user.id);
          console.log('User name:', response.data.user.name);
          console.log('User email:', response.data.user.email);
          console.log('Token received:', response.data.token ? 'Yes' : 'No');
          
          // Test protected route
          testProtectedRoute(response.data.token);
        } else {
          console.log('❌ Login failed:', response.message);
        }
      } catch (error) {
        console.error('Error parsing login response:', error);
        console.log('Raw response:', data);
      }
    });
  });

  req.on('error', (error) => {
    console.error('Login error:', error.message);
  });

  req.write(loginData);
  req.end();
};

// Test protected route (get current user)
const testProtectedRoute = (token) => {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/me',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Protected route status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('Protected route response:', response);
        
        if (response.success) {
          console.log('✅ Protected route access successful!');
          console.log('Current user:', response.data.user.name);
          console.log('\n🎉 All authentication tests passed!');
        } else {
          console.log('❌ Protected route access failed:', response.message);
        }
      } catch (error) {
        console.error('Error parsing protected route response:', error);
        console.log('Raw response:', data);
      }
    });
  });

  req.on('error', (error) => {
    console.error('Protected route error:', error.message);
  });

  req.end();
};

console.log('🚀 Starting authentication tests...\n');
testHealth();
