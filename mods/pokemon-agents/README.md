# pokemon-agents

Chaque agent est un Pokémon en bas de la fenêtre, ou dans la sidebar.

<img src="screenshot.png" width="800" alt="Les Pokémon en bas de la fenêtre et dans la sidebar">

Dépend d'ImageMagick et de `curl`, qui télécharge les sprites depuis GitHub à la première utilisation.

- Ils marchent quand l'agent travaille, s'endorment quand il est inactif, et affichent « ! » quand il a besoin de toi.
- Clic pour aller à l'agent, clic droit pour choisir son Pokémon parmi les 151 premiers.

## Installer

```sh
git clone https://github.com/Akeuuh/herdr-app.git ~/herdr-app-akeuuh
cp -R ~/herdr-app-akeuuh/mods/pokemon-agents ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/pokemon-agents
```

Il se place seul en bas de la fenêtre. Pour choisir le Pokémon de l'agent actif au clavier, ajoute à la section `global` de ton `keys.json` :

```json
"alt-shift-p": "pokemon-agents.pick"
```

## Avec `better-sidebar`

Avec [`better-sidebar`](../better-sidebar/README.md), les Pokémon remplacent aussi les icônes des agents dans la sidebar. Clic droit sur l'icône pour en choisir un autre.

Pour les avoir dans la sidebar sans la bande du bas, remplace le bloc `pokemon-agents` de ton layout par celui-ci, dans `floating` :

```json
{ "id": "pokemon-icons", "content": { "mod": "pokemon-agents", "props": { "icons_only": true } }, "edge": "bottom", "align": "center" }
```

[Tous les mods](../../README.md)
