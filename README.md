# Config Herdr

Mes mods, layouts et thème pour Herdr.app. Les mods livrés avec l'app ne sont pas inclus.

## Mods

| Mod | Rôle | Dépend de |
|---|---|---|
| [`better-sidebar`](mods/better-sidebar/README.md) | Sidebar avec spaces, agents et état des PR | `git`, et `gh` pour l'état des PR |
| [`chat`](mods/chat/README.md) | Affiche un terminal Claude Code en conversation | `jq` |
| [`tab-switcher`](mods/tab-switcher/README.md) | Ctrl+Tab parcourt les tabs récents | rien |
| [`picker-edited`](mods/picker-edited/README.md) | Le picker de Herdr, trié par activité récente | rien |
| [`pokemon-agents`](mods/pokemon-agents/README.md) | Chaque agent est un Pokémon en bas de la fenêtre, ou dans la sidebar | ImageMagick, `curl` (télécharge les sprites depuis GitHub) |

Capture, installation et raccourcis sont dans le README de chaque mod.

Aucun mod n'a besoin d'un autre. Installés ensemble, certains se complètent :

- `tab-switcher` + `picker-edited` : le picker suit l'ordre de visite des tabs.
- `pokemon-agents` + `better-sidebar` : les Pokémon remplacent les icônes des agents dans la sidebar. Clic droit sur l'icône pour en choisir un autre.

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

Suis ensuite le README du mod pour ses raccourcis et sa place dans ton layout. Ajoute les raccourcis à ton `keys.json`, sans le remplacer.

Les layouts vont dans `layouts/`, le thème dans `themes/`.
