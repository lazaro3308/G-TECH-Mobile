# G-TECH Mobile

Aplicativo Android da plataforma G-TECH. Clientes podem criar e acompanhar chamados e conversar diretamente com a equipe de suporte.

## Instalar no Android

**[Baixar G-TECH Mobile (APK)](https://github.com/lazaro3308/G-TECH-Mobile/releases/latest/download/GTECH-Mobile.apk)**

A página de [releases](https://github.com/lazaro3308/G-TECH-Mobile/releases/latest) sempre aponta para a versão mais recente. Depois de baixar, abra o APK no Android e autorize a instalação para o navegador ou gerenciador de arquivos quando solicitado.

[Guia passo a passo de instalação](docs/INSTALACAO-ANDROID.md).

## Recursos

- Cadastro e login para contas de cliente.
- Sessão protegida com token guardado no armazenamento seguro do dispositivo.
- Abertura de chamado com título, categoria, prioridade e descrição.
- Lista e atualização dos chamados da conta.
- Histórico de atualizações de cada chamado.
- Conversa direta com a equipe técnica, com atualização automática das mensagens.
- Encerramento da sessão e remoção do token do dispositivo.
- Interface escura adaptada à identidade visual verde e preta da G-TECH.

A conta de técnico continua usando o painel técnico web; este aplicativo destina-se a clientes.

## API usada pelo app

O app utiliza a mesma API e o mesmo banco MySQL do sistema web. Não há banco separado no telefone. O endereço padrão da versão Android publicada é:

`https://gtech-demo.onrender.com`

O serviço gratuito pode levar um pouco para responder depois de ficar inativo. O cliente web e a API estão no repositório [TCC-G-TECH](https://github.com/lazaro3308/TCC-G-TECH).

## Rodar localmente

Requisitos: Node.js 22 ou mais recente e npm.

```bash
git clone https://github.com/lazaro3308/G-TECH-Mobile.git
cd G-TECH-Mobile
npm ci
npx expo start
```

Para testar no Expo Go, mantenha a API disponível. O app usa a URL de produção como padrão. Para apontar a uma API local, crie `.env` com `EXPO_PUBLIC_API_URL`:

- Emulador Android: `http://10.0.2.2:3000`
- Aparelho físico: endereço IPv4 do computador na mesma rede.
- Distribuição: API HTTPS pública.

## Segurança

- O telefone não se conecta diretamente ao banco de dados.
- Senhas não são salvas no aparelho.
- O JWT é guardado no Expo SecureStore e expira conforme a configuração da API.
- Nunca inclua senhas, chaves ou credenciais do servidor no app ou em variáveis `EXPO_PUBLIC_*`.
- Use dados fictícios na demonstração pública.

## Construção do APK

O GitHub Actions compila um APK Android em cada atualização do ramo `main`, executa o pipeline de validação e publica o arquivo como release. Não é necessário criar uma conta Expo nem configurar `EXPO_TOKEN`.

- Ação de compilação: [GitHub Actions](https://github.com/lazaro3308/G-TECH-Mobile/actions/workflows/build-apk.yml)
- Download estável da versão mais recente: [GTECH-Mobile.apk](https://github.com/lazaro3308/G-TECH-Mobile/releases/latest/download/GTECH-Mobile.apk)
- Código-fonte: [lazaro3308/G-TECH-Mobile](https://github.com/lazaro3308/G-TECH-Mobile)
