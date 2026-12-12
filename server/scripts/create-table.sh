#!/usr/bin/env bash
# Creates the DynamoDB table for one stage. Run once by hand, never by CDK; safe to run again.
#   scripts/create-table.sh development|production
# Key design mirrors Workinance: one table, key `id`, pay per request. The indexes match DatabaseGsiNameEnum
# in src/constant/index.ts. `businessId` holds `<entityName>:::<business id>` and exists only on the small list-style
# types (users, roles), so that index is sparse. Production also gets deletion protection and point-in-time recovery.
set -euo pipefail
STAGE="${1:?usage: create-table.sh development|production}"
REGION=us-east-1
TABLE="exquis-hub-db-${STAGE}"

if aws dynamodb describe-table --table-name "$TABLE" --region "$REGION" >/dev/null 2>&1; then
	echo "Table $TABLE already exists."
	exit 0
fi

PROTECT=--no-deletion-protection-enabled
[ "$STAGE" = "production" ] && PROTECT=--deletion-protection-enabled

aws dynamodb create-table --region "$REGION" --table-name "$TABLE" --billing-mode PAY_PER_REQUEST $PROTECT \
	--attribute-definitions AttributeName=id,AttributeType=S AttributeName=businessId,AttributeType=S \
		AttributeName=createdAtDate,AttributeType=S AttributeName=email,AttributeType=S \
		AttributeName=ownerId,AttributeType=S \
	--key-schema AttributeName=id,KeyType=HASH \
	--global-secondary-indexes \
		'IndexName=entityNameBusiness_createdAtDate_gsi,KeySchema=[{AttributeName=businessId,KeyType=HASH},{AttributeName=createdAtDate,KeyType=RANGE}],Projection={ProjectionType=ALL}' \
		'IndexName=userByEmail_gsi,KeySchema=[{AttributeName=email,KeyType=HASH}],Projection={ProjectionType=ALL}' \
		'IndexName=businessesByOwner_gsi,KeySchema=[{AttributeName=ownerId,KeyType=HASH},{AttributeName=createdAtDate,KeyType=RANGE}],Projection={ProjectionType=ALL}' \
	--tags Key=exquis-hub,Value=exquis-hub >/dev/null
aws dynamodb wait table-exists --table-name "$TABLE" --region "$REGION"

if [ "$STAGE" = "production" ]; then
	aws dynamodb update-continuous-backups --table-name "$TABLE" --region "$REGION" \
		--point-in-time-recovery-specification PointInTimeRecoveryEnabled=true >/dev/null
fi
echo "Created $TABLE."
