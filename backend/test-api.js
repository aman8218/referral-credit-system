/**
 * Manual API Test Script for Referral & Credit System
 * Run this script to test all API endpoints
 * 
 * Usage: node test-api.js
 * 
 * Make sure the backend server is running on http://localhost:5000
 */

const BASE_URL = 'http://localhost:5000';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

// Test results tracker
let testResults = {
  passed: 0,
  failed: 0,
  total: 0
};

// Helper function to make HTTP requests
async function makeRequest(endpoint, method = 'GET', body = null, token = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    return { status: response.status, data, ok: response.ok };
  } catch (error) {
    return { status: 0, data: { error: error.message }, ok: false };
  }
}

// Helper function to log test results
function logTest(testName, passed, message = '') {
  testResults.total++;
  if (passed) {
    testResults.passed++;
    console.log(`${colors.green}✓${colors.reset} ${testName}`);
    if (message) console.log(`  ${colors.cyan}${message}${colors.reset}`);
  } else {
    testResults.failed++;
    console.log(`${colors.red}✗${colors.reset} ${testName}`);
    if (message) console.log(`  ${colors.red}${message}${colors.reset}`);
  }
}

// Helper to generate random email
function randomEmail() {
  return `test${Date.now()}${Math.random().toString(36).substring(7)}@example.com`;
}

// Helper to wait
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== TEST CASES =====

async function testHealthCheck() {
  console.log(`\n${colors.blue}=== Testing Health Check ===${colors.reset}`);
  
  const result = await makeRequest('/health');
  logTest(
    'Health Check',
    result.ok && result.status === 200,
    result.ok ? `Status: ${result.data.status}` : `Error: ${result.data.error}`
  );
}

async function testRegisterUser() {
  console.log(`\n${colors.blue}=== Testing User Registration ===${colors.reset}`);
  
  // Test 1: Successful registration
  const email = randomEmail();
  const result1 = await makeRequest('/api/auth/register', 'POST', {
    email,
    password: 'password123',
    name: 'Test User'
  });
  
  logTest(
    'Register new user',
    result1.ok && result1.status === 201 && result1.data.token,
    result1.ok ? `Token received, Referral Code: ${result1.data.user.referralCode}` : result1.data.error
  );
  
  // Test 2: Duplicate email
  const result2 = await makeRequest('/api/auth/register', 'POST', {
    email,
    password: 'password123',
    name: 'Test User 2'
  });
  
  logTest(
    'Reject duplicate email',
    !result2.ok && result2.status === 400,
    result2.data.error || 'Should reject duplicate email'
  );
  
  // Test 3: Missing fields
  const result3 = await makeRequest('/api/auth/register', 'POST', {
    email: randomEmail(),
    password: 'password123'
    // Missing name
  });
  
  logTest(
    'Reject missing required fields',
    !result3.ok && result3.status === 400,
    result3.data.error || 'Should require all fields'
  );
  
  // Test 4: Short password
  const result4 = await makeRequest('/api/auth/register', 'POST', {
    email: randomEmail(),
    password: '123',
    name: 'Test User'
  });
  
  logTest(
    'Reject short password',
    !result4.ok && result4.status === 400,
    result4.data.error || 'Password should be at least 6 characters'
  );
  
  return { email, token: result1.data.token, referralCode: result1.data.user.referralCode };
}

async function testLogin(email, password) {
  console.log(`\n${colors.blue}=== Testing User Login ===${colors.reset}`);
  
  // Test 1: Successful login
  const result1 = await makeRequest('/api/auth/login', 'POST', {
    email,
    password
  });
  
  logTest(
    'Login with valid credentials',
    result1.ok && result1.status === 200 && result1.data.token,
    result1.ok ? 'Token received' : result1.data.error
  );
  
  // Test 2: Wrong password
  const result2 = await makeRequest('/api/auth/login', 'POST', {
    email,
    password: 'wrongpassword'
  });
  
  logTest(
    'Reject invalid credentials',
    !result2.ok && result2.status === 401,
    result2.data.error || 'Should reject wrong password'
  );
  
  // Test 3: Non-existent user
  const result3 = await makeRequest('/api/auth/login', 'POST', {
    email: 'nonexistent@example.com',
    password: 'password123'
  });
  
  logTest(
    'Reject non-existent user',
    !result3.ok && result3.status === 401,
    result3.data.error || 'Should reject non-existent user'
  );
  
  return result1.data.token;
}

async function testProtectedRoutes(token) {
  console.log(`\n${colors.blue}=== Testing Protected Routes ===${colors.reset}`);
  
  // Test 1: Access without token
  const result1 = await makeRequest('/api/profile', 'GET');
  
  logTest(
    'Reject access without token',
    !result1.ok && result1.status === 401,
    result1.data.error || 'Should require authentication'
  );
  
  // Test 2: Access with invalid token
  const result2 = await makeRequest('/api/profile', 'GET', null, 'invalid_token');
  
  logTest(
    'Reject invalid token',
    !result2.ok && result2.status === 403,
    result2.data.error || 'Should reject invalid token'
  );
  
  // Test 3: Access with valid token
  const result3 = await makeRequest('/api/profile', 'GET', null, token);
  
  logTest(
    'Access with valid token',
    result3.ok && result3.status === 200,
    result3.ok ? `User: ${result3.data.user.name}` : result3.data.error
  );
}

async function testDashboard(token) {
  console.log(`\n${colors.blue}=== Testing Dashboard ===${colors.reset}`);
  
  const result = await makeRequest('/api/dashboard', 'GET', null, token);
  
  logTest(
    'Get dashboard data',
    result.ok && result.status === 200 && result.data.stats,
    result.ok ? 
      `Referrals: ${result.data.stats.totalReferrals}, Credits: ${result.data.stats.totalCreditsEarned}` : 
      result.data.error
  );
  
  return result.data;
}

async function testReferralSystem() {
  console.log(`\n${colors.blue}=== Testing Referral System ===${colors.reset}`);
  
  // Step 1: Register referrer (Lina)
  const linaEmail = randomEmail();
  const linaResult = await makeRequest('/api/auth/register', 'POST', {
    email: linaEmail,
    password: 'password123',
    name: 'Lina'
  });
  
  logTest(
    'Register referrer (Lina)',
    linaResult.ok && linaResult.status === 201,
    linaResult.ok ? `Referral Code: ${linaResult.data.user.referralCode}` : linaResult.data.error
  );
  
  const linaToken = linaResult.data.token;
  const linaReferralCode = linaResult.data.user.referralCode;
  
  await sleep(100); // Small delay
  
  // Step 2: Register referred user (Ryan) with Lina's code
  const ryanEmail = randomEmail();
  const ryanResult = await makeRequest('/api/auth/register', 'POST', {
    email: ryanEmail,
    password: 'password123',
    name: 'Ryan',
    referralCode: linaReferralCode
  });
  
  logTest(
    'Register referred user (Ryan) with referral code',
    ryanResult.ok && ryanResult.status === 201,
    ryanResult.ok ? `Ryan registered with Lina's code` : ryanResult.data.error
  );
  
  const ryanToken = ryanResult.data.token;
  
  await sleep(100); // Small delay
  
  // Step 3: Check Lina's dashboard (should show 1 pending referral)
  const linaDashboard1 = await makeRequest('/api/dashboard', 'GET', null, linaToken);
  
  logTest(
    'Lina has 1 pending referral',
    linaDashboard1.ok && linaDashboard1.data.stats.totalReferrals === 1,
    linaDashboard1.ok ? 
      `Total: ${linaDashboard1.data.stats.totalReferrals}, Converted: ${linaDashboard1.data.stats.convertedReferrals}` : 
      linaDashboard1.data.error
  );
  
  // Step 4: Ryan makes first purchase
  const purchaseResult = await makeRequest('/api/purchase', 'POST', {
    productName: 'Digital Course',
    amount: 100
  }, ryanToken);
  
  logTest(
    'Ryan makes first purchase',
    purchaseResult.ok && purchaseResult.status === 200,
    purchaseResult.ok ? 
      `Credits earned: ${purchaseResult.data.purchase.creditsEarned}` : 
      purchaseResult.data.error
  );
  
  await sleep(100); // Small delay
  
  // Step 5: Verify both users got credits
  const linaDashboard2 = await makeRequest('/api/dashboard', 'GET', null, linaToken);
  const ryanProfile = await makeRequest('/api/profile', 'GET', null, ryanToken);
  
  logTest(
    'Lina earned 2 credits',
    linaDashboard2.ok && linaDashboard2.data.user.credits === 2,
    linaDashboard2.ok ? `Credits: ${linaDashboard2.data.user.credits}` : linaDashboard2.data.error
  );
  
  logTest(
    'Ryan earned 2 credits',
    ryanProfile.ok && ryanProfile.data.user.credits === 2,
    ryanProfile.ok ? `Credits: ${ryanProfile.data.user.credits}` : ryanProfile.data.error
  );
  
  logTest(
    'Referral converted to completed',
    linaDashboard2.ok && linaDashboard2.data.stats.convertedReferrals === 1,
    linaDashboard2.ok ? 
      `Converted: ${linaDashboard2.data.stats.convertedReferrals}` : 
      linaDashboard2.data.error
  );
  
  // Step 6: Ryan makes second purchase (should NOT earn credits)
  const purchase2Result = await makeRequest('/api/purchase', 'POST', {
    productName: 'Another Course',
    amount: 50
  }, ryanToken);
  
  logTest(
    'Second purchase does not earn referral credits',
    purchase2Result.ok && purchase2Result.data.purchase.creditsEarned === 0,
    purchase2Result.ok ? 
      `Credits earned: ${purchase2Result.data.purchase.creditsEarned}` : 
      purchase2Result.data.error
  );
  
  await sleep(100); // Small delay
  
  // Step 7: Verify credits stayed the same
  const linaDashboard3 = await makeRequest('/api/dashboard', 'GET', null, linaToken);
  const ryanProfile2 = await makeRequest('/api/profile', 'GET', null, ryanToken);
  
  logTest(
    'Lina still has 2 credits (no additional credits)',
    linaDashboard3.ok && linaDashboard3.data.user.credits === 2,
    linaDashboard3.ok ? `Credits: ${linaDashboard3.data.user.credits}` : linaDashboard3.data.error
  );
  
  logTest(
    'Ryan still has 2 credits (no additional credits)',
    ryanProfile2.ok && ryanProfile2.data.user.credits === 2,
    ryanProfile2.ok ? `Credits: ${ryanProfile2.data.user.credits}` : ryanProfile2.data.error
  );
}

async function testPurchaseValidation(token) {
  console.log(`\n${colors.blue}=== Testing Purchase Validation ===${colors.reset}`);
  
  // Test 1: Invalid amount
  const result1 = await makeRequest('/api/purchase', 'POST', {
    productName: 'Test Product',
    amount: -50
  }, token);
  
  logTest(
    'Reject negative purchase amount',
    !result1.ok && result1.status === 400,
    result1.data.error || 'Should reject negative amount'
  );
  
  // Test 2: Valid purchase
  const result2 = await makeRequest('/api/purchase', 'POST', {
    productName: 'Test Product',
    amount: 100
  }, token);
  
  logTest(
    'Accept valid purchase',
    result2.ok && result2.status === 200,
    result2.ok ? `Purchase successful` : result2.data.error
  );
}

async function testPurchaseHistory(token) {
  console.log(`\n${colors.blue}=== Testing Purchase History ===${colors.reset}`);
  
  const result = await makeRequest('/api/purchases', 'GET', null, token);
  
  logTest(
    'Get purchase history',
    result.ok && result.status === 200 && Array.isArray(result.data.purchases),
    result.ok ? `Found ${result.data.purchases.length} purchases` : result.data.error
  );
}

async function testMultipleReferrals() {
  console.log(`\n${colors.blue}=== Testing Multiple Referrals ===${colors.reset}`);
  
  // Create a referrer
  const referrerEmail = randomEmail();
  const referrerResult = await makeRequest('/api/auth/register', 'POST', {
    email: referrerEmail,
    password: 'password123',
    name: 'Alice'
  });
  
  const referrerToken = referrerResult.data.token;
  const referrerCode = referrerResult.data.user.referralCode;
  
  // Create 3 referred users
  const referredUsers = [];
  for (let i = 0; i < 3; i++) {
    await sleep(100);
    const result = await makeRequest('/api/auth/register', 'POST', {
      email: randomEmail(),
      password: 'password123',
      name: `User ${i + 1}`,
      referralCode: referrerCode
    });
    
    if (result.ok) {
      referredUsers.push(result.data.token);
    }
  }
  
  logTest(
    'Register 3 referred users',
    referredUsers.length === 3,
    `Registered ${referredUsers.length} users`
  );
  
  // Make 2 of them purchase
  for (let i = 0; i < 2; i++) {
    await sleep(100);
    await makeRequest('/api/purchase', 'POST', {
      productName: 'Product',
      amount: 100
    }, referredUsers[i]);
  }
  
  await sleep(100);
  
  // Check referrer dashboard
  const dashboard = await makeRequest('/api/dashboard', 'GET', null, referrerToken);
  
  logTest(
    'Referrer has 3 total referrals',
    dashboard.ok && dashboard.data.stats.totalReferrals === 3,
    dashboard.ok ? `Total: ${dashboard.data.stats.totalReferrals}` : dashboard.data.error
  );
  
  logTest(
    'Referrer has 2 converted referrals',
    dashboard.ok && dashboard.data.stats.convertedReferrals === 2,
    dashboard.ok ? `Converted: ${dashboard.data.stats.convertedReferrals}` : dashboard.data.error
  );
  
  logTest(
    'Referrer earned 4 credits (2 per conversion)',
    dashboard.ok && dashboard.data.stats.totalCreditsEarned === 4,
    dashboard.ok ? `Credits: ${dashboard.data.stats.totalCreditsEarned}` : dashboard.data.error
  );
}

async function testInvalidReferralCode() {
  console.log(`\n${colors.blue}=== Testing Invalid Referral Code ===${colors.reset}`);
  
  // Register with non-existent referral code
  const result = await makeRequest('/api/auth/register', 'POST', {
    email: randomEmail(),
    password: 'password123',
    name: 'Test User',
    referralCode: 'INVALID9999'
  });
  
  logTest(
    'Accept registration with invalid referral code (no error)',
    result.ok && result.status === 201,
    'System allows registration even if referral code is invalid'
  );
}

// ===== MAIN TEST RUNNER =====

async function runAllTests() {
  console.log(`${colors.cyan}
╔═══════════════════════════════════════════════════════════╗
║  Referral & Credit System - API Test Suite               ║
║  Testing all endpoints and business logic                 ║
╚═══════════════════════════════════════════════════════════╝
${colors.reset}`);

  console.log(`${colors.yellow}Starting tests at ${new Date().toISOString()}${colors.reset}`);
  console.log(`${colors.yellow}Base URL: ${BASE_URL}${colors.reset}\n`);

  try {
    // Run all test suites
    await testHealthCheck();
    
    const { email, token, referralCode } = await testRegisterUser();
    const loginToken = await testLogin(email, 'password123');
    
    await testProtectedRoutes(loginToken);
    await testDashboard(loginToken);
    await testPurchaseValidation(loginToken);
    await testPurchaseHistory(loginToken);
    
    await testReferralSystem();
    await testMultipleReferrals();
    await testInvalidReferralCode();
    
    // Print summary
    console.log(`\n${colors.cyan}${'='.repeat(60)}${colors.reset}`);
    console.log(`${colors.cyan}TEST SUMMARY${colors.reset}`);
    console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}`);
    
    const passRate = ((testResults.passed / testResults.total) * 100).toFixed(2);
    
    console.log(`${colors.green}Passed: ${testResults.passed}${colors.reset}`);
    console.log(`${colors.red}Failed: ${testResults.failed}${colors.reset}`);
    console.log(`Total: ${testResults.total}`);
    console.log(`Pass Rate: ${passRate}%`);
    
    if (testResults.failed === 0) {
      console.log(`\n${colors.green}✓ ALL TESTS PASSED! 🎉${colors.reset}\n`);
    } else {
      console.log(`\n${colors.red}✗ Some tests failed. Please review the errors above.${colors.reset}\n`);
    }
    
  } catch (error) {
    console.error(`${colors.red}Fatal Error: ${error.message}${colors.reset}`);
    console.error(error.stack);
  }
}

// Check if fetch is available (Node.js 18+)
if (typeof fetch === 'undefined') {
  console.error(`${colors.red}Error: This script requires Node.js 18+ with native fetch support${colors.reset}`);
  console.error(`${colors.yellow}Or install node-fetch: npm install node-fetch${colors.reset}`);
  process.exit(1);
}

// Run the tests
runAllTests();