// using native fetch


const BASE_URL = 'http://localhost:5000/api';

async function verify() {
    try {
        console.log('1. Attempting Login...');
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@durgaeyewear.com',
                password: 'admin123'
            })
        });

        const loginData = await loginRes.json();
        console.log('Login Status:', loginRes.status);

        if (!loginRes.ok) {
            console.error('Login Failed:', loginData);
            return;
        }

        console.log('Login Success. Token received.');
        const token = loginData.token;

        console.log('\n2. Verifying Token & Role...');
        const verifyRes = await fetch(`${BASE_URL}/auth/verify`, {
            headers: { 'x-auth-token': token }
        });
        const verifyData = await verifyRes.json();
        console.log('Verify Status:', verifyRes.status);
        console.log('User Role:', verifyData.role);

        console.log('\n3. Fetching Admin Orders...');
        const ordersRes = await fetch(`${BASE_URL}/admin/orders`, {
            headers: { 'x-auth-token': token }
        });

        console.log('Orders Status:', ordersRes.status);
        if (!ordersRes.ok) {
            const ordersData = await ordersRes.json();
            console.log('Orders Error:', ordersData);
        } else {
            console.log('Orders Fetch Success');
        }

    } catch (error) {
        console.error('Script Error:', error);
    }
}

verify();
