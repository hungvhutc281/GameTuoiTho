# tải lần lượt, 8 luồng, bỏ qua tệp đã có
tai1(){ IFS=$'\t' read -r u d <<< "$1"; [ -s "$d" ] && return; mkdir -p "$(dirname "$d")"; curl -sfL --retry 3 --retry-delay 2 -A "curl" -o "$d.tam" "$u" && mv "$d.tam" "$d" || echo "HONG $u"; }
export -f tai1
tr '\n' '\0' < tai.tsv | xargs -0 -P 8 -I{} bash -c 'tai1 "$1"' _ {}
