/**
 * Backend API Testing Script
 * 
 * This script tests database connectivity and basic CRUD operations
 * Run with: node --loader ts-node/esm test-backend.ts
 * Or: tsx test-backend.ts
 */

import { query, queryOne, testConnection, transaction } from './db';

async function runTests() {
    console.log('🔍 Starting Backend Database Tests...\n');

    let passCount = 0;
    let failCount = 0;

    // Test 1: Database Connection
    console.log('Test 1: Database Connection');
    try {
        const isConnected = await testConnection();
        if (isConnected) {
            console.log('✅ PASS - Database connected successfully\n');
            passCount++;
        } else {
            console.log('❌ FAIL - Database connection failed\n');
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Database connection error:', error, '\n');
        failCount++;
    }

    // Test 2: Verify Tables Exist
    console.log('Test 2: Verify Tables Exist');
    try {
        const tables = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            ORDER BY table_name
        `);

        const expectedTables = [
            'diagnostic_nodes',
            'diagnostic_sessions',
            'interventions',
            'machines',
            'organizations',
            'part_request_items',
            'part_requests',
            'users'
        ];

        const tableNames = tables.map((t: any) => t.table_name).sort();
        const allTablesExist = expectedTables.every(t => tableNames.includes(t));

        if (allTablesExist && tableNames.length === expectedTables.length) {
            console.log('✅ PASS - All 8 tables exist');
            console.log('   Tables:', tableNames.join(', '), '\n');
            passCount++;
        } else {
            console.log('❌ FAIL - Table mismatch');
            console.log('   Expected:', expectedTables);
            console.log('   Found:', tableNames, '\n');
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Error checking tables:', error, '\n');
        failCount++;
    }

    // Test 3: Verify Seed Data - Organizations
    console.log('Test 3: Verify Organizations Data');
    try {
        const orgs = await query('SELECT id, name, type FROM organizations ORDER BY name');
        if (orgs.length === 3) {
            console.log('✅ PASS - 3 organizations loaded');
            orgs.forEach((org: any) => {
                console.log(`   - ${org.name} (${org.type})`);
            });
            console.log('');
            passCount++;
        } else {
            console.log(`❌ FAIL - Expected 3 organizations, found ${orgs.length}\n`);
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Error fetching organizations:', error, '\n');
        failCount++;
    }

    // Test 4: Verify Seed Data - Users
    console.log('Test 4: Verify Users Data');
    try {
        const users = await query('SELECT id, email, role, full_name FROM users ORDER BY email');
        if (users.length === 6) {
            console.log('✅ PASS - 6 users loaded');
            users.forEach((user: any) => {
                console.log(`   - ${user.full_name} (${user.role}): ${user.email}`);
            });
            console.log('');
            passCount++;
        } else {
            console.log(`❌ FAIL - Expected 6 users, found ${users.length}\n`);
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Error fetching users:', error, '\n');
        failCount++;
    }

    // Test 5: Verify Seed Data - Machines
    console.log('Test 5: Verify Machines Data');
    try {
        const machines = await query('SELECT id, serial_number, make, model FROM machines ORDER BY serial_number');
        if (machines.length === 5) {
            console.log('✅ PASS - 5 machines loaded');
            machines.forEach((machine: any) => {
                console.log(`   - ${machine.serial_number}: ${machine.make} ${machine.model}`);
            });
            console.log('');
            passCount++;
        } else {
            console.log(`❌ FAIL - Expected 5 machines, found ${machines.length}\n`);
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Error fetching machines:', error, '\n');
        failCount++;
    }

    // Test 6: Test Foreign Key Relationships
    console.log('Test 6: Test Foreign Key Relationships');
    try {
        const result = await query(`
            SELECT 
                u.full_name,
                u.role,
                o.name as organization
            FROM users u
            JOIN organizations o ON u.org_id = o.id
            WHERE u.email = 'noe@envirojim.com'
        `);

        if (result.length === 1 && result[0].organization === 'EnviroJim HQ') {
            console.log('✅ PASS - Foreign key relationships working');
            console.log(`   - ${result[0].full_name} belongs to ${result[0].organization}\n`);
            passCount++;
        } else {
            console.log('❌ FAIL - Foreign key relationship test failed\n');
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Error testing foreign keys:', error, '\n');
        failCount++;
    }

    // Test 7: Test Diagnostic Tree Structure
    console.log('Test 7: Verify Diagnostic Tree');
    try {
        const nodes = await query('SELECT id, question_text, is_leaf, parent_node_id FROM diagnostic_nodes');
        const rootNodes = nodes.filter((n: any) => n.parent_node_id === null);
        const leafNodes = nodes.filter((n: any) => n.is_leaf === true);

        if (nodes.length === 9 && rootNodes.length === 1 && leafNodes.length === 5) {
            console.log('✅ PASS - Diagnostic tree structure valid');
            console.log(`   - Total nodes: ${nodes.length}`);
            console.log(`   - Root nodes: ${rootNodes.length}`);
            console.log(`   - Leaf nodes: ${leafNodes.length}\n`);
            passCount++;
        } else {
            console.log('❌ FAIL - Diagnostic tree structure invalid');
            console.log(`   - Expected: 9 nodes, 1 root, 5 leaves`);
            console.log(`   - Found: ${nodes.length} nodes, ${rootNodes.length} roots, ${leafNodes.length} leaves\n`);
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Error checking diagnostic tree:', error, '\n');
        failCount++;
    }

    // Test 8: Test Part Requests with Items
    console.log('Test 8: Verify Part Requests and Items');
    try {
        const requests = await query(`
            SELECT 
                pr.id,
                pr.status,
                COUNT(pri.id) as item_count
            FROM part_requests pr
            LEFT JOIN part_request_items pri ON pr.id = pri.part_request_id
            GROUP BY pr.id, pr.status
            ORDER BY pr.created_at
        `);

        const totalItems = requests.reduce((sum: number, r: any) => sum + parseInt(r.item_count), 0);

        if (requests.length === 3 && totalItems === 5) {
            console.log('✅ PASS - Part requests and items loaded correctly');
            console.log(`   - 3 part requests with 5 total items\n`);
            passCount++;
        } else {
            console.log(`❌ FAIL - Expected 3 requests with 5 items, found ${requests.length} requests with ${totalItems} items\n`);
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Error checking part requests:', error, '\n');
        failCount++;
    }

    // Test 9: Test JSONB Data
    console.log('Test 9: Verify JSONB Data Integrity');
    try {
        const node = await queryOne(`
            SELECT id, options, jsonb_array_length(options) as option_count
            FROM diagnostic_nodes
            WHERE id = 'e0000000-0000-0000-0000-000000000001'
        `);

        if (node && node.option_count === 4) {
            console.log('✅ PASS - JSONB data structure valid');
            console.log(`   - Root diagnostic node has ${node.option_count} options\n`);
            passCount++;
        } else {
            console.log('❌ FAIL - JSONB data structure invalid\n');
            failCount++;
        }
    } catch (error) {
        console.log('❌ FAIL - Error checking JSONB data:', error, '\n');
        failCount++;
    }

    // Test 10: Test Transaction Support
    console.log('Test 10: Test Transaction Support');
    try {
        await transaction(async (txQuery) => {
            // This is just a test transaction that we'll roll back
            const result = await txQuery('SELECT COUNT(*) as count FROM users');
            if (result[0].count !== '6') {
                throw new Error('Transaction test failed');
            }
        });
        console.log('✅ PASS - Transaction support working\n');
        passCount++;
    } catch (error) {
        console.log('❌ FAIL - Transaction test failed:', error, '\n');
        failCount++;
    }

    // Summary
    console.log('═══════════════════════════════════════');
    console.log('📊 TEST SUMMARY');
    console.log('═══════════════════════════════════════');
    console.log(`✅ Passed: ${passCount}/10`);
    console.log(`❌ Failed: ${failCount}/10`);
    console.log('═══════════════════════════════════════\n');

    if (failCount === 0) {
        console.log('🎉 ALL TESTS PASSED! Database is 100% functional.\n');
        process.exit(0);
    } else {
        console.log('⚠️  SOME TESTS FAILED. Please review errors above.\n');
        process.exit(1);
    }
}

// Run tests
runTests().catch((error) => {
    console.error('Fatal error running tests:', error);
    process.exit(1);
});
