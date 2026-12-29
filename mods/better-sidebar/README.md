# better-sidebar

Sidebar avec les spaces, leurs agents et l'état des PR.

<img src="screenshot.png" width="500" alt="Spaces, agents et état des PR dans la sidebar">

Dépend de `git`, et de `gh` pour l'état des PR.

- Chaque space affiche sa branche, sa PR, et ses tabs et agents en dessous.
- Les worktrees sont rangés sous leur dépôt principal.
- L'onglet Agents liste tous les agents.

## Installer

```sh
git clone https://github.com/Akeuuh/herdr-app.git ~/herdr-app-akeuuh
cp -R ~/herdr-app-akeuuh/mods/better-sidebar ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/better-sidebar
```

Dans ton layout (`layouts/<nom>.json`), remplace le bloc `sidebar-lists`. Si tu utilises un layout livré avec Herdr, duplique-le d'abord.

```json
{ "id": "sidebar-lists", "type": "block", "content": { "mod": "better-sidebar", "props": { "view": "lists" } } }
```

`view` accepte aussi `agents`, `footer` (réglages et ajout de machine) et `panel-toggle` (bouton du panneau de droite).

## Réglages

Dans la clé `settings` de `mod.json`. Valeurs par défaut :

```json
{
  "settings": {
    "git": { "retry_after": "15s" },
    "pull_request_status": true,
    "combined": true,
    "agent_name": "tab"
  }
}
```

- `pull_request_status` : `false` désactive les PR, et les appels à `gh`.
- `combined` : `false` affiche les spaces au-dessus des agents, au lieu de deux onglets.
- `agent_name` : `"title"` nomme un agent d'après le titre de son terminal, `"tab"` d'après son tab.

## Avec `pokemon-agents`

Les Pokémon de [`pokemon-agents`](../pokemon-agents/README.md) remplacent les icônes des agents.

[Tous les mods](../../README.md)
