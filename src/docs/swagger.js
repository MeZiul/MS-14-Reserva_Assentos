import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import YAML from "yaml";
import swaggerUi from "swagger-ui-express";

// Diretório das especificações OpenAPI.
const diretorioAtual = dirname(fileURLToPath(import.meta.url));

const caminhoOpenApi = join(diretorioAtual, "openapi.yaml");

const caminhoOpenApiChaves = join(diretorioAtual, "swagger-chaves-ms-a.yaml");

// Carrega e interpreta uma especificação YAML.
function carregarEspecificacao(caminho) {
    const conteudo = readFileSync(caminho, "utf8");
    return YAML.parse(conteudo);
}

// Configurações compartilhadas das interfaces Swagger.
function criarConfiguracao(titulo) {
    return {
        explorer: true,
        customSiteTitle: titulo,
        swaggerOptions: {
            persistAuthorization: true,
            displayRequestDuration: true,
            filter: true,
            tryItOutEnabled: true
        }
    };
}

export function registrarSwagger(app) {
    const especificacao = carregarEspecificacao(caminhoOpenApi);

    const especificacaoChaves = carregarEspecificacao(caminhoOpenApiChaves);

    // =====================================================
    // ESPECIFICAÇÕES OPENAPI
    // =====================================================

    app.get("/openapi.yaml", (_req, res) => {
        return res
            .type("application/yaml")
            .sendFile(caminhoOpenApi);
    });

    app.get("/openapi-chaves.yaml", (_req, res) => {
        return res
            .type("application/yaml")
            .sendFile(caminhoOpenApiChaves);
    });

    // =====================================================
    // SWAGGER - GERENCIAMENTO DE CHAVES
    // =====================================================

    app.use(
        "/docs/chaves",
        swaggerUi.serveFiles(especificacaoChaves),
        swaggerUi.setup(especificacaoChaves, criarConfiguracao("WS-14 | Gerenciamento de Chaves"))
    );

    // =====================================================
    // SWAGGER - API COMPLETA
    // =====================================================

    app.use(
        "/docs",
        swaggerUi.serveFiles(especificacao),
        swaggerUi.setup(especificacao, criarConfiguracao("WS-14 | API de Reserva de Assentos"))
    );
}