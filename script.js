"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WIDTH = 600;
const HEIGHT = 400;
const keys = new Set();

let personagem;
let rua;
let carros = [];
let pontos = 0;
let vidas = 3;
let gameOver = false;
let powerUp;
let proximoPowerUp = 0;
let ultimoFrame = 0;

const random = (min, max) => Math.random() * (max - min) + min;
const millis = () => performance.now();

function setup() {
  personagem = new Galinha();
  rua = new Cenario();
  carros = [];
  for (let i = 0; i < 6; i++) carros.push(new Carro(50 + i * 54));
  powerUp = new PowerUp();
  proximoPowerUp = millis() + random(5000, 10000);
}

function draw() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  rua.criar();

  if (gameOver) {
    telaGameOver();
    return;
  }

  powerUp.atualizar();
  powerUp.criar();
  personagem.desenharBolha();
  personagem.mover();

  for (const carro of carros) {
    carro.criar();
    carro.mover();

    if (
      personagem.x < carro.x + 50 &&
      personagem.x + 20 > carro.x &&
      personagem.y < carro.y + 25 &&
      personagem.y + 15 > carro.y
    ) {
      personagem.colisao();
    }
  }

  if (personagem.y < 50) {
    pontos++;
    personagem.y = 390;
  }

  ctx.fillStyle = "#ffff00";
  ctx.font = "16px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Vidas: " + vidas, 100, 25);
  ctx.textAlign = "right";
  ctx.fillText("Pontos: " + pontos, 500, 25);
}

function telaGameOver() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "red";
  ctx.font = "40px Arial";
  ctx.fillText("GAME OVER", WIDTH / 2, HEIGHT / 2 - 30);
  ctx.fillStyle = "#fff";
  ctx.font = "20px Arial";
  ctx.fillText("Pontuação: " + pontos, WIDTH / 2, HEIGHT / 2 + 15);
  ctx.font = "16px Arial";
  ctx.fillText("Pressione R para reiniciar", WIDTH / 2, HEIGHT / 2 + 55);
  ctx.textBaseline = "alphabetic";
}

function reiniciar() {
  vidas = 3;
  pontos = 0;
  gameOver = false;
  personagem.reset();
  powerUp.reset();
}

function loop(timestamp) {
  // O movimento é limitado a uma atualização equivalente à velocidade original do P5.
  const delta = ultimoFrame ? Math.min((timestamp - ultimoFrame) / 16.667, 2) : 1;
  ultimoFrame = timestamp;
  if (!gameOver) {
    personagem.fatorMovimento = delta;
    for (const carro of carros) carro.fatorMovimento = delta;
  }
  draw();
  requestAnimationFrame(loop);
}

class Cenario {
  criar() {
    ctx.fillStyle = "#a0a0a0";
    ctx.fillRect(0, 360, WIDTH, 40);
    ctx.fillRect(0, 0, WIDTH, 40);

    ctx.fillStyle = "#323232";
    ctx.fillRect(0, 40, WIDTH, 320);

    ctx.fillStyle = "#fff";
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < WIDTH; i += 40) {
        ctx.fillRect(i, 85 + j * 55, 20, 3);
      }
    }
  }
}

class Galinha {
  constructor() {
    this.x = WIDTH / 2;
    this.y = 385;
    this.animacao = 0;
    this.atingido = 0;
    this.intangivel = false;
    this.tempoAtingido = 0;
    this.invencivelPowerUp = false;
    this.tempoPowerUp = 0;
    this.fatorMovimento = 1;
  }

  aparenciaParada() {
    ctx.fillStyle = "rgb(250,246,38)";
    const r = (x, y, w, h) => ctx.fillRect(this.x + x, this.y + y, w, h);
    r(0, -5, 13, 13);
    r(8, -16, 8, 9);
    r(8, -12, 5, 9);
    r(9, -18, 5, 3);
    r(15, -10, 4, 2);
    r(-8, 1, 8, 6);
    r(-8, -2, 4, 4);
    r(8, 7, 2, 6);
    r(1, 7, 2, 6);
    r(8, 12, 5, 2);
    r(1, 12, 5, 2);
  }

  aparenciaCorrendo() {
    ctx.fillStyle = "rgb(250,246,38)";
    const r = (x, y, w, h) => ctx.fillRect(this.x + x, this.y + y, w, h);
    r(0, -5, 17, 10);
    r(16, -16, 8, 9);
    r(8, -8, 6, 6);
    r(12, -12, 6, 7);
    r(16, -18, 5, 3);
    r(23, -10, 4, 2);
    r(-8, -2, 8, 6);
    r(-8, -6, 4, 8);
    r(2, 5, 2, 8);
    r(9, 5, 2, 8);
    r(2, 12, 5, 2);
    r(9, 12, 5, 2);
  }

  aparenciaAtingido() {
    ctx.fillStyle = "rgb(250,246,38)";
    const r = (x, y, w, h) => ctx.fillRect(this.x + x, this.y + y, w, h);
    r(-5, 0, 18, 10);
    r(8, -10, 9, 8);
    r(5, -5, 7, 8);
    r(9, -14, 5, 3);
    r(16, -7, 5, 3);
    r(-8, 1, 9, 5);
    r(-2, 8, 2, 7);
    r(9, 8, 2, 7);
    r(-6, 14, 6, 2);
    r(9, 14, 6, 2);
  }

  animar() {
    if (Math.floor(performance.now() / 100) !== this.ultimoPassoAnimacao) {
      this.ultimoPassoAnimacao = Math.floor(performance.now() / 100);
      this.animacao = 1 - this.animacao;
    }
    this.animacao === 0 ? this.aparenciaParada() : this.aparenciaCorrendo();
  }

  animarAtingido() {
    if (this.atingido < 20) {
      this.y += 3 * this.fatorMovimento;
      this.aparenciaAtingido();
      this.atingido++;
    } else {
      this.atingido = 0;
    }
  }

  mover() {
    if (this.invencivelPowerUp && millis() - this.tempoPowerUp >= 10000) {
      this.invencivelPowerUp = false;
    }
    if (this.intangivel && millis() - this.tempoAtingido >= 2000) {
      this.intangivel = false;
    }
    if (this.atingido > 0) {
      this.animarAtingido();
      return;
    }

    const cima = keys.has("ArrowUp") || keys.has("w") || keys.has("W");
    const baixo = keys.has("ArrowDown") || keys.has("s") || keys.has("S");

    if (cima && this.y > 20) {
      this.y -= 4 * this.fatorMovimento;
      this.animar();
    } else if (baixo && this.y < HEIGHT - 15) {
      this.y += 4 * this.fatorMovimento;
      this.animar();
    } else {
      this.animacao = 0;
      this.aparenciaParada();
    }
  }

  colisao() {
    if (!this.intangivel && !this.invencivelPowerUp && vidas > 0) {
      this.intangivel = true;
      this.tempoAtingido = millis();
      this.atingido = 1;
      vidas--;
      if (vidas === 0) gameOver = true;
    }
  }

  ativarPowerUp() {
    this.invencivelPowerUp = true;
    this.tempoPowerUp = millis();
  }

  desenharBolha() {
    if (this.invencivelPowerUp) {
      ctx.beginPath();
      ctx.arc(this.x + 8, this.y + 2, 21, 0, Math.PI * 2);
      ctx.strokeStyle = "rgb(0,200,255)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  reset() {
    this.x = WIDTH / 2;
    this.y = 385;
    this.atingido = 0;
    this.intangivel = false;
    this.tempoAtingido = 0;
    this.invencivelPowerUp = false;
    this.tempoPowerUp = 0;
  }
}

class Carro {
  constructor(y) {
    this.x = 0;
    this.y = y;
    this.velocidade = random(4, 8);
    this.fatorMovimento = 1;
  }

  criar() {
    ctx.fillStyle = "#000";
    ctx.fillRect(this.x, this.y, 50, 25);
  }

  mover() {
    if (this.y < HEIGHT / 2) {
      this.x += this.velocidade * this.fatorMovimento;
      if (this.x > WIDTH) {
        this.x = -50;
        this.velocidade = random(4, 8);
      }
    } else if (this.y > HEIGHT / 2) {
      this.x -= this.velocidade * this.fatorMovimento;
      if (this.x < -50) {
        this.x = 650;
        this.velocidade = random(4, 8);
      }
    }
  }
}

class PowerUp {
  constructor() {
    this.ativo = false;
    this.x = 0;
    this.y = 0;
    this.tempoApareceu = 0;
  }

  atualizar() {
    if (!this.ativo && millis() >= proximoPowerUp) {
      this.ativo = true;
      this.x = WIDTH / 2;
      this.y = 50 + Math.floor(random(0, 6)) * 54 + 12;
      this.tempoApareceu = millis();
    }
    if (!this.ativo) return;

    if (millis() - this.tempoApareceu >= 7000) {
      this.ativo = false;
      proximoPowerUp = millis() + random(25000, 30000);
      return;
    }

    if (
      personagem.x < this.x + 12 &&
      personagem.x + 24 > this.x - 12 &&
      personagem.y < this.y + 12 &&
      personagem.y + 15 > this.y - 12
    ) {
      this.ativo = false;
      personagem.ativarPowerUp();
      proximoPowerUp = millis() + random(25000, 30000);
    }
  }

  criar() {
    if (!this.ativo) return;
    ctx.fillStyle = "rgb(0,180,255)";
    ctx.beginPath();
    ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "18px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("+", this.x, this.y - 1);
    ctx.textBaseline = "alphabetic";
  }

  reset() {
    this.ativo = false;
    proximoPowerUp = millis() + random(25000, 30000);
  }
}

// Teclado: impede que as setas rolem a página enquanto o jogo está em foco.
window.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
  }
  keys.add(event.key);
  if (gameOver && event.key.toLowerCase() === "r") reiniciar();
});

window.addEventListener("keyup", (event) => keys.delete(event.key));
window.addEventListener("blur", () => keys.clear());

// Botões de toque e mouse: mantêm a tecla ativa enquanto estiverem pressionados.
document.querySelectorAll(".mobile-controls button").forEach((button) => {
  const key = button.dataset.key;
  const press = (event) => {
    event.preventDefault();
    keys.add(key);
    button.classList.add("pressed");
    if (button.setPointerCapture && event.pointerId !== undefined) {
      button.setPointerCapture(event.pointerId);
    }
  };
  const release = (event) => {
    event.preventDefault();
    keys.delete(key);
    button.classList.remove("pressed");
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

setup();
requestAnimationFrame(loop);

// Reinício acessível por toque no celular.
document.getElementById("restartButton").addEventListener("click", () => {
  reiniciar();
});
