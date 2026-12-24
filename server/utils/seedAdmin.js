require('dotenv').config();
const bcrypt = require('bcrypt');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');

async function ensureAdminSeeded() {
  const name = process.env.ADMIN_NAME || 'Krikbuzz Admin';
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    console.log('[Seed] ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping automatic admin seed.');
    return null;
  }

  const existingByEmail = await User.findOne({ email });
  if (existingByEmail) {
    if (existingByEmail.role !== 'admin') {
      existingByEmail.role = 'admin';
      await existingByEmail.save();
      console.log(`[Seed] Promoted existing user to admin: ${email}`);
    }
    return existingByEmail;
  }

  const existingAdmin = await User.findOne({ role: 'admin' });
  if (existingAdmin) {
    return existingAdmin;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await User.create({
    name,
    email,
    passwordHash,
    role: 'admin',
  });
  console.log(`[Seed] Initial admin account created: ${email}`);
  return admin;
}

if (require.main === module) {
  connectDB()
    .then(() => ensureAdminSeeded())
    .then(() => disconnectDB())
    .catch((err) => {
      console.error('[Seed] Failed:', err.message);
      process.exit(1);
    });
}

module.exports = { ensureAdminSeeded };
