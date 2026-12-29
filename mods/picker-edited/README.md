# picker-edited

Le picker de Herdr, trié par activité récente.

<img src="screenshot.png" width="600" alt="Le picker trié par activité récente">

Aucune dépendance.

- Il s'ouvre sur le tab précédent : Cmd+P puis Entrée y retourne.
- Tape pour filtrer, ↑/↓ et Entrée pour choisir, Ctrl+D pour fermer un tab.

## Installer

```sh
git clone https://github.com/Akeuuh/herdr-app.git ~/herdr-app-akeuuh
cp -R ~/herdr-app-akeuuh/mods/picker-edited ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/picker-edited
```

Ajoute le raccourci à la section `global` de ton `keys.json` :

```json
"cmd-p": "mod.open:picker-edited"
```

## Avec `tab-switcher`

Avec [`tab-switcher`](../tab-switcher/README.md), les tabs suivent leur ordre de visite. Sans lui, ils suivent leur dernier changement d'état.

[Tous les mods](../../README.md)
