// Test script to verify the cours API fix
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testCoursAPI() {
    try {
        console.log('🧪 Testing Cours API Fix...\n');

        // Test 1: Without token (should return 401)
        console.log('Test 1: GET /api/cours without token');
        try {
            await axios.get(`${API_URL}/cours`);
            console.log('❌ FAILED: Should have returned 401');
        } catch (error: any) {
            if (error.response?.status === 401) {
                console.log('✅ PASSED: Returned 401 as expected');
                console.log('   Message:', error.response.data.message);
            } else {
                console.log('❌ FAILED: Unexpected error:', error.message);
            }
        }

        // Test 2: Login and get token
        console.log('\nTest 2: Login to get token');
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@example.com', // Replace with actual test credentials
            password: 'password123'
        });

        if (loginResponse.data.token) {
            console.log('✅ PASSED: Login successful');
            console.log('   User:', loginResponse.data.username);
            console.log('   Role:', loginResponse.data.role);
            console.log('   OrganizationId:', loginResponse.data.organizationId);

            const token = loginResponse.data.token;

            // Test 3: GET courses with token
            console.log('\nTest 3: GET /api/cours with token');
            const coursResponse = await axios.get(`${API_URL}/cours`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            console.log('✅ PASSED: Got courses successfully');
            console.log('   Number of courses:', coursResponse.data.data.length);
        } else {
            console.log('❌ FAILED: No token received');
        }

    } catch (error: any) {
        console.error('❌ Test failed with error:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', error.response.data);
        }
    }
}

testCoursAPI();
