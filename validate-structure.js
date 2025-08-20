const fs = require('fs');
const path = require('path');

console.log('🔍 Validating Task Assignment Tool Structure...\n');

// Check if files exist
const filesToCheck = [
  // Backend files
  'server/package.json',
  'server/index.js',
  'server/.env',
  'server/config/database.js',
  'server/models/User.js',
  'server/models/Task.js', 
  'server/models/Team.js',
  'server/routes/auth.js',
  'server/routes/tasks.js',
  'server/routes/teams.js',
  'server/middleware/auth.js',
  'server/middleware/errorHandler.js',
  
  // Frontend files
  'client/package.json',
  'client/src/App.tsx',
  'client/src/main.tsx',
  'client/src/index.css',
  'client/src/types/index.ts',
  'client/src/lib/api.ts',
  'client/src/lib/queryClient.ts',
  'client/src/store/authStore.ts',
  'client/src/hooks/useTasks.ts',
  'client/src/hooks/useTeams.ts',
  'client/src/components/ProtectedRoute.tsx',
  'client/src/components/TaskForm.tsx',
  'client/src/components/TaskList.tsx',
  'client/src/components/TeamManagement.tsx',
  'client/src/pages/Login.tsx',
  'client/src/pages/Register.tsx',
  'client/src/pages/Dashboard.tsx',
  'client/src/pages/Tasks.tsx',
  'client/src/pages/Teams.tsx',
  
  // Root files
  'package.json',
  'README.md'
];

let missingFiles = [];
let existingFiles = [];

filesToCheck.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    existingFiles.push(file);
    console.log(`✅ ${file}`);
  } else {
    missingFiles.push(file);
    console.log(`❌ ${file} - MISSING`);
  }
});

console.log(`\n📊 Structure Validation Summary:`);
console.log(`✅ Files Present: ${existingFiles.length}/${filesToCheck.length}`);
console.log(`❌ Missing Files: ${missingFiles.length}`);

if (missingFiles.length > 0) {
  console.log('\n❌ Missing Files:');
  missingFiles.forEach(file => console.log(`  - ${file}`));
} else {
  console.log('\n🎉 All required files are present!');
}

// Check package.json contents
console.log('\n🔍 Checking package.json files...');

try {
  const rootPkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  console.log(`✅ Root package.json: ${rootPkg.name}`);
  
  const serverPkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'server/package.json'), 'utf8'));
  console.log(`✅ Server package.json: ${serverPkg.name} (type: ${serverPkg.type})`);
  
  const clientPkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'client/package.json'), 'utf8'));
  console.log(`✅ Client package.json: ${clientPkg.name}`);
} catch (error) {
  console.log(`❌ Error reading package.json: ${error.message}`);
}

// Check environment files
console.log('\n🔍 Checking environment configuration...');

try {
  const serverEnv = fs.readFileSync(path.join(__dirname, 'server/.env'), 'utf8');
  if (serverEnv.includes('MONGODB_URI') && serverEnv.includes('JWT_SECRET')) {
    console.log('✅ Server .env file configured correctly');
  } else {
    console.log('❌ Server .env file missing required variables');
  }
  
  const clientEnv = fs.readFileSync(path.join(__dirname, 'client/.env'), 'utf8');
  if (clientEnv.includes('VITE_API_URL')) {
    console.log('✅ Client .env file configured correctly');
  } else {
    console.log('❌ Client .env file missing VITE_API_URL');
  }
} catch (error) {
  console.log(`❌ Error reading .env files: ${error.message}`);
}

console.log('\n🚀 Structure validation complete!');

if (missingFiles.length === 0) {
  console.log('\n✨ Your Task Assignment Tool structure is complete and ready for testing!');
  console.log('\n📋 To test the application:');
  console.log('1. Terminal 1: cd server && npm run dev');
  console.log('2. Terminal 2: cd client && npm run dev');
  console.log('3. Visit: http://localhost:5173');
} else {
  console.log(`\n⚠️  ${missingFiles.length} files are missing. Please check the structure.`);
}
