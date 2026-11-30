# G-TECH Mobile

Aplicativo Android da plataforma G-TECH, desenvolvido com React Native e Expo.

> O aplicativo é um cliente separado do sistema web e consome a mesma API e o mesmo banco de dados. Ele não cria uma segunda base de dados.

## Segurança

- Sessão móvel com token Bearer armazenado no Expo SecureStore.
- Senhas nunca são persistidas no dispositivo.
- URL da API configurada por variável de ambiente; produção deve usar HTTPS.
- Nenhuma credencial ou arquivo `.env` deve ser versionado.

A integração de autenticação móvel depende de uma pequena extensão compatível no backend do repositório `TCC-G-TECH`: emissão de token JSON para o cliente móvel, validação de `Authorization: Bearer` e suporte seguro às requisições nativas. A autenticação por cookie do site deve continuar funcionando sem alterações para os usuários web.

## Estado do projeto

Fundação inicial em desenvolvimento. Consulte as instruções de instalação e configuração que serão adicionadas junto com o aplicativo.
