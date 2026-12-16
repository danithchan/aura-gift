const CATEGORY_TRANSLATIONS: Record<string, string> = {
  "Jewelry & Accessories": "គ្រឿងអលង្ការ និងគ្រឿងលម្អ",
  "Gifts for Him": "អំណោយសម្រាប់បុរស",
  "Gifts for Her": "អំណោយសម្រាប់ស្ត្រី",
  "Holiday Gift": "អំណោយថ្ងៃបុណ្យ",
  "Holiday Gifts": "អំណោយថ្ងៃបុណ្យ",
  "Personalized Gifts": "អំណោយផ្ទាល់ខ្លួន",
  "Anniversary Gifts": "អំណោយខួប",
  "Birthday Gifts": "អំណោយថ្ងៃកំណើត",
};

export const translateCategory = (name: string, isKm: boolean) =>
  isKm ? CATEGORY_TRANSLATIONS[name] || name : name;