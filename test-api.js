// Quick test script to verify the parse API works
const http = require('http');
const fs = require('fs');
const path = require('path');

// Create a simple test: read a text file and send it as if it were a PDF
const boundary = '----TestBoundary' + Date.now();
const filePath = path.join(__dirname, 'test-resume.txt');
const fileContent = fs.readFileSync(filePath);
const fileName = 'test-resume.pdf';

const body = [
  `--${boundary}`,
  `Content-Disposition: form-data; name="file"; filename="${fileName}"`,
  'Content-Type: application/pdf',
  '',
  fileContent.toString(),
  `--${boundary}--`,
  ''
].join('\r\n');

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/parse',
  method: 'POST',
  headers: {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': Buffer.byteLength(body),
  },
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    try {
      const json = JSON.parse(data);
      console.log('Response:', JSON.stringify(json, null, 2).substring(0, 1000));
    } catch {
      console.log('Raw response:', data.substring(0, 500));
    }
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

req.write(body);
req.end();
