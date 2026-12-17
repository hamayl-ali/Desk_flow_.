const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const readline = require('readline');

const User = require('../src/models/User');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function ask(question) {
    return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
    try {
        const password = await ask('Enter new admin password: ');
        const confirm = await ask('Confirm new admin password: ');

        if (password.length < 8 || password !== confirm) {
            throw new Error('Passwords must match and contain at least 8 characters.');
        }

        await mongoose.connect(process.env.MONGO_URI);

        const admin = await User.findOne({
            email: 'admin@acme.com',
            role: 'admin'
        });

        if (!admin) {
            throw new Error('Admin account not found.');
        }

        admin.password = await bcrypt.hash(password, 12);
        await admin.save();

        console.log('Admin password successfully reset.');
    } catch (error) {
        console.error('Reset failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        rl.close();
    }
}

main();
