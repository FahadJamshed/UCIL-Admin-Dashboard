// Demo seed data for the UCIL Ustaad admin portal.
// Aligned with the UCIL Ustaad mobile app (see the app's technical audit): every collection maps to an app feature,
// and names, statuses, code formats, rank tiers, badges, missions, campaigns, products and rules match the app.

export const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Gujranwala', 'Peshawar', 'Quetta', 'Sialkot', 'Hyderabad', 'Bahawalpur'];
export const SPECIALIZATIONS = ['House Wiring', 'Commercial Wiring', 'Industrial', 'Solar Installation', 'AC & Appliances', 'General Electrician'];

const prefs = { redemptions: true, payments: true };

export const electricians = [
  { id: 'U-10482', name: 'Muhammad Ahsan', phone: '03008124410', city: 'Lahore', area: 'Johar Town', experience: 9, specialization: 'House Wiring', referralCode: 'USTAAD-A482', referredBy: '', rank: 'Platinum Ustaad', xp: 3240, balance: 2250, pending: 0, lifetime: 18400, verifiedScans: 148, status: 'Active', cnic: '35202-1234567-1', cnicStatus: 'Verified', joined: 'Apr 12, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10479', name: 'Bilal Ahmed', phone: '03216670932', city: 'Karachi', area: 'Gulshan-e-Iqbal', experience: 6, specialization: 'Commercial Wiring', referralCode: 'USTAAD-B479', referredBy: 'U-10482', rank: 'Gold Ustaad', xp: 1820, balance: 620, pending: 0, lifetime: 9650, verifiedScans: 84, status: 'Active', cnic: '', cnicStatus: 'Not submitted', joined: 'Apr 10, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10473', name: 'Usman Tariq', phone: '03331057812', city: 'Islamabad', area: 'G-11', experience: 14, specialization: 'Solar Installation', referralCode: 'USTAAD-U473', referredBy: '', rank: 'Elite Ustaad', xp: 5920, balance: 900, pending: 0, lifetime: 31300, verifiedScans: 236, status: 'Active', cnic: '61101-3456789-5', cnicStatus: 'Verified', joined: 'Apr 08, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: 10, leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10468', name: 'Hassan Raza', phone: '03019240184', city: 'Faisalabad', area: 'D Ground', experience: 3, specialization: 'House Wiring', referralCode: 'USTAAD-H468', referredBy: 'U-10473', rank: 'Bronze Ustaad', xp: 460, balance: 1860, pending: 0, lifetime: 4900, verifiedScans: 31, status: 'Active', cnic: '', cnicStatus: 'Not submitted', joined: 'Apr 05, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: false, notificationPrefs: { redemptions: true, payments: false } },
  { id: 'U-10455', name: 'Kamran Iqbal', phone: '03452086651', city: 'Multan', area: 'Bosan Road', experience: 7, specialization: 'General Electrician', referralCode: 'USTAAD-K455', referredBy: 'U-10468', rank: 'Silver Ustaad', xp: 1210, balance: 5350, pending: 0, lifetime: 8200, verifiedScans: 72, status: 'Blocked', statusNote: 'Repeated duplicate and suspicious scans', cnic: '', cnicStatus: 'Not submitted', joined: 'Mar 28, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: true, notificationPrefs: prefs },
  { id: 'U-10441', name: 'Saqib Hussain', phone: '03127059821', city: 'Rawalpindi', area: 'Saddar', experience: 11, specialization: 'Industrial', referralCode: 'USTAAD-S441', referredBy: '', rank: 'Gold Ustaad', xp: 2640, balance: 2890, pending: 120, lifetime: 16100, verifiedScans: 121, status: 'Active', cnic: '37405-6789012-1', cnicStatus: 'Pending', joined: 'Mar 21, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10432', name: 'Naveed Akhtar', phone: '03225104477', city: 'Gujranwala', area: 'Satellite Town', experience: 2, specialization: 'House Wiring', referralCode: 'USTAAD-N432', referredBy: '', rank: 'Starter Ustaad', xp: 180, balance: 420, pending: 0, lifetime: 650, verifiedScans: 6, status: 'Active', cnic: '', cnicStatus: 'Not submitted', joined: 'Mar 18, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10418', name: 'Imran Shah', phone: '03348122850', city: 'Peshawar', area: 'Hayatabad', experience: 8, specialization: 'AC & Appliances', referralCode: 'USTAAD-I418', referredBy: '', rank: 'Silver Ustaad', xp: 980, balance: 3410, pending: 0, lifetime: 7900, verifiedScans: 58, status: 'Inactive', statusNote: 'Deactivated on request', cnic: '', cnicStatus: 'Not submitted', joined: 'Mar 13, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10399', name: 'Farhan Ali', phone: '03007012289', city: 'Lahore', area: 'Model Town', experience: 10, specialization: 'Solar Installation', referralCode: 'USTAAD-F399', referredBy: '', rank: 'Gold Ustaad', xp: 2310, balance: 8240, pending: 0, lifetime: 14800, verifiedScans: 109, status: 'Active', cnic: '35202-9012345-7', cnicStatus: 'Verified', joined: 'Mar 02, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: 8, leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10385', name: 'Zeeshan Malik', phone: '03216030924', city: 'Karachi', area: 'North Nazimabad', experience: 4, specialization: 'House Wiring', referralCode: 'USTAAD-Z385', referredBy: 'U-10399', rank: 'Bronze Ustaad', xp: 610, balance: 1670, pending: 0, lifetime: 3400, verifiedScans: 26, status: 'Active', cnic: '', cnicStatus: 'Not submitted', joined: 'Feb 26, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10501', name: 'Asad Mehmood', phone: '03021187743', city: 'Lahore', area: 'Shadman', experience: 1, specialization: 'General Electrician', referralCode: 'USTAAD-A501', referredBy: 'U-10479', rank: 'Starter Ustaad', xp: 0, balance: 0, pending: 0, lifetime: 0, verifiedScans: 0, status: 'Active', cnic: '', cnicStatus: 'Not submitted', joined: 'Nov 29, 2026', failedAttempts: 0, lockedUntil: '', maxDiscount: '', leaderboardHidden: false, notificationPrefs: prefs },
  { id: 'U-10502', name: 'Waqas Javed', phone: '03156402291', city: 'Islamabad', area: 'I-8', experience: 5, specialization: 'Commercial Wiring', referralCode: 'USTAAD-W502', referredBy: 'U-10441', rank: 'Starter Ustaad', xp: 0, balance: 0, pending: 0, lifetime: 0, verifiedScans: 0, status: 'Active', cnic: '', cnicStatus: 'Not submitted', joined: 'Nov 30, 2026', failedAttempts: 5, lockedUntil: 'Nov 30, 2026 11:05', maxDiscount: '', leaderboardHidden: false, notificationPrefs: prefs },
];

export const deleteRequests = [
  { id: 'DEL-01', electricianId: 'U-10479', date: 'Nov 24, 2026', reason: 'Switching to another platform', status: 'Pending', note: '' },
  { id: 'DEL-02', electricianId: 'U-10432', date: 'Nov 22, 2026', reason: 'Privacy request', status: 'Pending', note: '' },
  { id: 'DEL-03', electricianId: 'U-10418', date: 'Nov 15, 2026', reason: 'Account cleanup', status: 'Approved', note: 'Wallet settled before closure' },
];

// Product categories shown as pills in the app's Products tab. "Armoured" exists in the app's data model but has no products yet.
export const categories = [
  { id: 'PC-1', name: 'Domestic PVC', description: 'PVC insulated copper wires for house wiring', status: 'Active' },
  { id: 'PC-2', name: 'Heavy Feeder', description: 'Heavy copper cables for sub-mains, AC and main feeders', status: 'Active' },
  { id: 'PC-3', name: 'Solar DC', description: 'TUV certified DC cables for solar installations', status: 'Active' },
  { id: 'PC-4', name: 'Flexible', description: 'Multi-strand flexible wires and cords', status: 'Active' },
  { id: 'PC-5', name: 'Armoured', description: 'Armoured power cables (no products yet, hidden in the app)', status: 'Hidden' },
];

// Rates are the app's catalog rates. Current rating, standard and applications are sample values: replace with UCIL's data sheets.
export const products = [
  { id: 'prod-3029', sku: 'UCIL-PVC-3029', name: 'UCIL 3/.029 PVC Insulated Wire', sizeLabel: '3/.029', category: 'Domestic PVC', conductor: 'Annealed copper', voltageRating: '450/750 V', currentRatingAmps: 10, coilLengthMeters: 90, coilRatePkr: 4850, ratePerMeterPkr: 54, standard: 'PS IEC 60227', applications: 'Lighting circuits, switchboards', safetyNotes: 'Use within rated current. Do not run through wet areas without conduit.', rewardEligible: true, cash: 100, xp: 50, status: 'Active' },
  { id: 'prod-7029', sku: 'UCIL-PVC-7029', name: 'UCIL 7/.029 PVC Copper Coil', sizeLabel: '7/.029', category: 'Domestic PVC', conductor: 'Annealed copper', voltageRating: '450/750 V', currentRatingAmps: 17, coilLengthMeters: 90, coilRatePkr: 9600, ratePerMeterPkr: 107, standard: 'PS IEC 60227', applications: 'Power sockets, fans, general house wiring', safetyNotes: 'Use within rated current. Terminate with proper lugs.', rewardEligible: true, cash: 120, xp: 60, status: 'Active' },
  { id: 'prod-7036', sku: 'UCIL-PVC-7036', name: 'UCIL 7/.036 Heavy Copper Cable', sizeLabel: '7/.036', category: 'Heavy Feeder', conductor: 'Annealed copper', voltageRating: '450/750 V', currentRatingAmps: 24, coilLengthMeters: 90, coilRatePkr: 14800, ratePerMeterPkr: 165, standard: 'PS IEC 60227', applications: 'Kitchen circuits, geysers, heavy appliances', safetyNotes: 'Size breakers to the cable rating.', rewardEligible: true, cash: 150, xp: 75, status: 'Active' },
  { id: 'prod-7044', sku: 'UCIL-PVC-7044', name: 'UCIL 7/.044 AC & Sub-Main Cable', sizeLabel: '7/.044', category: 'Heavy Feeder', conductor: 'Annealed copper', voltageRating: '450/750 V', currentRatingAmps: 32, coilLengthMeters: 90, coilRatePkr: 22400, ratePerMeterPkr: 249, standard: 'PS IEC 60227', applications: 'Split AC units, sub-main distribution', safetyNotes: 'Dedicated circuit recommended for each AC.', rewardEligible: true, cash: 180, xp: 90, status: 'Active' },
  { id: 'prod-7064', sku: 'UCIL-FDR-7064', name: 'UCIL 7/.064 Main Feeder Cable', sizeLabel: '7/.064', category: 'Heavy Feeder', conductor: 'Annealed copper', voltageRating: '450/750 V', currentRatingAmps: 55, coilLengthMeters: 90, coilRatePkr: 46500, ratePerMeterPkr: 517, standard: 'PS IEC 60227', applications: 'Main incoming feeders, distribution boards', safetyNotes: 'Installation by a qualified electrician only.', rewardEligible: true, cash: 240, xp: 115, status: 'Active' },
  { id: 'prod-solar4', sku: 'UCIL-SOL-4MM', name: 'UCIL 4mm² TUV Solar DC Cable', sizeLabel: '4mm² DC', category: 'Solar DC', conductor: 'Tinned copper', voltageRating: '1.5 kV DC', currentRatingAmps: 55, coilLengthMeters: 100, coilRatePkr: 18500, ratePerMeterPkr: 185, standard: 'TUV 2 PfG 1169', applications: 'Solar panel strings, inverter DC input', safetyNotes: 'UV resistant. Use MC4 connectors rated for DC.', rewardEligible: true, cash: 220, xp: 110, status: 'Active' },
  { id: 'prod-flex40', sku: 'UCIL-FLX-4076', name: 'UCIL 40/.0076 2-Core Flexible Wire', sizeLabel: '40/.0076 2C', category: 'Flexible', conductor: 'Annealed copper', voltageRating: '300/500 V', currentRatingAmps: 10, coilLengthMeters: 90, coilRatePkr: 6900, ratePerMeterPkr: 77, standard: 'PS IEC 60227', applications: 'Appliance cords, extension leads', safetyNotes: 'Not for fixed wiring.', rewardEligible: false, cash: 0, xp: 0, status: 'Active' },
];

// Code formats match the app: QR "UCIL-2026-XXXX-XXXX", scratch "SCR-XXXX-XXXXXX".
export const qrBatches = [
  { id: 'QB-2611', name: 'Nov 2026, 7/.029 Lahore plant', productId: 'prod-7029', type: 'QR + Scratch', quantity: 5000, redeemed: 3120, cash: 120, xp: 60, created: 'Nov 01, 2026', expiry: 'Oct 31, 2027', status: 'Active' },
  { id: 'QB-2612', name: 'Nov 2026, 3/.029', productId: 'prod-3029', type: 'QR + Scratch', quantity: 4000, redeemed: 1980, cash: 100, xp: 50, created: 'Nov 03, 2026', expiry: 'Oct 31, 2027', status: 'Active' },
  { id: 'QB-2613', name: 'Nov 2026, 7/.044 AC cable', productId: 'prod-7044', type: 'QR', quantity: 3000, redeemed: 1104, cash: 180, xp: 90, created: 'Nov 05, 2026', expiry: 'Oct 31, 2027', status: 'Active' },
  { id: 'QB-2614', name: 'Solar DC 4mm² Q4', productId: 'prod-solar4', type: 'QR', quantity: 1500, redeemed: 412, cash: 220, xp: 110, created: 'Nov 10, 2026', expiry: 'Dec 31, 2027', status: 'Active' },
  { id: 'QB-2615', name: 'Dec 2026, 7/.036', productId: 'prod-7036', type: 'Scratch', quantity: 6000, redeemed: 0, cash: 150, xp: 75, created: 'Nov 28, 2026', expiry: 'Nov 30, 2027', status: 'Draft' },
  { id: 'QB-2609', name: 'Oct 2026, 7/.064 feeder (print fault)', productId: 'prod-7064', type: 'QR', quantity: 800, redeemed: 96, cash: 240, xp: 115, created: 'Oct 12, 2026', expiry: 'Oct 31, 2027', status: 'Damaged' },
];

// "Asal ki Pehchan Krn": registry of genuine coil serials the app checks against.
export const coilSerials = [
  { id: 'CS-01', serial: 'UCIL-2026-7029-4812', productId: 'prod-7029', batch: 'QB-2611', manufactured: 'Oct 28, 2026', status: 'Genuine' },
  { id: 'CS-02', serial: 'UCIL-2026-SOLR-9921', productId: 'prod-solar4', batch: 'QB-2614', manufactured: 'Nov 06, 2026', status: 'Genuine' },
  { id: 'CS-03', serial: 'UCIL-2026-3029-1177', productId: 'prod-3029', batch: 'QB-2612', manufactured: 'Oct 30, 2026', status: 'Genuine' },
  { id: 'CS-04', serial: 'UCIL-2026-7044-9120', productId: 'prod-7044', batch: 'QB-2613', manufactured: 'Nov 02, 2026', status: 'Genuine' },
  { id: 'CS-05', serial: 'FAKE-COIL-0000', productId: '', batch: '', manufactured: '', status: 'Counterfeit' },
];

export const coilChecks = [
  { id: 'CV-7710', serial: 'UCIL-2026-7029-4812', productId: 'prod-7029', electricianId: 'U-10482', city: 'Lahore', date: 'Nov 30, 2026 10:38', result: 'Genuine', reported: false, note: '' },
  { id: 'CV-7709', serial: 'UCIL-2026-3029-1177', productId: 'prod-3029', electricianId: 'U-10479', city: 'Karachi', date: 'Nov 30, 2026 10:12', result: 'Genuine', reported: false, note: '' },
  { id: 'CV-7708', serial: 'UCIL-2025-7044-0091', productId: '', electricianId: 'U-10468', city: 'Faisalabad', date: 'Nov 30, 2026 09:47', result: 'Unrecognized', reported: true, note: 'Print quality on coil label looks different', reportStatus: 'Open' },
  { id: 'CV-7707', serial: 'FAKE-COIL-0000', productId: '', electricianId: 'U-10441', city: 'Rawalpindi', date: 'Nov 29, 2026 16:20', result: 'Unrecognized', reported: true, note: 'Serial not found, purchased from roadside seller', reportStatus: 'Investigating' },
  { id: 'CV-7706', serial: 'UCIL-2026-SOLR-9921', productId: 'prod-solar4', electricianId: 'U-10399', city: 'Lahore', date: 'Nov 29, 2026 14:05', result: 'Genuine', reported: false, note: '' },
  { id: 'CV-7705', serial: 'UCIL-2026-7044-9120', productId: 'prod-7044', electricianId: 'U-10473', city: 'Islamabad', date: 'Nov 29, 2026 11:31', result: 'Genuine', reported: false, note: '' },
  { id: 'CV-7703', serial: 'UCIL-0000-1234-5678', productId: '', electricianId: 'U-10418', city: 'Peshawar', date: 'Nov 27, 2026 12:44', result: 'Unrecognized', reported: true, note: 'Fake coil found at local market', reportStatus: 'Resolved', resolution: 'Shop reported to brand protection team' },
];

// Scan outcomes match the app: Credited (success), Duplicate, Invalid, Damaged, Ineligible, Pending review, Suspicious, Rate limited.
export const rewardScans = [
  { id: 'RS-98312', code: 'UCIL-2026-7029-8841', method: 'QR', electricianId: 'U-10482', productId: 'prod-7029', batchId: 'QB-2611', city: 'Lahore', date: 'Nov 30, 2026 10:42', cash: 120, xp: 60, status: 'Credited', review: '' },
  { id: 'RS-98311', code: 'SCR-3029-884210', method: 'Scratch', electricianId: 'U-10479', productId: 'prod-3029', batchId: 'QB-2612', city: 'Karachi', date: 'Nov 30, 2026 10:18', cash: 100, xp: 50, status: 'Credited', review: '' },
  { id: 'RS-98310', code: 'UCIL-2026-FLAG-4444', method: 'QR', electricianId: 'U-10473', productId: 'prod-7044', batchId: 'QB-2613', city: 'Islamabad', date: 'Nov 30, 2026 09:54', cash: 180, xp: 90, status: 'Suspicious', review: 'Pending review', reason: '14 scans within 10 minutes' },
  { id: 'RS-98309', code: 'UCIL-2026-DUP-0001', method: 'QR', electricianId: 'U-10468', productId: 'prod-solar4', batchId: 'QB-2614', city: 'Faisalabad', date: 'Nov 30, 2026 09:31', cash: 0, xp: 0, status: 'Duplicate', review: '', reason: 'Code already redeemed by U-10441' },
  { id: 'RS-98308', code: 'SCR-0000-111111', method: 'Scratch', electricianId: 'U-10455', productId: '', batchId: '', city: 'Multan', date: 'Nov 30, 2026 09:05', cash: 0, xp: 0, status: 'Invalid', review: '', reason: 'Code does not exist' },
  { id: 'RS-98307', code: 'UCIL-2026-PEND-3333', method: 'QR', electricianId: 'U-10441', productId: 'prod-7029', batchId: 'QB-2611', city: 'Rawalpindi', date: 'Nov 29, 2026 16:46', cash: 120, xp: 60, status: 'Pending review', review: 'Pending review', reason: 'Code held for manual review; reward shown as pending in the app', ledgerId: 'TX-50122' },
  { id: 'RS-98306', code: 'UCIL-2026-DMG-9999', method: 'QR', electricianId: 'U-10432', productId: 'prod-7064', batchId: 'QB-2609', city: 'Gujranwala', date: 'Nov 29, 2026 15:22', cash: 240, xp: 115, status: 'Damaged', review: 'Pending review', reason: 'Code from a batch with a print fault' },
  { id: 'RS-98305', code: 'SCR-7044-910432', method: 'Scratch', electricianId: 'U-10418', productId: 'prod-7044', batchId: 'QB-2613', city: 'Peshawar', date: 'Nov 29, 2026 13:08', cash: 180, xp: 90, status: 'Credited', review: '' },
  { id: 'RS-98304', code: 'UCIL-2026-INEL-2222', method: 'QR', electricianId: 'U-10399', productId: 'prod-flex40', batchId: '', city: 'Lahore', date: 'Nov 29, 2026 11:50', cash: 0, xp: 0, status: 'Ineligible', review: '', reason: 'Product not eligible for rewards' },
  { id: 'RS-98303', code: 'UCIL-2026-LIMIT-0000', method: 'QR', electricianId: 'U-10385', productId: '', batchId: '', city: 'Karachi', date: 'Nov 28, 2026 17:12', cash: 0, xp: 0, status: 'Rate limited', review: '', reason: 'More than 15 scans in 60 seconds' },
  { id: 'RS-98302', code: 'UCIL-2026-SOLR-2210', method: 'QR', electricianId: 'U-10482', productId: 'prod-solar4', batchId: 'QB-2614', city: 'Lahore', date: 'Nov 28, 2026 12:03', cash: 220, xp: 110, status: 'Credited', review: '' },
];

export const BANKS = ['JazzCash', 'Easypaisa', 'Meezan Bank', 'HBL (Habib Bank Limited)', 'UBL (United Bank Limited)', 'MCB Bank', 'Allied Bank (ABL)', 'Bank Alfalah', 'Faysal Bank', 'Askari Bank', 'National Bank of Pakistan (NBP)', 'Bank Al Habib', 'Standard Chartered Pakistan', 'JS Bank', 'BankIslami', 'HabibMetro Bank', 'SadaPay / NayaPay', 'Other Bank'];

// Payout method in the app is always "Bank Account" (JazzCash / Easypaisa are entered as banks).
// The app reserves the amount as a pending ledger debit when the request is submitted.
export const withdrawals = [
  { id: 'WDR-8801', electricianId: 'U-10482', amount: 5000, fee: 0, bankName: 'JazzCash', accountTitle: 'Muhammad Ahsan', accountNumber: '03008124410', date: 'Nov 30, 2026 09:42', status: 'Pending review', reference: '', txId: 'TX-50130', history: [{ status: 'Requested', date: 'Nov 30, 2026 09:42', by: 'Electrician' }] },
  { id: 'WDR-8798', electricianId: 'U-10479', amount: 3500, fee: 0, bankName: 'Easypaisa', accountTitle: 'Bilal Ahmed', accountNumber: '03216670932', date: 'Nov 30, 2026 08:16', status: 'Pending review', reference: '', txId: 'TX-50129', history: [{ status: 'Requested', date: 'Nov 30, 2026 08:16', by: 'Electrician' }] },
  { id: 'WDR-8792', electricianId: 'U-10473', amount: 12000, fee: 0, bankName: 'Meezan Bank', accountTitle: 'Usman Tariq', accountNumber: 'PK36 MEZN 0001 2345 6789 0123', date: 'Nov 29, 2026 18:20', status: 'On Hold', reference: '', txId: 'TX-50128', history: [{ status: 'Requested', date: 'Nov 29, 2026 18:20', by: 'Electrician' }, { status: 'On Hold', date: 'Nov 29, 2026 19:02', by: 'Sarah Ahmed', note: 'Verify bank account title' }] },
  { id: 'WDR-8790', electricianId: 'U-10441', amount: 4000, fee: 0, bankName: 'HBL (Habib Bank Limited)', accountTitle: 'Saqib Hussain', accountNumber: 'PK12 HABB 0000 1111 2222 3333', date: 'Nov 29, 2026 12:10', status: 'Processing', reference: '', txId: 'TX-50118', history: [{ status: 'Requested', date: 'Nov 29, 2026 12:10', by: 'Electrician' }, { status: 'Approved', date: 'Nov 29, 2026 14:00', by: 'Sarah Ahmed' }, { status: 'Processing', date: 'Nov 29, 2026 15:30', by: 'Sarah Ahmed' }] },
  { id: 'WDR-8784', electricianId: 'U-10468', amount: 1500, fee: 0, bankName: 'JazzCash', accountTitle: 'Hassan Raza', accountNumber: '03019240184', date: 'Nov 28, 2026 10:05', status: 'Paid', reference: 'JC-77120934', txId: 'TX-50116', history: [{ status: 'Requested', date: 'Nov 28, 2026 10:05', by: 'Electrician' }, { status: 'Approved', date: 'Nov 28, 2026 11:00', by: 'Sarah Ahmed' }, { status: 'Paid', date: 'Nov 28, 2026 16:40', by: 'Sarah Ahmed', note: 'Ref JC-77120934' }] },
  { id: 'WDR-8779', electricianId: 'U-10455', amount: 5000, fee: 0, bankName: 'Easypaisa', accountTitle: 'K. Iqbal', accountNumber: '03452086651', date: 'Nov 27, 2026 09:30', status: 'Rejected', reference: '', txId: 'TX-50110', history: [{ status: 'Requested', date: 'Nov 27, 2026 09:30', by: 'Electrician' }, { status: 'Rejected', date: 'Nov 27, 2026 12:15', by: 'Sarah Ahmed', note: 'Account blocked for suspicious scans. Amount returned to wallet.' }] },
];

// Ledger types and statuses match the app's WalletTransaction (plus admin-only manual credit / debit).
// Balance rule (same as the app): Completed entries count; Pending debits are reserved; Pending credits show as pending balance; Failed entries don't count.
export const ledger = [
  { id: 'TX-50130', electricianId: 'U-10482', date: 'Nov 30, 2026 09:42', type: 'Withdrawal', amount: -5000, status: 'Pending', reference: 'WDR-8801', note: 'JazzCash, reserved on request', by: 'Electrician' },
  { id: 'TX-50129', electricianId: 'U-10479', date: 'Nov 30, 2026 08:16', type: 'Withdrawal', amount: -3500, status: 'Pending', reference: 'WDR-8798', note: 'Easypaisa, reserved on request', by: 'Electrician' },
  { id: 'TX-50128', electricianId: 'U-10473', date: 'Nov 29, 2026 18:20', type: 'Withdrawal', amount: -12000, status: 'Pending', reference: 'WDR-8792', note: 'Meezan Bank, reserved on request', by: 'Electrician' },
  { id: 'TX-50127', electricianId: 'U-10482', date: 'Nov 30, 2026 10:42', type: 'QR reward', amount: 120, status: 'Completed', reference: 'RS-98312', note: 'UCIL 7/.029 PVC Copper Coil', by: 'System' },
  { id: 'TX-50126', electricianId: 'U-10479', date: 'Nov 30, 2026 10:18', type: 'Scratch reward', amount: 100, status: 'Completed', reference: 'RS-98311', note: 'UCIL 3/.029 PVC Insulated Wire', by: 'System' },
  { id: 'TX-50122', electricianId: 'U-10441', date: 'Nov 29, 2026 16:46', type: 'QR reward', amount: 120, status: 'Pending', reference: 'RS-98307', note: 'Held for manual review', by: 'System' },
  { id: 'TX-50121', electricianId: 'U-10418', date: 'Nov 29, 2026 13:08', type: 'Scratch reward', amount: 180, status: 'Completed', reference: 'RS-98305', note: 'UCIL 7/.044 AC & Sub-Main Cable', by: 'System' },
  { id: 'TX-50118', electricianId: 'U-10441', date: 'Nov 29, 2026 12:10', type: 'Withdrawal', amount: -4000, status: 'Pending', reference: 'WDR-8790', note: 'HBL, approved, payout in progress', by: 'Electrician' },
  { id: 'TX-50117', electricianId: 'U-10479', date: 'Nov 29, 2026 10:00', type: 'Mission bonus', amount: 250, status: 'Completed', reference: 'mis-weekly-5', note: 'Verify 5 UCIL coils this week', by: 'System' },
  { id: 'TX-50116', electricianId: 'U-10468', date: 'Nov 28, 2026 10:05', type: 'Withdrawal', amount: -1500, status: 'Completed', reference: 'WDR-8784', note: 'JazzCash, paid', by: 'Electrician' },
  { id: 'TX-50115', electricianId: 'U-10473', date: 'Nov 27, 2026 18:00', type: 'Referral bonus', amount: 150, status: 'Completed', reference: 'RF-10473', note: 'Referred Hassan Raza', by: 'System' },
  { id: 'TX-50114', electricianId: 'U-10399', date: 'Nov 27, 2026 12:30', type: 'Manual credit', amount: 200, status: 'Completed', reference: 'ADJ-0012', note: 'Compensation for damaged scratch code', by: 'Sarah Ahmed' },
  { id: 'TX-50113', electricianId: 'U-10455', date: 'Nov 26, 2026 16:10', type: 'Manual debit', amount: -300, status: 'Completed', reference: 'ADJ-0011', note: 'Reversal of duplicate scan credit', by: 'Sarah Ahmed' },
  { id: 'TX-50112', electricianId: 'U-10482', date: 'Nov 25, 2026 09:00', type: 'Campaign bonus', amount: 15000, status: 'Completed', reference: 'camp-ride-to-win', note: 'October draw, 3rd Tier cash bonus', by: 'Sarah Ahmed' },
  { id: 'TX-50110', electricianId: 'U-10455', date: 'Nov 27, 2026 09:30', type: 'Withdrawal', amount: -5000, status: 'Failed', reference: 'WDR-8779', note: 'Rejected, amount returned to wallet', by: 'Electrician' },
];

// The app's 6 rank tiers.
export const rankLevels = [
  { id: 'starter', name: 'Starter Ustaad', urduName: 'اسٹارٹر استاد', minXp: 0, perks: 'Cash rewards on every verified coil', status: 'Active' },
  { id: 'bronze', name: 'Bronze Ustaad', urduName: 'برونز استاد', minXp: 250, perks: 'Access to weekly missions', status: 'Active' },
  { id: 'silver', name: 'Silver Ustaad', urduName: 'سلور استاد', minXp: 700, perks: 'Campaign lucky-draw eligibility', status: 'Active' },
  { id: 'gold', name: 'Gold Ustaad', urduName: 'گولڈ استاد', minXp: 1500, perks: 'Priority withdrawal review', status: 'Active' },
  { id: 'platinum', name: 'Platinum Ustaad', urduName: 'پلاٹینم استاد', minXp: 3000, perks: 'Exclusive toolkit draws', status: 'Active' },
  { id: 'elite', name: 'Elite Ustaad', urduName: 'ایلیٹ استاد', minXp: 5500, perks: 'Elite badge and top-tier campaign prizes', status: 'Active' },
];

// The app's 8 badges. Metric decides how progress is measured; holders are calculated live.
export const badges = [
  { id: 'first-scan', name: 'First Scan', urduName: 'پہلا اسکین', description: 'Verify your first UCIL coil', category: 'Scan', metric: 'verifiedScans', target: 1, status: 'Active' },
  { id: 'ucil-starter', name: 'UCIL Starter', urduName: 'یو سی آئی ایل اسٹارٹر', description: 'Verify 5 UCIL coils', category: 'Scan', metric: 'verifiedScans', target: 5, status: 'Active' },
  { id: 'cash-earner', name: 'Cash Earner', urduName: 'کیش کمانے والا', description: 'Earn PKR 2,000 in lifetime rewards', category: 'Earnings', metric: 'lifetime', target: 2000, status: 'Active' },
  { id: 'consistent-ustaad', name: 'Consistent Ustaad', urduName: 'مستقل استاد', description: 'Keep verifying coils regularly (app copy: 7-day streak)', category: 'Safety', metric: 'verifiedScans', target: 10, status: 'Active' },
  { id: 'rising-star', name: 'Rising Star', urduName: 'ابھرتا ستارہ', description: 'Reach 700 XP', category: 'Elite', metric: 'xp', target: 700, status: 'Active' },
  { id: 'city-champion', name: 'City Champion', urduName: 'شہر کا چیمپئن', description: 'Be among the top electricians in your city (app checks 1,500 XP)', category: 'Elite', metric: 'xp', target: 1500, status: 'Active' },
  { id: 'referral-hero', name: 'Referral Hero', urduName: 'ریفرل ہیرو', description: 'Get 3 referred electricians credited', category: 'Community', metric: 'creditedReferrals', target: 3, status: 'Active' },
  { id: 'ucil-elite', name: 'UCIL Elite', urduName: 'یو سی آئی ایل ایلیٹ', description: 'Reach Elite Ustaad (5,500 XP)', category: 'Elite', metric: 'xp', target: 5500, status: 'Active' },
];

export const xpHistory = [
  { id: 'XP-9846', electricianId: 'U-10482', activity: 'QR scan', xp: 60, date: 'Nov 30, 2026 10:42', reference: 'RS-98312' },
  { id: 'XP-9845', electricianId: 'U-10479', activity: 'Scratch scan', xp: 50, date: 'Nov 30, 2026 10:18', reference: 'RS-98311' },
  { id: 'XP-9844', electricianId: 'U-10418', activity: 'Scratch scan', xp: 90, date: 'Nov 29, 2026 13:08', reference: 'RS-98305' },
  { id: 'XP-9843', electricianId: 'U-10479', activity: 'Mission completed', xp: 150, date: 'Nov 29, 2026 10:00', reference: 'mis-weekly-5' },
  { id: 'XP-9842', electricianId: 'U-10473', activity: 'Successful referral', xp: 80, date: 'Nov 27, 2026 18:00', reference: 'RF-10473' },
  { id: 'XP-9841', electricianId: 'U-10399', activity: 'Manual adjustment', xp: 50, date: 'Nov 27, 2026 12:30', reference: 'ADMIN', note: 'Damaged code compensation' },
];

// The app's missions. "tracks" is what increases progress in the app; "action" is where the mission button takes the electrician.
export const missions = [
  { id: 'mis-weekly-5', title: 'Verify 5 UCIL coils this week', urduTitle: 'اس ہفتے 5 یو سی آئی ایل کوائل ویریفائی کریں', description: 'Scan QR or scratch codes on 5 genuine UCIL coils.', category: 'scan', tracks: 'Verified scans (QR + scratch)', target: 5, cash: 250, xp: 150, start: 'Nov 30, 2026', end: 'Dec 06, 2026', action: 'Scan', status: 'Active' },
  { id: 'mis-scratch-3', title: 'Verify 3 Scratch Codes', urduTitle: '3 اسکریچ کوڈ ویریفائی کریں', description: 'Redeem 3 scratch codes from UCIL coil packs.', category: 'scan', tracks: 'Scratch code scans', target: 3, cash: 150, xp: 90, start: 'Nov 01, 2026', end: 'Dec 15, 2026', action: 'Scan', status: 'Active' },
  { id: 'mis-calc-estimate', title: 'Save 2 Cable Cost Estimates', urduTitle: '2 کیبل لاگت کے تخمینے محفوظ کریں', description: 'Use the Cable Calculator and save 2 estimates.', category: 'tool', tracks: 'Saved estimates', target: 2, cash: 100, xp: 60, start: 'Nov 01, 2026', end: 'Dec 31, 2026', action: 'Cable Calculator', status: 'Active' },
  { id: 'mis-referral-2', title: 'Refer 2 active electricians', urduTitle: '2 فعال الیکٹریشن ریفر کریں', description: 'Invite 2 electricians who complete their first verified scan.', category: 'referral', tracks: 'Credited referrals', target: 2, cash: 300, xp: 180, start: 'Nov 01, 2026', end: 'Dec 31, 2026', action: 'Refer & Earn', status: 'Active' },
  { id: 'mis-ramadan-expired', title: 'Ramadan Scan Streak', urduTitle: 'رمضان اسکین اسٹریک', description: 'Scan a UCIL coil every day for 7 days during Ramadan.', category: 'streak', tracks: 'Daily scan streak', target: 7, cash: 200, xp: 120, start: 'Mar 01, 2026', end: 'Mar 30, 2026', action: 'Scan', status: 'Expired' },
];

// Mission progress per electrician. In the app the electrician taps "Claim"; the reward is credited then, not by the admin.
export const missionParticipants = [
  { id: 'MP-01', missionId: 'mis-weekly-5', electricianId: 'U-10482', progress: 4, status: 'In progress', joined: 'Nov 30, 2026' },
  { id: 'MP-02', missionId: 'mis-weekly-5', electricianId: 'U-10479', progress: 5, status: 'Claimed', joined: 'Nov 30, 2026', claimedAt: 'Nov 29, 2026 10:00' },
  { id: 'MP-03', missionId: 'mis-weekly-5', electricianId: 'U-10441', progress: 5, status: 'Completed', joined: 'Nov 30, 2026' },
  { id: 'MP-04', missionId: 'mis-referral-2', electricianId: 'U-10473', progress: 1, status: 'In progress', joined: 'Nov 05, 2026' },
  { id: 'MP-05', missionId: 'mis-scratch-3', electricianId: 'U-10468', progress: 2, status: 'In progress', joined: 'Nov 06, 2026' },
  { id: 'MP-06', missionId: 'mis-calc-estimate', electricianId: 'U-10385', progress: 2, status: 'Completed', joined: 'Nov 08, 2026' },
  { id: 'MP-07', missionId: 'mis-ramadan-expired', electricianId: 'U-10399', progress: 7, status: 'Claimed', joined: 'Mar 02, 2026', claimedAt: 'Mar 09, 2026 18:20' },
];

// The app's 3 campaigns, with English and Urdu copy for every text shown in the app.
export const campaigns = [
  {
    id: 'camp-ride-to-win', type: 'Lucky draw', start: 'Oct 01, 2026', end: 'Dec 31, 2026', status: 'Active', participants: 6120, showOnHome: true, multiplier: 1, multiplierCategory: '',
    badgeEn: 'Lucky Draw', badgeUr: 'لکی ڈرا',
    titleEn: 'Coil Scan Kro aur Jeeto Honda 125', titleUr: 'کوائل اسکین کرو اور جیتو ہونڈا 125',
    subtitleEn: 'Every verified coil is an entry', subtitleUr: 'ہر ویریفائیڈ کوائل ایک انٹری ہے',
    descriptionEn: 'Verify genuine UCIL coils during Q4 2026. Electricians who reach the minimum verified coils for a tier enter that tier’s draw. Winners must provide a valid CNIC.', descriptionUr: 'سہ ماہی 4، 2026 کے دوران اصلی یو سی آئی ایل کوائل ویریفائی کریں۔ کم از کم کوائل پورے کرنے والے الیکٹریشن ڈرا میں شامل ہوں گے۔ جیتنے والوں کو درست شناختی کارڈ دینا ہوگا۔',
    highlightEn: '3 Honda CG 125 bikes', highlightUr: '3 ہونڈا سی جی 125 بائیکس',
    periodEn: 'Q4 2026', periodUr: 'سہ ماہی 4، 2026',
    ctaEn: 'Verify Coil', ctaUr: 'کوائل ویریفائی کریں',
    prizeTiers: [
      { id: 'T1', tierEn: 'Grand Prize', tierUr: 'گرینڈ پرائز', prizeEn: 'Honda CG 125', prizeUr: 'ہونڈا سی جی 125', quantity: 3, minScans: 25 },
      { id: 'T2', tierEn: '2nd Tier', tierUr: 'دوسرا درجہ', prizeEn: 'Pro Electrician Toolkit', prizeUr: 'پرو الیکٹریشن ٹول کٹ', quantity: 15, minScans: 15 },
      { id: 'T3', tierEn: '3rd Tier', tierUr: 'تیسرا درجہ', prizeEn: 'PKR 15,000 Cash Bonus', prizeUr: '15,000 روپے کیش بونس', quantity: 50, minScans: 10 },
    ],
    winners: [
      { id: 'WN-01', electricianId: 'U-10473', tier: 'T2', status: 'Notified', date: 'Nov 30, 2026', cycle: 'October draw', published: true },
      { id: 'WN-04', electricianId: 'U-10482', tier: 'T3', status: 'Delivered', date: 'Nov 25, 2026', cycle: 'October draw', published: true },
    ],
  },
  {
    id: 'camp-solar-bonus', type: 'Reward multiplier', start: 'Nov 01, 2026', end: 'Dec 31, 2026', status: 'Active', participants: 1840, showOnHome: true, multiplier: 2, multiplierCategory: 'Solar DC',
    badgeEn: '2x Rewards', badgeUr: 'دگنا انعام',
    titleEn: 'Solar Double Reward', titleUr: 'سولر ڈبل ریوارڈ',
    subtitleEn: '2x cash & XP on Solar DC coils', subtitleUr: 'سولر ڈی سی کوائل پر دگنا کیش اور ایکس پی',
    descriptionEn: 'Earn double cash and XP on every verified UCIL Solar DC coil until 31 December.', descriptionUr: '31 دسمبر تک ہر ویریفائیڈ یو سی آئی ایل سولر ڈی سی کوائل پر دگنا کیش اور ایکس پی حاصل کریں۔',
    highlightEn: 'Double rewards', highlightUr: 'دگنا انعام',
    periodEn: 'Ends 31 Dec', periodUr: '31 دسمبر تک',
    ctaEn: 'Scan Solar Coil', ctaUr: 'سولر کوائل اسکین کریں',
    prizeTiers: [],
    winners: [],
  },
  {
    id: 'camp-pro-toolkit', type: 'Leaderboard draw', start: 'Nov 01, 2026', end: 'Nov 30, 2026', status: 'Active', participants: 2840, showOnHome: true, multiplier: 1, multiplierCategory: '',
    badgeEn: 'Monthly Draw', badgeUr: 'ماہانہ ڈرا',
    titleEn: 'Monthly Ustaad Toolkit Draw', titleUr: 'ماہانہ استاد ٹول کٹ ڈرا',
    subtitleEn: 'Top 25 electricians every month', subtitleUr: 'ہر ماہ ٹاپ 25 الیکٹریشن',
    descriptionEn: 'The top 25 electricians on the monthly leaderboard enter a draw for professional toolkits.', descriptionUr: 'ماہانہ لیڈر بورڈ کے ٹاپ 25 الیکٹریشن پروفیشنل ٹول کٹس کے ڈرا میں شامل ہوں گے۔',
    highlightEn: '25 toolkits monthly', highlightUr: 'ہر ماہ 25 ٹول کٹس',
    periodEn: 'Monthly Draw', periodUr: 'ماہانہ ڈرا',
    ctaEn: 'View Leaderboard', ctaUr: 'لیڈر بورڈ دیکھیں',
    prizeTiers: [{ id: 'T1', tierEn: 'Top 25', tierUr: 'ٹاپ 25', prizeEn: 'Ustaad Toolkit', prizeUr: 'استاد ٹول کٹ', quantity: 25, minScans: 0 }],
    winners: [
      { id: 'WN-02', electricianId: 'U-10399', tier: 'T1', status: 'Delivered', date: 'Nov 02, 2026', cycle: 'October 2026', published: true },
    ],
  },
];

export const dealers = [
  { id: 'D-01', name: 'Al-Madina Electric Store', city: 'Lahore', area: 'Hall Road', address: 'Shop 14, Hall Road', phone: '03004138752', hours: 'Mon–Sat, 9:00 AM – 8:00 PM', isAuthorized: true, status: 'Active' },
  { id: 'D-02', name: 'Johar Town Electricals', city: 'Lahore', area: 'Johar Town', address: '88-R1, Main Boulevard, Johar Town', phone: '03214471290', hours: 'Mon–Sat, 10:00 AM – 9:00 PM', isAuthorized: true, status: 'Active' },
  { id: 'D-03', name: 'City Cable Centre', city: 'Karachi', area: 'Saddar', address: 'Plot 22, Abdullah Haroon Road', phone: '03218971023', hours: 'Mon–Sat, 9:30 AM – 8:30 PM', isAuthorized: true, status: 'Active' },
  { id: 'D-04', name: 'New Pak Electric', city: 'Islamabad', area: 'Blue Area', address: 'Office 3, Jinnah Avenue', phone: '03332294018', hours: 'Mon–Sat, 9:00 AM – 7:00 PM', isAuthorized: true, status: 'Active' },
  { id: 'D-05', name: 'Raja Electric House', city: 'Rawalpindi', area: 'Raja Bazar', address: 'Shop 5, Raja Bazar', phone: '03125508811', hours: 'Mon–Sat, 9:00 AM – 8:00 PM', isAuthorized: true, status: 'Active' },
  { id: 'D-06', name: 'Makkah Traders', city: 'Faisalabad', area: 'Karkhana Bazar', address: 'Shop 7, Karkhana Bazar', phone: '03017126630', hours: 'Mon–Sat, 9:00 AM – 8:00 PM', isAuthorized: true, status: 'Inactive' },
  { id: 'D-07', name: 'Multan Wire Point', city: 'Multan', area: 'Hussain Agahi', address: 'Shop 19, Hussain Agahi Road', phone: '03459012233', hours: 'Mon–Sat, 10:00 AM – 8:00 PM', isAuthorized: true, status: 'Active' },
  { id: 'D-08', name: 'Peshawar Wire House', city: 'Peshawar', area: 'Khyber Bazar', address: 'Shop 41, Khyber Bazar', phone: '03341129087', hours: 'Mon–Sat, 9:00 AM – 7:30 PM', isAuthorized: false, status: 'Active' },
];

// App referral flow: friend signs up with the code ("Pending first scan"), reward is credited after their first verified scan.
export const referrals = [
  { id: 'RF-10482', referrerId: 'U-10482', referredId: 'U-10479', date: 'Nov 24, 2026', status: 'Rewarded', cash: 150, xp: 80 },
  { id: 'RF-10479', referrerId: 'U-10479', referredId: 'U-10501', date: 'Nov 29, 2026', status: 'Pending first scan', cash: 0, xp: 0 },
  { id: 'RF-10473', referrerId: 'U-10473', referredId: 'U-10468', date: 'Nov 21, 2026', status: 'Rewarded', cash: 150, xp: 80 },
  { id: 'RF-10468', referrerId: 'U-10468', referredId: 'U-10455', date: 'Nov 20, 2026', status: 'Revoked', cash: 0, xp: 0, note: 'Referred account blocked for fraud' },
  { id: 'RF-10455', referrerId: 'U-10441', referredId: 'U-10502', date: 'Nov 30, 2026', status: 'Pending first scan', cash: 0, xp: 0 },
  { id: 'RF-10450', referrerId: 'U-10399', referredId: 'U-10385', date: 'Nov 18, 2026', status: 'Pending first scan', cash: 0, xp: 0, note: 'First scan recorded, reward not credited yet' },
];

export const notifications = [
  { id: 'N-104', category: 'Payment', title: 'Withdrawal paid', message: 'PKR 1,500 has been sent to your JazzCash account.', audience: 'Specific electrician', target: 'U-10468', language: 'English', date: 'Nov 28, 2026 16:41', status: 'Not sent (payments muted)', recipients: 0, read: false },
  { id: 'N-103', category: 'Redemption', title: 'Reward credited', message: 'PKR 100 added to your wallet for scanning UCIL 3/.029.', audience: 'Specific electrician', target: 'U-10479', language: 'English', date: 'Nov 30, 2026 10:18', status: 'Sent', recipients: 1, read: true },
  { id: 'N-102', category: 'Payment', title: 'Withdrawals processing update', message: 'Requests submitted after 5 PM are processed the next working day.', audience: 'All electricians', target: '', language: 'English', date: 'Nov 26, 2026 12:00', status: 'Sent', recipients: 10, read: false },
  { id: 'N-101', category: 'Redemption', title: 'Code under review', message: 'Your code UCIL-2026-PEND-3333 is being reviewed. PKR 120 is shown as pending.', audience: 'Specific electrician', target: 'U-10441', language: 'English', date: 'Nov 29, 2026 16:50', status: 'Sent', recipients: 1, read: true },
];

// Help & Support sheet in the app: helpline card + 5 FAQs per language.
export const support = {
  contact: { helpline: '0800-82450', hours: 'Mon–Sat, 9:00 AM – 6:00 PM' },
  faqs: [
    { id: 'F-01', lang: 'en', question: 'How do I earn rewards?', answer: 'Open Scan, then scan the QR code or enter the scratch code from a genuine UCIL coil. Cash and XP are added to your wallet straight away.', status: 'Published' },
    { id: 'F-02', lang: 'en', question: 'My scratch code is damaged. What should I do?', answer: 'Call the UCIL helpline. Our team reviews damaged codes and credits valid rewards manually.', status: 'Published' },
    { id: 'F-03', lang: 'en', question: 'How do I withdraw my cash?', answer: 'Add your bank account (JazzCash and Easypaisa are supported as banks), then tap Request Withdraw. Minimum PKR 500. Payouts are processed manually within 1–2 business days.', status: 'Published' },
    { id: 'F-04', lang: 'en', question: 'How do I check if a coil is genuine?', answer: 'On Home, open Asal ki Pehchan Krn and scan the QR or enter the serial printed on the coil.', status: 'Published' },
    { id: 'F-05', lang: 'en', question: 'How does Refer & Earn work?', answer: 'Share your referral code. When your friend completes their first verified scan you get PKR 150 and 80 XP.', status: 'Published' },
    { id: 'F-06', lang: 'ur', question: 'انعام کیسے حاصل کریں؟', answer: 'اسکین کھولیں اور اصلی یو سی آئی ایل کوائل کا QR کوڈ اسکین کریں یا اسکریچ کوڈ درج کریں۔ کیش اور ایکس پی فوراً آپ کے والٹ میں شامل ہو جائیں گے۔', status: 'Published' },
    { id: 'F-07', lang: 'ur', question: 'میرا اسکریچ کوڈ خراب ہے، کیا کروں؟', answer: 'یو سی آئی ایل ہیلپ لائن پر کال کریں۔ ہماری ٹیم خراب کوڈز کا جائزہ لے کر درست انعام دستی طور پر دیتی ہے۔', status: 'Published' },
    { id: 'F-08', lang: 'ur', question: 'رقم کیسے نکلوائیں؟', answer: 'اپنا بینک اکاؤنٹ شامل کریں (جاز کیش اور ایزی پیسہ بھی بینک کے طور پر دستیاب ہیں)، پھر ودڈرا کی درخواست دیں۔ کم از کم 500 روپے۔ ادائیگی 1 سے 2 کاروباری دنوں میں ہوتی ہے۔', status: 'Published' },
    { id: 'F-09', lang: 'ur', question: 'کوائل اصلی ہے یا نہیں، کیسے چیک کریں؟', answer: 'ہوم پر "اصل کی پہچان کریں" کھولیں اور QR اسکین کریں یا کوائل پر چھپا سیریل نمبر درج کریں۔', status: 'Published' },
    { id: 'F-10', lang: 'ur', question: 'ریفر کر کے کیسے کمائیں؟', answer: 'اپنا ریفرل کوڈ شیئر کریں۔ جب آپ کا دوست پہلا ویریفائیڈ اسکین کرے گا تو آپ کو 150 روپے اور 80 ایکس پی ملیں گے۔', status: 'Published' },
  ],
  terms: { body: '1. Eligibility\nUCIL Ustaad is available to registered electricians in Pakistan.\n\n2. Rewards\nRewards are credited only for valid, unused codes on eligible UCIL products. UCIL may reverse rewards obtained through duplicate, tampered or fraudulent scans.\n\n3. Withdrawals\nWithdrawals are paid to the bank account you add in the app, subject to the minimum and maximum limits shown, and are processed manually.\n\n4. Campaigns\nPrize winners must provide a valid CNIC before prizes are delivered.', version: '1.3', updated: 'Oct 20, 2026' },
  privacy: { body: 'UCIL collects your name, phone number, city, work area, experience, specialization and scan activity to operate the rewards program, process payouts and prevent fraud. Bank account details are used only for payouts. CNIC is requested only from campaign prize winners.\n\nWe do not sell personal data. You may request account deletion from Profile > Delete Account Request.', version: '1.2', updated: 'Nov 15, 2026' },
};

export const settings = {
  qr: { rateLimitScans: 15, rateLimitWindowSec: 60, allowDamagedReview: true, coilCheckEnabled: true },
  withdrawals: { min: 500, max: 50000, fee: 0, slaDays: 2, banks: BANKS },
  calculator: { discountCapEnabled: false, defaultMaxDiscount: 15 },
  security: { maxLoginAttempts: 5, lockoutMinutes: 5, otpResendSeconds: 30 },
  language: { default: 'Urdu', urduEnabled: true, englishEnabled: true },
  referral: { enabled: true, referrerCash: 150, referrerXp: 80, qualifyScans: 1, monthlyCap: 10 },
};

export const activity = [
  { id: 'A-9', date: 'Nov 30, 2026 10:42', text: 'Muhammad Ahsan redeemed UCIL-2026-7029-8841', kind: 'scan' },
  { id: 'A-8', date: 'Nov 30, 2026 09:54', text: 'Scan RS-98310 auto-flagged as suspicious', kind: 'flag' },
  { id: 'A-7', date: 'Nov 30, 2026 09:47', text: 'Suspected fake coil reported in Faisalabad (CV-7708)', kind: 'flag' },
  { id: 'A-6', date: 'Nov 30, 2026 09:42', text: 'Withdrawal WDR-8801 requested, PKR 5,000', kind: 'wallet' },
  { id: 'A-5', date: 'Nov 30, 2026 08:20', text: 'Waqas Javed locked out after 5 failed logins', kind: 'user' },
];
