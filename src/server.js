import "dotenv/config";
import { app } from "./app.js";
import { iniciarWorkerExpiracao } from "./workers/expiracao.worker.js";

const porta = Number(process.env.PORT) || 3000;

app.listen(porta, () => {
  console.log(`API rodando em http://localhost:${porta}`);

  console.log(`Swagger: http://localhost:${porta}/docs`);

  console.log(`Swagger Chaves: http://localhost:${porta}/docs/chaves`);

  iniciarWorkerExpiracao();
});