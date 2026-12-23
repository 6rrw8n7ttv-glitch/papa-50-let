#!/bin/sh
set -eu

# The JSON is supplied at runtime via Compose and written only to the tmpfs.
printf 'globalThis.INVITATION_CONFIG = %s;\n' "${INVITATION_CONFIG_JSON:?INVITATION_CONFIG_JSON must be set}" > /tmp/invitation-config.js
