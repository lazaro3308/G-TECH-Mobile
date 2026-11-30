export function validateEmail(value) {
  return typeof value === "string" &&
    value.length <= 190 &&
    /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value.trim());
}

export function validateLogin(email, password) {
  if (!validateEmail(email)) return "Informe um e-mail válido.";
  if (typeof password !== "string" || password.length < 1) return "Informe sua senha.";
  return null;
}

export function validateRegistration({ nome, email, senha, confirmarSenha }) {
  if (typeof nome !== "string" || nome.trim().length < 2 || nome.trim().length > 120) {
    return "Informe seu nome (de 2 a 120 caracteres).";
  }
  if (!validateEmail(email)) return "Informe um e-mail válido.";
  if (typeof senha !== "string" || senha.length < 12 || senha.length > 128) {
    return "A senha deve ter entre 12 e 128 caracteres.";
  }
  if (senha !== confirmarSenha) return "As senhas não coincidem.";
  return null;
}

export function validateTicket({ titulo, categoria, descricao }) {
  if (typeof titulo !== "string" || titulo.trim().length < 4 || titulo.length > 160) {
    return "O título deve ter entre 4 e 160 caracteres.";
  }
  if (typeof categoria !== "string" || categoria.trim().length < 2 || categoria.length > 80) {
    return "A categoria deve ter entre 2 e 80 caracteres.";
  }
  if (typeof descricao !== "string" || descricao.trim().length < 10 || descricao.length > 4000) {
    return "A descrição deve ter entre 10 e 4.000 caracteres.";
  }
  return null;
}
