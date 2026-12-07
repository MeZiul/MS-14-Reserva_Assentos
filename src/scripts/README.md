
# Scripts auxiliares — MS-A REST

Scripts utilizados para preparar dados de teste, consultar o banco de dados e executar verificações funcionais e de concorrência.

Todos os scripts devem ser executados a partir da raiz do projeto.

```bash
npm run script:compradores
```

## 1. Organização

| Script | Finalidade |
|---|---|
| `criar-compradores-teste.js` | Cria dois compradores de teste e suas chaves de API |
| `criar-sessao-autenticacao-teste.js` | Cria uma sessão de autenticação para um comprador |
| `promover-promotor-teste.js` | Altera o papel de um usuário existente para PROMOTOR |
| `listar-sessoes.js` | Lista as sessões de evento e sugere uma sessão para testes |
| `listar-assentos.js` | Lista os assentos de uma sessão e sugere um assento livre |
| `concorrencia.js` | Dispara requisições simultâneas para disputar um mesmo assento |
| `atomicidade-multiplos.js` | Verifica a atomicidade de bloqueios com vários assentos |

## 2. Preparação do ambiente

Antes de executar os scripts:

1. Configure o arquivo `.env`.
2. Confirme que `DATABASE_URL` aponta para o banco de desenvolvimento ou teste.
3. Inicie a API quando o script fizer requisições HTTP.
4. Não execute scripts de preparação em produção.

Variáveis principais:

| Variável | Finalidade |
|---|---|
| `DATABASE_URL` | Conexão com PostgreSQL |
| `API_URL` | Endereço da API; padrão `http://localhost:3000` |
| `TESTE_COMPRADOR_EMAIL` | E-mail do comprador usado para criar sessão de autenticação |
| `TESTE_SESSAO_ID` | ID da sessão de evento usada nos testes |
| `TESTE_ASSENTO_ID` | ID do assento usado no teste de concorrência |
| `TESTE_TOKEN_A` | Chave de API do comprador A |
| `TESTE_TOKEN_B` | Chave de API do comprador B |
| `TESTE_TOTAL_REQUISICOES` | Quantidade de requisições concorrentes; padrão 50 |
| `PROMOTOR_TESTE_EMAIL` | E-mail do usuário que será promovido a PROMOTOR |

O script de atomicidade também pode utilizar:

| Variável | Finalidade |
|---|---|
| `TESTE_COMPRADOR_A_ID` | ID do comprador A para verificar a ausência de bloqueio rejeitado |
| `TESTE_COMPRADOR_B_ID` | ID do comprador B para verificar a ausência de bloqueio rejeitado |

## 3. Ordem recomendada de execução

### Etapa 1 — Criar compradores de teste

```bash
npm run script:compradores
```

Cria os compradores:

- `comprador-a@teste.ws14.local`
- `comprador-b@teste.ws14.local`

Cada comprador recebe uma chave de API com escopo `LEITURA_ESCRITA`.

Copie os tokens exibidos para o `.env`:

```env
TESTE_TOKEN_A=
TESTE_TOKEN_B=
```

O script não exibe novamente o segredo de uma chave que já existe. Isso ocorre porque o segredo não é armazenado em texto puro no banco.

### Etapa 2 — Criar sessão de autenticação

```bash
npm run script:auth-sessao
```

Exige:

```env
TESTE_COMPRADOR_EMAIL=comprador-a@teste.ws14.local
```

Cria um registro em `sessoes_autenticacao` com validade de uma hora.

**Importante:** essa é uma sessão de autenticação do Better Auth. Não é uma sessão de evento da tabela `sessoes`.

### Etapa 3 — Promover usuário a PROMOTOR

```bash
npm run script:promotor
```

Exige:

```env
PROMOTOR_TESTE_EMAIL=usuario@example.com
```

O script procura um usuário existente, verifica se possui conta com provedor `credential` e altera seu papel para `PROMOTOR`.

A proteção atual permite somente e-mails terminados em `@example.com` e bloqueia a execução em produção.

### Etapa 4 — Consultar sessões de evento

```bash
npm run script:listar-sessoes
```

Lista as sessões cadastradas, seus locais, mapas, datas, situações e quantidade de assentos disponíveis.

Também sugere uma sessão com vendas abertas, data futura e pelo menos um assento disponível.

Copie o ID sugerido:

```env
TESTE_SESSAO_ID=
```

O script não cria uma sessão de evento.

### Etapa 5 — Consultar assentos

```bash
npm run script:listar-assentos
```

Exige `TESTE_SESSAO_ID`.

Lista os assentos da sessão selecionada e identifica os que estão livres ou possuem bloqueios expirados.

Sugere um assento para o teste de concorrência:

```env
TESTE_ASSENTO_ID=
```

### Etapa 6 — Testar concorrência

Inicie a API e execute:

```bash
npm run script:concorrencia
```

O teste envia várias requisições simultâneas para bloquear o mesmo assento, alternando entre os compradores A e B.

Resultado esperado:

- Uma requisição recebe HTTP 201.
- As demais recebem HTTP 409.
- Os conflitos possuem o código `ASSENTOS_INDISPONIVEIS`.
- O assento fica bloqueado pelo vencedor durante a verificação.
- O script tenta liberar o bloqueio criado pelo próprio teste ao terminar.

Quantidade de requisições:

```env
TESTE_TOTAL_REQUISICOES=50
```

O valor permitido é de 2 a 500.

### Etapa 7 — Testar atomicidade de múltiplos assentos

```bash
npm run script:atomicidade
```

O teste seleciona sete assentos livres e monta dois pedidos:

- Comprador A solicita os quatro primeiros.
- Comprador B solicita os quatro últimos.
- Os pedidos compartilham um assento.

Resultado esperado:

- Um comprador recebe HTTP 201.
- O outro recebe HTTP 409.
- Os quatro assentos do vencedor ficam associados ao seu bloqueio.
- Os três assentos exclusivos do perdedor permanecem livres.
- O pedido rejeitado não cria um bloqueio persistido.
- A capacidade da sessão permanece consistente.

O bloqueio vencedor é liberado ao final do teste.

## 4. Testes automatizados

Os testes automatizados do Vitest são executados separadamente dos scripts auxiliares.

```bash
npm test
```

Executa os testes uma vez.

```bash
npm run test:watch
```

Executa em modo interativo, observando alterações nos arquivos.

Para sair do modo de observação, pressione `q` ou `Ctrl + C`.

```bash
npm run test:coverage
```

Executa os testes e gera o relatório de cobertura.

## 5. Cuidados com o banco de dados

| Script | Efeito no banco |
|---|---|
| `criar-compradores-teste.js` | Cria usuários e chaves quando necessário |
| `criar-sessao-autenticacao-teste.js` | Cria sessão de autenticação |
| `promover-promotor-teste.js` | Altera o papel de um usuário |
| `listar-sessoes.js` | Somente leitura |
| `listar-assentos.js` | Somente leitura |
| `concorrencia.js` | Cria e tenta liberar um bloqueio |
| `atomicidade-multiplos.js` | Cria e tenta liberar um bloqueio |

Os scripts de concorrência e atomicidade fazem alterações reais no banco. Utilize uma base de desenvolvimento ou teste.

Se uma execução for interrompida antes da limpeza, confira o estado dos assentos e os bloqueios associados antes de executar novamente.

Não remova bloqueios manualmente sem verificar se pertencem a uma operação de teste.

## 6. Observações

- Os scripts auxiliares não substituem os testes automatizados.
- Os testes de concorrência exigem a API em execução.
- Os scripts de consulta dependem de uma sessão de evento já cadastrada.
- As chaves de API devem ser mantidas em local seguro.
- Não compartilhe tokens em commits, logs públicos ou repositórios.
