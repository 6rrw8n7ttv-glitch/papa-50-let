#!/bin/sh
set -eu

# The JSON is supplied at runtime via Compose and written only to the tmpfs.
case "${AUTOPLAY_MUSIC:-true}" in
  true) autoplay_music=true ;;
  false) autoplay_music=false ;;
  *) echo "AUTOPLAY_MUSIC must be true or false" >&2; exit 1 ;;
esac

printf 'globalThis.INVITATION_CONFIG = Object.assign(%s, { autoplayMusic: %s });\n' \
  "${INVITATION_CONFIG_JSON:?INVITATION_CONFIG_JSON must be set}" \
  "$autoplay_music" > /tmp/invitation-config.js
