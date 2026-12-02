#!/usr/bin/env bash
# Publish a chart using the shared delivery workflow's development version.
set -euo pipefail

chart_path=${1:?Usage: publish-helm-chart.sh CHART_PATH OCI_DESTINATION BUILD_VERSION}
destination=${2:?An OCI destination is required}
chart_version=${3:?The shared development build version is required}
if [[ ! "$chart_version" =~ ^0\.0\.0-dev\.[1-9][0-9]*$ ]]; then
  echo 'Publication requires a shared 0.0.0-dev.N version with a positive build number.' >&2
  exit 1
fi
chart_name=$(helm show chart "$chart_path" | sed -n 's/^name: //p')
if [[ -z "$chart_name" ]]; then
  echo 'Chart name is required.' >&2
  exit 1
fi

if [[ "$destination" != oci://*/* ]]; then
  echo 'Destination must be an OCI registry namespace.' >&2
  exit 1
fi
reference=${destination#oci://}
registry=${reference%%/*}
repository=${reference#*/}/$chart_name
scheme=${REGISTRY_SCHEME:-https}
case "$scheme" in
  https|http) ;;
  *) echo 'Registry scheme must be https or http.' >&2; exit 1 ;;
esac
auth=(--header 'Accept: application/vnd.oci.image.manifest.v1+json')
if [[ -n "${REGISTRY_BEARER_TOKEN:-}" ]]; then
  auth+=(--header "Authorization: Bearer $REGISTRY_BEARER_TOKEN")
fi
status=$(curl --silent --show-error --head --output /dev/null --write-out '%{http_code}' \
  --connect-timeout 15 --max-time 60 \
  "${auth[@]}" "$scheme://$registry/v2/$repository/manifests/$chart_version")
case "$status" in
  404) ;;
  200) echo "Refusing to overwrite published chart $chart_name:$chart_version." >&2; exit 1 ;;
  *) echo "Registry version check returned HTTP $status; publication stopped." >&2; exit 1 ;;
esac
package_dir=$(mktemp -d)
trap 'rm -rf "$package_dir"' EXIT
helm package "$chart_path" --version "$chart_version" --app-version "$chart_version" --destination "$package_dir"
if [[ "$scheme" == http ]]; then
  helm push "$package_dir/$chart_name-$chart_version.tgz" "$destination" --plain-http
else
  helm push "$package_dir/$chart_name-$chart_version.tgz" "$destination"
fi
if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
  printf 'Published `%s/%s` version `%s`.\n' "$destination" "$chart_name" "$chart_version" >> "$GITHUB_STEP_SUMMARY"
fi
