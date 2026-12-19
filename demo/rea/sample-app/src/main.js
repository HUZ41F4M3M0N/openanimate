// Bounce Counter — original sample app written for the OpenAnimate REA demo.
const GRAVITY = 0.35;
const BOUNCE = 0.82;
let score = 0;
const ball = { x: 50, y: 20, vx: 2.4, vy: 0, radius: 12 };
function stepBall(width, height) {
  ball.vy += GRAVITY;
  ball.x += ball.vx;
  ball.y += ball.vy;
  if (ball.y + ball.radius > height) {
    ball.y = height - ball.radius;
    ball.vy = -Math.abs(ball.vy) * BOUNCE;
    score += 1;
  }
  if (ball.x - ball.radius < 0 || ball.x + ball.radius > width) ball.vx *= -1;
  return { ...ball, score };
}
function resetGame() { score = 0; ball.y = 20; ball.vy = 0; }
module.exports = { stepBall, resetGame, GRAVITY, BOUNCE };
