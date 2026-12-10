#!/bin/sh
# setfacl --restore=<file> (- for stdin) for the tests: logs where it runs (once
# FAKE_SETFACL_WAIT's file is there, when named), then gives each "# file:"
# name, from there, to FAKE_SETFACL_OWNER (chown follows links, as a path
# does), so a name that leads outside shows. Blanks before a name are skipped,
# as setfacl 2.2.52 skips them.
f=${1#--restore=}
# FAKE_SETFACL_WAIT: a file whose coming it waits for first (at most 10 s): a racer's swap
i=0
while [ -n "$FAKE_SETFACL_WAIT" ] && [ ! -e "$FAKE_SETFACL_WAIT" ] && [ $i -lt 200 ]; do sleep 0.05; i=$((i + 1)); done
pwd -P >> "${FAKE_SETFACL_LOG:-/dev/null}"
sed -n 's/^# file:[[:blank:]]*//p' "$f" | while IFS= read -r n; do chown "$FAKE_SETFACL_OWNER" "$n" 2>/dev/null; done
exit 0
