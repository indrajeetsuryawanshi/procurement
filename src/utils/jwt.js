import jwt from 'jsonwebtoken';

export function signJwt(payload, expiresIn = '7d') {
  const secret = process.env.JWT_SECRET;
  return jwt.sign(payload, secret, { expiresIn });
}

export function verifyJwt(token) {
  const secret = process.env.JWT_SECRET;
  return jwt.verify(token, secret);
}



