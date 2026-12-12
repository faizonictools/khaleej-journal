// Initial runtime demo data for PostgreSQL (views, admin inbox user, subscribers, inquiries).
// All editorial content (articles, categories, authors, pages, site settings) is stored in
// `src/content/**` and managed via Keystatic CMS at `/keystatic`.

export const seedPostViews: Record<string, number> = {
  "uae-golden-visa-guide-2026": 4820,
  "free-zone-company-setup-guide": 3610,
  "uae-stock-market-dfm-adx-explained": 2940,
  "corporate-tax-small-business-relief": 3180,
  "dubai-off-plan-property-guide": 4150,
  "vat-quarterly-return-checklist": 2670,
  "negotiating-salary-uae-scripts": 3890,
  "ai-ecosystem-abu-dhabi-2026": 2410,
  "budget-expat-dubai-aed-15000": 5230,
  "top-weekend-escapes-from-dubai": 6140,
  "ramadan-in-the-uae-guide": 3420,
  "sharjah-weekend-art-heritage-food": 2780,
  "emirates-id-renewal-explained": 4590,
  "dubai-metro-nol-card-guide": 3310,
  "salary-slip-and-wps-explained": 2860,
  "sustainable-living-in-the-emirates": 1980,
};

export const seedAdmins = [
  { name: "Editorial Admin", email: "admin@khaleejjournal.ae", password: "Admin@2026", role: "admin" },
];

export const seedSubscribers = [
  { name: "Fatima Al Zaabi", email: "fatima@example.ae" },
  { name: "Rahul Menon", email: "rahul@example.ae" },
  { name: "Emily Carter", email: "emily@example.ae" },
  { name: "Yousef Khalil", email: "yousef@example.ae" },
  { name: "Nadia Hassan", email: "nadia@example.ae" },
  { name: "Tariq Al Suwaidi", email: "tariq@example.ae" },
];

export const seedInquiries = [
  {
    name: "Mariam Al Nuaimi",
    email: "mariam@example.ae",
    type: "editorial",
    subject: "Suggestion for a Sharjah schools guide",
    message:
      "Thank you for the helpful UAE guides. Would love to read an updated comparison of British and IB schools in Sharjah and Ajman for relocating families.",
    status: "new",
    daysAgo: 2,
  },
  {
    name: "Daniel Brooks",
    email: "daniel@example.ae",
    type: "guest-post",
    subject: "Contributor pitch: remote work visas in the Gulf",
    message:
      "I am a Dubai-based HR consultant and would be happy to contribute an informational article explaining remote work permits and employer-of-record rules.",
    status: "new",
    daysAgo: 5,
  },
  {
    name: "Hessa Al Qasimi",
    email: "hessa@example.ae",
    type: "general",
    subject: "Question about Emirates ID renewal timing",
    message:
      "Great article on Emirates ID renewals. Can a resident start the renewal process while travelling outside the UAE?",
    status: "read",
    daysAgo: 9,
  },
];
