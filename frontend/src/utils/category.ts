const CATEGORY_TRANSLATIONS: Record<string, string> = {
  "Jewelry & Accessories": "គ្រឿងអលង្ការ និងគ្រឿងលម្អ",
  "Gifts for Him": "កាដូសម្រាប់បុរស",
  "Gifts for Her": "កាដូសម្រាប់ស្ត្រី",
  "Holiday Gift": "កាដូថ្ងៃបុណ្យផ្សេងៗ",
  "Holiday Gifts": "កាដូថ្ងៃបុណ្យផ្សេងៗ",
  "Personalized Gifts": "កាដូផ្ទាល់ខ្លួន",
  "Anniversary Gifts": "កាដូខួបនៃក្ដីស្រឡាញ់",
  "Birthday Gifts": "កាដូថ្ងៃកំណើត",
};

export const translateCategory = (name: string, isKm: boolean) =>
  isKm ? CATEGORY_TRANSLATIONS[name] || name : name;