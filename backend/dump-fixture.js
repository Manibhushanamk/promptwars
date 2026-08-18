import fs from 'fs';
import { JAVA_TRAP_FIXTURE } from './src/cache.js';

fs.mkdirSync('../frontend/public/data', { recursive: true });
fs.writeFileSync('../frontend/public/data/demo-analysis.json', JSON.stringify(JAVA_TRAP_FIXTURE, null, 2));
console.log('demo-analysis.json created.');
