// Renueva la vigencia del canal (la app no confía en un manifiesto de más de 30 días) SIN la clave principal:
// firma vigencia.yml, atada a este latest.yml, con la clave de vigencia. Con ella no se puede hacer instalar nada.
//   CLAVE_VIGENCIA="$(cat vigencia-ed25519.pem)" node refirmar.js   (lee latest.yml y .sig; escribe vigencia.yml y .sig)
'use strict';
const crypto = require('crypto');
const fs = require('fs');

const PUBLICA = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAZ46oZhyl4nYs8R47M7fmAU5cvOZMMQHIv8921YHIY6g=
-----END PUBLIC KEY-----`;

const yml = fs.readFileSync('latest.yml');
const sig = Buffer.from(fs.readFileSync('latest.yml.sig', 'utf8').trim(), 'base64');
if (!crypto.verify(null, yml, PUBLICA, sig)) throw new Error('la firma publicada no es válida: no firmo');
const nuevo = Buffer.from(`manifiesto: ${crypto.createHash('sha256').update(yml).digest('hex')}\nfecha: ${new Date().toISOString()}\n`);
const firma = crypto.sign(null, nuevo, crypto.createPrivateKey(process.env.CLAVE_VIGENCIA));
fs.writeFileSync('vigencia.yml', nuevo);
fs.writeFileSync('vigencia.yml.sig', firma.toString('base64'));
console.log('vigencia renovada: ' + yml.toString().match(/^version: .*$/m)[0]);
