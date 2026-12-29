#!/bin/sh
# Пересобрать автономный файл и выложить сайт.
# Запускать из корня репозитория: sh deploy.sh "что изменилось"
set -e
python3 build.py 2>/dev/null || true
git add -A
git commit -m "${1:-Обновление}"
git push
echo "Готово. GitHub Pages обновится за минуту-две."
