const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/') pathname = '/index.html';

  let filePath = path.join(PUBLIC_DIR, pathname);
  let ext = path.extname(filePath).toLowerCase();

  // Handle API routes
  if (pathname.startsWith('/api/')) {
    handleApi(req, res, pathname);
    return;
  }

  // Serve static files
  if (!fs.existsSync(filePath)) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
    ext = '.html';
  }

  const extMap = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  };

  const contentType = extMap[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('File not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

function handleApi(req, res, pathname) {
  const url = new URL('http://localhost' + pathname);
  
  if (pathname === '/api/public/organizations') {
    // Return SHU organization data
    const orgData = {
      organizations: [{
        id: 1,
        name: 'Salim Habib University',
        type: 'university',
        accent: '#4f46e5'
      }]
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(orgData));
    return;
  }

  if (pathname === '/api/auth/me') {
    // Return mock user data for login status
    const userData = {
      user: { role: 'none', full_name: '', user_code: '', email: '' },
      student: null,
      settings: null
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(userData));
    return;
  }

  if (pathname === '/api/settings') {
    const settingsData = {
      avg_service_minutes: 6,
      max_queue_size: 120,
      auto_call: 0,
      token_expiry_minutes: 90,
      working_hours_start: '08:00',
      working_hours_end: '17:00',
      support_email: 'support@shu.edu.pk'
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(settingsData));
    return;
  }

  // Default 404 for API routes
  res.writeHead(404);
  res.end('API not found');
}

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname.startsWith('/api/')) {
      handleApi(req, res, url.pathname);
    } else {
      serveStatic(req, res, url);
    }
  } catch (err) {
    res.writeHead(500);
    res.end('Server error: ' + err.message);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`QUEUELESS server running at http://localhost:${PORT}`);
  console.log('Open your browser and go to: http://localhost:3000');
  console.log('Press Ctrl+C to stop the server');
});