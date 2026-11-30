// Demo seed data for the UCIL Ustaad admin portal.
// Every collection maps to a feature in the UCIL Ustaad mobile app.

export const electricians = [
  { id: 'U-10482', experience: 9, name: 'Muhammad Ahsan', phone: '+92 300 812 4410', cnic: '35202-1234567-1', city: 'Lahore', area: 'Johar Town', rank: 'Gold', xp: 12840, balance: 7250, lifetime: 38400, status: 'Active', verification: 'Verified', joined: 'Apr 12, 2026', language: 'Urdu' },
  { id: 'U-10479', experience: 6, name: 'Bilal Ahmed', phone: '+92 321 667 0932', cnic: '42101-2345678-3', city: 'Karachi', area: 'Gulshan-e-Iqbal', rank: 'Silver', xp: 8240, balance: 4120, lifetime: 21650, status: 'Active', verification: 'Verified', joined: 'Apr 10, 2026', language: 'Urdu' },
  { id: 'U-10473', experience: 14, name: 'Usman Tariq', phone: '+92 333 105 7812', cnic: '61101-3456789-5', city: 'Islamabad', area: 'G-11', rank: 'Platinum', xp: 19200, balance: 12900, lifetime: 56300, status: 'Active', verification: 'Verified', joined: 'Apr 08, 2026', language: 'English' },
  { id: 'U-10468', experience: 3, name: 'Hassan Raza', phone: '+92 301 924 0184', cnic: '33100-4567890-7', city: 'Faisalabad', area: 'D Ground', rank: 'Bronze', xp: 3460, balance: 1860, lifetime: 7900, status: 'Active', verification: 'Verified', joined: 'Apr 05, 2026', language: 'Urdu' },
  { id: 'U-10455', experience: 7, name: 'Kamran Iqbal', phone: '+92 345 208 6651', cnic: '36302-5678901-9', city: 'Multan', area: 'Bosan Road', rank: 'Silver', xp: 6910, balance: 5350, lifetime: 15200, status: 'Blocked', verification: 'Verified', joined: 'Mar 28, 2026', language: 'Urdu' },
  { id: 'U-10441', experience: 11, name: 'Saqib Hussain', phone: '+92 312 705 9821', cnic: '37405-6789012-1', city: 'Rawalpindi', area: 'Saddar', rank: 'Gold', xp: 11760, balance: 6890, lifetime: 33100, status: 'Active', verification: 'Verified', joined: 'Mar 21, 2026', language: 'English' },
  { id: 'U-10432', experience: 2, name: 'Naveed Akhtar', phone: '+92 322 510 4477', cnic: '34101-7890123-3', city: 'Gujranwala', area: 'Satellite Town', rank: 'Starter', xp: 920, balance: 420, lifetime: 1250, status: 'Active', verification: 'Verified', joined: 'Mar 18, 2026', language: 'Urdu' },
  { id: 'U-10418', experience: 8, name: 'Imran Shah', phone: '+92 334 812 2850', cnic: '17301-8901234-5', city: 'Peshawar', area: 'Hayatabad', rank: 'Silver', xp: 7530, balance: 3410, lifetime: 18900, status: 'Inactive', verification: 'Verified', joined: 'Mar 13, 2026', language: 'Urdu' },
  { id: 'U-10399', experience: 10, name: 'Farhan Ali', phone: '+92 300 701 2289', cnic: '35202-9012345-7', city: 'Lahore', area: 'Model Town', rank: 'Gold', xp: 10450, balance: 8240, lifetime: 29800, status: 'Active', verification: 'Verified', joined: 'Mar 02, 2026', language: 'English' },
  { id: 'U-10385', experience: 4, name: 'Zeeshan Malik', phone: '+92 321 603 0924', cnic: '42201-0123456-9', city: 'Karachi', area: 'North Nazimabad', rank: 'Bronze', xp: 2870, balance: 1670, lifetime: 5400, status: 'Active', verification: 'Verified', joined: 'Feb 26, 2026', language: 'Urdu' },
  { id: 'U-10501', experience: 1, name: 'Asad Mehmood', phone: '+92 302 118 7743', cnic: '35201-1122334-1', city: 'Lahore', area: 'Shadman', rank: 'Starter', xp: 0, balance: 0, lifetime: 0, status: 'Inactive', verification: 'Pending', joined: 'Nov 29, 2026', language: 'Urdu' },
  { id: 'U-10502', experience: 5, name: 'Waqas Javed', phone: '+92 315 640 2291', cnic: '61101-5566778-3', city: 'Islamabad', area: 'I-8', rank: 'Starter', xp: 0, balance: 0, lifetime: 0, status: 'Inactive', verification: 'Pending', joined: 'Nov 30, 2026', language: 'English' },
];

export const deleteRequests = [
  { id: 'DEL-01', electricianId: 'U-10479', date: 'Nov 24, 2026', reason: 'Switching to another platform', status: 'Pending', note: '' },
  { id: 'DEL-02', electricianId: 'U-10432', date: 'Nov 22, 2026', reason: 'Privacy request', status: 'Pending', note: '' },
  { id: 'DEL-03', electricianId: 'U-10455', date: 'Nov 21, 2026', reason: 'No longer using the app', status: 'Pending', note: '' },
  { id: 'DEL-04', electricianId: 'U-10418', date: 'Nov 15, 2026', reason: 'Account cleanup', status: 'Approved', note: 'Wallet settled before closure' },
];

export const categories = [
  { id: 'PC-1', name: 'House Wiring', description: 'Single core PVC cables for domestic wiring' },
  { id: 'PC-2', name: 'Power Cable', description: 'Low voltage power distribution cables' },
  { id: 'PC-3', name: 'Industrial', description: 'Heavy duty cables for industrial loads' },
  { id: 'PC-4', name: 'Flexible', description: 'Multi-strand flexible cords' },
];

export const products = [
  { id: 'P-001', name: 'PVC Insulated Cable 2.5mm', sku: 'UC-PVC-2.5-RD', category: 'House Wiring', size: '2.5 mm²', conductor: 'Copper', insulation: 'PVC', voltage: '450/750 V', coilLength: 90, price: 8950, rewardEligible: true, cash: 25, xp: 50, calculator: true, status: 'Active' },
  { id: 'P-002', name: 'PVC Insulated Cable 4mm', sku: 'UC-PVC-4-BK', category: 'House Wiring', size: '4 mm²', conductor: 'Copper', insulation: 'PVC', voltage: '450/750 V', coilLength: 90, price: 13900, rewardEligible: true, cash: 40, xp: 80, calculator: true, status: 'Active' },
  { id: 'P-003', name: 'Single Core Cable 6mm', sku: 'UC-SC-6-GN', category: 'Power Cable', size: '6 mm²', conductor: 'Copper', insulation: 'PVC', voltage: '450/750 V', coilLength: 90, price: 20400, rewardEligible: true, cash: 60, xp: 120, calculator: true, status: 'Active' },
  { id: 'P-004', name: 'Industrial Cable 10mm', sku: 'UC-IC-10-BL', category: 'Industrial', size: '10 mm²', conductor: 'Copper', insulation: 'XLPE', voltage: '0.6/1 kV', coilLength: 100, price: 36800, rewardEligible: true, cash: 100, xp: 200, calculator: false, status: 'Active' },
  { id: 'P-005', name: 'Flexible Cable 1.5mm', sku: 'UC-FX-1.5-WH', category: 'Flexible', size: '1.5 mm²', conductor: 'Copper', insulation: 'PVC', voltage: '300/500 V', coilLength: 90, price: 5600, rewardEligible: true, cash: 20, xp: 40, calculator: true, status: 'Active' },
  { id: 'P-006', name: 'Twin Flat Cable 1mm', sku: 'UC-TF-1-GR', category: 'Flexible', size: '1 mm²', conductor: 'Copper', insulation: 'PVC', voltage: '300/500 V', coilLength: 90, price: 4100, rewardEligible: false, cash: 0, xp: 0, calculator: false, status: 'Inactive' },
];

export const qrBatches = [
  { id: 'QB-2611', name: 'Nov 2026 — 2.5mm Lahore plant', productId: 'P-001', type: 'QR + Scratch', quantity: 5000, redeemed: 3120, cash: 25, xp: 50, created: 'Nov 01, 2026', expiry: 'Oct 31, 2027', status: 'Active' },
  { id: 'QB-2612', name: 'Nov 2026 — 4mm', productId: 'P-002', type: 'QR + Scratch', quantity: 4000, redeemed: 1980, cash: 40, xp: 80, created: 'Nov 03, 2026', expiry: 'Oct 31, 2027', status: 'Active' },
  { id: 'QB-2613', name: 'Nov 2026 — 6mm', productId: 'P-003', type: 'QR', quantity: 3000, redeemed: 1104, cash: 60, xp: 120, created: 'Nov 05, 2026', expiry: 'Oct 31, 2027', status: 'Active' },
  { id: 'QB-2614', name: 'Industrial 10mm Q4', productId: 'P-004', type: 'QR', quantity: 1500, redeemed: 412, cash: 100, xp: 200, created: 'Nov 10, 2026', expiry: 'Dec 31, 2027', status: 'Paused' },
  { id: 'QB-2615', name: 'Dec 2026 — 1.5mm flex', productId: 'P-005', type: 'Scratch', quantity: 6000, redeemed: 0, cash: 20, xp: 40, created: 'Nov 28, 2026', expiry: 'Nov 30, 2027', status: 'Draft' },
];

export const coilChecks = [
  { id: 'CV-7710', serial: 'UC2611-0049821', productId: 'P-001', electricianId: 'U-10482', city: 'Lahore', date: 'Nov 30, 2026 10:38', result: 'Genuine', reported: false, note: '' },
  { id: 'CV-7709', serial: 'UC2612-0031177', productId: 'P-002', electricianId: 'U-10479', city: 'Karachi', date: 'Nov 30, 2026 10:12', result: 'Genuine', reported: false, note: '' },
  { id: 'CV-7708', serial: 'UC2613-0099120', productId: 'P-003', electricianId: 'U-10468', city: 'Faisalabad', date: 'Nov 30, 2026 09:47', result: 'Suspicious', reported: true, note: 'Print quality on coil label looks different', reportStatus: 'Open' },
  { id: 'CV-7707', serial: 'UX9981-0000001', productId: '', electricianId: 'U-10441', city: 'Rawalpindi', date: 'Nov 29, 2026 16:20', result: 'Invalid', reported: true, note: 'Serial not found — purchased from roadside seller', reportStatus: 'Investigating' },
  { id: 'CV-7706', serial: 'UC2611-0049822', productId: 'P-001', electricianId: 'U-10399', city: 'Lahore', date: 'Nov 29, 2026 14:05', result: 'Genuine', reported: false, note: '' },
  { id: 'CV-7705', serial: 'UC2614-0002201', productId: 'P-004', electricianId: 'U-10473', city: 'Islamabad', date: 'Nov 29, 2026 11:31', result: 'Genuine', reported: false, note: '' },
  { id: 'CV-7704', serial: 'UC2611-0049821', productId: 'P-001', electricianId: 'U-10385', city: 'Karachi', date: 'Nov 28, 2026 18:02', result: 'Suspicious', reported: false, note: 'Serial previously verified in another city' },
  { id: 'CV-7703', serial: 'UC0000-1234567', productId: '', electricianId: 'U-10418', city: 'Peshawar', date: 'Nov 27, 2026 12:44', result: 'Invalid', reported: true, note: 'Fake coil found at local market', reportStatus: 'Resolved' },
];

export const rewardScans = [
  { id: 'RS-98312', code: 'QR-983124-A7F2', method: 'QR', electricianId: 'U-10482', productId: 'P-001', batchId: 'QB-2611', city: 'Lahore', date: 'Nov 30, 2026 10:42', cash: 25, xp: 50, status: 'Credited', review: '' },
  { id: 'RS-98311', code: 'SC-4471-9921', method: 'Scratch code', electricianId: 'U-10479', productId: 'P-002', batchId: 'QB-2612', city: 'Karachi', date: 'Nov 30, 2026 10:18', cash: 40, xp: 80, status: 'Credited', review: '' },
  { id: 'RS-98310', code: 'QR-983115-C2D9', method: 'QR', electricianId: 'U-10473', productId: 'P-003', batchId: 'QB-2613', city: 'Islamabad', date: 'Nov 30, 2026 09:54', cash: 60, xp: 120, status: 'Suspicious', review: 'Pending review', reason: '14 scans within 10 minutes' },
  { id: 'RS-98309', code: 'QR-983109-D8A3', method: 'QR', electricianId: 'U-10468', productId: 'P-004', batchId: 'QB-2614', city: 'Faisalabad', date: 'Nov 30, 2026 09:31', cash: 0, xp: 0, status: 'Duplicate', review: '', reason: 'Code already redeemed by U-10441' },
  { id: 'RS-98308', code: 'SC-0000-1111', method: 'Scratch code', electricianId: 'U-10455', productId: '', batchId: '', city: 'Multan', date: 'Nov 30, 2026 09:05', cash: 0, xp: 0, status: 'Invalid', review: '', reason: 'Code does not exist' },
  { id: 'RS-98307', code: 'SC-7712-30??', method: 'Scratch code', electricianId: 'U-10441', productId: 'P-001', batchId: 'QB-2611', city: 'Rawalpindi', date: 'Nov 29, 2026 16:46', cash: 25, xp: 50, status: 'Damaged', review: 'Pending review', reason: 'Last two digits unreadable — photo attached' },
  { id: 'RS-98306', code: 'QR-983087-G3D8', method: 'QR', electricianId: 'U-10432', productId: 'P-002', batchId: 'QB-2612', city: 'Gujranwala', date: 'Nov 29, 2026 15:22', cash: 40, xp: 80, status: 'Credited', review: '' },
  { id: 'RS-98305', code: 'QR-983073-H6A2', method: 'QR', electricianId: 'U-10418', productId: 'P-003', batchId: 'QB-2613', city: 'Peshawar', date: 'Nov 29, 2026 13:08', cash: 60, xp: 120, status: 'Credited', review: '' },
  { id: 'RS-98304', code: 'QR-982990-K1L4', method: 'QR', electricianId: 'U-10399', productId: 'P-006', batchId: '', city: 'Lahore', date: 'Nov 29, 2026 11:50', cash: 0, xp: 0, status: 'Ineligible', review: 'Pending review', reason: 'Product not eligible for rewards' },
  { id: 'RS-98303', code: 'SC-5520-1874', method: 'Scratch code', electricianId: 'U-10385', productId: 'P-005', batchId: 'QB-2615', city: 'Karachi', date: 'Nov 28, 2026 17:12', cash: 20, xp: 40, status: 'Credited', review: '' },
  { id: 'RS-98302', code: 'QR-982871-M9P2', method: 'QR', electricianId: 'U-10482', productId: 'P-002', batchId: 'QB-2612', city: 'Lahore', date: 'Nov 28, 2026 12:03', cash: 40, xp: 80, status: 'Credited', review: '' },
];

export const withdrawals = [
  { id: 'W-8801', electricianId: 'U-10482', amount: 5000, method: 'JazzCash', accountTitle: 'Muhammad Ahsan', account: '0300 8124410', date: 'Nov 30, 2026 09:42', status: 'Pending', reference: '', history: [{ status: 'Requested', date: 'Nov 30, 2026 09:42', by: 'Electrician' }] },
  { id: 'W-8798', electricianId: 'U-10479', amount: 3500, method: 'EasyPaisa', accountTitle: 'Bilal Ahmed', account: '0321 6670932', date: 'Nov 30, 2026 08:16', status: 'Pending', reference: '', history: [{ status: 'Requested', date: 'Nov 30, 2026 08:16', by: 'Electrician' }] },
  { id: 'W-8792', electricianId: 'U-10473', amount: 12000, method: 'Bank transfer', bank: 'Meezan Bank', accountTitle: 'Usman Tariq', account: 'PK36 MEZN 0001 2345 6789 0123', date: 'Nov 29, 2026 18:20', status: 'On Hold', reference: '', history: [{ status: 'Requested', date: 'Nov 29, 2026 18:20', by: 'Electrician' }, { status: 'On Hold', date: 'Nov 29, 2026 19:02', by: 'Sarah Ahmed', note: 'Verify bank account title' }] },
  { id: 'W-8790', electricianId: 'U-10441', amount: 4000, method: 'JazzCash', accountTitle: 'Saqib Hussain', account: '0312 7059821', date: 'Nov 29, 2026 12:10', status: 'Processing', reference: '', history: [{ status: 'Requested', date: 'Nov 29, 2026 12:10', by: 'Electrician' }, { status: 'Approved', date: 'Nov 29, 2026 14:00', by: 'Sarah Ahmed' }, { status: 'Processing', date: 'Nov 29, 2026 15:30', by: 'Sarah Ahmed' }] },
  { id: 'W-8784', electricianId: 'U-10468', amount: 1500, method: 'JazzCash', accountTitle: 'Hassan Raza', account: '0301 9240184', date: 'Nov 28, 2026 10:05', status: 'Paid', reference: 'JC-77120934', history: [{ status: 'Requested', date: 'Nov 28, 2026 10:05', by: 'Electrician' }, { status: 'Approved', date: 'Nov 28, 2026 11:00', by: 'Sarah Ahmed' }, { status: 'Paid', date: 'Nov 28, 2026 16:40', by: 'Sarah Ahmed', note: 'Ref JC-77120934' }] },
  { id: 'W-8779', electricianId: 'U-10455', amount: 5000, method: 'EasyPaisa', accountTitle: 'K. Iqbal', account: '0345 2086651', date: 'Nov 27, 2026 09:30', status: 'Rejected', reference: '', history: [{ status: 'Requested', date: 'Nov 27, 2026 09:30', by: 'Electrician' }, { status: 'Rejected', date: 'Nov 27, 2026 12:15', by: 'Sarah Ahmed', note: 'Account blocked for suspicious scans' }] },
];

export const ledger = [
  { id: 'TX-50121', electricianId: 'U-10482', date: 'Nov 30, 2026 10:42', type: 'Scan reward', amount: 25, reference: 'RS-98312', note: '', by: 'System' },
  { id: 'TX-50120', electricianId: 'U-10479', date: 'Nov 30, 2026 10:18', type: 'Scan reward', amount: 40, reference: 'RS-98311', note: '', by: 'System' },
  { id: 'TX-50119', electricianId: 'U-10432', date: 'Nov 29, 2026 15:22', type: 'Scan reward', amount: 40, reference: 'RS-98306', note: '', by: 'System' },
  { id: 'TX-50118', electricianId: 'U-10441', date: 'Nov 29, 2026 14:00', type: 'Withdrawal', amount: -4000, reference: 'W-8790', note: 'Held for payout', by: 'Sarah Ahmed' },
  { id: 'TX-50117', electricianId: 'U-10479', date: 'Nov 29, 2026 10:00', type: 'Mission reward', amount: 250, reference: 'M-201', note: 'Scan & Earn completed', by: 'System' },
  { id: 'TX-50116', electricianId: 'U-10468', date: 'Nov 28, 2026 11:00', type: 'Withdrawal', amount: -1500, reference: 'W-8784', note: '', by: 'Sarah Ahmed' },
  { id: 'TX-50115', electricianId: 'U-10473', date: 'Nov 27, 2026 18:00', type: 'Referral reward', amount: 500, reference: 'RF-10473', note: '', by: 'System' },
  { id: 'TX-50114', electricianId: 'U-10399', date: 'Nov 27, 2026 12:30', type: 'Manual credit', amount: 200, reference: 'ADJ-0012', note: 'Compensation for damaged scratch code', by: 'Sarah Ahmed' },
  { id: 'TX-50113', electricianId: 'U-10455', date: 'Nov 26, 2026 16:10', type: 'Manual debit', amount: -300, reference: 'ADJ-0011', note: 'Reversal of duplicate scan credit', by: 'Sarah Ahmed' },
  { id: 'TX-50112', electricianId: 'U-10482', date: 'Nov 25, 2026 09:00', type: 'Campaign reward', amount: 1000, reference: 'C-301', note: 'Winter Wiring tier reward', by: 'System' },
];

export const rankLevels = [
  { id: 'RK-01', name: 'Starter', minXp: 0, perks: 'Basic scan rewards', status: 'Active' },
  { id: 'RK-02', name: 'Bronze', minXp: 1000, perks: '+5% scan XP', status: 'Active' },
  { id: 'RK-03', name: 'Silver', minXp: 5000, perks: '+10% scan XP, monthly mission access', status: 'Active' },
  { id: 'RK-04', name: 'Gold', minXp: 10000, perks: '+15% scan XP, priority withdrawals', status: 'Active' },
  { id: 'RK-05', name: 'Platinum', minXp: 18000, perks: '+20% scan XP, Ride to Win bonus entries', status: 'Active' },
];

export const xpRules = [
  { id: 'XR-01', activity: 'Reward QR / scratch scan', xp: 50, limit: '20 per day', status: 'Active' },
  { id: 'XR-02', activity: 'Coil authenticity check', xp: 10, limit: '10 per day', status: 'Active' },
  { id: 'XR-03', activity: 'Mission completed', xp: 200, limit: 'Per mission', status: 'Active' },
  { id: 'XR-04', activity: 'Successful referral', xp: 500, limit: '10 per month', status: 'Active' },
  { id: 'XR-05', activity: 'Profile completion', xp: 150, limit: 'Once', status: 'Active' },
];

export const badges = [
  { id: 'B-01', name: 'First Scan', criteria: 'Complete the first reward scan', holders: 1892, icon: '✦', status: 'Active' },
  { id: 'B-02', name: 'Scan Streak', criteria: 'Scan products 7 days in a row', holders: 423, icon: '⚡', status: 'Active' },
  { id: 'B-03', name: 'Community Builder', criteria: 'Refer 5 active electricians', holders: 218, icon: '♧', status: 'Active' },
  { id: 'B-04', name: 'Genuine Guardian', criteria: 'Report a verified fake coil', holders: 37, icon: '◆', status: 'Active' },
  { id: 'B-05', name: 'Early Bird', criteria: 'Joined during launch month', holders: 1200, icon: '✹', status: 'Inactive' },
];

export const xpHistory = [
  { id: 'XP-9846', electricianId: 'U-10482', activity: 'Reward QR / scratch scan', xp: 50, date: 'Nov 30, 2026 10:42', reference: 'RS-98312' },
  { id: 'XP-9845', electricianId: 'U-10479', activity: 'Reward QR / scratch scan', xp: 80, date: 'Nov 30, 2026 10:18', reference: 'RS-98311' },
  { id: 'XP-9844', electricianId: 'U-10482', activity: 'Coil authenticity check', xp: 10, date: 'Nov 30, 2026 10:38', reference: 'CV-7710' },
  { id: 'XP-9843', electricianId: 'U-10479', activity: 'Mission completed', xp: 500, date: 'Nov 29, 2026 10:00', reference: 'M-201' },
  { id: 'XP-9842', electricianId: 'U-10473', activity: 'Successful referral', xp: 500, date: 'Nov 27, 2026 18:00', reference: 'RF-10473' },
  { id: 'XP-9841', electricianId: 'U-10399', activity: 'Manual adjustment', xp: 100, date: 'Nov 27, 2026 12:30', reference: 'ADJ-0012' },
];

export const missions = [
  { id: 'M-201', title: 'Scan & Earn', type: 'Scan', target: 10, description: 'Scan 10 UCIL products this month', cash: 250, xp: 500, start: 'Nov 01, 2026', end: 'Nov 30, 2026', status: 'Active' },
  { id: 'M-202', title: 'Refer a Ustaad', type: 'Referral', target: 3, description: 'Refer 3 electricians who complete their first scan', cash: 500, xp: 1000, start: 'Nov 01, 2026', end: 'Dec 15, 2026', status: 'Active' },
  { id: 'M-203', title: 'Complete Your Profile', type: 'Profile', target: 1, description: 'Add CNIC, city and payout details', cash: 100, xp: 200, start: 'Oct 15, 2026', end: 'Dec 31, 2026', status: 'Active' },
  { id: 'M-204', title: 'Genuine Check Week', type: 'Coil verification', target: 5, description: 'Verify 5 coils for authenticity', cash: 150, xp: 300, start: 'Dec 01, 2026', end: 'Dec 07, 2026', status: 'Draft' },
  { id: 'M-199', title: 'October Scan Sprint', type: 'Scan', target: 15, description: 'Scan 15 products in October', cash: 300, xp: 600, start: 'Oct 01, 2026', end: 'Oct 31, 2026', status: 'Completed' },
];

export const missionParticipants = [
  { id: 'MP-01', missionId: 'M-201', electricianId: 'U-10482', progress: 8, status: 'In Progress', joined: 'Nov 02, 2026', reward: 'Pending' },
  { id: 'MP-02', missionId: 'M-201', electricianId: 'U-10479', progress: 10, status: 'Completed', joined: 'Nov 03, 2026', reward: 'Credited' },
  { id: 'MP-03', missionId: 'M-201', electricianId: 'U-10441', progress: 6, status: 'In Progress', joined: 'Nov 04, 2026', reward: 'Pending' },
  { id: 'MP-04', missionId: 'M-202', electricianId: 'U-10473', progress: 2, status: 'In Progress', joined: 'Nov 05, 2026', reward: 'Pending' },
  { id: 'MP-05', missionId: 'M-203', electricianId: 'U-10468', progress: 1, status: 'Completed', joined: 'Nov 06, 2026', reward: 'Credited' },
  { id: 'MP-06', missionId: 'M-203', electricianId: 'U-10385', progress: 0, status: 'In Progress', joined: 'Nov 08, 2026', reward: 'Pending' },
  { id: 'MP-07', missionId: 'M-199', electricianId: 'U-10399', progress: 15, status: 'Completed', joined: 'Oct 02, 2026', reward: 'Credited' },
];

export const campaigns = [
  {
    id: 'C-302', title: 'Ride to Win — Honda CD 70', type: 'Ride to Win', start: 'Sep 01, 2026', end: 'Dec 15, 2026', status: 'Active', participants: 6120,
    description: 'Every valid reward scan earns one lucky-draw entry. Platinum members earn double entries.',
    banner: { headline: 'Ride home a Honda CD 70', subline: 'Every scan is an entry', active: true },
    prizeTiers: [{ id: 'T1', name: 'Grand prize', prize: 'Honda CD 70', winners: 3 }, { id: 'T2', name: 'Runner up', prize: 'Rs. 25,000 wallet credit', winners: 10 }, { id: 'T3', name: 'Lucky draw', prize: 'UCIL tool kit', winners: 50 }],
    winners: [{ id: 'WN-01', electricianId: 'U-10473', tier: 'Runner up', status: 'Notified', date: 'Oct 31, 2026' }],
  },
  {
    id: 'C-301', title: 'Winter Wiring Rewards', type: 'Seasonal', start: 'Nov 01, 2026', end: 'Dec 31, 2026', status: 'Active', participants: 2840,
    description: 'Double cash rewards on 2.5mm and 4mm house wiring scans.',
    banner: { headline: 'Double rewards this winter', subline: 'On 2.5mm & 4mm wiring', active: true },
    prizeTiers: [{ id: 'T1', name: 'Top scanner', prize: 'Rs. 10,000 wallet credit', winners: 5 }],
    winners: [],
  },
  {
    id: 'C-303', title: 'Ustaad Naya Saal', type: 'Seasonal', start: 'Jan 01, 2027', end: 'Jan 31, 2027', status: 'Scheduled', participants: 0,
    description: 'New year bonus XP on every scan.',
    banner: { headline: 'Naya saal, naye rewards', subline: 'Bonus XP all January', active: false },
    prizeTiers: [], winners: [],
  },
  {
    id: 'C-295', title: 'Independence Day Scan Fest', type: 'Seasonal', start: 'Aug 01, 2026', end: 'Aug 31, 2026', status: 'Completed', participants: 4310,
    description: '14% bonus on all scans for August.',
    banner: { headline: 'Jashn-e-Azadi bonus', subline: '14% extra on every scan', active: false },
    prizeTiers: [{ id: 'T1', name: 'Top 14', prize: 'Rs. 14,000 wallet credit', winners: 14 }],
    winners: [{ id: 'WN-02', electricianId: 'U-10399', tier: 'Top 14', status: 'Delivered', date: 'Sep 05, 2026' }, { id: 'WN-03', electricianId: 'U-10482', tier: 'Top 14', status: 'Delivered', date: 'Sep 05, 2026' }],
  },
];

export const dealers = [
  { id: 'D-01', name: 'Al-Madina Electric Store', contact: 'Abdul Rehman', phone: '+92 300 413 8752', city: 'Lahore', area: 'Hall Road', address: 'Shop 14, Hall Road', status: 'Active' },
  { id: 'D-02', name: 'City Cable Centre', contact: 'Faisal Mahmood', phone: '+92 321 897 1023', city: 'Karachi', area: 'Saddar', address: 'Plot 22, Abdullah Haroon Road', status: 'Active' },
  { id: 'D-03', name: 'New Pak Electric', contact: 'Tariq Javed', phone: '+92 333 229 4018', city: 'Islamabad', area: 'Blue Area', address: 'Office 3, Jinnah Avenue', status: 'Active' },
  { id: 'D-04', name: 'Makkah Traders', contact: 'Sohail Akram', phone: '+92 301 712 6630', city: 'Faisalabad', area: 'Karkhana Bazar', address: 'Shop 7, Karkhana Bazar', status: 'Inactive' },
  { id: 'D-05', name: 'Peshawar Wire House', contact: 'Gul Khan', phone: '+92 334 112 9087', city: 'Peshawar', area: 'Khyber Bazar', address: 'Shop 41, Khyber Bazar', status: 'Active' },
];

export const referrals = [
  { id: 'RF-10482', referrerId: 'U-10482', referredId: 'U-10479', date: 'Nov 24, 2026', status: 'Rewarded', cash: 500, xp: 500 },
  { id: 'RF-10479', referrerId: 'U-10479', referredId: 'U-10501', date: 'Nov 29, 2026', status: 'Pending', cash: 0, xp: 0 },
  { id: 'RF-10473', referrerId: 'U-10473', referredId: 'U-10468', date: 'Nov 21, 2026', status: 'Rewarded', cash: 500, xp: 500 },
  { id: 'RF-10468', referrerId: 'U-10468', referredId: 'U-10455', date: 'Nov 20, 2026', status: 'Rejected', cash: 0, xp: 0, note: 'Referred account blocked' },
  { id: 'RF-10455', referrerId: 'U-10441', referredId: 'U-10502', date: 'Nov 30, 2026', status: 'Pending', cash: 0, xp: 0 },
  { id: 'RF-10450', referrerId: 'U-10399', referredId: 'U-10385', date: 'Nov 18, 2026', status: 'Qualified', cash: 0, xp: 0 },
];

export const notifications = [
  { id: 'N-104', category: 'Payment', title: 'Withdrawal paid', message: 'Rs. 1,500 has been sent to your JazzCash account.', audience: 'Specific electrician', target: 'U-10468', language: 'Urdu', date: 'Nov 28, 2026 16:41', status: 'Sent', recipients: 1 },
  { id: 'N-103', category: 'Redemption', title: 'Reward credited', message: 'Rs. 40 added to your wallet for scanning PVC 4mm.', audience: 'Specific electrician', target: 'U-10479', language: 'Urdu', date: 'Nov 30, 2026 10:18', status: 'Sent', recipients: 1 },
  { id: 'N-102', category: 'Payment', title: 'Withdrawals processing update', message: 'Withdrawal requests submitted after 5 PM are processed the next working day.', audience: 'All electricians', target: '', language: 'English', date: 'Nov 26, 2026 12:00', status: 'Sent', recipients: 10420 },
  { id: 'N-101', category: 'Redemption', title: 'Scratch code under review', message: 'Your damaged scratch code is being reviewed. We will update you within 48 hours.', audience: 'Specific electrician', target: 'U-10441', language: 'English', date: 'Nov 29, 2026 16:50', status: 'Sent', recipients: 1 },
];

export const support = {
  contact: { helpline: '0800-UCIL (8245)', whatsapp: '+92 300 0008245', email: 'ustaad@ucil.com.pk', hours: 'Mon–Sat, 9:00 AM – 6:00 PM' },
  faqs: [
    { id: 'F-01', lang: 'en', question: 'How do I redeem a reward QR code?', answer: 'Open Scan & Earn, point the camera at the QR inside the coil pack, and the reward is added to your wallet.', status: 'Published' },
    { id: 'F-02', lang: 'en', question: 'My scratch code is damaged. What should I do?', answer: 'Enter the readable digits and upload a photo. Our team reviews damaged codes within 48 hours.', status: 'Published' },
    { id: 'F-03', lang: 'en', question: 'When will my withdrawal be paid?', answer: 'Approved withdrawals are paid within 2 working days to your JazzCash, EasyPaisa or bank account.', status: 'Published' },
    { id: 'F-04', lang: 'en', question: 'How do I check if a coil is genuine?', answer: 'Use Verify Coil and enter the serial printed on the coil label.', status: 'Draft' },
    { id: 'F-05', lang: 'ur', question: 'انعامی QR کوڈ کیسے استعمال کریں؟', answer: 'اسکین اینڈ ارن کھولیں اور کوائل پیک کے اندر موجود QR کوڈ اسکین کریں۔ انعام آپ کے والٹ میں شامل ہو جائے گا۔', status: 'Published' },
    { id: 'F-06', lang: 'ur', question: 'رقم نکلوانے میں کتنا وقت لگتا ہے؟', answer: 'منظور شدہ رقم 2 کاروباری دنوں میں آپ کے اکاؤنٹ میں بھیج دی جاتی ہے۔', status: 'Published' },
  ],
  terms: { body: '1. Eligibility\nUCIL Ustaad is available to registered electricians in Pakistan.\n\n2. Rewards\nRewards are credited only for valid, unused codes on eligible UCIL products. UCIL may reverse rewards obtained through duplicate, tampered or fraudulent scans.\n\n3. Withdrawals\nWithdrawals are subject to the minimum and maximum limits shown in the app and are processed manually.', version: '1.3', updated: 'Oct 20, 2026' },
  privacy: { body: 'UCIL collects your name, phone number, CNIC, city and scan activity to operate the rewards program, process payouts and prevent fraud.\n\nWe do not sell personal data. You may request account deletion from Profile > Delete account.', version: '1.1', updated: 'Sep 02, 2026' },
};

export const settings = {
  general: { appName: 'UCIL Ustaad', currency: 'PKR', timezone: 'Asia/Karachi', maintenance: false },
  rewards: { rewardsEnabled: true, dailyCashCap: 2500, xpEnabled: true, xpMultiplierWeekend: 1 },
  qr: { maxScansPerDay: 30, duplicateWindowHours: 24, autoFlagScansPer10Min: 10, allowDamagedReview: true, coilCheckEnabled: true },
  withdrawals: { min: 500, max: 50000, perDayRequests: 1, slaDays: 2, jazzcash: true, easypaisa: true, bank: true },
  language: { default: 'Urdu', urduEnabled: true, englishEnabled: true },
  referral: { enabled: true, referrerCash: 500, referrerXp: 500, refereeCash: 100, qualifyScans: 3, monthlyCap: 10 },
};

export const activity = [
  { id: 'A-9', date: 'Nov 30, 2026 10:42', text: 'Muhammad Ahsan redeemed QR-983124-A7F2', kind: 'scan' },
  { id: 'A-8', date: 'Nov 30, 2026 09:54', text: 'Scan RS-98310 auto-flagged as suspicious', kind: 'flag' },
  { id: 'A-7', date: 'Nov 30, 2026 09:47', text: 'Fake coil reported in Faisalabad (CV-7708)', kind: 'flag' },
  { id: 'A-6', date: 'Nov 30, 2026 09:42', text: 'Withdrawal W-8801 requested — Rs. 5,000', kind: 'wallet' },
  { id: 'A-5', date: 'Nov 30, 2026 08:20', text: 'Waqas Javed registered — awaiting verification', kind: 'user' },
];
