require('dotenv').config();
const uri = process.env.MONGO_URI || '';
const m = uri.match(/^mongodb(?:\+srv)?:\/\/([^:]+):(.*)@([^@]+)$/);

if (!m) {
  console.log('MONGO_URI is missing or not in the expected format.');
  console.log('Starts with:', uri.slice(0, 20));
} else {
  console.log({
    username: m[1],
    passwordLength: m[2].length,
    passwordHasSpecialChars: /[^A-Za-z0-9]/.test(m[2]),
    passwordStartsWithBracket: m[2].startsWith('<'),
    host: m[3].split('/')[0],
  });
}