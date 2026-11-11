/**
 * Green Hive Backend Server
 * High-performance, lightweight REST API server built with standard Node.js.
 * Zero external dependencies required — run directly with `node server/server.js`.
 */

const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'data', 'db.json');

// ── Default Database Seed ───────────────────────────────────────────────────
const DEFAULT_DB = {
  users: [
    {
      id: 'usr_admin',
      name: 'Admin Member',
      username: 'admin',
      passwordHash: hashPassword('admin'),
      hostel: 'Hostel Block C, Room 102',
      points: 340,
      recycled: 18,
      donated: 5,
      quizScore: 90,
      streak: 5,
      lastActionDate: new Date().toISOString().slice(0, 10),
      avatar: 'leaf',
    },
    {
      id: 'usr_arjun',
      name: 'Arjun K.',
      username: 'arjun',
      passwordHash: hashPassword('green123'),
      hostel: 'Block B',
      points: 420,
      recycled: 24,
      donated: 8,
      quizScore: 85,
      streak: 7,
      lastActionDate: new Date().toISOString().slice(0, 10),
      avatar: 'sprout',
    },
    {
      id: 'usr_neha',
      name: 'Neha S.',
      username: 'neha',
      passwordHash: hashPassword('green123'),
      hostel: 'Block A',
      points: 290,
      recycled: 14,
      donated: 3,
      quizScore: 75,
      streak: 3,
      lastActionDate: new Date().toISOString().slice(0, 10),
      avatar: 'trophy',
    },
  ],
  sessions: {}, // token -> userId
  items: [
    {
      id: 'item_1',
      title: 'Engineering Physics Textbook',
      category: 'Other',
      condition: 'Good',
      description: 'First year Engineering Physics textbook. Clean pages, no highlights. Great for ME / CS / EE students!',
      pickup: 'Hostel Block C, Room 102',
      distance: '0.4 km',
      postedBy: 'Arjun K.',
      userId: 'usr_arjun',
      avatar: 'AK',
      postedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      photo: null,
      emoji: 'book',
    },
    {
      id: 'item_2',
      title: 'Mini Fridge (Cold & Working)',
      category: 'Other',
      condition: 'Good',
      description: 'Compact dorm fridge. Works perfectly fine to keep drinks and food cold.',
      pickup: 'Hostel Block A, Room 304',
      distance: '0.9 km',
      postedBy: 'Neha S.',
      userId: 'usr_neha',
      avatar: 'NS',
      postedAt: new Date(Date.now() - 86400000).toISOString(),
      photo: null,
      emoji: 'package',
    },
    {
      id: 'item_3',
      title: 'Campus Tech Fest Hoodie (Size M)',
      category: 'Clothes',
      condition: 'Good',
      description: 'Unisex size medium. Clean, washed, and soft cotton fleece.',
      pickup: 'Library Steps / Cafe',
      distance: '0.2 km',
      postedBy: 'Admin Member',
      userId: 'usr_admin',
      avatar: 'AD',
      postedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      photo: null,
      emoji: 'shirt',
    },
  ],
  threads: [
    {
      id: 'thread_1',
      itemId: 'item_1',
      itemTitle: 'Engineering Physics Textbook',
      participantName: 'Arjun K.',
      participantAvatar: 'AK',
      userIds: ['usr_admin', 'usr_arjun'],
      unreadCount: 0,
      messages: [
        {
          id: 'msg_1',
          from: 'me',
          text: 'Hi Arjun! Is the Engineering Physics textbook still available for pickup?',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 'msg_2',
          from: 'other',
          text: 'Hey! Yes, definitely. I can meet you near the cafeteria around 5 PM.',
          timestamp: new Date(Date.now() - 1800000).toISOString(),
        },
      ],
    },
  ],
  stats: {
    mealsAvailable: 8,
    totalRecycled: 1420,
    totalCo2SavedKg: 3250,
  },
  recyclingLogs: [],
};

// ── Database File Persistence ───────────────────────────────────────────────
let db = loadDatabase();

function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading db.json, using default seed:', err.message);
  }
  saveDatabase(DEFAULT_DB);
  return JSON.parse(JSON.stringify(DEFAULT_DB));
}

function saveDatabase(dataToSave = db) {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving db.json:', err.message);
  }
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

function generateToken() {
  return crypto.randomBytes(24).toString('hex');
}

// ── Helper: Authenticate from Request ───────────────────────────────────────
function getAuthenticatedUser(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  const userId = db.sessions[token];
  if (!userId) return null;
  return db.users.find(u => u.id === userId) || null;
}

// ── Helper: Parse JSON Body ─────────────────────────────────────────────────
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 2 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

// ── Helper: Send JSON Response ──────────────────────────────────────────────
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

// ── HTTP Request Handler ────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    return res.end();
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname.replace(/\/$/, '') || '/';
  const method = req.method;

  console.log(`[${new Date().toISOString().slice(11, 19)}] ${method} ${pathname}`);

  try {
    // ── 1. Healthcheck ──────────────────────────────────────────────────────
    if (pathname === '/api/health' || pathname === '/health') {
      return sendJson(res, 200, { status: 'healthy', version: '1.0.0', time: new Date().toISOString() });
    }

    // ── 2. Auth: Register ───────────────────────────────────────────────────
    if (pathname === '/api/auth/register' && method === 'POST') {
      const body = await parseBody(req);
      const { username, password, name, hostel } = body;

      if (!username || !password) {
        return sendJson(res, 400, { error: 'Username and password are required.' });
      }

      const existing = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (existing) {
        return sendJson(res, 409, { error: 'Username is already registered. Please sign in instead.' });
      }

      const newUser = {
        id: `usr_${Date.now()}`,
        name: name || username,
        username: username.toLowerCase().trim(),
        passwordHash: hashPassword(password),
        hostel: hostel || 'Hostel Block A',
        points: 50, // Welcome bonus
        recycled: 0,
        donated: 0,
        quizScore: 0,
        streak: 1,
        lastActionDate: new Date().toISOString().slice(0, 10),
        avatar: 'leaf',
      };

      const token = generateToken();
      db.users.push(newUser);
      db.sessions[token] = newUser.id;
      saveDatabase();

      const { passwordHash, ...cleanUser } = newUser;
      return sendJson(res, 201, {
        message: 'Account created successfully! Welcome to Green Hive.',
        token,
        user: cleanUser,
      });
    }

    // ── 3. Auth: Login ──────────────────────────────────────────────────────
    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await parseBody(req);
      const { username, password } = body;

      if (!username || !password) {
        return sendJson(res, 400, { error: 'Username and password are required.' });
      }

      const user = db.users.find(
        u => u.username.toLowerCase() === username.toLowerCase().trim()
      );

      if (!user || user.passwordHash !== hashPassword(password)) {
        return sendJson(res, 401, { error: 'Invalid username or password.' });
      }

      const token = generateToken();
      db.sessions[token] = user.id;
      saveDatabase();

      const { passwordHash, ...cleanUser } = user;
      return sendJson(res, 200, {
        message: 'Login successful.',
        token,
        user: cleanUser,
      });
    }

    // ── 4. Auth: Get Current Session (Me) ───────────────────────────────────
    if (pathname === '/api/auth/me' && method === 'GET') {
      const authUser = getAuthenticatedUser(req) || db.users[0];
      const { passwordHash, ...cleanUser } = authUser;
      return sendJson(res, 200, { user: cleanUser });
    }

    // ── 5. Auth: Logout ─────────────────────────────────────────────────────
    if (pathname === '/api/auth/logout' && method === 'POST') {
      const authHeader = req.headers['authorization'];
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        delete db.sessions[token];
        saveDatabase();
      }
      return sendJson(res, 200, { message: 'Logged out successfully.' });
    }

    // ── 6. User: Profile ────────────────────────────────────────────────────
    if (pathname === '/api/user/profile') {
      const authUser = getAuthenticatedUser(req) || db.users[0];

      if (method === 'GET') {
        const { passwordHash, ...cleanUser } = authUser;
        return sendJson(res, 200, { user: cleanUser });
      }

      if (method === 'PUT') {
        const body = await parseBody(req);
        if (body.name) authUser.name = body.name.trim();
        if (body.hostel) authUser.hostel = body.hostel.trim();
        if (body.avatar) authUser.avatar = body.avatar;

        saveDatabase();
        const { passwordHash, ...cleanUser } = authUser;
        return sendJson(res, 200, { message: 'Profile updated.', user: cleanUser });
      }
    }

    // ── 7. User: Award Points ───────────────────────────────────────────────
    if (pathname === '/api/user/points' && method === 'POST') {
      const authUser = getAuthenticatedUser(req) || db.users[0];
      const body = await parseBody(req);
      const amount = Number(body.amount) || 0;

      authUser.points = (authUser.points || 0) + amount;
      saveDatabase();

      const { passwordHash, ...cleanUser } = authUser;
      return sendJson(res, 200, {
        message: `Awarded ${amount} eco-points.`,
        points: authUser.points,
        user: cleanUser,
      });
    }

    // ── 8. Leaderboard ──────────────────────────────────────────────────────
    if (pathname === '/api/leaderboard' && method === 'GET') {
      const sortedUsers = [...db.users]
        .map(({ passwordHash, ...clean }) => clean)
        .sort((a, b) => (b.points || 0) - (a.points || 0));

      return sendJson(res, 200, { leaderboard: sortedUsers });
    }

    // ── 9. Marketplace Items ────────────────────────────────────────────────
    if (pathname === '/api/items') {
      if (method === 'GET') {
        let items = [...db.items];
        const category = parsedUrl.query.category;
        const condition = parsedUrl.query.condition;
        const search = parsedUrl.query.search;

        if (category && category !== 'All') {
          items = items.filter(it => it.category.toLowerCase() === category.toLowerCase());
        }
        if (condition && condition !== 'All') {
          items = items.filter(it => it.condition.toLowerCase() === condition.toLowerCase());
        }
        if (search) {
          const s = search.toLowerCase();
          items = items.filter(it => it.title.toLowerCase().includes(s) || it.description.toLowerCase().includes(s));
        }

        return sendJson(res, 200, { items });
      }

      if (method === 'POST') {
        const authUser = getAuthenticatedUser(req) || db.users[0];
        const body = await parseBody(req);

        if (!body.title || !body.pickup) {
          return sendJson(res, 400, { error: 'Item title and pickup location are required.' });
        }

        const newItem = {
          id: `item_${Date.now()}`,
          title: body.title,
          category: body.category || 'Other',
          condition: body.condition || 'Good',
          description: body.description || '',
          pickup: body.pickup,
          distance: body.distance || '0 km',
          postedBy: authUser.name,
          userId: authUser.id,
          avatar: authUser.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
          postedAt: new Date().toISOString(),
          photo: body.photo || null,
          emoji: body.emoji || (body.category === 'Clothes' ? 'shirt' : body.category === 'Shoes' ? 'footprints' : 'package'),
        };

        // Award poster 20 eco-points
        authUser.points = (authUser.points || 0) + 20;
        authUser.donated = (authUser.donated || 0) + 1;

        db.items.unshift(newItem);
        saveDatabase();

        return sendJson(res, 201, {
          message: 'Item posted successfully! You earned +20 eco-points.',
          item: newItem,
          userPoints: authUser.points,
        });
      }
    }

    // Single item GET / DELETE
    if (pathname.startsWith('/api/items/') && !pathname.endsWith('/request')) {
      const itemId = pathname.replace('/api/items/', '');
      const itemIndex = db.items.findIndex(it => it.id === itemId);

      if (itemIndex === -1) {
        return sendJson(res, 404, { error: 'Item not found.' });
      }

      if (method === 'GET') {
        return sendJson(res, 200, { item: db.items[itemIndex] });
      }

      if (method === 'DELETE') {
        const deleted = db.items.splice(itemIndex, 1)[0];
        saveDatabase();
        return sendJson(res, 200, { message: 'Item deleted.', item: deleted });
      }
    }

    // ── 10. Messages: Threads ───────────────────────────────────────────────
    if (pathname === '/api/messages/threads') {
      if (method === 'GET') {
        return sendJson(res, 200, { threads: db.threads });
      }

      if (method === 'POST') {
        const authUser = getAuthenticatedUser(req) || db.users[0];
        const body = await parseBody(req);

        // Check if thread for this item already exists
        let existing = db.threads.find(
          t => t.itemId === body.itemId || (body.recipientName && t.participantName === body.recipientName)
        );

        if (existing) {
          return sendJson(res, 200, { thread: existing });
        }

        const newThread = {
          id: `thread_${Date.now()}`,
          itemId: body.itemId || null,
          itemTitle: body.itemTitle || 'Community Item',
          participantName: body.recipientName || 'Community Member',
          participantAvatar: body.recipientAvatar || 'CM',
          unreadCount: 0,
          messages: [
            {
              id: `msg_${Date.now()}`,
              from: 'me',
              text: body.initialMessage || 'Hi, I am interested in this item!',
              timestamp: new Date().toISOString(),
            },
          ],
        };

        db.threads.unshift(newThread);
        saveDatabase();
        return sendJson(res, 201, { thread: newThread });
      }
    }

    // Post message to thread: POST /api/messages/threads/:threadId/messages
    if (pathname.match(/^\/api\/messages\/threads\/[^/]+\/messages$/) && method === 'POST') {
      const parts = pathname.split('/');
      const threadId = parts[4];
      const thread = db.threads.find(t => t.id === threadId);

      if (!thread) {
        return sendJson(res, 404, { error: 'Thread not found.' });
      }

      const body = await parseBody(req);
      if (!body.text || !body.text.trim()) {
        return sendJson(res, 400, { error: 'Message text cannot be empty.' });
      }

      const newMsg = {
        id: `msg_${Date.now()}`,
        from: 'me',
        text: body.text.trim(),
        timestamp: new Date().toISOString(),
      };

      thread.messages.push(newMsg);
      saveDatabase();
      return sendJson(res, 201, { message: newMsg, thread });
    }

    // Mark thread read: PUT /api/messages/threads/:threadId/read
    if (pathname.match(/^\/api\/messages\/threads\/[^/]+\/read$/) && method === 'PUT') {
      const parts = pathname.split('/');
      const threadId = parts[4];
      const thread = db.threads.find(t => t.id === threadId);

      if (thread) {
        thread.unreadCount = 0;
        saveDatabase();
      }
      return sendJson(res, 200, { success: true });
    }

    // ── 11. Recycling: Log & Stats ──────────────────────────────────────────
    if (pathname === '/api/recycling/log' && method === 'POST') {
      const authUser = getAuthenticatedUser(req) || db.users[0];
      const body = await parseBody(req);

      const logEntry = {
        id: `rcy_${Date.now()}`,
        userId: authUser.id,
        category: body.category || 'Recyclable Item',
        action: body.action || 'recycled',
        date: new Date().toISOString(),
      };

      if (body.action === 'donated') {
        authUser.donated = (authUser.donated || 0) + 1;
        db.stats.mealsAvailable = (db.stats.mealsAvailable || 0) + 1;
      } else {
        authUser.recycled = (authUser.recycled || 0) + 1;
        db.stats.totalRecycled = (db.stats.totalRecycled || 0) + 1;
        authUser.points = (authUser.points || 0) + 15;
      }

      db.recyclingLogs.push(logEntry);
      saveDatabase();

      const { passwordHash, ...cleanUser } = authUser;
      return sendJson(res, 201, {
        message: 'Recycling action logged successfully.',
        user: cleanUser,
        mealsAvailable: db.stats.mealsAvailable,
      });
    }

    if (pathname === '/api/recycling/stats' && method === 'GET') {
      return sendJson(res, 200, {
        mealsAvailable: db.stats.mealsAvailable,
        totalRecycled: db.stats.totalRecycled,
        totalCo2SavedKg: db.stats.totalCo2SavedKg,
      });
    }

    if (pathname === '/api/recycling/claim-meal' && method === 'POST') {
      db.stats.mealsAvailable = Math.max(0, (db.stats.mealsAvailable || 0) - 1);
      saveDatabase();
      return sendJson(res, 200, {
        message: 'Meal claimed.',
        mealsAvailable: db.stats.mealsAvailable,
      });
    }

    // ── 12. Recycling: Materials Guide ──────────────────────────────────────
    if (pathname === '/api/recycling/materials' && method === 'GET') {
      try {
        const matPath = path.join(__dirname, '..', 'src', 'data', 'recyclingMaterials.json');
        if (fs.existsSync(matPath)) {
          return sendJson(res, 200, JSON.parse(fs.readFileSync(matPath, 'utf8')));
        }
      } catch (_) {}
      return sendJson(res, 200, []);
    }

    // ── 13. Map Locations & Environmental Data ──────────────────────────────
    if (pathname === '/api/map/locations' && method === 'GET') {
      return sendJson(res, 200, { locations: db.items.map(it => ({ id: it.id, name: it.title, lat: 23.2599, lon: 77.4126, type: 'community' })) });
    }

    if (pathname === '/api/map/environmental' && method === 'GET') {
      return sendJson(res, 200, {
        data: [
          { id: 1, city: 'Delhi NCR', coordinates: [28.6139, 77.2090], aqi: 245, aqiSeverity: 'high', aqiLabel: 'Unhealthy' },
          { id: 2, city: 'Bhopal', coordinates: [23.2599, 77.4126], aqi: 120, aqiSeverity: 'medium', aqiLabel: 'Moderate' },
          { id: 3, city: 'Mumbai', coordinates: [19.0760, 72.8777], aqi: 142, aqiSeverity: 'medium', aqiLabel: 'Moderate' },
          { id: 4, city: 'Bengaluru', coordinates: [12.9716, 77.5946], aqi: 75, aqiSeverity: 'low', aqiLabel: 'Good' },
        ]
      });
    }

    // ── 14. Learn: Quizzes & Schemes ────────────────────────────────────────
    if (pathname === '/api/learn/quizzes' && method === 'GET') {
      try {
        const qPath = path.join(__dirname, '..', 'src', 'data', 'quizData.json');
        if (fs.existsSync(qPath)) {
          return sendJson(res, 200, JSON.parse(fs.readFileSync(qPath, 'utf8')));
        }
      } catch (_) {}
      return sendJson(res, 200, []);
    }

    if (pathname === '/api/learn/quizzes/submit' && method === 'POST') {
      const authUser = getAuthenticatedUser(req) || db.users[0];
      const body = await parseBody(req);
      const score = Number(body.score) || 0;
      const pct = Number(body.percentage) || 0;

      if (pct > (authUser.quizScore || 0)) {
        authUser.quizScore = pct;
      }
      authUser.points = (authUser.points || 0) + score;
      saveDatabase();

      const { passwordHash, ...cleanUser } = authUser;
      return sendJson(res, 200, {
        message: `Quiz submitted successfully! Awarded ${score} points.`,
        user: cleanUser,
      });
    }

    // 404 Fallback
    return sendJson(res, 404, {
      error: `Endpoint '${method} ${pathname}' not found. Check /api/health or API documentation.`,
    });
  } catch (err) {
    console.error('Server processing error:', err);
    return sendJson(res, 500, { error: 'Internal server error: ' + err.message });
  }
});

server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                   🌱 GREEN HIVE BACKEND API                   ║
║                                                                ║
║  Server running on : http://localhost:${PORT}                   ║
║  API Health Check  : http://localhost:${PORT}/api/health        ║
║  Database File     : ${DB_FILE} 
║                                                                ║
║  Ready to receive requests from Green Hive React Frontend!     ║
╚════════════════════════════════════════════════════════════════╝
  `);
});

