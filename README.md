# Config Herdr

Mes mods, layouts et thème pour Herdr.app. Les mods livrés avec l'app ne sont pas inclus.

## Mods

| Mod | Rôle | Dépend de |
|---|---|---|
| `better-sidebar` | Sidebar avec spaces, agents et état des PR | `git`, `gh` pour les PR, `pokemon-agents` pour les icônes Pokémon |
| `chat` | Affiche un terminal Claude Code en conversation ([détails](mods/chat/RECIPE.md)) | `jq` |
| `tab-switcher` | Ctrl+Tab parcourt les tabs récents | un bloc flottant dans le layout |
| `picker-edited` | Le picker de Herdr, trié par tabs récents | `tab-switcher` pour l'ordre |
| `pokemon-agents` | Chaque agent est un Pokémon en bas de la fenêtre | ImageMagick, `curl` (télécharge les sprites depuis GitHub) |

## Layouts et thème

- `main-edited` : le layout de Herdr avec `tab-switcher`
- `pokemon` : avec `better-sidebar`, `tab-switcher` et `herdr-nvim`, à installer séparément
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
