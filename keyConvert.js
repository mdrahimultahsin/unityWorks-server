const fs = require("fs");
const key = fs.readFileSync("./unityworks-firebase-adminsdk.json", "utf8");
const base64Key = Buffer.from(key).toString("base64");
console.log("Base64 Encoded Private Key:", base64Key);
