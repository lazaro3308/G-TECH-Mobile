import * as SecureStore from "expo-secure-store";

const API_URL = (process.env.EXPO_PUBLIC_API_URL || "https://gtech-demo.onrender.com").replace(/\/+$/, "");
const TOKEN_KEY = "gtech_mobile_access_token";
const APP_VERSION = "1.2.2";

export async function saveAccessToken(token) {
  if (typeof token !== "string" || token.length < 20) {
    throw new Error("A API não retornou uma sessão válida para o aplicativo.");
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getAccessToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearAccessToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

function normalizeTicketPriority(value) {
  const key = String(value ?? "Normal").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const priorities = {
    baixa: "Baixa", low: "Baixa",
    normal: "Normal", media: "Normal", medium: "Normal",
    alta: "Alta", high: "Alta",
    urgente: "Urgente", urgent: "Urgente",
  };
  return priorities[key] || "Normal";
}

async function request(path, { method = "GET", body, token, mobileAuth = false } = {}) {
  if (!API_URL) throw new Error("Configure EXPO_PUBLIC_API_URL antes de iniciar o aplicativo.");

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(mobileAuth ? { "X-Client-Type": "mobile" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error("Não foi possível conectar à G-TECH. Verifique a URL da API e sua conexão.");
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      await clearAccessToken();
      throw new Error(`Sua sessão expirou. Entre novamente. (G-TECH Mobile ${APP_VERSION})`);
    }
    throw new Error(`${data.mensagem || "Ocorreu um erro ao comunicar com a G-TECH."} (G-TECH Mobile ${APP_VERSION} · HTTP ${response.status} · API ${new URL(API_URL).host})`);
  }
  return data;
}

export async function login(email, senha) {
  const data = await request("/auth/login", {
    method: "POST",
    body: { email: email.trim().toLowerCase(), senha, perfil: "cliente" },
    mobileAuth: true,
  });
  await saveAccessToken(data.token);
  return data.usuario;
}

export async function registerClient({ nome, email, senha, empresa, telefone }) {
  const data = await request("/auth/register", {
    method: "POST",
    body: {
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      senha,
      empresa: empresa?.trim() || "",
      telefone: telefone?.trim() || "",
    },
    mobileAuth: true,
  });
  await saveAccessToken(data.token);
  return data.usuario;
}

export async function restoreSession() {
  const token = await getAccessToken();
  if (!token) return null;
  const data = await request("/auth/me", { token });
  return data.usuario;
}

export async function logout() {
  const token = await getAccessToken();
  try {
    if (token) await request("/auth/logout", { method: "POST", token });
  } finally {
    await clearAccessToken();
  }
}

export async function updateProfile({ nome, telefone, empresa }) {
  const token = await getAccessToken();
  const data = await request("/auth/profile", {
    method: "PATCH",
    token,
    body: { nome: nome.trim(), telefone: telefone.trim(), empresa: empresa.trim() },
  });
  return data.usuario;
}

export async function getTickets() {
  const token = await getAccessToken();
  const data = await request("/chamados", { token });
  return data.chamados || [];
}

export async function createTicket({ titulo, categoria, prioridade, priority, descricao }) {
  const token = await getAccessToken();
  const normalizedPriority = normalizeTicketPriority(prioridade ?? priority);
  const data = await request("/chamados", {
    method: "POST",
    token,
    body: { titulo: titulo.trim(), categoria: categoria.trim(), prioridade: normalizedPriority, descricao: descricao.trim() },
  });
  return data.chamado;
}

export async function getTicketHistory(ticketId) {
  const token = await getAccessToken();
  const data = await request(`/chamados/${encodeURIComponent(ticketId)}/historico`, { token });
  return data.historico || [];
}

export async function getTeamMessages(clientId) {
  const token = await getAccessToken();
  return request(`/conversas/${encodeURIComponent(clientId)}/mensagens`, { token });
}

export async function sendTeamMessage(clientId, mensagem) {
  const token = await getAccessToken();
  const data = await request(`/conversas/${encodeURIComponent(clientId)}/mensagens`, {
    method: "POST",
    token,
    body: { mensagem: mensagem.trim() },
  });
  return data.mensagem;
}
