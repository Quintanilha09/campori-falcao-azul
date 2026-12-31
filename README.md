# Campori Falcão Azul

Aplicativo offline do clube para o VI Campori DSA 2027 (Barretos/SP).

- `app/`: conteúdo que aparece no aplicativo
- `android/`: código do APK
- `version.txt`: lista que os celulares consultam para se atualizar

## Publicar uma atualização

1. Edite os arquivos em `app/`.
2. Rode `python3 publish.py "o que mudou"`.
3. Faça commit e push na `main`.

O aplicativo baixa a novidade na próxima vez que abrir com internet.
