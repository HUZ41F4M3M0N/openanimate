const { stepBall, resetGame } = require("./main");
function renderScore(el) { el.textContent = "Score: " + stepBall(320, 480).score; }
document?.querySelector?.("#reset")?.addEventListener("click", resetGame);
module.exports = { renderScore };
