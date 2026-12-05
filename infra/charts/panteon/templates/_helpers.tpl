{{- define "panteon.fullname" -}}
{{- default .Release.Name .Values.fullnameOverride | trunc 40 | trimSuffix "-" -}}
{{- end -}}

{{- define "panteon.name" -}}
{{- printf "%s-%s" (include "panteon.fullname" .root) .component -}}
{{- end -}}

{{- define "panteon.selectorLabels" -}}
app.kubernetes.io/instance: {{ .root.Release.Name | quote }}
app.kubernetes.io/component: {{ .component | quote }}
{{- end -}}

{{- define "panteon.labels" -}}
{{ include "panteon.selectorLabels" . }}
app.kubernetes.io/name: {{ .root.Chart.Name | quote }}
app.kubernetes.io/version: {{ .root.Chart.AppVersion | quote }}
app.kubernetes.io/part-of: "panteon"
app.kubernetes.io/managed-by: {{ .root.Release.Service | quote }}
helm.sh/chart: {{ printf "%s-%s" .root.Chart.Name .root.Chart.Version | quote }}
{{- end -}}

{{- define "panteon.httpPort" -}}3000{{- end -}}
{{- define "panteon.postgresPort" -}}5432{{- end -}}
{{- define "panteon.queuePort" -}}6379{{- end -}}
{{- define "panteon.queueDataVolume" -}}queuedata{{- end -}}
{{- define "panteon.signalDataVolume" -}}signaldata{{- end -}}
{{- define "panteon.signalDataDir" -}}/var/lib/signal-cli{{- end -}}

{{- define "panteon.image" -}}
{{- printf "%s:%s" .repository .tag -}}
{{- end -}}

{{- define "panteon.secretName" -}}
{{- default (include "panteon.name" (dict "root" . "component" "credentials")) .Values.secrets.existingSecret -}}
{{- end -}}

{{- define "panteon.claimName" -}}
{{- default (include "panteon.name" (dict "root" . "component" "pgdata")) .Values.postgres.persistence.existingClaim -}}
{{- end -}}

{{- define "panteon.queueSecretName" -}}
{{- default (include "panteon.name" (dict "root" . "component" "queue-credentials")) .Values.queue.existingSecret -}}
{{- end -}}

{{- define "panteon.queueClaimName" -}}
{{- default (include "panteon.name" (dict "root" . "component" (include "panteon.queueDataVolume" .))) .Values.queue.persistence.existingClaim -}}
{{- end -}}

{{- define "panteon.signalClaimName" -}}
{{- default (include "panteon.name" (dict "root" . "component" (include "panteon.signalDataVolume" .))) .Values.gateway.signal.persistence.existingClaim -}}
{{- end -}}

{{- define "panteon.queuePasswordEnv" -}}
- name: {{ .name | quote }}
  valueFrom:
    secretKeyRef:
      name: {{ include "panteon.queueSecretName" .root | quote }}
      key: "PASSWORD"
      optional: true
{{- end -}}

{{- define "panteon.queueClientEnv" -}}
{{- $connection := .Values.queue.external -}}
{{- if .Values.queue.enabled -}}
{{- $connection = dict "host" (include "panteon.name" (dict "root" . "component" "queue")) "port" (include "panteon.queuePort" .) "username" "default" "database" 0 "tls" false -}}
{{- end -}}
{{- if $connection.host }}
- name: QUEUE_HOST
  value: {{ $connection.host | quote }}
- name: QUEUE_PORT
  value: {{ $connection.port | quote }}
- name: QUEUE_USERNAME
  value: {{ $connection.username | quote }}
- name: QUEUE_DATABASE
  value: {{ $connection.database | quote }}
- name: QUEUE_TLS
  value: {{ $connection.tls | quote }}
{{- if or .Values.queue.enabled .Values.queue.existingSecret }}
{{ include "panteon.queuePasswordEnv" (dict "root" . "name" "QUEUE_PASSWORD") }}
{{- end }}
{{- end }}
{{- end -}}

{{- define "panteon.queueProbe" -}}
exec:
  command:
    - sh
    - -ec
    - |
      test "$(REDISCLI_AUTH="$PASSWORD" VALKEYCLI_AUTH="$PASSWORD" {{ .Values.queue.cliCommand | quote }} -p {{ include "panteon.queuePort" . }} --raw ping)" = PONG
{{- end -}}

{{- define "panteon.imagePullSecrets" -}}
{{- with .Values.imagePullSecrets }}
imagePullSecrets:
  {{- range . }}
  - name: {{ . | quote }}
  {{- end }}
{{- end }}
{{- end -}}

{{- define "panteon.gatewayEnv" -}}
- name: PG_HOST
  value: {{ include "panteon.name" (dict "root" . "component" "postgres") | quote }}
- name: PG_PORT
  value: {{ include "panteon.postgresPort" . | quote }}
- name: PG_DATABASE
  value: {{ .Values.postgres.database | quote }}
- name: PG_USERNAME
  value: {{ .Values.postgres.username | quote }}
- name: PG_SSL_MODE
  value: "disable"
- name: USERS_DEFAULT_EMAIL
  value: {{ .Values.bootstrap.email | quote }}
{{- range $key := list "PG_PASSWORD" "ACCESS_TOKEN_SECRET" "REFRESH_TOKEN_SECRET" "USERS_DEFAULT_PASSWORD" }}
- name: {{ $key | quote }}
  valueFrom:
    secretKeyRef:
      name: {{ include "panteon.secretName" $ | quote }}
      key: {{ $key | quote }}
{{- end }}
{{- range $key, $value := .Values.gateway.environment }}
- name: {{ $key | quote }}
  value: {{ $value | quote }}
{{- end }}
{{- end -}}

{{- define "panteon.postgresClientEnv" -}}
- name: PGHOST
  value: {{ include "panteon.name" (dict "root" . "component" "postgres") | quote }}
- name: PGPORT
  value: {{ include "panteon.postgresPort" . | quote }}
- name: PGDATABASE
  value: {{ .Values.postgres.database | quote }}
- name: PGUSER
  value: {{ .Values.postgres.username | quote }}
- name: PGPASSWORD
  valueFrom:
    secretKeyRef:
      name: {{ include "panteon.secretName" . | quote }}
      key: "PG_PASSWORD"
{{- end -}}

{{- define "panteon.appSecurityContext" -}}
runAsNonRoot: true
runAsUser: 1000
runAsGroup: 1000
seccompProfile:
  type: RuntimeDefault
{{- end -}}

{{- define "panteon.containerSecurityContext" -}}
allowPrivilegeEscalation: false
capabilities:
  drop: ["ALL"]
{{- end -}}

{{- define "panteon.ingress" -}}
{{- $settings := index .root.Values .component "ingress" -}}
{{- if $settings.enabled }}
{{- if and .root.Values.gateway.ingress.enabled .root.Values.web.ingress.enabled (eq .root.Values.gateway.ingress.hostname .root.Values.web.ingress.hostname) -}}
{{- fail "Gateway and web Ingresses require distinct MagicDNS hostnames" -}}
{{- end }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {{ include "panteon.name" . | quote }}
  labels:
    {{- include "panteon.labels" . | nindent 4 }}
  {{- with $settings.annotations }}
  annotations:
    {{- toYaml . | nindent 4 }}
  {{- end }}
spec:
  ingressClassName: tailscale
  tls:
    - hosts:
        - {{ required "An enabled Tailscale Ingress requires a short hostname" $settings.hostname | quote }}
  rules:
    - http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: {{ include "panteon.name" . | quote }}
                port:
                  name: http
{{- end }}
{{- end -}}

{{- define "panteon.httpService" -}}
apiVersion: v1
kind: Service
metadata:
  name: {{ include "panteon.name" . | quote }}
  labels:
    {{- include "panteon.labels" . | nindent 4 }}
spec:
  type: ClusterIP
  selector:
    {{- include "panteon.selectorLabels" . | nindent 4 }}
  ports:
    - name: http
      port: {{ include "panteon.httpPort" .root }}
      targetPort: http
{{- end -}}
