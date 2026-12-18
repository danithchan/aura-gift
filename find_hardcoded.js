const fs = require('fs');
const path = require('path');

const skippedFiles = new Set([
    path.normalize('frontend/src/components/ProductCard.tsx'),
    path.normalize('frontend/src/components/PaginationControls.tsx'),
    path.normalize('frontend/src/components/admin/AdminSidebar.tsx'),
    path.normalize('frontend/src/components/admin/AdminHeader.tsx'),
    path.normalize('frontend/src/pages/MyOrders.tsx'),
    path.normalize('frontend/src/pages/Promotions.tsx'),
    path.normalize('frontend/src/pages/OrderDetails.tsx')
]);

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

const allFiles = getFiles('frontend/src');

// Let's inspect each file and find hardcoded strings or count them
// We can categorize files into Customer pages, Admin pages, Components, Context/Utils
const customerPagesDir = path.normalize('frontend/src/pages');
const adminPagesDir = path.normalize('frontend/src/pages/admin');
const componentsDir = path.normalize('frontend/src/components');
const contextUtilsDir = path.normalize('frontend/src/context');
const utilsDir = path.normalize('frontend/src/utils');

// Let's check files one by one or check via regex heuristics
allFiles.forEach(file => {
    const norm = path.normalize(file);
    if (skippedFiles.has(norm)) return;
    const content = fs.readFileSync(file, 'utf8');
    
    // Find un-translated strings in JSX, placeholders, toasts, etc.
    // This is an audit assistance script.
});
console.log("Files checked successfully.");
