import express from "express";

import { toNodeHandler } from "better-auth/node";
import { auth } from "./config/auth.js";

import {sessoesRoutes,locaisRoutes,mapasRoutes,usuariosRoutes} from "./routes/index.js";

import {reservasRoutes,confirmacoesRoutes} from "./routes/reservas.routes.js";

import { bloqueiosIndividuaisRoutes } from "./routes/bloqueios-individuais.routes.js";
import { chavesRoutes } from "./routes/chaves.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { registrarSwagger } from "./docs/swagger.js";

const app = express();

// =====================================================
// DOCUMENTAÇÃO SWAGGER
// =====================================================

// Redireciona a raiz para a documentação principal.
app.get("/", (_req, res) => {
    return res.redirect(302, "/docs");
});

// Registra:
// /docs                -> Swagger completo
// /docs/chaves         -> Swagger de chaves de API
// /openapi.yaml        -> Especificação completa
// /openapi-chaves.yaml -> Especificação de chaves
registrarSwagger(app);

// =====================================================
// AUTENTICAÇÃO BETTERAUTH
// =====================================================

// O BetterAuth recebe as requisições diretamente.
app.all("/api/auth/*splat", toNodeHandler(auth));

// =====================================================
// MIDDLEWARES
// =====================================================

app.use(express.json());

// =====================================================
// ROTAS DE NEGÓCIO
// =====================================================

// Sessões.
app.use("/v1/sessoes", sessoesRoutes);

// Locais e mapas.
app.use("/v1/locais", locaisRoutes);
app.use("/v1/locais", mapasRoutes);

// CRUD legado de usuários:
// desativado temporariamente até receber
// autorização administrativa apropriada.
// app.use("/v1/usuarios", usuariosRoutes);

// Bloqueios.
app.use("/v1/bloqueios", confirmacoesRoutes);
app.use("/v1/bloqueios", bloqueiosIndividuaisRoutes);

// Reservas.
app.use("/v1/reservas", reservasRoutes);

// Gerenciamento de chaves de API.
app.use("/v1/chaves", chavesRoutes);

// =====================================================
// TRATAMENTO DE ERROS
// =====================================================

app.use(errorMiddleware);

export { app };