
const { test } = require('node:test');
const assert = require('node:assert/strict');

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

const SUBDOMAIN = process.env.TEST_SUBDOMAIN;
const EMAIL = process.env.TEST_EMAIL;
const PASSWORD = process.env.TEST_PASSWORD;

const AGENT_EMAIL = process.env.TEST_AGENT_EMAIL;
const AGENT_PASSWORD = process.env.TEST_AGENT_PASSWORD;

const CUSTOMER_EMAIL = process.env.TEST_CUSTOMER_EMAIL;
const CUSTOMER_PASSWORD = process.env.TEST_CUSTOMER_PASSWORD;

const BETA_PASSWORD = process.env.TEST_BETA_PASSWORD;

const AGENT_ID = '6b199e6b960dacc862a7bb96';

async function login(subdomain, email, password) {
    const response = await fetch(`${BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subdomain, email, password })
    });

    const body = await response.json();

    assert.equal(response.status, 200, `Login failed for ${email}`);
    assert.equal(body.success, true);

    return body.data.accessToken;
}

test('DeskFlow API integration and security tests', async (t) => {
    let token;
    let agentToken;
    let customerToken;
    let betaToken;
    let ticketId;

    await t.test('Health endpoint should return 200', async () => {
        const response = await fetch(`${BASE_URL}/health/live`);
        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(body.success, true);
    });

    await t.test('Admin should log in successfully', async () => {
        assert.ok(SUBDOMAIN && EMAIL && PASSWORD,
            'Set TEST_SUBDOMAIN, TEST_EMAIL and TEST_PASSWORD');

        token = await login(SUBDOMAIN, EMAIL, PASSWORD);
        assert.ok(token);
    });

    await t.test('Unauthenticated ticket request should be rejected', async () => {
        const response = await fetch(`${BASE_URL}/api/v1/tickets`);
        assert.equal(response.status, 401);
    });

    await t.test('Invalid ticket data should be rejected', async () => {
        const response = await fetch(`${BASE_URL}/api/v1/tickets`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                title: 'AB',
                description: 'Short'
            })
        });

        assert.equal(response.status, 400);
    });

    await t.test('Admin should create a ticket', async () => {
        const response = await fetch(`${BASE_URL}/api/v1/tickets`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                title: `Automated Test Ticket ${Date.now()}`,
                description: 'This ticket was created by the automated API test suite.',
                category: 'Testing',
                priority: 'medium'
            })
        });

        const body = await response.json();

        assert.equal(response.status, 201);
        assert.equal(body.success, true);

        ticketId = body.data._id;
        assert.ok(ticketId);
    });

    await t.test('Admin should retrieve the created ticket', async () => {
        const response = await fetch(`${BASE_URL}/api/v1/tickets/${ticketId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(body.success, true);
    });

    await t.test('Admin should retrieve the ticket list', async () => {
        const response = await fetch(`${BASE_URL}/api/v1/tickets`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(body.success, true);
    });

    await t.test('Agent should log in successfully', async (t) => {
        if (!AGENT_EMAIL || !AGENT_PASSWORD) {
            return t.skip('Agent credentials not provided');
        }

        agentToken = await login(SUBDOMAIN, AGENT_EMAIL, AGENT_PASSWORD);
    });

    await t.test('Agent should update ticket status', async (t) => {
        if (!agentToken) return t.skip('Agent login skipped');

        const response = await fetch(`${BASE_URL}/api/v1/tickets/${ticketId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${agentToken}`
            },
            body: JSON.stringify({ status: 'in_progress' })
        });

        assert.equal(response.status, 200);
    });

    await t.test('Agent should not be allowed to assign tickets', async (t) => {
        if (!agentToken) return t.skip('Agent login skipped');

        const response = await fetch(`${BASE_URL}/api/v1/tickets/${ticketId}/assign`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${agentToken}`
            },
            body: JSON.stringify({ assignedTo: AGENT_ID })
        });

        assert.equal(response.status, 403);
    });

    await t.test('Customer should log in successfully', async (t) => {
        if (!CUSTOMER_EMAIL || !CUSTOMER_PASSWORD) {
            return t.skip('Customer credentials not provided');
        }

        customerToken = await login(SUBDOMAIN, CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    });

    await t.test('Customer should not update another user ticket', async (t) => {
        if (!customerToken) return t.skip('Customer login skipped');

        const response = await fetch(`${BASE_URL}/api/v1/tickets/${ticketId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${customerToken}`
            },
            body: JSON.stringify({ status: 'resolved' })
        });

        assert.equal(response.status, 403);
    });

    await t.test('Customer should be allowed to create a ticket', async (t) => {
        if (!customerToken) return t.skip('Customer login skipped');

        const response = await fetch(`${BASE_URL}/api/v1/tickets`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${customerToken}`
            },
            body: JSON.stringify({
                title: `Customer Test Ticket ${Date.now()}`,
                description: 'This ticket was created by the automated customer test.',
                category: 'Support',
                priority: 'low'
            })
        });

        assert.equal(response.status, 201);
    });

    await t.test('Company B should log in successfully', async (t) => {
        if (!BETA_PASSWORD) {
            return t.skip('Set TEST_BETA_PASSWORD to test tenant isolation');
        }

        betaToken = await login('beta', 'admin@beta.com', BETA_PASSWORD);
    });

    await t.test('Company B should not access Company A ticket', async (t) => {
        if (!betaToken) return t.skip('Company B login skipped');

        const response = await fetch(`${BASE_URL}/api/v1/tickets/${ticketId}`, {
            headers: { Authorization: `Bearer ${betaToken}` }
        });

        assert.equal(response.status, 404);
    });
});
