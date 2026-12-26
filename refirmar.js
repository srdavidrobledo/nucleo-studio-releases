// Vuelve a firmar el latest.yml de la última versión con la fecha de hoy (la app no confía en uno de más de 30 días).
// Solo firma si la firma publicada es válida: nunca re-firma un manifiesto que alguien cambió.
//   CLAVE_CANAL="$(cat release-ed25519.pem)" node refirmar.js        (lee y escribe latest.yml y latest.yml.sig en la carpeta actual)
'use strict';
const crypto = require('crypto');
const fs = require('fs');

const PUBLICA = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAZ46oZhyl4nYs8R47M7fmAU5cvOZMMQHIv8921YHIY6g=
-----END PUBLIC KEY-----`;

const yml = fs.readFileSync('latest.yml');
const sig = Buffer.from(fs.readFileSync('latest.yml.sig', 'utf8').trim(), 'base64');
if (!crypto.verify(null, yml, PUBLICA, sig)) throw new Error('la firma publicada no es válida: no firmo');
const nuevo = Buffer.from(yml.toString().replace(/^fecha: .*$/m, 'fecha: ' + new Date().toISOString()));
const firma = crypto.sign(null, nuevo, crypto.createPrivateKey(process.env.CLAVE_CANAL));
if (!crypto.verify(null, nuevo, PUBLICA, firma)) throw new Error('la clave cargada no es la del canal');
fs.writeFileSync('latest.yml', nuevo);
fs.writeFileSync('latest.yml.sig', firma.toString('base64'));
console.log('firmado: ' + nuevo.toString().match(/^version: .*$/m)[0]);
