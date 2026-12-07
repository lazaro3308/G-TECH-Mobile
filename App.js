import React, { useEffect, useState } from "react";
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable,
  RefreshControl, ScrollView, StatusBar, StyleSheet,
  Text, TextInput, View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  createTicket, getTeamMessages, getTicketHistory, getTickets, login, logout,
  registerClient, restoreSession, sendTeamMessage, updateProfile,
} from "./src/services/api";
import { validateLogin, validateRegistration, validateTicket } from "./src/utils/validation";

const GREEN = "#39FF14";
const MUTED = "#9BA69E";

function Field({ label, value, onChangeText, placeholder, secureTextEntry, multiline, keyboardType }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || label}
        placeholderTextColor="#66716A"
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        keyboardType={keyboardType || "default"}
        autoCapitalize={keyboardType === "email-address" || secureTextEntry ? "none" : "sentences"}
        autoCorrect={keyboardType !== "email-address" && !secureTextEntry}
        style={[styles.input, multiline && styles.multiline]}
        selectionColor={GREEN}
      />
    </View>
  );
}

function Button({ title, onPress, secondary, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondaryButton,
        (pressed || disabled) && styles.buttonDim,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{title}</Text>
    </Pressable>
  );
}

function TicketCard({ ticket, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.ticketCard, pressed && styles.buttonDim]}>
      <View style={styles.ticketTop}>
        <Text style={styles.ticketCode}>{ticket.codigo || `#${ticket.id}`}</Text>
        <Text style={styles.ticketPriority}>{ticket.prioridade || "Normal"}</Text>
      </View>
      <Text style={styles.ticketTitle}>{ticket.titulo}</Text>
      <Text style={styles.muted}>{ticket.categoria} · {ticket.status}</Text>
      <Text style={styles.linkText}>Ver histórico →</Text>
    </Pressable>
  );
}

function AppContent() {
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState("login");
  const [busy, setBusy] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [history, setHistory] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [description, setDescription] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileCompany, setProfileCompany] = useState("");

  useEffect(() => {
    if (screen === "profile" && user) {
      setProfileName(user.nome || "");
      setProfilePhone(user.telefone || "");
      setProfileCompany(user.empresa || "");
    }
  }, [screen, user]);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then(async (session) => {
        if (!active) return;
        if (session) {
          setUser(session);
          setScreen("home");
          const rows = await getTickets();
          if (active) setTickets(rows);
        }
      })
      .catch((e) => { if (active) setError(e.message || "Não foi possível restaurar sua sessão."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (screen !== "chat" || !user?.id) return undefined;
    let active = true;
    setChatLoading(true);
    const refreshMessages = async () => {
      try {
        const result = await getTeamMessages(user.id);
        if (active) { setChatMessages(result.mensagens || []); setError(""); }
      } catch (e) {
        if (active) setError(e.message || "Não foi possível carregar a conversa.");
      } finally {
        if (active) setChatLoading(false);
      }
    };
    refreshMessages();
    const timer = setInterval(refreshMessages, 8000);
    return () => { active = false; clearInterval(timer); };
  }, [screen, user?.id]);

  const loadTickets = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError("");
    try { setTickets(await getTickets()); }
    catch (e) { setError(e.message); }
    finally { setRefreshing(false); }
  };

  const handleLogin = async () => {
    const validation = validateLogin(email, password);
    if (validation) return setError(validation);
    setBusy(true); setError("");
    try {
      const account = await login(email, password);
      setUser(account); setScreen("home");
      setTickets(await getTickets());
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const handleRegister = async () => {
    const validation = validateRegistration({ nome: name, email, senha: password, confirmarSenha: confirmPassword });
    if (validation) return setError(validation);
    setBusy(true); setError("");
    try {
      const account = await registerClient({ nome: name, email, senha: password });
      setUser(account); setScreen("home");
      setTickets(await getTickets());
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const handleSaveProfile = async () => {
    if (profileName.trim().length < 2) return setError("Informe seu nome completo.");
    setBusy(true); setError("");
    try {
      const updated = await updateProfile({ nome: profileName, telefone: profilePhone, empresa: profileCompany });
      setUser(updated);
      Alert.alert("Perfil atualizado", "Suas informações foram salvas.");
    } catch (e) { setError(e.message || "Não foi possível salvar o perfil."); }
    finally { setBusy(false); }
  };

  const handleSendChatMessage = async () => {
    const mensagem = chatText.trim();
    if (!mensagem || chatSending || !user?.id) return;
    setChatSending(true); setError("");
    try {
      const created = await sendTeamMessage(user.id, mensagem);
      setChatMessages((current) => [...current, created]);
      setChatText("");
    } catch (e) { setError(e.message || "Não foi possível enviar a mensagem."); }
    finally { setChatSending(false); }
  };

  const handleLogout = async () => {
    setBusy(true);
    try { await logout(); } catch {}
    setUser(null); setTickets([]); setSelectedTicket(null); setHistory([]);
    setPassword(""); setConfirmPassword(""); setScreen("login"); setBusy(false);
  };

  const openHistory = async (ticket) => {
    setBusy(true); setError("");
    try {
      setSelectedTicket(ticket);
      setHistory(await getTicketHistory(ticket.codigo || ticket.id));
      setScreen("history");
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const handleCreateTicket = async () => {
    const validation = validateTicket({ titulo: title, categoria: category, descricao: description });
    if (validation) return setError(validation);
    setBusy(true); setError("");
    try {
      const created = await createTicket({ titulo: title, categoria: category, prioridade, descricao: description });
      setTickets((current) => [created, ...current.filter((item) => String(item.id) !== String(created.id))]);
      setTitle(""); setCategory(""); setDescription(""); setPriority("Normal");
      setScreen("home");
      Alert.alert("Chamado enviado", "Seu chamado foi registrado na G-TECH.");
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  if (busy && !user && screen !== "login" && screen !== "register") {
    return <View style={styles.center}><ActivityIndicator color={GREEN} size="large" /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#050505" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}><Text style={styles.brandMarkText}>G</Text></View>
            <View>
              <Text style={styles.brand}>G-TECH</Text>
              <Text style={styles.brandSub}>SUPORTE INTELIGENTE</Text>
            </View>
          </View>
          {user ? <Pressable onPress={() => { setError(""); setScreen("profile"); }} style={styles.profileShortcut}><Text style={styles.userLabel}>Olá, {user.nome?.split(" ")[0]}</Text><Text style={styles.profileShortcutText}>Meu perfil →</Text></Pressable> : null}
        </View>

        {error ? <Pressable onPress={() => setError("")} style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></Pressable> : null}

        {busy ? <View style={styles.loading}><ActivityIndicator color={GREEN} /></View> : null}

        {!user ? (
          <ScrollView contentContainerStyle={styles.authContent} keyboardShouldPersistTaps="handled">
            <Text style={styles.eyebrow}>BEM-VINDO À G-TECH</Text>
            <Text style={styles.heading}>{screen === "register" ? "Crie sua conta." : "Seu suporte, em um só lugar."}</Text>
            <Text style={styles.subtitle}>Acompanhe seus chamados e fale com nossa equipe.</Text>
            {screen === "register" ? <Field label="Nome completo" value={name} onChangeText={setName} /> : null}
            <Field label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" />
            <Field label="Senha" value={password} onChangeText={setPassword} secureTextEntry />
            {screen === "register" ? <Field label="Confirmar senha" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry /> : null}
            <Button title={screen === "register" ? "Criar conta" : "Entrar"} onPress={screen === "register" ? handleRegister : handleLogin} disabled={busy} />
            <Pressable onPress={() => { setError(""); setScreen(screen === "register" ? "login" : "register"); }}>
              <Text style={styles.switchText}>{screen === "register" ? "Já tem conta? Entrar" : "Ainda não tem conta? Criar cadastro"}</Text>
            </Pressable>
            <Text style={styles.footnote}>Acesso destinado a clientes. A equipe técnica utiliza o painel próprio.</Text>
          </ScrollView>
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadTickets(true)} tintColor={GREEN} />}
          >
            {screen === "home" ? (
              <>
                <View style={styles.welcome}>
                  <Text style={styles.eyebrow}>ÁREA DO CLIENTE</Text>
                  <Text style={styles.heading}>Seus chamados.</Text>
                  <Text style={styles.subtitle}>Abra uma solicitação ou acompanhe o andamento.</Text>
                </View>
                <Button title="+ Novo chamado" onPress={() => { setError(""); setScreen("create"); }} />
                <Button title="Ver meus chamados" onPress={() => { setError(""); setScreen("tickets"); }} secondary />
                <Button title="Conversar com a equipe" onPress={() => { setError(""); setScreen("chat"); }} secondary />
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Histórico de solicitações</Text>
                  <Pressable onPress={() => loadTickets()}><Text style={styles.linkText}>Atualizar</Text></Pressable>
                </View>
                {tickets.length ? tickets.map((ticket) => (
                  <TicketCard key={String(ticket.id)} ticket={ticket} onPress={() => openHistory(ticket)} />
                )) : <View style={styles.empty}><Text style={styles.emptyTitle}>Nenhum chamado ainda</Text><Text style={styles.muted}>Quando você abrir uma solicitação, ela aparecerá aqui.</Text></View>}
                <Button title="Sair da conta" onPress={handleLogout} secondary />
              </>
            ) : null}

            {screen === "tickets" ? (
              <>
                <Pressable onPress={() => { setScreen("home"); setError(""); }}><Text style={styles.linkText}>← Voltar ao início</Text></Pressable>
                <Text style={styles.eyebrow}>ÁREA DO CLIENTE</Text>
                <Text style={styles.heading}>Meus chamados.</Text>
                <Text style={styles.subtitle}>Acompanhe suas solicitações ou abra um novo chamado.</Text>
                <Button title="+ Abrir chamado" onPress={() => { setError(""); setScreen("create"); }} />
                <Button title="Atualizar lista" onPress={() => loadTickets(true)} secondary disabled={refreshing} />
                {tickets.length ? tickets.map((ticket) => (
                  <TicketCard key={String(ticket.id)} ticket={ticket} onPress={() => openHistory(ticket)} />
                )) : <View style={styles.empty}><Text style={styles.emptyTitle}>Nenhum chamado encontrado</Text><Text style={styles.muted}>Toque em “Abrir chamado” para enviar sua primeira solicitação.</Text></View>}
              </>
            ) : null}

            {screen === "profile" ? (
              <>
                <Pressable onPress={() => { setScreen("home"); setError(""); }}><Text style={styles.linkText}>← Voltar ao início</Text></Pressable>
                <Text style={styles.eyebrow}>MINHA CONTA</Text>
                <Text style={styles.heading}>Meu perfil.</Text>
                <Text style={styles.subtitle}>Confira e atualize seus dados de contato.</Text>
                <View style={styles.profileInfo}><Text style={styles.label}>E-mail</Text><Text style={styles.profileValue}>{user.email}</Text><Text style={styles.muted}>O e-mail da conta não pode ser alterado por aqui.</Text></View>
                <Field label="Nome completo" value={profileName} onChangeText={setProfileName} />
                <Field label="Telefone" value={profilePhone} onChangeText={setProfilePhone} keyboardType="phone-pad" placeholder="(00) 00000-0000" />
                <Field label="Empresa" value={profileCompany} onChangeText={setProfileCompany} placeholder="Opcional" />
                <Button title={busy ? "Salvando..." : "Salvar alterações"} onPress={handleSaveProfile} disabled={busy} />
                <Button title="Sair da conta" onPress={handleLogout} secondary disabled={busy} />
              </>
            ) : null}

            {screen === "create" ? (
              <>
                <Pressable onPress={() => { setScreen("home"); setError(""); }}><Text style={styles.linkText}>← Voltar</Text></Pressable>
                <Text style={styles.heading}>Novo chamado.</Text>
                <Text style={styles.subtitle}>Descreva o que está acontecendo para nossa equipe ajudar.</Text>
                <Field label="Título" value={title} onChangeText={setTitle} />
                <Field label="Categoria" value={category} onChangeText={setCategory} placeholder="Ex.: Hardware, Software, Rede" />
                <Text style={styles.label}>Prioridade</Text>
                <View style={styles.priorityRow}>
                  {["Baixa", "Normal", "Alta", "Urgente"].map((item) => (
                    <Pressable key={item} onPress={() => setPriority(item)} style={[styles.priorityChip, priority === item && styles.prioritySelected]}>
                      <Text style={[styles.priorityText, priority === item && styles.priorityTextSelected]}>{item}</Text>
                    </Pressable>
                  ))}
                </View>
                <Field label="Descrição" value={description} onChangeText={setDescription} multiline placeholder="Conte os detalhes do problema..." />
                <Button title="Enviar chamado" onPress={handleCreateTicket} disabled={busy} />
                <Button title="Cancelar" onPress={() => setScreen("home")} secondary />
              </>
            ) : null}

            {screen === "chat" ? (
              <>
                <Pressable onPress={() => { setScreen("home"); setError(""); }}><Text style={styles.linkText}>← Voltar aos chamados</Text></Pressable>
                <Text style={styles.eyebrow}>SUPORTE G-TECH</Text>
                <Text style={styles.heading}>Converse com a equipe.</Text>
                <Text style={styles.subtitle}>Sua conversa fica vinculada à sua conta e pode ser respondida pela equipe técnica.</Text>
                <View style={styles.chatPanel}>
                  {chatLoading && !chatMessages.length ? <View style={styles.chatEmpty}><ActivityIndicator color={GREEN} /><Text style={styles.muted}>Carregando conversa...</Text></View> :
                    chatMessages.length ? chatMessages.map((message, index) => {
                      const own = Number(message.autor_id) === Number(user?.id);
                      return (
                        <View key={String(message.id || index)} style={[styles.chatBubble, own && styles.chatBubbleOwn]}>
                          <Text style={styles.chatAuthor}>{own ? "Você" : (message.autor_nome || "Equipe G-TECH")}</Text>
                          <Text style={styles.chatMessage}>{message.mensagem}</Text>
                          <Text style={styles.chatTime}>{message.criado_em ? new Date(message.criado_em).toLocaleString("pt-BR") : ""}</Text>
                        </View>
                      );
                    }) : <View style={styles.chatEmpty}><Text style={styles.emptyTitle}>Comece a conversa</Text><Text style={styles.muted}>Envie uma mensagem para falar diretamente com a equipe.</Text></View>}
                </View>
                <TextInput
                  value={chatText}
                  onChangeText={setChatText}
                  placeholder="Escreva sua mensagem..."
                  placeholderTextColor="#66716A"
                  style={styles.chatInput}
                  maxLength={2000}
                  returnKeyType="send"
                  blurOnSubmit
                  onSubmitEditing={handleSendChatMessage}
                  accessibilityLabel="Mensagem para a equipe de suporte"
                />
                <Text style={styles.chatHint}>Até 2.000 caracteres · as mensagens são atualizadas automaticamente</Text>
                <Button title={chatSending ? "Enviando..." : "Enviar mensagem"} onPress={handleSendChatMessage} disabled={chatSending || !chatText.trim()} />
              </>
            ) : null}

            {screen === "history" && selectedTicket ? (
              <>
                <Pressable onPress={() => setScreen("home")}><Text style={styles.linkText}>← Voltar aos chamados</Text></Pressable>
                <Text style={styles.eyebrow}>{selectedTicket.codigo || `#${selectedTicket.id}`}</Text>
                <Text style={styles.heading}>{selectedTicket.titulo}</Text>
                <Text style={styles.subtitle}>{selectedTicket.status} · {selectedTicket.prioridade}</Text>
                <View style={styles.historyPanel}>
                  <Text style={styles.sectionTitle}>Histórico</Text>
                  {history.length ? history.map((item, index) => (
                    <View key={String(item.id || index)} style={styles.historyItem}>
                      <View style={styles.historyDot} />
                      <View style={styles.historyBody}>
                        <Text style={styles.historyMessage}>{item.mensagem}</Text>
                        <Text style={styles.muted}>{item.autor_nome || "G-TECH"}{item.criado_em ? ` · ${String(item.criado_em).slice(0, 16)}` : ""}</Text>
                      </View>
                    </View>
                  )) : <Text style={styles.muted}>Ainda não há atualizações neste chamado.</Text>}
                </View>
                <Button title="Atualizar histórico" onPress={() => openHistory(selectedTicket)} secondary />
              </>
            ) : null}
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: "#050505" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#050505" },
  header: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: "#18211B", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 38, height: 38, borderRadius: 11, backgroundColor: GREEN, alignItems: "center", justifyContent: "center" },
  brandMarkText: { color: "#050505", fontWeight: "900", fontSize: 24 },
  brand: { color: "#F3F7F3", fontWeight: "900", letterSpacing: 2, fontSize: 18 },
  brandSub: { color: GREEN, fontSize: 8, letterSpacing: 2, marginTop: 2 },
  userLabel: { color: MUTED, fontSize: 12, maxWidth: 110 },
  profileShortcut: { alignItems: "flex-end", paddingVertical: 4 },
  profileShortcutText: { color: GREEN, fontSize: 11, fontWeight: "700", marginTop: 3 },
  profileInfo: { padding: 14, backgroundColor: "#101712", borderColor: "#26342A", borderWidth: 1, borderRadius: 12, marginBottom: 18 },
  profileValue: { color: "#F3F7F3", fontSize: 15, marginBottom: 5 },
  authContent: { padding: 24, paddingTop: 46, flexGrow: 1 },
  content: { padding: 22, paddingBottom: 50 },
  eyebrow: { color: GREEN, fontSize: 10, letterSpacing: 2, fontWeight: "800", marginBottom: 12 },
  heading: { color: "#F3F7F3", fontSize: 30, lineHeight: 36, fontWeight: "800", marginBottom: 8 },
  subtitle: { color: MUTED, fontSize: 14, lineHeight: 21, marginBottom: 26 },
  field: { marginBottom: 16 },
  label: { color: "#DDE5DE", fontSize: 12, fontWeight: "700", marginBottom: 8 },
  input: { backgroundColor: "#101712", borderColor: "#26342A", borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, color: "#F3F7F3", fontSize: 15 },
  multiline: { minHeight: 130, textAlignVertical: "top" },
  button: { minHeight: 50, borderRadius: 12, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", paddingHorizontal: 18, marginTop: 8, marginBottom: 10 },
  buttonText: { color: "#050505", fontSize: 14, fontWeight: "900" },
  secondaryButton: { backgroundColor: "transparent", borderWidth: 1, borderColor: "#344238" },
  secondaryButtonText: { color: "#DDE5DE" },
  buttonDim: { opacity: 0.65 },
  switchText: { color: GREEN, textAlign: "center", marginTop: 18, fontSize: 13, fontWeight: "700" },
  footnote: { color: "#68746B", textAlign: "center", fontSize: 11, lineHeight: 17, marginTop: 32 },
  errorBox: { marginHorizontal: 20, marginTop: 14, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: "#7A3434", backgroundColor: "#251212" },
  errorText: { color: "#FFB8B8", fontSize: 12, lineHeight: 18 },
  loading: { padding: 10 },
  welcome: { paddingTop: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 24, marginBottom: 12 },
  sectionTitle: { color: "#F3F7F3", fontWeight: "800", fontSize: 16 },
  linkText: { color: GREEN, fontWeight: "700", fontSize: 12, marginVertical: 8 },
  ticketCard: { backgroundColor: "#101712", borderColor: "#26342A", borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 12 },
  ticketTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  ticketCode: { color: GREEN, fontWeight: "800", fontSize: 11 },
  ticketPriority: { color: MUTED, fontSize: 11 },
  ticketTitle: { color: "#F3F7F3", fontWeight: "800", fontSize: 16, marginBottom: 5 },
  muted: { color: MUTED, fontSize: 12, lineHeight: 18 },
  empty: { padding: 22, borderRadius: 14, backgroundColor: "#101712", alignItems: "center", marginVertical: 10 },
  emptyTitle: { color: "#F3F7F3", fontWeight: "800", marginBottom: 6 },
  priorityRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  priorityChip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 20, borderWidth: 1, borderColor: "#344238" },
  prioritySelected: { backgroundColor: GREEN, borderColor: GREEN },
  priorityText: { color: "#C4CEC6", fontSize: 11, fontWeight: "700" },
  priorityTextSelected: { color: "#050505" },
  historyPanel: { backgroundColor: "#101712", borderColor: "#26342A", borderWidth: 1, borderRadius: 14, padding: 16, marginTop: 8, marginBottom: 18 },
  historyItem: { flexDirection: "row", gap: 12, marginTop: 18 },
  historyDot: { width: 9, height: 9, borderRadius: 9, backgroundColor: GREEN, marginTop: 5 },
  historyBody: { flex: 1 },
  historyMessage: { color: "#E6ECE7", fontSize: 13, marginBottom: 5, lineHeight: 19 },
  chatPanel: { minHeight: 220, backgroundColor: "#0B100C", borderColor: "#26342A", borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 14 },
  chatEmpty: { flex: 1, minHeight: 190, alignItems: "center", justifyContent: "center", gap: 10 },
  chatBubble: { alignSelf: "flex-start", maxWidth: "88%", backgroundColor: "#151C15", borderColor: "#293329", borderWidth: 1, borderRadius: 13, borderBottomLeftRadius: 3, padding: 12, marginVertical: 5 },
  chatBubbleOwn: { alignSelf: "flex-end", backgroundColor: "#172519", borderColor: "#31532C", borderBottomLeftRadius: 13, borderBottomRightRadius: 3 },
  chatAuthor: { color: GREEN, fontSize: 11, fontWeight: "800", marginBottom: 5 },
  chatMessage: { color: "#E6ECE7", fontSize: 14, lineHeight: 20 },
  chatTime: { color: "#748176", fontSize: 9, marginTop: 6, textAlign: "right" },
  chatInput: { backgroundColor: "#101712", borderColor: "#344238", borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, color: "#F3F7F3", fontSize: 14 },
  chatHint: { color: "#748176", fontSize: 10, marginTop: 7 }
});

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}
