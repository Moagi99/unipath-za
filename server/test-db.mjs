import 'dotenv/config';
import { query } from './db.js';
try {
  const r = await query('SELECT 1 as ok');
  console.log('SUCCESS:', r.rows);
} catch(e) {
  console.log('FAILED:', e.message, '| CODE:', e.code);
}
process.exit(0);
