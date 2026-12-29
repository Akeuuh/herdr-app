# Config Herdr

Mes mods, layouts et thème pour Herdr.app. Les mods livrés avec l'app ne sont pas inclus.

## Mods

| Mod | Rôle | Dépend de |
|---|---|---|
| `better-sidebar` | Sidebar avec spaces, agents et état des PR | `git`, et `gh` pour l'état des PR |
| `chat` | Affiche un terminal Claude Code en conversation ([détails](mods/chat/RECIPE.md)) | `jq` |
| `tab-switcher` | Ctrl+Tab parcourt les tabs récents | rien |
| `picker-edited` | Le picker de Herdr, trié par activité récente | rien |
| `pokemon-agents` | Chaque agent est un Pokémon en bas de la fenêtre, ou dans la sidebar | ImageMagick, `curl` (télécharge les sprites depuis GitHub) |

Aucun mod n'a besoin d'un autre. Installés ensemble, certains se complètent :

- `tab-switcher` + `picker-edited` : le picker suit l'ordre de visite des tabs.
- `pokemon-agents` + `better-sidebar` : les Pokémon remplacent les icônes des agents dans la sidebar. Clic droit sur l'icône pour en choisir un autre.

## Aperçu

### `better-sidebar`

<img src="screenshots/better-sidebar.png" width="500" alt="Spaces, agents et état des PR dans la sidebar">

### `chat`

<img src="screenshots/chat.png" width="800" alt="Une session Claude Code affichée en conversation">

### `tab-switcher`

<img src="screenshots/tab-switcher.png" width="600" alt="La liste des tabs récents">

### `picker-edited`

<img src="screenshots/picker-edited.png" width="600" alt="Le picker trié par activité récente">

### `pokemon-agents`

<img src="screenshots/pokemon-agents.png" width="800" alt="Les Pokémon en bas de la fenêtre et dans la sidebar">

## Layouts et thème

- `main-edited` : le layout de Herdr avec `tab-switcher`
- `pokemon` : avec `better-sidebar`, `pokemon-agents`, `tab-switcher` et `herdr-nvim`, ce dernier à installer séparément
- `gruvbox-dark` : thème

## Installer

Ne clone pas dans `~/.config/herdr-app` : Herdr y range aussi son propre état. Copie seulement ce que tu veux :

```sh
git clone https://github.com/Akeuuh/herdr-app.git ~/herdr-app-akeuuh
cp -R ~/herdr-app-akeuuh/mods/chat ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/chat
```

Les layouts vont dans `layouts/`, le thème dans `themes/`. Ajoute ensuite les raccourcis voulus à ton `keys.json`, sans le remplacer :

| Raccourci | Section | Commande |
|---|---|---|
| Cmd+J | `global` | `mod.open:chat` |
| Cmd+P | `global` | `mod.open:picker-edited` |
| Ctrl+Tab | `layout:<nom>` | `tab-switcher.next` |
| Ctrl+Shift+Tab | `layout:<nom>` | `tab-switcher.prev` |
| Alt+Shift+P | `global` | `pokemon-agents.pick` |

### Placer un mod dans ton layout

`chat` et `picker-edited` s'ouvrent avec leur raccourci, et `pokemon-agents` se place seul en bas de la fenêtre. Les deux autres demandent un bloc dans ton layout (`layouts/<nom>.json`). Si tu utilises un layout livré avec Herdr, duplique-le d'abord.

`better-sidebar` : remplace le bloc `sidebar-lists`.

```json
{ "id": "sidebar-lists", "type": "block", "content": { "mod": "better-sidebar", "props": { "view": "lists" } } }
```

`tab-switcher` : ajoute-le à la liste `floating` de la racine. Il reste invisible jusqu'à Ctrl+Tab.

```json
{ "id": "tab-switcher", "content": { "mod": "tab-switcher" }, "edge": "bottom", "align": "start" }
```

Pour avoir les Pokémon dans la sidebar sans la bande du bas, remplace le bloc `pokemon-agents` par celui-ci, dans `floating` :

```json
{ "id": "pokemon-icons", "content": { "mod": "pokemon-agents", "props": { "icons_only": true } }, "edge": "bottom", "align": "center" }
```
