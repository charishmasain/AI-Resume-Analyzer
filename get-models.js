const https = require('https');
const fs = require('fs');
const path = require('path');

let apiKey = process.env.GROQ_API_KEY;
if (!apiKey) {
    try {
        const envPath = path.join(__dirname, '.env.local');
        const envContent = fs.readFileSync(envPath, 'utf-8');
        const match = envContent.match(/GROQ_API_KEY=([^\r\n]+)/);
        if (match) {
            apiKey = match[1];
        }
    } catch (e) {
        console.error("Could not read .env.local", e.message);
    }
}

if (!apiKey) {
    console.error("No API key found in .env.local");
    process.exit(1);
}

const req = https.request('https://api.groq.com/openai/v1/models', {
    headers: { 'Authorization': `Bearer ${apiKey}` }
}, (res) => {
    let data = '';
    res.on('data', d => data += d);
    res.on('end', () => {
        const json = JSON.parse(data);
        console.log("VISION MODELS:", json.data.map(m => m.id).filter(id => id.includes('vision')));
        console.log("ALL MODELS:", json.data.map(m => m.id));
    });
});
req.end();
