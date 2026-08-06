import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'ghost_fx_academy_secret_jwt_key_2026_gold_luxury';
const APPS_SCRIPT_WEB_APP_URL = process.env.APPS_SCRIPT_WEB_APP_URL || 'https://script.google.com/macros/s/AKfycbwKiXLtSfnfE6cgMRwWprKCIMTxtqqac2Wb3em1xbG0cJ87VdQ1SxiebJMDL1zT3iVR3A/exec';

// Enable CORS and JSON parsing (10mb for receipt uploads)
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));

// In-Memory / File Persistent Database Store
const DATA_FILE = path.join(process.cwd(), 'ghostfx_data.json');

interface DatabaseSchema {
  users: any[];
  receipts: any[];
  announcements: any[];
  notifications: any[];
  supportTickets: any[];
  bankDetails: any;
  liveClasses: any[];
  communityPosts: any[];
  communityMessages: any[];
  resources: any[];
}

let db: DatabaseSchema = {
  users: [],
  receipts: [],
  notifications: [],
  supportTickets: [],
  bankDetails: {
    bankName: 'OPay',
    accountName: 'Isreal Emmanuel',
    accountNumber: '8087423429',
    swiftCode: 'OPAY',
    currency: 'NGN (₦)',
    feeAmount: 42000,
    instructions: 'Please transfer 42,000 Naira (₦42,000) to the OPay account provided (Account Name: Isreal Emmanuel, Account Number: 8087423429). Include your full name or registered email as the transaction reference. Take a screenshot or download the official payment receipt and upload it below for fast verification.',
    deadlineHours: 48,
  },
  liveClasses: [],
  announcements: [],
  communityPosts: [],
  communityMessages: [],
  resources: [],
};

// Course Data (Static Seeded Catalog)
const COURSES = [
  {
    id: 'ghost-smc-mastery',
    title: 'Ghost FX Institutional SMC & Order Flow Blueprint',
    subtitle: 'The Ultimate A-Z Guide to Trading Like Market Makers and Central Banks',
    description: 'Learn how financial institutions manipulate retail liquidity, identify high-probability order blocks, fair value gaps, and execute precision trades with minimal drawdown.',
    category: 'Forex & Commodities',
    level: 'Institutional Masterclass',
    durationHours: 32,
    modulesCount: 4,
    lessonsCount: 12,
    bannerUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
    modules: [
      {
        id: 'mod-1',
        title: 'Module 1: Foundations of Institutional Trading',
        description: 'Dismantling Retail Myths and Understanding Market Structure Shift (MSS)',
        order: 1,
        lessons: [
          {
            id: 'les-101',
            moduleId: 'mod-1',
            title: 'Lesson 1.1: Why Retail Traders Fail & How Institutions Control Price',
            duration: '18:45',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'In-depth overview of how liquidity pools, stop hunts, and institutional algorithms build daily ranges.',
            isFreePreview: true,
            order: 1,
            pdfResources: [
              { name: 'Institutional Market Structure Guide.pdf', url: '#', size: '2.4 MB' }
            ]
          },
          {
            id: 'les-102',
            moduleId: 'mod-1',
            title: 'Lesson 1.2: Mapping High-Timeframe Market Structure & Trend Shifts',
            duration: '24:10',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Mastering Break of Structure (BOS) vs Change of Character (CHOCH) across 4H, 1H, and 15m timeframes.',
            isFreePreview: false,
            order: 2,
            pdfResources: [
              { name: 'BOS vs CHOCH Cheat Sheet.pdf', url: '#', size: '1.8 MB' }
            ]
          },
          {
            id: 'les-103',
            moduleId: 'mod-1',
            title: 'Lesson 1.3: Premium vs Discount Pricing Arrays',
            duration: '21:00',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Using Fibonacci equilibrium levels to buy low in discount and sell high in premium zones.',
            isFreePreview: false,
            order: 3,
          }
        ]
      },
      {
        id: 'mod-2',
        title: 'Module 2: Liquidity Engineering & Order Blocks',
        description: 'Pinpointing High-Probability Supply & Demand Zones and Imbalances',
        order: 2,
        lessons: [
          {
            id: 'les-201',
            moduleId: 'mod-2',
            title: 'Lesson 2.1: Identifying Valid Order Blocks & Breaker Blocks',
            duration: '31:20',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Learn the exact characteristics of institutional order blocks that hold price upon retest.',
            isFreePreview: false,
            order: 1,
            pdfResources: [
              { name: 'Order Block Validation Flowchart.pdf', url: '#', size: '3.1 MB' }
            ]
          },
          {
            id: 'les-202',
            moduleId: 'mod-2',
            title: 'Lesson 2.2: Fair Value Gaps (FVG) & Liquidity Void Inefficiencies',
            duration: '26:45',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'How price returns to balance liquidity imbalances before aggressive continuation.',
            isFreePreview: false,
            order: 2,
          },
          {
            id: 'les-203',
            moduleId: 'mod-2',
            title: 'Lesson 2.3: Asian Range Sweeps & Session Liquidity Timing (London/NY)',
            duration: '29:15',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Exploiting London Open Judas swings and New York session continuation setups.',
            isFreePreview: false,
            order: 3,
            pdfResources: [
              { name: 'Session Timing & Kill Zones Map.pdf', url: '#', size: '1.5 MB' }
            ]
          }
        ]
      },
      {
        id: 'mod-3',
        title: 'Module 3: Precision Entry Models & Risk Architecture',
        description: 'Executing Low-Risk, High-Reward Trades with Strict Risk Rules',
        order: 3,
        lessons: [
          {
            id: 'les-301',
            moduleId: 'mod-3',
            title: 'Lesson 3.1: The 1-Minute & 5-Minute Entry Model Blueprint',
            duration: '35:50',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Step-by-step entry protocol for sniping 1:5+ Risk-to-Reward ratios.',
            isFreePreview: false,
            order: 1,
          },
          {
            id: 'les-302',
            moduleId: 'mod-3',
            title: 'Lesson 3.2: Position Sizing & Drawdown Control Algorithm',
            duration: '22:30',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Calculating lot sizes dynamically so you never risk more than 0.5% - 1% per trade.',
            isFreePreview: false,
            order: 2,
            pdfResources: [
              { name: 'Ghost FX Excel Position Size Calculator.xlsx', url: '#', size: '512 KB' }
            ]
          },
          {
            id: 'les-303',
            moduleId: 'mod-3',
            title: 'Lesson 3.3: Managing Partial Profits & Trailing Stops',
            duration: '20:15',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'How to scale out at key liquidity pools and secure risk-free positions.',
            isFreePreview: false,
            order: 3,
          }
        ]
      },
      {
        id: 'mod-4',
        title: 'Module 4: Funded Account Mastery & Trader Psychology',
        description: 'Passing $500 - $1,000 Prop Firm Challenges and Achieving Consistency',
        order: 4,
        lessons: [
          {
            id: 'les-401',
            moduleId: 'mod-4',
            title: 'Lesson 4.1: Prop Firm Rules (FTMO, MFF, Surge) & Challenge Strategy',
            duration: '28:10',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Tailored rules for clearing Phase 1 and Phase 2 without breaching daily drawdown limits.',
            isFreePreview: false,
            order: 1,
            pdfResources: [
              { name: 'Prop Firm Challenge Survival Checklist.pdf', url: '#', size: '2.1 MB' }
            ]
          },
          {
            id: 'les-402',
            moduleId: 'mod-4',
            title: 'Lesson 4.2: Mastering Trading Psychology & Emotional Discipline',
            duration: '25:40',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Eliminating FOMO, revenge trading, and over-leveraging through structured trading routines.',
            isFreePreview: false,
            order: 2,
          },
          {
            id: 'les-403',
            moduleId: 'mod-4',
            title: 'Lesson 4.3: Building Your Personal Ghost FX Trading Plan & Capstone',
            duration: '38:00',
            videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
            description: 'Finalizing your written trading rules and submitting your trading journal capstone.',
            isFreePreview: false,
            order: 3,
            pdfResources: [
              { name: 'Ghost FX Official Trading Plan Template.pdf', url: '#', size: '1.2 MB' }
            ]
          }
        ]
      }
    ]
  }
];

// Helper function to get valid Google Sheets Webhook URL
function getGoogleSheetWebhookUrl(): string | null {
  const envUrl = process.env.APPS_SCRIPT_WEB_APP_URL;
  if (envUrl && typeof envUrl === 'string' && (envUrl.startsWith('http://') || envUrl.startsWith('https://'))) {
    return envUrl;
  }
  const defaultUrl = 'https://script.google.com/macros/s/AKfycbwKiXLtSfnfE6cgMRwWprKCIMTxtqqac2Wb3em1xbG0cJ87VdQ1SxiebJMDL1zT3iVR3A/exec';
  if (defaultUrl && (defaultUrl.startsWith('http://') || defaultUrl.startsWith('https://'))) {
    return defaultUrl;
  }
  return null;
}

// Load persistent DB from disk if exists
function loadDatabase(): DatabaseSchema {
  try {
    const data = fs.readFileSync(path.join(process.cwd(), 'database.json'), 'utf-8');
    const parsed = JSON.parse(data);
    if (parsed && typeof parsed === 'object') {
      db = { ...db, ...parsed };
    }
  } catch (err) {
    // Start with default db schema if file not found
  }
  return db;
}

// Save persistent DB to disk
function saveDatabase() {
  try {
    fs.writeFileSync(path.join(process.cwd(), 'database.json'), JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Failed to save database:', err);
  }
}

// Seed default admin user & ensure updated bank details
async function seedInitialData() {
  // Always ensure default bank details reflect OPay and 42,000 Naira
  db.bankDetails = {
    bankName: 'OPay',
    accountName: 'Isreal Emmanuel',
    accountNumber: '8087423429',
    swiftCode: 'OPAYNG',
    currency: 'NGN (₦)',
    feeAmount: 45000,
    instructions: 'Please transfer 45,000 Naira (₦45,000) to the OPay account provided (Account Name: Isreal Emmanuel, Account Number: 8087423429). Include your full name or registered email as the transaction reference. Take a screenshot or download the official payment receipt and upload it below for fast verification.',
    deadlineHours: 48,
  };

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@ghostfxacademy.com';
  const existingAdmin = db.users.find(u => u.email.toLowerCase() === adminEmail.toLowerCase());
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('AdminGhostFX2026!', 10);
    const adminUser = {
      id: 'admin-1',
      firstName: 'Ghost FX',
      lastName: 'Master Admin',
      email: adminEmail,
      phone: '+1 (800) 555-GHOST',
      country: 'Nigeria',
      passwordHash,
      role: 'admin',
      paymentStatus: 'approved',
      isVip: true,
      agreedToTerms: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedLessons: ['les-101', 'les-102'],
      bookmarkedLessons: ['les-201'],
      recentlyViewedLessons: ['les-101'],
      settings: {
        displayName: 'Ghost FX Master Admin',
        phone: '+1 (800) 555-GHOST',
        country: 'Nigeria',
        theme: 'dark',
        emailNotifications: true,
        liveClassAlerts: true,
        marketUpdates: true,
        profileVisibility: 'public',
        whoCanMessageMe: 'everyone',
        whoCanAddMe: 'everyone',
        language: 'English (US)',
      }
    };
    db.users.push(adminUser);
    console.log(`Seeded Admin User: ${adminEmail}`);
  }

  // Seed initial registered students if none exist
  const sampleStudents = [
    {
      id: 'std-101',
      firstName: 'Emmanuel',
      lastName: 'Okon',
      email: 'emmanuel.okon@gmail.com',
      phone: '+2348031234567',
      country: 'Nigeria',
      role: 'student',
      paymentStatus: 'pending_approval',
      isVip: false,
      agreedToTerms: true,
      createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      completedLessons: ['les-101'],
      bookmarkedLessons: [],
      recentlyViewedLessons: ['les-101'],
    },
    {
      id: 'std-102',
      firstName: 'Blessing',
      lastName: 'Adebayo',
      email: 'blessing.adebayo@yahoo.com',
      phone: '+2348149876543',
      country: 'Nigeria',
      role: 'student',
      paymentStatus: 'pending_approval',
      isVip: false,
      agreedToTerms: true,
      createdAt: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
      completedLessons: ['les-101'],
      bookmarkedLessons: ['les-102'],
      recentlyViewedLessons: ['les-101'],
    },
    {
      id: 'std-103',
      firstName: 'David',
      lastName: 'Nwachukwu',
      email: 'david.nwa@gmail.com',
      phone: '+2347065551234',
      country: 'Nigeria',
      role: 'student',
      paymentStatus: 'approved',
      isVip: true,
      agreedToTerms: true,
      createdAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
      completedLessons: ['les-101', 'les-102', 'les-201'],
      bookmarkedLessons: ['les-202'],
      recentlyViewedLessons: ['les-201'],
    }
  ];

  for (const std of sampleStudents) {
    if (!db.users.some(u => u.id === std.id || u.email === std.email)) {
      const passwordHash = await bcrypt.hash('Student123!', 10);
      db.users.push({ ...std, passwordHash });
    }
  }

  // Seed initial receipts if empty
  if (!db.receipts || db.receipts.length === 0) {
    const sampleReceipts = [
      {
        id: 'rcpt-opay-1001',
        userId: 'std-101',
        userEmail: 'emmanuel.okon@gmail.com',
        userName: 'Emmanuel Okon',
        fileName: 'OPay_Transfer_Receipt_45000.jpg',
        fileType: 'image/jpeg',
        fileSize: 245120,
        fileDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23060906"/><rect x="20" y="20" width="560" height="360" rx="16" fill="%230e180e" stroke="%2325F431" stroke-width="2"/><text x="300" y="60" fill="%2325F431" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle">OPAY TRANSACTION RECEIPT</text><text x="300" y="90" fill="%23a3a3a3" font-size="12" font-family="sans-serif" text-anchor="middle">SUCCESSFUL TRANSFER TO GHOST FX ACADEMY</text><line x1="50" y1="110" x2="550" y2="110" stroke="%2325F431" stroke-width="1" opacity="0.3"/><text x="60" y="150" fill="%23ffffff" font-size="14" font-family="sans-serif">Sender: Emmanuel Okon</text><text x="60" y="180" fill="%23ffffff" font-size="14" font-family="sans-serif">Recipient Account: 8087423429 (Isreal Emmanuel)</text><text x="60" y="210" fill="%23ffffff" font-size="14" font-family="sans-serif">Bank Name: OPay Digital Services</text><text x="60" y="240" fill="%2325F431" font-size="20" font-family="sans-serif" font-weight="bold">Amount Transferred: &#8358;45,000.00</text><text x="60" y="280" fill="%23a3a3a3" font-size="12" font-family="sans-serif">Ref ID: OPAY202608259918237</text><text x="60" y="310" fill="%23a3a3a3" font-size="12" font-family="sans-serif">Status: SUCCESSFUL / VERIFIED BY OPAY</text></svg>',
        amount: 45000,
        currency: 'NGN (₦)',
        status: 'pending_approval',
        submittedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      },
      {
        id: 'rcpt-opay-1002',
        userId: 'std-102',
        userEmail: 'blessing.adebayo@yahoo.com',
        userName: 'Blessing Adebayo',
        fileName: 'Bank_Payment_Proof_Blessing.png',
        fileType: 'image/png',
        fileSize: 312000,
        fileDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23060906"/><rect x="20" y="20" width="560" height="360" rx="16" fill="%230e180e" stroke="%23fbbf24" stroke-width="2"/><text x="300" y="60" fill="%23fbbf24" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle">BANK TRANSFER PROOF</text><text x="300" y="90" fill="%23a3a3a3" font-size="12" font-family="sans-serif" text-anchor="middle">GHOST FX VIP MASTERCLASS FEE</text><line x1="50" y1="110" x2="550" y2="110" stroke="%23fbbf24" stroke-width="1" opacity="0.3"/><text x="60" y="150" fill="%23ffffff" font-size="14" font-family="sans-serif">Payer Name: Blessing Adebayo</text><text x="60" y="180" fill="%23ffffff" font-size="14" font-family="sans-serif">Beneficiary: Isreal Emmanuel (8087423429)</text><text x="60" y="210" fill="%23ffffff" font-size="14" font-family="sans-serif">Destination Bank: OPay</text><text x="60" y="240" fill="%23fbbf24" font-size="20" font-family="sans-serif" font-weight="bold">Amount Paid: &#8358;45,000.00</text><text x="60" y="280" fill="%23a3a3a3" font-size="12" font-family="sans-serif">Date: August 2026</text><text x="60" y="310" fill="%2325F431" font-size="12" font-family="sans-serif">Status: PENDING ADMIN APPROVAL</text></svg>',
        amount: 45000,
        currency: 'NGN (₦)',
        status: 'pending_approval',
        submittedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
      },
      {
        id: 'rcpt-opay-1003',
        userId: 'std-103',
        userEmail: 'david.nwa@gmail.com',
        userName: 'David Nwachukwu',
        fileName: 'David_Nwa_Receipt_Approved.jpg',
        fileType: 'image/jpeg',
        fileSize: 180000,
        fileDataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23060906"/><rect x="20" y="20" width="560" height="360" rx="16" fill="%230e180e" stroke="%2325F431" stroke-width="2"/><text x="300" y="60" fill="%2325F431" font-size="22" font-family="sans-serif" font-weight="bold" text-anchor="middle">APPROVED PAYMENT RECEIPT</text><text x="300" y="90" fill="%23a3a3a3" font-size="12" font-family="sans-serif" text-anchor="middle">GHOST FX VIP ACCESS UNLOCKED</text><line x1="50" y1="110" x2="550" y2="110" stroke="%2325F431" stroke-width="1" opacity="0.3"/><text x="60" y="150" fill="%23ffffff" font-size="14" font-family="sans-serif">Student Name: David Nwachukwu</text><text x="60" y="180" fill="%23ffffff" font-size="14" font-family="sans-serif">Account Paid: Isreal Emmanuel (8087423429 - OPay)</text><text x="60" y="210" fill="%2325F431" font-size="20" font-family="sans-serif" font-weight="bold">Amount Paid: &#8358;45,000.00</text><text x="60" y="250" fill="%2325F431" font-size="14" font-family="sans-serif" font-weight="bold">Verification Status: APPROVED &amp; VIP ACTIVE</text></svg>',
        amount: 45000,
        currency: 'NGN (₦)',
        status: 'approved',
        submittedAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
        reviewedAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
      }
    ];
    db.receipts = sampleReceipts;
  }
  saveDatabase();
}

loadDatabase();

// Middleware: Verify JWT Token
interface AuthRequest extends Request {
  user?: any;
}

function verifyToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const user = db.users.find(u => u.id === decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session token.' });
  }
}

function verifyAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
  }
  next();
}

function sanitizeUser(user: any) {
  const { passwordHash, ...safe } = user;
  return safe;
}

// Helper: Push notification
function pushNotification(userId: string, title: string, message: string, type: 'payment' | 'announcement' | 'class' | 'assignment' | 'general' = 'general') {
  const notif = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    userId,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(notif);
  saveDatabase();
  return notif;
}

// API ROUTES

// 1. AUTHENTICATION API
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, phone, country, password, confirmPassword, agreeToTerms } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'First Name, Last Name, Email, and Password are required.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ message: 'An account with this email address already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      id: `usr-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || '').trim(),
      country: (country || 'Nigeria').trim(),
      passwordHash,
      role: 'student',
      paymentStatus: 'unpaid',
      isVip: false,
      agreedToTerms: !!agreeToTerms,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedLessons: [],
      bookmarkedLessons: [],
      recentlyViewedLessons: [],
      settings: {
        displayName: `${firstName.trim()} ${lastName.trim()}`,
        phone: (phone || '').trim(),
        country: (country || 'Nigeria').trim(),
        theme: 'dark',
        emailNotifications: true,
        liveClassAlerts: true,
        marketUpdates: true,
        profileVisibility: 'public',
        whoCanMessageMe: 'everyone',
        whoCanAddMe: 'everyone',
        language: 'English (US)',
      }
    };

    db.users.push(newUser);

    // Initial Welcome Notification
    pushNotification(
      newUser.id,
      'Welcome to Ghost FX Academy!',
      'Your free student portal is active. To unlock the full VIP Masterclass curriculum and live trading room, proceed to the Payment section to complete your bank transfer.',
      'general'
    );

    saveDatabase();

    // Forward registration data to Google Apps Script / Google Sheet
    const sheetUrl = getGoogleSheetWebhookUrl();
    if (sheetUrl) {
      fetch(sheetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'USER_REGISTERED',
          name: `${newUser.firstName} ${newUser.lastName}`,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          email: newUser.email,
          phone: newUser.phone || '',
          country: newUser.country || 'Nigeria',
          dateRegistered: newUser.createdAt,
          createdAt: newUser.createdAt,
          paymentStatus: newUser.paymentStatus || 'unpaid',
        }),
      }).catch((err) => console.error('Failed to log registration to Google Sheet:', err));
    }

    const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: sanitizeUser(newUser),
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Registration server error: ' + err.message });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }

    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Incorrect password.' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err: any) {
    res.status(500).json({ message: 'Login error: ' + err.message });
  }
});

app.get('/api/auth/me', verifyToken, (req: AuthRequest, res: Response) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.put('/api/auth/settings', verifyToken, (req: AuthRequest, res: Response) => {
  try {
    const { displayName, phone, country, theme, emailNotifications, liveClassAlerts, marketUpdates, profileVisibility, whoCanMessageMe, whoCanAddMe, language } = req.body;
    const user = req.user;

    user.settings = {
      ...user.settings,
      displayName: displayName ?? user.settings?.displayName,
      phone: phone ?? user.settings?.phone,
      country: country ?? user.settings?.country,
      theme: theme ?? user.settings?.theme,
      emailNotifications: emailNotifications ?? user.settings?.emailNotifications,
      liveClassAlerts: liveClassAlerts ?? user.settings?.liveClassAlerts,
      marketUpdates: marketUpdates ?? user.settings?.marketUpdates,
      profileVisibility: profileVisibility ?? user.settings?.profileVisibility,
      whoCanMessageMe: whoCanMessageMe ?? user.settings?.whoCanMessageMe,
      whoCanAddMe: whoCanAddMe ?? user.settings?.whoCanAddMe,
      language: language ?? user.settings?.language,
    };

    if (phone) user.phone = phone;
    if (country) user.country = country;
    user.updatedAt = new Date().toISOString();

    saveDatabase();
    res.json({ user: sanitizeUser(user) });
  } catch (err: any) {
    res.status(500).json({ message: 'Settings update failed: ' + err.message });
  }
});

app.put('/api/auth/password', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = req.user;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new passwords are required.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.updatedAt = new Date().toISOString();
    saveDatabase();

    res.json({ message: 'Password updated successfully.' });
  } catch (err: any) {
    res.status(500).json({ message: 'Password update error: ' + err.message });
  }
});

app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email required.' });
  // For demo, return success instruction
  res.json({ message: 'Password reset instructions have been dispatched to your email if registered.' });
});

app.get('/api/auth/export-data', verifyToken, (req: AuthRequest, res: Response) => {
  const user = sanitizeUser(req.user);
  const myReceipts = db.receipts.filter(r => r.userId === user.id);
  const myNotifs = db.notifications.filter(n => n.userId === user.id);

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="ghostfx_user_data_${user.id}.json"`);
  res.send(JSON.stringify({ user, receipts: myReceipts, notifications: myNotifs }, null, 2));
});

// 2. PAYMENT & RECEIPT API
app.get('/api/payment/bank-details', (req: Request, res: Response) => {
  res.json(db.bankDetails);
});

app.post('/api/payments/upload-receipt', async (req: Request, res: Response) => {
  try {
    const { userId, userEmail, userName, amount, referenceNumber, receiptUrl, fileDataUrl, paymentMethod } = req.body;

    const receiptLink = fileDataUrl || receiptUrl || '';
    const newReceipt = {
      id: `rcpt_${Date.now()}`,
      userId: userId || 'unknown',
      userEmail: userEmail || 'unknown@example.com',
      userName: userName || 'Student',
      amount: amount || 45000,
      referenceNumber: referenceNumber || `REF-${Date.now()}`,
      receiptUrl: receiptLink,
      fileDataUrl: receiptLink,
      paymentMethod: paymentMethod || 'Bank Transfer',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Store in memory database array
    if (!db.receipts) db.receipts = [];
    db.receipts.unshift(newReceipt);

    // Update user record status
    const user = db.users.find((u: any) => u.id === userId || u.email === userEmail);
    if (user) {
      user.paymentStatus = 'pending';
      user.lastReceiptId = newReceipt.id;
      user.receiptUrl = receiptLink;
      user.fileDataUrl = receiptLink;
    }

    // Save directly to database.json on disk
    saveDatabase();

    // Push entry to Google Sheet
    const rcptSheetUrl1 = getGoogleSheetWebhookUrl();
    if (rcptSheetUrl1) {
      fetch(rcptSheetUrl1, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'RECEIPT_SUBMITTED',
          name: userName || (user ? `${user.firstName} ${user.lastName}` : 'Student'),
          studentName: userName || (user ? `${user.firstName} ${user.lastName}` : 'Student'),
          firstName: user?.firstName || userName || 'Student',
          lastName: user?.lastName || '',
          email: userEmail || user?.email || '',
          phone: user?.phone || '',
          country: user?.country || 'Nigeria',
          registrationDate: user?.createdAt || new Date().toISOString(),
          dateRegistered: user?.createdAt || new Date().toISOString(),
          paymentStatus: 'pending_verification',
          receiptUrl: receiptLink,
          receiptImageUrl: receiptLink,
          amount: newReceipt.amount,
          submittedAt: newReceipt.createdAt
        }),
      }).catch((err) => console.error('Failed to notify Google Sheet:', err));
    }

    return res.status(201).json({
      message: 'Receipt uploaded successfully and is pending admin verification.',
      receipt: newReceipt
    });
  } catch (error) {
    console.error('Error handling receipt upload:', error);
    return res.status(500).json({ message: 'Failed to upload receipt.' });
  }
});

app.post('/api/payment/upload-receipt', verifyToken, (req: AuthRequest, res: Response) => {
  try {
    const { fileName, fileType, fileSize, fileDataUrl, receiptUrl, amount } = req.body;
    const user = req.user;

    const receiptLink = fileDataUrl || receiptUrl || '';
    if (!receiptLink || (!fileName && !receiptUrl)) {
      return res.status(400).json({ message: 'Please select a valid receipt image or document file.' });
    }

    // Size check (Max ~8MB)
    if (fileSize && fileSize > 8 * 1024 * 1024) {
      return res.status(400).json({ message: 'File size exceeds maximum allowed size of 8MB.' });
    }

    const receipt = {
      id: `rcpt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      userId: user.id,
      userEmail: user.email,
      userName: `${user.firstName} ${user.lastName}`,
      fileName: fileName || 'payment_receipt.jpg',
      fileType: fileType || 'image/jpeg',
      fileSize: fileSize || 0,
      fileDataUrl: receiptLink,
      receiptUrl: receiptLink,
      amount: amount || db.bankDetails.feeAmount,
      currency: db.bankDetails.currency,
      status: 'pending_approval',
      submittedAt: new Date().toISOString(),
    };

    db.receipts.unshift(receipt);

    // Update student payment status
    user.paymentStatus = 'pending_approval';
    user.lastReceiptId = receipt.id;
    user.receiptUrl = receiptLink;
    user.fileDataUrl = receiptLink;
    user.updatedAt = new Date().toISOString();

    // Student notification
    pushNotification(
      user.id,
      'Receipt Submitted for Verification',
      'Your payment receipt has been received and is currently under review by our Admin Team. You will receive an instant notification once approved.',
      'payment'
    );

    // Admin notification
    const adminUsers = db.users.filter(u => u.role === 'admin');
    adminUsers.forEach(a => {
      pushNotification(
        a.id,
        'New Payment Receipt Submitted',
        `${user.firstName} ${user.lastName} (${user.email}) uploaded a payment receipt for verification.`,
        'payment'
      );
    });

    saveDatabase();

    // Push notification to Google Sheet
    const rcptSheetUrl2 = getGoogleSheetWebhookUrl();
    if (rcptSheetUrl2) {
      fetch(rcptSheetUrl2, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'RECEIPT_SUBMITTED',
          name: `${user.firstName} ${user.lastName}`.trim(),
          studentName: `${user.firstName} ${user.lastName}`.trim(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone || '',
          country: user.country || 'Nigeria',
          registrationDate: user.createdAt,
          dateRegistered: user.createdAt,
          paymentStatus: 'pending_approval',
          receiptUrl: receiptLink,
          receiptImageUrl: receiptLink,
          amount: receipt.amount,
          submittedAt: receipt.submittedAt
        }),
      }).catch((err) => console.error('Failed to notify Google Sheet of receipt submission:', err));
    }

    res.status(201).json({
      receipt,
      user: sanitizeUser(user),
    });
  } catch (err: any) {
    res.status(500).json({ message: 'Receipt upload error: ' + err.message });
  }
});

app.get('/api/payment/status', verifyToken, (req: AuthRequest, res: Response) => {
  const user = req.user;
  const userReceipt = db.receipts.find(r => r.userId === user.id);
  res.json({
    paymentStatus: user.paymentStatus,
    isVip: user.isVip,
    receipt: userReceipt || null,
  });
});

// 3. COURSES & LESSONS API
app.get('/api/courses', verifyToken, (req: AuthRequest, res: Response) => {
  const isVip = req.user.isVip || req.user.role === 'admin';

  // Return courses with protected video URLs if not VIP
  const sanitizedCourses = COURSES.map(c => ({
    ...c,
    modules: c.modules.map(m => ({
      ...m,
      lessons: m.lessons.map(l => ({
        ...l,
        videoUrl: (isVip || l.isFreePreview) ? l.videoUrl : '',
        locked: !isVip && !l.isFreePreview,
      }))
    }))
  }));

  res.json({ courses: sanitizedCourses });
});

// Get Course Resources (PDFs & Videos attached to modules)
app.get('/api/courses/resources', verifyToken, (req: AuthRequest, res: Response) => {
  const isVip = req.user.isVip || req.user.role === 'admin';
  if (!db.resources) db.resources = [];

  const sanitizedResources = db.resources.map(r => ({
    ...r,
    url: (isVip || !r.requiresVip) ? r.url : '',
    locked: r.requiresVip && !isVip,
  }));

  res.json({ resources: sanitizedResources });
});

// Admin Upload/Attach Course Resource
app.post('/api/admin/courses/resources', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const { title, type, url, moduleId, moduleTitle, fileSize, requiresVip, description } = req.body;
  if (!title || !url || !type || !moduleId) {
    return res.status(400).json({ message: 'Title, type, URL, and moduleId are required.' });
  }

  if (!db.resources) db.resources = [];

  const newResource = {
    id: 'res-' + Date.now(),
    title,
    type: type === 'video' ? 'video' : 'pdf',
    url,
    moduleId,
    moduleTitle: moduleTitle || (
      moduleId === 'mod-1' ? 'Module 1: Foundations of Institutional Trading' :
      moduleId === 'mod-2' ? 'Module 2: Liquidity Engineering & Order Blocks' :
      moduleId === 'mod-3' ? 'Module 3: Precision Entry Models & Risk Architecture' :
      moduleId === 'mod-4' ? 'Module 4: Funded Account Mastery & Trader Psychology' : moduleId
    ),
    fileSize: fileSize || (type === 'pdf' ? '2.5 MB' : '25.0 MB'),
    requiresVip: requiresVip !== undefined ? !!requiresVip : true,
    uploadedAt: new Date().toISOString(),
    description: description || '',
  };

  db.resources.unshift(newResource);
  saveDatabase();

  console.log(`[BACKEND AUDIT] Admin created Course Resource ID=${newResource.id} Title=${newResource.title} Module=${newResource.moduleId}`);
  res.status(201).json({ success: true, resource: newResource, message: 'Resource uploaded and attached successfully.' });
});

// Admin Toggle Resource VIP Tier Requirement
app.patch('/api/admin/courses/resources/:id/vip', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const resourceId = req.params.id;
  if (!db.resources) db.resources = [];
  const resource = db.resources.find(r => r.id === resourceId);
  if (!resource) {
    return res.status(404).json({ message: 'Resource not found.' });
  }

  if (req.body.requiresVip !== undefined) {
    resource.requiresVip = !!req.body.requiresVip;
  } else {
    resource.requiresVip = !resource.requiresVip;
  }

  saveDatabase();
  console.log(`[BACKEND AUDIT] Admin updated Resource ID=${resourceId} VIP=${resource.requiresVip}`);
  res.json({ success: true, resource, message: `Resource "${resource.title}" assigned to ${resource.requiresVip ? 'VIP Tier Only' : 'Public / Free Preview'}.` });
});

// Admin Delete Course Resource
app.delete('/api/admin/courses/resources/:id', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const resourceId = req.params.id;
  if (!db.resources) db.resources = [];
  const index = db.resources.findIndex(r => r.id === resourceId);
  if (index === -1) {
    return res.status(404).json({ message: 'Resource not found.' });
  }

  const deleted = db.resources.splice(index, 1)[0];
  saveDatabase();
  console.log(`[BACKEND AUDIT] Admin deleted Resource ID=${resourceId} Title=${deleted.title}`);
  res.json({ success: true, message: `Resource "${deleted.title}" deleted successfully.` });
});

app.post('/api/courses/lessons/:id/complete', verifyToken, (req: AuthRequest, res: Response) => {
  const lessonId = req.params.id;
  const user = req.user;

  if (!user.completedLessons) user.completedLessons = [];
  if (!user.completedLessons.includes(lessonId)) {
    user.completedLessons.push(lessonId);
    saveDatabase();
  }

  res.json({
    completedLessons: user.completedLessons,
    user: sanitizeUser(user),
  });
});

app.post('/api/courses/lessons/:id/bookmark', verifyToken, (req: AuthRequest, res: Response) => {
  const lessonId = req.params.id;
  const user = req.user;

  if (!user.bookmarkedLessons) user.bookmarkedLessons = [];
  const idx = user.bookmarkedLessons.indexOf(lessonId);
  if (idx > -1) {
    user.bookmarkedLessons.splice(idx, 1);
  } else {
    user.bookmarkedLessons.push(lessonId);
  }
  saveDatabase();

  res.json({ bookmarkedLessons: user.bookmarkedLessons });
});

app.post('/api/courses/lessons/:id/view', verifyToken, (req: AuthRequest, res: Response) => {
  const lessonId = req.params.id;
  const user = req.user;

  if (!user.recentlyViewedLessons) user.recentlyViewedLessons = [];
  user.recentlyViewedLessons = [lessonId, ...user.recentlyViewedLessons.filter((id: string) => id !== lessonId)].slice(0, 5);
  saveDatabase();

  res.json({ recentlyViewedLessons: user.recentlyViewedLessons });
});

// 4. LIVE CLASSES & ANNOUNCEMENTS & NOTIFICATIONS & SUPPORT
app.get('/api/classes', verifyToken, (req: AuthRequest, res: Response) => {
  res.json({ classes: db.liveClasses });
});

app.get('/api/announcements', verifyToken, (req: AuthRequest, res: Response) => {
  res.json({ announcements: db.announcements });
});

app.get('/api/notifications', verifyToken, (req: AuthRequest, res: Response) => {
  const myNotifs = db.notifications.filter(n => n.userId === req.user.id);
  res.json({ notifications: myNotifs });
});

app.put('/api/notifications/:id/read', verifyToken, (req: AuthRequest, res: Response) => {
  const notif = db.notifications.find(n => n.id === req.params.id && n.userId === req.user.id);
  if (notif) {
    notif.read = true;
    saveDatabase();
  }
  res.json({ success: true });
});

app.post('/api/support', verifyToken, (req: AuthRequest, res: Response) => {
  const { subject, message } = req.body;
  if (!subject || !message) return res.status(400).json({ message: 'Subject and message are required.' });

  const ticket = {
    id: `ticket-${Date.now()}`,
    userId: req.user.id,
    userName: `${req.user.firstName} ${req.user.lastName}`,
    userEmail: req.user.email,
    subject,
    message,
    status: 'open',
    createdAt: new Date().toISOString(),
  };

  db.supportTickets.unshift(ticket);
  saveDatabase();

  res.status(201).json({ message: 'Support ticket created successfully. A mentor will reply shortly.', ticket });
});

// 5. ADMIN API
app.get('/api/admin/stats', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const totalStudents = db.users.filter(u => u.role === 'student').length;
  const pendingReceipts = db.receipts.filter(r => r.status === 'pending_approval' || r.status === 'pending').length;
  const approvedReceipts = db.receipts.filter(r => r.status === 'approved').length;
  const feeAmount = db.bankDetails?.feeAmount || 42000;
  const totalRevenue = approvedReceipts * feeAmount;
  const vipCount = db.users.filter(u => u.isVip && u.role === 'student').length;

  res.json({
    totalStudents,
    pendingReceipts,
    approvedReceipts,
    totalRevenue,
    vipCount,
  });
});

app.get('/api/admin/students', verifyToken, verifyAdmin, async (req: Request, res: Response) => {
  const query = (req.query.q as string || '').toLowerCase().trim();
  
  // Reload database from disk to ensure all stored student records are retrieved
  db = loadDatabase();
  
  // Fetch live registered students list from Google Apps Script Web App
  let sheetStudentsCount = 0;
  try {
    const sheetUrl = getGoogleSheetWebhookUrl();
    if (sheetUrl) {
      const sheetRes = await fetch(sheetUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        redirect: 'follow',
      });

      if (sheetRes.ok) {
        const text = await sheetRes.text();
        let parsedData: any = null;
        try {
          parsedData = JSON.parse(text);
        } catch (e) {
          // Response may be HTML/plain or wrapped
        }

        if (parsedData) {
          const rawList = Array.isArray(parsedData)
            ? parsedData
            : (parsedData.students || parsedData.data || parsedData.rows || parsedData.users || []);

          if (Array.isArray(rawList) && rawList.length > 0) {
            rawList.forEach((item: any, idx: number) => {
              let email = '';
              let firstName = '';
              let lastName = '';
              let country = 'Nigeria';
              let paymentStatus = 'pending';

              if (Array.isArray(item)) {
                // Row format e.g. [timestamp, fn, ln, email, country, status]
                email = (item[3] || item[0] || '').toString().trim();
                firstName = (item[1] || 'Student').toString().trim();
                lastName = (item[2] || '').toString().trim();
                country = (item[4] || 'Nigeria').toString().trim();
                paymentStatus = (item[5] || 'pending').toString().trim();
              } else if (typeof item === 'object' && item !== null) {
                email = (item.email || item.Email || '').toString().trim();
                firstName = (item.firstName || item.firstName || item.name || 'Student').toString().trim();
                lastName = (item.lastName || item.lastName || '').toString().trim();
                country = (item.country || item.Country || 'Nigeria').toString().trim();
                paymentStatus = (item.paymentStatus || item.status || 'pending').toString().trim();
              }

              if (email && email.includes('@')) {
                sheetStudentsCount++;
                const existingIndex = db.users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
                const isVipStatus = paymentStatus.toLowerCase() === 'approved' || paymentStatus.toLowerCase() === 'vip';

                if (existingIndex === -1) {
                  db.users.push({
                    id: `usr-gs-${Date.now()}-${idx}`,
                    firstName: firstName || 'Student',
                    lastName: lastName || '',
                    email: email.toLowerCase(),
                    phone: '',
                    country: country || 'Nigeria',
                    passwordHash: '$2a$10$dummyhashforgooglesheetstudentimport2026',
                    role: 'student',
                    paymentStatus: isVipStatus ? 'approved' : 'pending',
                    isVip: isVipStatus,
                    agreedToTerms: true,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    completedLessons: [],
                    bookmarkedLessons: [],
                    recentlyViewedLessons: [],
                    settings: {
                      displayName: `${firstName} ${lastName}`.trim(),
                      country: country || 'Nigeria',
                      theme: 'dark',
                    }
                  });
                } else if (isVipStatus) {
                  db.users[existingIndex].isVip = true;
                  db.users[existingIndex].paymentStatus = 'approved';
                }
              }
            });

            if (sheetStudentsCount > 0) {
              saveDatabase();
            }
          }
        }
      }
    }
  } catch (err: any) {
    console.error('[BACKEND WARN] Optional Google Sheet sync error in /api/admin/students:', err?.message);
  }

  // Cross-collection aggregation between Users and Receipts/Payments
  const students = db.users
    .filter(u => u.role === 'student' || u.role !== 'admin')
    .filter(u => {
      if (!query) return true;
      const fn = (u.firstName || '').toLowerCase();
      const ln = (u.lastName || '').toLowerCase();
      const em = (u.email || '').toLowerCase();
      const ct = (u.country || '').toLowerCase();
      const ps = (u.paymentStatus || '').toLowerCase();
      return fn.includes(query) || ln.includes(query) || em.includes(query) || ct.includes(query) || ps.includes(query);
    })
    .map(u => {
      const safe = sanitizeUser(u);
      // Join user with payment receipts
      const userReceipts = db.receipts.filter(r => r.userId === u.id || (r.userEmail && r.userEmail.toLowerCase() === u.email.toLowerCase()));
      const latestReceipt = userReceipts.length > 0 ? userReceipts[0] : null;
      
      // Auto-reconcile VIP status if approved receipt exists
      const hasApprovedReceipt = userReceipts.some(r => r.status === 'approved');
      if (hasApprovedReceipt && !safe.isVip) {
        u.isVip = true;
        u.paymentStatus = 'approved';
        safe.isVip = true;
        safe.paymentStatus = 'approved';
      }

      return {
        ...safe,
        receipts: userReceipts,
        latestReceipt,
      };
    });

  console.log(`[BACKEND AUDIT] GET /api/admin/students - HTTP 200 - Returned ${students.length} students (Sheet synced: ${sheetStudentsCount}, Query: "${query}")`);
  res.json({ students, sheetStudentsCount });
});

// Serve Live Admin Payments & Receipts Data
const handleGetAdminReceipts = (req: Request, res: Response) => {
  try {
    // Reload database from disk to ensure fresh receipts display
    db = loadDatabase(); 
    const receipts = db.receipts || [];
    
    // Join with user data to ensure student names match
    const payments = receipts.map((rcpt: any) => {
      const student = (db.users || []).find((u: any) => u.id === rcpt.userId || (u.email && u.email.toLowerCase() === rcpt.userEmail?.toLowerCase()));
      return {
        ...rcpt,
        submittedAt: rcpt.submittedAt || rcpt.uploadedAt || rcpt.createdAt || new Date().toISOString(),
        userName: rcpt.userName || (student ? `${student.firstName} ${student.lastName}` : rcpt.userEmail || 'Student'),
        userEmail: rcpt.userEmail || student?.email || 'N/A',
        amount: rcpt.amount || db.bankDetails?.feeAmount || 42000,
      };
    });

    return res.json({ receipts: payments, payments, count: payments.length });
  } catch (error) {
    console.error('Failed to load admin payments/receipts:', error);
    return res.status(500).json({ message: 'Error retrieving payment receipts.' });
  }
};

app.get('/api/admin/receipts', verifyToken, verifyAdmin, handleGetAdminReceipts);
app.get('/api/admin/payments', verifyToken, verifyAdmin, handleGetAdminReceipts);

// Helper for approving payments/receipts
const handleApprovePaymentRecord = (req: Request, res: Response) => {
  const receiptId = req.params.id;
  const receipt = db.receipts.find(r => r.id === receiptId);
  if (!receipt) {
    return res.status(404).json({ message: 'Payment receipt record not found.' });
  }

  receipt.status = 'approved';
  receipt.reviewedAt = new Date().toISOString();

  // Upgrade student user
  const student = db.users.find(u => u.id === receipt.userId || (u.email && u.email.toLowerCase() === receipt.userEmail?.toLowerCase()));
  if (student) {
    student.paymentStatus = 'approved';
    student.isVip = true;
    student.updatedAt = new Date().toISOString();

    pushNotification(
      student.id,
      '🎉 Payment Approved - VIP Access Unlocked!',
      'Congratulations! Your payment has been verified by the Ghost FX Team. You now have lifetime access to the full VIP Masterclass curriculum, video lessons, and live Zoom trading room.',
      'payment'
    );
  }

  saveDatabase();
  console.log(`[BACKEND AUDIT] Approved payment ID=${receiptId} for Student=${receipt.userEmail}. VIP status granted.`);
  res.json({ success: true, message: 'Payment receipt approved. Student upgraded to VIP!' });
};

const handleRejectPaymentRecord = (req: Request, res: Response) => {
  const receiptId = req.params.id;
  const { reason } = req.body;
  const receipt = db.receipts.find(r => r.id === receiptId);
  if (!receipt) {
    return res.status(404).json({ message: 'Payment receipt record not found.' });
  }

  receipt.status = 'rejected';
  receipt.rejectionReason = reason || 'Payment could not be verified against institutional bank statement.';
  receipt.reviewedAt = new Date().toISOString();

  const student = db.users.find(u => u.id === receipt.userId || (u.email && u.email.toLowerCase() === receipt.userEmail?.toLowerCase()));
  if (student) {
    student.paymentStatus = 'rejected';
    student.updatedAt = new Date().toISOString();

    pushNotification(
      student.id,
      'Payment Receipt Status: Action Needed',
      `Your payment receipt was reviewed and rejected. Reason: "${receipt.rejectionReason}". Please re-check your transfer reference and re-upload a clear receipt.`,
      'payment'
    );
  }

  saveDatabase();
  console.log(`[BACKEND AUDIT] Rejected payment ID=${receiptId} for Student=${receipt.userEmail}. Reason: ${receipt.rejectionReason}`);
  res.json({ success: true, message: 'Receipt status set to rejected and student notified.' });
};

app.post('/api/admin/receipts/:id/approve', verifyToken, verifyAdmin, handleApprovePaymentRecord);
app.post('/api/admin/payments/:id/approve', verifyToken, verifyAdmin, handleApprovePaymentRecord);
app.post('/api/admin/receipts/:id/reject', verifyToken, verifyAdmin, handleRejectPaymentRecord);
app.post('/api/admin/payments/:id/reject', verifyToken, verifyAdmin, handleRejectPaymentRecord);

app.patch('/api/admin/students/:id', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const student = db.users.find(u => u.id === req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found.' });

  const { firstName, lastName, email, phone, country, isVip, paymentStatus, role } = req.body;
  if (firstName) student.firstName = firstName.trim();
  if (lastName) student.lastName = lastName.trim();
  if (email) student.email = email.trim().toLowerCase();
  if (phone !== undefined) student.phone = phone.trim();
  if (country !== undefined) student.country = country.trim();
  if (typeof isVip === 'boolean') student.isVip = isVip;
  if (paymentStatus) student.paymentStatus = paymentStatus;
  if (role) student.role = role;
  if (student.settings) {
    student.settings.displayName = `${student.firstName} ${student.lastName}`;
    if (phone !== undefined) student.settings.phone = student.phone;
    if (country !== undefined) student.settings.country = student.country;
  }
  student.updatedAt = new Date().toISOString();

  saveDatabase();
  res.json({ user: sanitizeUser(student) });
});

app.delete('/api/admin/students/:id', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const studentId = req.params.id;
  const index = db.users.findIndex(u => u.id === studentId);
  if (index === -1) {
    return res.status(404).json({ message: 'Student record not found.' });
  }
  const deletedUser = db.users.splice(index, 1)[0];
  db.receipts = (db.receipts || []).filter(r => r.userId !== studentId && (!r.userEmail || r.userEmail.toLowerCase() !== deletedUser.email.toLowerCase()));
  saveDatabase();
  console.log(`[BACKEND AUDIT] Deleted student ID=${studentId} Email=${deletedUser.email}`);
  res.json({ success: true, message: `Student ${deletedUser.firstName} ${deletedUser.lastName} deleted successfully.` });
});

app.post('/api/admin/announcements', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const { title, content, category, isImportant } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'Title and content required.' });

  const announcement = {
    id: `ann-${Date.now()}`,
    title,
    content,
    category: category || 'VIP Alert',
    createdAt: new Date().toISOString(),
    author: 'Ghost FX Master Mentor',
    isImportant: !!isImportant,
  };

  db.announcements.unshift(announcement);

  // Notify all students
  db.users.filter(u => u.role === 'student').forEach(s => {
    pushNotification(s.id, `New Announcement: ${title}`, content.substring(0, 100) + '...', 'announcement');
  });

  saveDatabase();
  res.status(201).json({ announcement });
});

// Admin Course & Lesson Resource Management
app.put('/api/admin/courses/lessons/:id', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const lessonId = req.params.id;
  const { title, videoUrl, description, duration, isFreePreview, pdfResources } = req.body;

  let foundLesson: any = null;
  for (const course of COURSES) {
    for (const module of course.modules) {
      const lesson = module.lessons.find((l: any) => l.id === lessonId);
      if (lesson) {
        foundLesson = lesson;
        if (title !== undefined) lesson.title = title;
        if (videoUrl !== undefined) lesson.videoUrl = videoUrl;
        if (description !== undefined) lesson.description = description;
        if (duration !== undefined) lesson.duration = duration;
        if (isFreePreview !== undefined) lesson.isFreePreview = isFreePreview;
        if (pdfResources !== undefined) lesson.pdfResources = pdfResources;
        break;
      }
    }
  }

  if (!foundLesson) {
    return res.status(404).json({ message: 'Lesson not found.' });
  }

  saveDatabase();
  res.json({ success: true, lesson: foundLesson, message: 'Lesson updated successfully!' });
});

app.post('/api/admin/courses/lessons/:id/resource', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  const lessonId = req.params.id;
  const { name, url, size } = req.body;

  if (!name || !url) {
    return res.status(400).json({ message: 'Resource name and URL/Data are required.' });
  }

  let foundLesson: any = null;
  for (const course of COURSES) {
    for (const module of course.modules) {
      const lesson = module.lessons.find((l: any) => l.id === lessonId);
      if (lesson) {
        foundLesson = lesson;
        if (!lesson.pdfResources) lesson.pdfResources = [];
        lesson.pdfResources.push({ name, url, size: size || '1.0 MB' });
        break;
      }
    }
  }

  if (!foundLesson) {
    return res.status(404).json({ message: 'Lesson not found.' });
  }

  saveDatabase();
  res.status(201).json({ success: true, lesson: foundLesson, message: 'Resource attached to lesson!' });
});

// Admin Student Password Management
app.put('/api/admin/students/:id/password', verifyToken, verifyAdmin, async (req: Request, res: Response) => {
  const studentId = req.params.id;
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
  }

  const student = db.users.find((u: any) => u.id === studentId);
  if (!student) {
    return res.status(404).json({ message: 'Student not found.' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  student.password = hashedPassword;
  
  pushNotification(student.id, 'Password Updated', 'Your student portal password was reset by an Administrator.', 'general');

  saveDatabase();
  res.json({ success: true, message: `Password for ${student.firstName} ${student.lastName} updated successfully!` });
});

app.put('/api/admin/bank-details', verifyToken, verifyAdmin, (req: Request, res: Response) => {
  db.bankDetails = { ...db.bankDetails, ...req.body };
  saveDatabase();
  res.json({ message: 'Bank details updated successfully.', bankDetails: db.bankDetails });
});

// 6. FUTURE COMMUNITY MODULE REST ENDPOINTS
app.get('/api/community/posts', verifyToken, (req: AuthRequest, res: Response) => {
  res.json({ posts: db.communityPosts });
});

app.post('/api/community/posts', verifyToken, (req: AuthRequest, res: Response) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ message: 'Content required.' });

  const newPost = {
    id: `cp-${Date.now()}`,
    authorId: req.user.id,
    authorName: `${req.user.firstName} ${req.user.lastName}`,
    content,
    likesCount: 0,
    commentsCount: 0,
    createdAt: new Date().toISOString(),
  };

  db.communityPosts.unshift(newPost);
  saveDatabase();
  res.status(201).json({ post: newPost });
});

app.post('/api/community/posts/:id/like', verifyToken, (req: AuthRequest, res: Response) => {
  const post = db.communityPosts.find(p => p.id === req.params.id);
  if (post) {
    post.likesCount += 1;
    saveDatabase();
  }
  res.json({ success: true, likesCount: post ? post.likesCount : 0 });
});

// START SERVER & VITE INTEGRATION
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ghost FX Academy Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
