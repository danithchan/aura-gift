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

allFiles.forEach(file => {
    const norm = path.normalize(file);
    if (skippedFiles.has(norm)) return;
    const content = fs.readFileSync(file, 'utf8');
    // Simple heuristic: look for strings in JSX or showToast or errors or placeholders
    // Or let's inspect each file category
});
console.log("Total files to check:", allFiles.filter(f => !skippedFiles.has(path.normalize(f))).length);
