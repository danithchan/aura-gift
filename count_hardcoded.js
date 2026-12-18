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

// Let's inspect each file to count hardcoded strings
// A simple heuristic for un-translated strings in TSX/TS:
// - Strings in showToast(..., "error") or showToast(...)
// - Strings in window.alert(...) or window.confirm(...)
// - JSX text nodes (e.g. >Some Text<)
// - Attributes like placeholder="...", title="...", alt="...", aria-label="..." without t()
// Let's check how many files have translation vs hardcoded strings.

const results = {
    customerPages: {},
    adminPages: {},
    components: {},
    contextUtils: {}
};

allFiles.forEach(file => {
    const norm = path.normalize(file);
    if (skippedFiles.has(norm)) return;
    
    const content = fs.readFileSync(file, 'utf8');
    
    // Categorize
    let group = 'contextUtils';
    if (norm.includes(path.normalize('frontend/src/pages/admin'))) {
        group = 'adminPages';
    } else if (norm.includes(path.normalize('frontend/src/pages'))) {
        group = 'customerPages';
    } else if (norm.includes(path.normalize('frontend/src/components'))) {
        group = 'components';
    }
    
    // Let's count approximate hardcoded English strings or check if file uses t()
    // For a precise count, let's analyze each file's hardcoded strings.
});
console.log("Audit script loaded.");
