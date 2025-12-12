# AWS Lambda CDK Template

Template per creare REST API su AWS con Lambda e CDK (TypeScript).

## Architettura

```
                    ┌─────────────────┐
                    │   API Gateway   │
                    │  (REST API)     │
                    │                 │
                    │ Rate Limit:     │
                    │ 100 req/s       │
                    └────────┬────────┘
                             │
              ┌──────────────┴──────────────┐
              │                             │
              ▼                             ▼
    ┌─────────────────┐           ┌─────────────────┐
    │  GET /hello     │           │  GET /goodbye   │
    │                 │           │                 │
    │  HelloLambda    │           │  GoodbyeLambda  │
    │  (Node.js 20)   │           │  (Node.js 20)   │
    └─────────────────┘           └─────────────────┘
```

## Prerequisiti

- **Node.js 20+** - [Download](https://nodejs.org/)
- **AWS CLI** configurato con credenziali - [Guida](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-files.html)
- **AWS CDK CLI** - Installa con `npm install -g aws-cdk`

Verifica che tutto sia configurato:

```bash
node --version      # v20.x.x
aws sts get-caller-identity   # Deve mostrare il tuo account AWS
cdk --version       # 2.x.x
```

## Quick Start

### 1. Clona e installa

```bash
git clone <repository-url>
cd aws-lambda-cdk-template
yarn install
```

### 2. Bootstrap CDK (solo la prima volta)

Se non hai mai usato CDK in questo account/region AWS:

```bash
cdk bootstrap
```

Questo crea le risorse necessarie a CDK per deployare (bucket S3, ruoli IAM).

### 3. Deploy

```bash
yarn deploy
```

Al termine vedrai l'URL dell'API:

```
Outputs:
ApiStack.ApiUrl = https://xxxxxxxxxx.execute-api.eu-west-1.amazonaws.com/prod/
```

### 4. Testa

```bash
curl https://xxxxxxxxxx.execute-api.eu-west-1.amazonaws.com/prod/hello
# {"message":"Hello from Lambda!","timestamp":"2024-01-15T10:30:00.000Z"}

curl https://xxxxxxxxxx.execute-api.eu-west-1.amazonaws.com/prod/goodbye
# {"message":"Goodbye from Lambda!","timestamp":"2024-01-15T10:30:00.000Z"}
```

## Struttura Progetto

```
├── bin/
│   └── app.ts                 # Entry point CDK - definisce l'app
├── lib/
│   └── api-stack.ts           # Stack CDK - API Gateway + Lambda
├── lambda/
│   ├── hello/
│   │   └── index.ts           # Handler Lambda "hello"
│   ├── goodbye/
│   │   └── index.ts           # Handler Lambda "goodbye"
│   └── shared/
│       └── responses.ts       # Helper per risposte HTTP
├── package.json
├── tsconfig.json
└── cdk.json
```

## Come Aggiungere una Nuova Lambda

### 1. Crea il file handler

Crea `lambda/nuova/index.ts`:

```typescript
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { success } from '../shared/responses';

export const handler = async (_event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  return success({
    message: 'Nuova Lambda!',
    timestamp: new Date().toISOString(),
  });
};
```

### 2. Aggiungi allo stack

In `lib/api-stack.ts`:

```typescript
// Dopo le altre Lambda...

// Lambda: Nuova
const nuovaLambda = new lambda.NodejsFunction(this, 'NuovaLambda', {
  runtime: Runtime.NODEJS_20_X,
  entry: path.join(__dirname, '../lambda/nuova/index.ts'),
  handler: 'handler',
  timeout: cdk.Duration.seconds(10),
  memorySize: 128,
});

// GET /nuova -> nuovaLambda
const nuovaResource = api.root.addResource('nuova');
nuovaResource.addMethod('GET', new apigateway.LambdaIntegration(nuovaLambda));
```

### 3. Deploy

```bash
yarn deploy
```

## Comandi Utili

| Comando | Descrizione |
|---------|-------------|
| `yarn synth` | Genera template CloudFormation (senza deploy) |
| `yarn deploy` | Deploya lo stack su AWS |
| `yarn destroy` | Rimuove lo stack e tutte le risorse |
| `yarn cdk diff` | Mostra differenze con lo stack deployato |
| `yarn build` | Compila TypeScript |

## Personalizzazione

### Rate Limiting

In `lib/api-stack.ts`, modifica `deployOptions`:

```typescript
deployOptions: {
  stageName: 'prod',
  throttlingRateLimit: 100,    // Richieste al secondo
  throttlingBurstLimit: 200,   // Burst massimo
},
```

### Timeout e Memoria Lambda

```typescript
const myLambda = new lambda.NodejsFunction(this, 'MyLambda', {
  // ...
  timeout: cdk.Duration.seconds(30),  // Max 900 per API Gateway
  memorySize: 256,                     // MB (128-10240)
});
```

### Variabili d'Ambiente

```typescript
const myLambda = new lambda.NodejsFunction(this, 'MyLambda', {
  // ...
  environment: {
    MY_VAR: 'value',
  },
});
```

## Costi

Con il Free Tier AWS:
- **Lambda**: 1M richieste/mese gratis
- **API Gateway**: 1M chiamate/mese gratis (12 mesi)

Dopo il Free Tier, costi minimi per uso leggero (~$1-5/mese).

## Cleanup

Per rimuovere tutte le risorse AWS create:

```bash
yarn destroy
```

## Risorse

- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/v2/guide/home.html)
- [AWS Lambda Documentation](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html)
- [API Gateway Documentation](https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html)

## License

MIT
