const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
process.env.JWT_SECRET = 'clave-exclusiva-para-pruebas-unitarias';
const { verificarToken } = require('../src/app');
function ejecutar(authorization) {
    const req = { headers: { authorization } };
    const res = { statusCode: 200, status(n) { this.statusCode = n; return this; }, json(body) { this.body = body; return this; } };
    let autorizado = false;
    verificarToken(req, res, () => { autorizado = true; });
    return { req, res, autorizado };
}
test('Rechaza solicitud sin token', () => assert.equal(ejecutar().res.statusCode, 401));
test('Rechaza token inválido', () => assert.equal(ejecutar('Bearer invalido').res.statusCode, 401));
test('Acepta token válido e identifica usuario', () => {
    const token = jwt.sign({ id_usuario: 10 }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const r = ejecutar('Bearer ' + token);
    assert.equal(r.autorizado, true);
    assert.equal(r.req.usuario.id_usuario, 10);
});
test('Rechaza token expirado', () => {
    const token = jwt.sign({ id_usuario: 10 }, process.env.JWT_SECRET, { expiresIn: -1 });
    assert.equal(ejecutar('Bearer ' + token).res.statusCode, 401);
});
