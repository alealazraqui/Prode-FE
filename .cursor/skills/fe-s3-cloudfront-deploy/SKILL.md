---
name: fe-s3-cloudfront-deploy
description: Despliega el frontend Prode-FE- (Vite build, sync a S3, invalidacion CloudFront) usando AWS CLI. Usar cuando el usuario pide deploy, publicar, subir o actualizar el frontend en AWS. No crea recursos; asume stack CloudFormation ya desplegado.
disable-model-invocation: true
---

# Deploy Frontend — S3 + CloudFront

Flujo repetible para publicar el build estatico de Vite. **No incluye creacion de infraestructura.**

## Cuando usar

- "Deployar el frontend", "publicar en AWS", "subir a S3", "invalidar CloudFront".
- Despues de cambios que pasaron `npm run build` localmente o en CI.

## Metodo preferido: AWS CLI

Usar **AWS CLI**, no MCP:

- `aws s3 sync` e invalidaciones CloudFront son operaciones estandar y deterministas.
- Los MCP AWS del proyecto estan orientados a SAM/Lambda, no a hosting estatico.

## Prerrequisitos (verificar antes de deployar)

1. Stack CloudFormation ya creado — ver [one-time-setup.md](references/one-time-setup.md).
2. `infra/deploy.env` existe y tiene `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `AWS_REGION`, `VITE_API_BASE_URL`.
3. AWS CLI autenticado: `aws sts get-caller-identity`.
4. Dependencias instaladas en la raiz del repo (`npm install` o `yarn`).

Si falta `infra/deploy.env`, guiar al usuario con `one-time-setup.md`. No inventar nombres de bucket ni distribution IDs.

## Seguridad

1. Confirmar con el usuario el entorno (`dev` / `staging` / `prod`) si no esta claro.
2. Mostrar los valores de `S3_BUCKET` y `CLOUDFRONT_DISTRIBUTION_ID` que se usaran.
3. Esperar confirmacion explicita antes de ejecutar sync o invalidacion.
4. No commitear `infra/deploy.env` ni secretos.

## Flujo de deploy

Ejecutar desde la raiz de `Prode-FE-`:

```bash
node .cursor/skills/fe-s3-cloudfront-deploy/scripts/deploy.mjs
```

El script hace en orden:

1. `npm run build` (inyecta `VITE_API_BASE_URL` desde `infra/deploy.env`).
2. `aws s3 sync dist/ s3://<bucket> --delete`.
3. `aws cloudfront create-invalidation --distribution-id <id> --paths "/*"`.

### Validacion previa recomendada

Antes del deploy completo, correr el cierre del repo:

```bash
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

Si el usuario pidio deploy rapido sin validacion, advertir y continuar solo si confirma.

## Deploy manual (alternativa)

Si el script falla, equivalente paso a paso:

```bash
# PowerShell / bash — exportar VITE_API_BASE_URL segun deploy.env
npm run build

aws s3 sync dist/ s3://BUCKET --delete --region REGION

aws cloudfront create-invalidation \
  --distribution-id DISTRIBUTION_ID \
  --paths "/*"
```

En Windows PowerShell, setear la variable antes del build:

```powershell
$env:VITE_API_BASE_URL = "https://..."
npm run build
```

## Post-deploy

Informar al usuario:

- Bucket y distribution ID usados.
- ID de invalidacion CloudFront (sale en stdout del comando).
- URL publica: valor `WebsiteUrl` del stack o `https://<CloudFrontDomainName>`.
- Nota: invalidacion y propagacion CDN pueden tardar 1–5 minutos.

## Errores frecuentes

| Error | Accion |
|-------|--------|
| `Unable to locate credentials` | Configurar AWS CLI (`aws configure` o perfil/SSO). |
| `Access Denied` en S3 | Verificar IAM del usuario/rol (`s3:PutObject`, `s3:DeleteObject`, `s3:ListBucket`). |
| `NoSuchBucket` | Revisar `S3_BUCKET` en `deploy.env` vs output del stack. |
| Build sin API correcta | Completar `VITE_API_BASE_URL` en `deploy.env` y redeployar. |
| Rutas SPA 404 al refrescar | El template ya redirige 403/404 a `index.html`; invalidar CloudFront. |

## Infraestructura (fuera de scope de esta skill)

Creacion inicial del stack: [references/one-time-setup.md](references/one-time-setup.md).

Template: `infra/cloudformation/frontend-static.yaml`.
