const fs = require('fs');
const serviceAccount = require('./unityworks-firebase-adminsdk.json');
const privateKey = serviceAccount.private_key;

const base64Key = Buffer.from(privateKey, 'utf-8').toString('base64');

console.log('Base64 Encoded Private Key:', base64Key);