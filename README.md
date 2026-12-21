# Simple List

Simple List é uma aplicação web para criar, visualizar e remover listas pessoais de compras.
O projeto usa Angular no frontend e serviços Firebase para autenticação, dados e implantação.

## Funcionalidades

- Cadastro e entrada com email/senha
- Entrada com Google, incluindo recuperação de conta com provedor diferente
- Sessão protegida e saída da conta
- Criação e remoção de listas no Firestore
- Isolamento dos dados por usuário autenticado
- Interface responsiva baseada em Angular Material

## Tecnologias

- Angular 21
- Angular Material e Angular CDK
- Firebase Authentication
- Cloud Firestore
- Firebase Cloud Functions
- Firebase App Hosting
- Vitest para testes unitários e de integração
- AXE Core para verificações automatizadas de acessibilidade

## Estrutura do projeto

```text
.
├── application/                 # Aplicação Angular
│   ├── public/                  # Arquivos estáticos
│   └── src/
│       ├── app/
│       │   ├── home/            # Tela principal e sessão
│       │   ├── lists/           # Modelo e acesso ao Firestore
│       │   ├── login/           # Autenticação por email e Google
│       │   └── registration/    # Criação de conta
│       └── environments/        # Configuração Firebase e emuladores
├── functions/                   # Firebase Cloud Functions em TypeScript
├── scripts/                     # Verificações auxiliares, como regras do Firestore
├── specs/                       # Especificações e histórico de implementação por funcionalidade
├── firebase.json                # Serviços, emuladores e regras do Firebase
├── apphosting.yaml              # Configuração do Firebase App Hosting
├── firestore.rules              # Regras de segurança do Firestore
└── firestore.indexes.json       # Índices compostos do Firestore
```

A aplicação é organizada em componentes standalone e carregamento sob demanda das rotas:

- `/login` — entrada na conta
- `/register` — cadastro
- `/` — gerenciamento das listas do usuário autenticado

Os documentos de lista são armazenados na coleção raiz `lists`. Cada documento contém
`ownerId`, `title` e `done`. O `ownerId` identifica o usuário proprietário e as regras do
Firestore impedem que o usuário acesse ou valide dados de outra pessoa.

## Pré-requisitos

- Node.js 24
- npm 11
- Firebase CLI 15.35.0 ou posterior
- Java 21 ou compatível para executar os emuladores do Firebase
- Python 3 para os testes das regras do Firestore

## Executar localmente

Instale as dependências da aplicação:

```bash
cd application
npm ci
```

Inicie o servidor de desenvolvimento Angular:

```bash
npm start
```

A aplicação ficará disponível em `http://localhost:4200`. As rotas principais são
`/login`, `/register` e `/`.

Por padrão, `application/src/environments/environment.ts` usa o projeto Firebase de produção
configurado no repositório. Não use dados reais ou credenciais de usuários reais para testes
desenvolvidos localmente.

### Usar os emuladores Firebase

Na raiz do repositório, habilite os emuladores de Auth e Firestore em
`application/src/environments/environment.ts`:

```ts
useAuthEmulator: true,
useFirestoreEmulator: true,
```

Em seguida, inicie os emuladores:

```bash
firebase emulators:start --only auth,firestore --project demo-simple-list
```

Em outro terminal, inicie o Angular:

```bash
cd application
npm start
```

O app usa `demo-simple-list` no modo de emulador. Auth fica em
`http://127.0.0.1:9099` e Firestore em `127.0.0.1:8080`.

## Testes

Execute a suíte da aplicação Angular a partir da pasta `application`:

```bash
npm test -- --watch=false
```

Os testes cobrem componentes de login, cadastro, sessão, saída da conta, gerenciamento de listas
e verificações automatizadas de acessibilidade.

Gere o build de produção:

```bash
npm run build
```

Na raiz do repositório, execute os testes das regras do Firestore contra os emuladores locais:

```bash
firebase emulators:exec \
  --only auth,firestore \
  --project demo-simple-list \
  "python3 scripts/firestore-rules.integration.py"
```

Esse script usa contas sintéticas e não acessa a produção.

Para compilar as Cloud Functions:

```bash
cd functions
npm ci
npm run build
```

## Implantação

Faça login no Firebase e selecione o projeto correto antes de implantar:

```bash
firebase login
firebase use simple-list-a7094
```

Implante o frontend pelo Firebase App Hosting:

```bash
firebase deploy --only apphosting:simple-list-app --project simple-list-a7094
```

Implante separadamente as regras e os índices do Firestore:

```bash
firebase deploy --only firestore --project simple-list-a7094
```

Para implantar Cloud Functions:

```bash
cd functions
npm ci
npm run build
cd ..
firebase deploy --only functions --project simple-list-a7094
```

O Firebase CLI executa lint e build antes de publicar as Functions. Alterações em provedores de
Autenticação, domínios autorizados e políticas de conta devem ser revisadas no Console do Firebase
e não devem ser feitas automaticamente por este repositório.

## Colaborar

1. Faça um fork do repositório e clone o seu fork.
2. Crie uma branch a partir da `main` para sua alteração:

   ```bash
   git switch -c minha-alteracao
   ```

3. Instale as dependências em `application/` e, quando necessário, em `functions/`.
4. Siga os padrões existentes em [AGENTS.md](application/AGENTS.md): TypeScript estrito,
   componentes standalone, `signals`, controle de fluxo nativo e mudanças acessíveis.
5. Execute os testes e builds relevantes antes de abrir o Pull Request.
6. Descreva no PR o problema resolvido, as alterações realizadas e como validar o comportamento.

Contribuições devem respeitar o [Código de Conduta](CODE_OF_CONDUCT.md). Relate problemas
envolvendo segurança ou comportamento inadequado a `murilobeltrame@gmail.com`.

## Licença

Consulte o arquivo [LICENSE](LICENSE) para os termos de uso.
