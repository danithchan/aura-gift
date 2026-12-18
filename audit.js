const fs = require('fs');
const path = require('path');

const srcDir = path.join('frontend', 'src');
const enPath = path.join(srcDir, 'locales', 'en.json');
const kmPath = path.join(srcDir, 'locales', 'km.json');

const enJson = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const kmJson = JSON.parse(fs.readFileSync(kmPath, 'utf8'));

function getAllKeys(obj, prefix = '') {
    let keys = [];
    for (const k of Object.keys(obj)) {
        const fullKey = prefix ? `${prefix}.${k}` : k;
        if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
            keys = keys.concat(getAllKeys(obj[k], fullKey));
        } else {
            keys.push(fullKey);
        }
    }
    return keys;
}

const enKeys = new Set(getAllKeys(enJson));
const kmKeys = new Set(getAllKeys(kmJson));

console.log("=== STEP 1: KEY COMPARISON ===");
const onlyEn = [...enKeys].filter(k => !kmKeys.has(k));
const onlyKm = [...kmKeys].filter(k => !enKeys.has(k));
console.log("Only in en.json:", onlyEn);
console.log("Only in km.json:", onlyKm);

// Find all ts/tsx files
function getFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat && stat.isDirectory()) {
            results = results.concat(getFiles(filePath));
        } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
            results.push(filePath);
        }
    });
    return results;
}

const allFiles = getFiles(srcDir);
const skippedFiles = new Set([
    path.normalize('frontend/src/components/ProductCard.tsx'),
    path.normalize('frontend/src/components/PaginationControls.tsx'),
    path.normalize('frontend/src/components/admin/AdminSidebar.tsx'),
    path.normalize('frontend/src/components/admin/AdminHeader.tsx'),
    path.normalize('frontend/src/pages/MyOrders.tsx'),
    path.normalize('frontend/src/pages/Promotions.tsx'),
    path.normalize('frontend/src/pages/OrderDetails.tsx')
]);

console.log("\n=== STEP 2: t() KEYS NOT IN JSON ===");
const usedKeys = new Set();
const fileKeyUsage = {};

allFiles.forEach(file => {
    if (skippedFiles.has(path.normalize(file))) return;
    const content = fs.readFileSync(file, 'utf8');
    const regex = /\bt\s*\(\s*['"`]([^'"`]+)['"`]/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
        const k = match[1];
        usedKeys.add(k);
        if (!enKeys.has(k) || !kmKeys.has(k)) {
            console.log(`Missing key used in ${file}: ${k}`);
        }
    }
});

console.log("\n=== STEP 4: BACKEND ERROR MESSAGES ===");
const backendErrorFiles = [];
allFiles.forEach(file => {
    if (skippedFiles.has(path.normalize(file))) return;
    const content = fs.readFileSync(file, 'utf8');
    if (content.includes('error.response.data.message') || content.includes('err.response.data.message') || content.includes('getApiErrorMessage') || content.includes('response?.data?.message')) {
        backendErrorFiles.push(file);
    }
});
console.log(backendErrorFiles);
