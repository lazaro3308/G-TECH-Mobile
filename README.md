# G-TECH Mobile

Aplicativo Android da plataforma G-TECH, desenvolvido com React Native e Expo.

O aplicativo é um cliente separado do sistema web e consome a mesma API e o mesmo banco de dados. Não existe uma segunda base de dados para o app.

## Funcionalidades implementadas

- Login de clientes.
- Cadastro de clientes.
- Listagem e atualização de chamados.
- Abertura de chamados com categoria, prioridade e descrição.
- Consulta do histórico de atualizações.
- Encerramento da sessão.

## Tecnologias

- React Native
- Expo SDK 54
- JavaScript
- Expo SecureStore
- API REST do G-TECH Web

## Requisitos

- Node.js LTS compatível com Expo SDK 54.
- npm.
- Expo Go para testes iniciais ou dispositivo/emulador Android.
- API do G-TECH Web em execução.

## Instalação

```bash
git clone https://github.com/lazaro3308/G-TECH-Mobile.git
cd G-TECH-Mobile
npm install
```

Copie `.env.example` para `.env` e configure `EXPO_PUBLIC_API_URL`.

### URL da API

- Emulador Android: use o endereço de host indicado pela documentação do emulador, normalmente `http://10.0.2.2:3000`.
- Celular físico na mesma rede: use o IPv4 local do computador que executa a API, por exemplo `http://192.168.0.100:3000`.
- Produção: use uma URL pública com HTTPS.

Não use `localhost` no celular físico: nesse caso ele aponta para o próprio aparelho. Não exponha a porta do MySQL à internet.

Inicie o projeto:

```bash
npx expo start
```

## Integração com a API

O app usa as rotas já existentes no backend `TCC-G-TECH`:

- `POST /auth/login`
- `POST /auth/register`
- `POST /auth/logout`
- `GET /auth/me`
- `GET /chamados`
- `POST /chamados`
- `GET /chamados/:id/historico`

**Atenção:** o backend atual autentica o site por cookie HTTP-only e bloqueia requisições de escrita sem uma origem web permitida. Para o app funcionar, será necessária uma atualização compatível no backend para emitir token de acesso JSON ao cliente móvel, aceitar `Authorization: Bearer` e permitir requisições nativas sem abrir CORS para origens web arbitrárias. A sessão por cookie do site deve permanecer funcionando.

Até essa atualização, a interface e o cliente de API estão preparados, mas login/cadastro e chamadas autenticadas no app não devem ser considerados integrados ou prontos para produção.

## Segurança

- Tokens são armazenados pelo Android/iOS usando Expo SecureStore, não em AsyncStorage.
- Senhas não são armazenadas no dispositivo.
- O app não contém credenciais do banco de dados nem segredos de servidor.
- A URL da API é configurada no ambiente.
- Use HTTPS em produção.
- O backend deve validar o token, consultar o estado atual da conta e aplicar autorização por perfil em cada endpoint.
- Não publique arquivos `.env`, chaves privadas ou credenciais.
- Não exponha o MySQL diretamente à internet.

## Testes

```bash
npm test
```

## Gerar APK Android

Faça login no EAS CLI e configure o projeto:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

O perfil `preview` está configurado para gerar APK. A compilação exige uma conta Expo/EAS e configuração de build.

## Identidade visual

- Preto: `#050505`
- Verde: `#39FF14`
- Verde escuro: `#151C18`

## Repositórios

- Aplicativo: https://github.com/lazaro3308/G-TECH-Mobile
- Sistema web e API: https://github.com/lazaro3308/TCC-G-TECH
