import test from "node:test";
import assert from "node:assert/strict";
import { validateEmail, validateLogin, validateRegistration, validateTicket } from "./validation.js";

test("valida e-mail", () => {
  assert.equal(validateEmail("cliente@example.com"), true);
  assert.equal(validateEmail("email-invalido"), false);
});

test("valida login", () => {
  assert.equal(validateLogin("cliente@example.com", "senha"), null);
  assert.ok(validateLogin("invalido", "senha"));
  assert.ok(validateLogin("cliente@example.com", ""));
});

test("valida cadastro e exige senha com tamanho mínimo", () => {
  const valid = { nome: "Cliente Teste", email: "cliente@example.com", senha: "SenhaSegura123", confirmarSenha: "SenhaSegura123" };
  assert.equal(validateRegistration(valid), null);
  assert.ok(validateRegistration({ ...valid, senha: "123", confirmarSenha: "123" }));
  assert.ok(validateRegistration({ ...valid, confirmarSenha: "diferente" }));
});

test("valida dados básicos do chamado", () => {
  assert.equal(validateTicket({ titulo: "Computador lento", categoria: "Hardware", descricao: "O computador apresenta lentidão ao iniciar." }), null);
  assert.ok(validateTicket({ titulo: "abc", categoria: "Hardware", descricao: "Descrição válida aqui." }));
  assert.ok(validateTicket({ titulo: "Falha", categoria: "R", descricao: "Descrição válida aqui." }));
  assert.ok(validateTicket({ titulo: "Falha", categoria: "Rede", descricao: "curto" }));
});