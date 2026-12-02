#!/usr/bin/env bash
# Metadata selection and immutable-version publication for the Helm workflow.
set -euo pipefail

mode=${1:?Usage: publish-helm-chart.sh metadata|publish CHART_PATH [OCI_DESTINATION]}
chart_path=${2:?A chart path is required}
metadata=$(helm show chart "$chart_path")
chart_name=$(sed -n 's/^name: //p' <<< "$metadata")
chart_version=$(sed -n 's/^version: //p' <<< "$metadata")
if [[ -z "$chart_name" || -z "$chart_version" ]]; then
  echo 'Chart name and version are required.' >&2
  exit 1
fi

case "$mode" in
  metadata)
    publish=true
    case "${GITHUB_EVENT_NAME:?A workflow event is required}" in
      workflow_dispatch) ;;
      push)
        before=${PUSH_BEFORE:?The previous push SHA is required}
        if [[ ! "$before" =~ ^[a-f0-9]{40}$ ]]; then
          echo 'The previous push SHA is invalid.' >&2
          exit 1
        fi
        if [[ "$before" != 0000000000000000000000000000000000000000 ]]; then
          git cat-file -e "${before}^{commit}"
          if git cat-file -e "${before}:${chart_path}/Chart.yaml" 2>/dev/null; then
            previous=$(mktemp -d)
            trap 'rm -rf "$previous"' EXIT
            git show "${before}:${chart_path}/Chart.yaml" > "$previous/Chart.yaml"
            previous_version=$(helm show chart "$previous" | sed -n 's/^version: //p')
            if [[ "$previous_version" == "$chart_version" ]]; then
              publish=false
            fi
          fi
        fi
        ;;
      *) echo 'Only main pushes and manual dispatch are supported.' >&2; exit 1 ;;
    esac
    printf 'publish=%s\nname=%s\nversion=%s\n' "$publish" "$chart_name" "$chart_version" >> "${GITHUB_OUTPUT:?A workflow output file is required}"
    if [[ "$publish" == false ]]; then
      echo "Chart version $chart_version is unchanged; publication skipped."
    fi
    ;;
  publish)
    destination=${3:?An OCI destination is required}
    if [[ "$destination" != oci://*/* ]]; then
      echo 'Destination must be an OCI registry namespace.' >&2
      exit 1
    fi
    reference=${destination#oci://}
    registry=${reference%%/*}
    repository=${reference#*/}/$chart_name
    # Helm maps SemVer build metadata '+' to '_' for OCI tags.
    tag=${chart_version//+/_}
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
      "${auth[@]}" "$scheme://$registry/v2/$repository/manifests/$tag")
    case "$status" in
      404) ;;
      200) echo "Refusing to overwrite published chart $chart_name:$chart_version." >&2; exit 1 ;;
      *) echo "Registry version check returned HTTP $status; publication stopped." >&2; exit 1 ;;
    esac
    package_dir=$(mktemp -d)
    trap 'rm -rf "$package_dir"' EXIT
    helm package "$chart_path" --destination "$package_dir"
    if [[ "$scheme" == http ]]; then
      helm push "$package_dir/$chart_name-$chart_version.tgz" "$destination" --plain-http
    else
      helm push "$package_dir/$chart_name-$chart_version.tgz" "$destination"
    fi
    if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
      printf 'Published `%s/%s` version `%s`.\n' "$destination" "$chart_name" "$chart_version" >> "$GITHUB_STEP_SUMMARY"
    fi
    ;;
  *) echo 'Expected metadata or publish mode.' >&2; exit 1 ;;
esac
