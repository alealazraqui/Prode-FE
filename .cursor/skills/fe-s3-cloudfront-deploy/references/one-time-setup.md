# Setup unico — S3 + CloudFront

Ejecutar **una sola vez** por entorno (dev/staging/prod). La skill de deploy no crea ni modifica estos recursos.

## Prerrequisitos

- AWS CLI instalado y autenticado (`aws sts get-caller-identity`).
- Permisos IAM para CloudFormation, S3 y CloudFront.

## Crear el stack

Desde la raiz de `Prode-FE-`:

```bash
aws cloudformation deploy \
  --template-file infra/cloudformation/frontend-static.yaml \
  --stack-name prode-fe-static-dev \
  --parameter-overrides ProjectName=prode-fe Environment=dev \
  --region us-east-1
```

Parametros opcionales:

| Parametro | Default | Notas |
|-----------|---------|-------|
| `ProjectName` | `prode-fe` | Prefijo del bucket |
| `Environment` | `dev` | `dev`, `staging` o `prod` |

Usar otro `--stack-name` y `Environment` por entorno (ej. `prode-fe-static-prod`).

## Leer outputs

```bash
aws cloudformation describe-stacks \
  --stack-name prode-fe-static-dev \
  --region us-east-1 \
  --query "Stacks[0].Outputs" \
  --output table
```

Copiar a `infra/deploy.env`:

| Output CloudFormation | Variable en deploy.env |
|-----------------------|------------------------|
| `WebsiteBucketName` | `S3_BUCKET` |
| `CloudFrontDistributionId` | `CLOUDFRONT_DISTRIBUTION_ID` |
| (region usada) | `AWS_REGION` |
| URL del API backend | `VITE_API_BASE_URL` |

```bash
cp infra/deploy.env.example infra/deploy.env
# editar infra/deploy.env con los valores reales
```

## Verificar

Tras el primer deploy de codigo, abrir `WebsiteUrl` del stack (ej. `https://d1234abcd.cloudfront.net`).

CloudFront puede tardar varios minutos en propagarse la primera vez.

## Actualizar infraestructura

Si cambia el template:

```bash
aws cloudformation deploy \
  --template-file infra/cloudformation/frontend-static.yaml \
  --stack-name prode-fe-static-dev \
  --parameter-overrides ProjectName=prode-fe Environment=dev \
  --region us-east-1
```

## Eliminar (solo si hace falta)

```bash
aws cloudformation delete-stack --stack-name prode-fe-static-dev --region us-east-1
```

El bucket tiene `DeletionPolicy: Retain`; hay que vaciarlo y borrarlo manualmente si se quiere eliminar por completo.
