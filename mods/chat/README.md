# chat

Affiche un terminal Claude Code en conversation.

<img src="screenshot.png" width="800" alt="Une session Claude Code affichée en conversation">

Dépend de `jq`. Claude Code uniquement, sur cet ordinateur uniquement.

- Tes messages en bulles, les réponses en Markdown, les appels d'outils repliés sur une ligne.
- Entrée envoie, Shift+Entrée ajoute une ligne, Échap interrompt Claude.

## Installer

```sh
git clone https://github.com/Akeuuh/herdr-app.git ~/herdr-app-akeuuh
cp -R ~/herdr-app-akeuuh/mods/chat ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/chat
```

Ajoute le raccourci à la section `global` de ton `keys.json` :

```json
"cmd-j": "mod.open:chat"
```

Le même raccourci ferme la conversation.

Fonctionnement et limites : [RECIPE.md](RECIPE.md) (en anglais).

[Tous les mods](../../README.md)
