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
- Expo SDK 58
- JavaScript
- Expo SecureStore
- API REST do G-TECH Web

## Requisitos

- Node.js 22.13 ou superior, conforme os requisitos do Expo SDK 58.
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

- Emulador Android: use o endereço do computador visto pelo emulador, normalmente `http://10.0.2.2:3000` para testes locais.
- Celular físico: use o endereço de rede da máquina que executa a API, com ambos os dispositivos na mesma rede e o firewall permitindo a conexão.
- APK distribuído/produção: use uma URL pública com HTTPS; não dependa de IP local nem de HTTP sem criptografia.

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

**Backend atualizado:** o suporte a Bearer token foi integrado à branch principal do `TCC-G-TECH` pelo [PR #10](https://github.com/lazaro3308/TCC-G-TECH/pull/10). A sessão web continua usando cookie HTTP-only; o app envia `X-Client-Type: mobile` no login/cadastro e utiliza `Authorization: Bearer` nas rotas protegidas.

Para usar o aplicativo com dados reais, configure `EXPO_PUBLIC_API_URL` com o endereço da API que já recebeu essa atualização. Em produção, a URL precisa usar HTTPS. O app e o site continuam compartilhando a mesma API e o mesmo banco MySQL.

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
