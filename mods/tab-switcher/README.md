# tab-switcher

Ctrl+Tab parcourt les tabs du space, du plus récent au plus ancien.

<img src="screenshot.png" width="600" alt="La liste des tabs récents">

Aucune dépendance. Relâcher Ctrl ouvre le tab choisi, Échap annule.

## Installer

```sh
git clone https://github.com/Akeuuh/herdr-app.git ~/herdr-app-akeuuh
cp -R ~/herdr-app-akeuuh/mods/tab-switcher ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/tab-switcher
```

Dans ton layout (`layouts/<nom>.json`), ajoute-le à la liste `floating` de la racine. Il reste invisible jusqu'à Ctrl+Tab. Si tu utilises un layout livré avec Herdr, duplique-le d'abord.

```json
{ "id": "tab-switcher", "content": { "mod": "tab-switcher" }, "edge": "bottom", "align": "start" }
```

Puis ajoute les raccourcis à ton `keys.json`, avec le nom de ton layout :

```json
"layout:<nom>": {
  "ctrl-tab": "tab-switcher.next",
  "ctrl-shift-tab": "tab-switcher.prev"
}
```

## Avec `picker-edited`

[`picker-edited`](../picker-edited/README.md) suit l'ordre de visite enregistré par ce mod.

[Tous les mods](../../README.md)
