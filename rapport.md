**fichier: src/component/structure/MatrixChat.tsx**



Sécurité : Composant Front-end (React/TS). Usage de sanitize-html pour la mitigation XSS. Dépendances externes pour Analytics (Posthog), Sentry et SSO.



Front \& UI : C'est le contrôleur/router principal (view: Views.LOGGED\_IN). L'interface de conversation est déléguée à <LoggedInView /> (composant enfant à modifier pour le design).



TTS/STT : L'intégration est faisable dans les composants enfants (composition/affichage) en utilisant le Dispatcher (dis.dispatch) (par ex. action: "send\_event").



Agent-native : Non, c'est le client Front-end. L'agent doit utiliser l'API Client-Server Matrix (backend). L'interface d'agent peut être ajoutée via Widgets.



**fichier: src/index.ts**



Sécurité : Fichier d'entrée pour le client (import de matrix-js-sdk/src/browser-index). Aucune vulnérabilité directe, la sécurité repose sur le SDK Matrix importé et sa configuration.



Front \& UI : N'est pas l'interface utilisateur. Son rôle est d'initialiser le SDK Matrix pour l'environnement navigateur ; l'UI est à modifier dans les composants React externes.



TTS/STT : L'intégration n'est pas possible dans ce fichier d'initialisation, mais le SDK est configuré pour supporter l'envoi d'événements depuis les composants d'entrée (Front-end).



Agent-native : Non, ce n'est pas le backend. L'agent doit se connecter au Homeserver Matrix via son API Client-Server ; l'interface de l'agent s'intégrera via des Widgets Matrix.



**fichier : src/component/structure/RoomView.tsx**



Sécurité : Fichier Front-end (React/TSX). Le risque de XSS est indirect et repose sur la bonne sanitisation des messages reçus (gérée par des utilitaires externes). Il n'y a pas de vulnérabilité serveur (SQLi, RCE) ni de dépendance externe malveillante évidente, mais il gère des événements clients cruciaux.



Front \& UI : C'est le composant principal d'une salle de conversation. Pour le rendre "plus sexy", modifiez le style des enfants (ex. le compositeur de messages ou les tuiles d'événements) qui sont rendus au sein de mainSplitBody.



TTS/STT : L'intégration est faisable : STT doit être ajouté au composant de saisie (pour convertir la parole en texte avant l'envoi), et TTS au composant de tuile de message (pour la lecture) ; ce fichier fournit le contexte Room/MatrixClient nécessaire.



Agent-native : Non, c'est le Front-end. Votre agent doit utiliser l'API Client-Server du Homeserver Matrix. L'interface Front-end de votre agent est intégrable dans cette vue comme un Widget (iFrame) via le panneau droit (rightPanel).



**fichier : config.json**



Sécurité : Fichier de configuration statique, définit les URLs sensibles (m.homeserver, integrations\_widgets\_urls). Risque potentiel si les URLs des Widgets sont malveillantes.



Front \& UI : Non, ce n'est pas l'UI, mais il configure la Marque (brand) et le Thème (default\_theme) ; modifiez ces paramètres pour un nouveau look.



TTS/STT : Non, ce fichier JSON ne supporte pas l'intégration de TTS/STT, l'implémentation doit se faire dans le code client React (RoomView.tsx).



Agent-native : Non, c'est de la config. Il expose l'URL du Homeserver Matrix (l'API de connexion de l'agent) ; l'interface de l'agent s'intègre via des Widgets (iFrames).



**fichier: webpack.config.js**



Sécurité : Fichier de configuration de build (Front-end), ne gère pas de données utilisateur. Pas de risque direct (SQLi/XSS/RCE). Il charge des dépendances (ex: @vector-im/compound-web) et une URL externe via une variable d'environnement (RIOT\_OG\_IMAGE\_URL).



Front \& UI : Non, ce n'est pas l'interface utilisateur; il configure le processus de bundling des assets (JS/CSS/Fonts) pour le Front-end. Pour un design "plus sexy", modifiez les fichiers CSS/SCSS sources et les composants React (RoomView.tsx).



TTS/STT : L'intégration est faisable mais non gérée ici; ce fichier s'assurera uniquement que les modules STT/TTS (ex: librairies) que vous ajouterez aux composants de conversation soient correctement inclus dans le bundle final.



Agent-native : Non, ce n'est pas le backend. L'agent doit se connecter à l'API Client-Server du Homeserver Matrix (défini dans config.json). L'interface de l'agent est intégrable en tant que Widget (iFrame) via les composants de conversation.



**fichier : src/component/structure/LoggedInView.tsx**



Sécurité : Composant Front-end (React/TSX). Gère des événements clés du client Matrix (connexion, salles, appels). Le risque de XSS/CSRF est indirect et repose sur les composants enfants et les mécanismes de sécurité du SDK Matrix.



Front \& UI : C'est le composant principal de l'interface utilisateur après connexion. Il contient les panneaux de gauche (LeftPanel) et la zone de la salle (mx\_RoomView\_wrapper). Modifiez les styles et les enfants de la zone de la salle pour rendre l'interface de conversation "plus sexy" (ex. RoomView.tsx).



TTS/STT : L'intégration est faisable mais non directe ici. Ce fichier est le conteneur ; l'implémentation doit se faire dans le composant de saisie de message (Front-end), qui est rendu dans la zone mx\_RoomView\_wrapper, en utilisant le MatrixClient disponible dans le contexte.



Agent-native : Non, ce n'est pas le backend. L'agent se connecte au Homeserver Matrix via son API. L'interface Front-end de votre agent est intégrable dans cette vue comme un Widget (iFrame) qui apparaît dans la zone de la salle, gérée par ce composant (pageElement dans mx\_RoomView\_wrapper).



**fichier: src/store/RoomViewStore.tsx**



Sécurité : Fichier Store (gestion d'état Front-end). Il interagit avec le MatrixClient (via MatrixClientPeg.safeGet()) pour rejoindre ou quitter des salles, et gère l'état de la vue de salle. Le risque de vulnérabilité directe (SQLi, RCE) est très faible. Les appels externes se font via le SDK Matrix.



Front \& UI : Non, ce n'est pas l'interface utilisateur; c'est la logique métier (Store) qui gère l'état et les options de la vue de salle (ex. viewRoomOpts). Pour modifier l'UI, travaillez sur RoomView.tsx et ses composants enfants (les vues) qui consomment les données de ce Store.



TTS/STT : L'intégration est faisable mais non gérée ici. Le Store pourrait être étendu pour gérer l'état d'un module STT/TTS (par exemple, activer/désactiver la dictée), mais l'implémentation principale doit être dans les composants Front-end (ex: envoi d'événement via MatrixClientPeg.safeGet().sendEvent()).



Agent-native : Non, ce n'est pas le backend. C'est un Store Front-end qui communique avec le SDK Matrix. Votre agent doit se connecter à l'API du Homeserver Matrix. L'interface de l'agent est intégrable dans la conversation en tant que Widget, dont l'état est potentiellement géré par un Store similaire à celui-ci (pour l'affichage).



**fichier: src/context/RoomContext.ts**



Sécurité : Fichier de définition de contexte (Front-end, React/TS), sans logique de sécurité active ni gestion directe des appels réseau. Il définit les propriétés d'état de la vue de salle (ex. canSendMessages, showUrlPreview). Faible risque de vulnérabilité.



Front \& UI : Non, ce n'est pas l'interface utilisateur; c'est le contexte React (RoomContextType) qui propage l'état de la salle (IRoomState, roomViewStore) aux composants enfants. Pour un design "plus sexy", modifiez les composants qui consomment cet état (ex. RoomView.tsx).



TTS/STT : L'intégration est faisable ; il suffit d'ajouter au contexte de nouvelles propriétés d'état (sttEnabled, ttsActive) pour que les composants de saisie/message puissent synchroniser l'état du module STT/TTS.



Agent-native : Non, ce n'est pas le backend. L'agent se connecte à l'API du Homeserver. L'interface de l'agent (Front-end) est un Widget dont l'affichage pourrait être contrôlé par l'état showApps ou mainSplitContentType de ce contexte.

**fichier :  src/views/RoomListPanel/RoomList.tsx**



Sécurité : Composant Front-end (React/TSX) gérant la liste des salles, risque XSS potentiel via noms de salles (à nettoyer dans RoomListItemView).



Front \& UI : C'est le panneau de navigation gauche principal (ListView), l'UI des conversations est dans le composant <RoomListItemView /> à modifier pour le design.



TTS/STT : Intégration non critique ici, mais faisable pour l'accessibilité (lecture des noms de salles) en modifiant getItemComponent.



Agent-native : Non, ce n'est pas le backend. L'agent utilise l'API Homeserver et son Front-end s'intègre via un Widget dans la RoomView.tsx ciblée.

**fichier: src/component/views/rooms/MessageComposer.tsx**



Sécurité : Composant critique de saisie utilisateur (Front-end), le risque principal est XSS via le contenu envoyé; il dépend du client Matrix pour la transmission sécurisée des données.



Front \& UI : C'est le champ de saisie de message principal de la conversation; modifiez-le directement (styles/boutons) pour améliorer l'interface ("plus sexy").



TTS/STT : Intégration STT (Dictée) très pertinente ici; ajoutez la logique de conversion vocale pour alimenter l'input et utiliser la fonction existante this.sendMessage.



Agent-native : Non, c'est le Front-end de l'utilisateur. L'agent doit se connecter au Homeserver Matrix (API Backend); son interface (Front-end) est un Widget à insérer dans RoomView.tsx.

**fichier: src/stores/SettingsStore.ts**



Sécurité : Fichier Store (gestion de la configuration Front-end). Il lit/écrit les paramètres locaux et serveur via des SettingsHandler. Risque potentiel si des paramètres contrôlent l'exécution de code ou des URL (non apparent ici).



Front \& UI : Non, ce n'est pas l'interface utilisateur. C'est le cœur de la logique de configuration qui dicte le comportement de l'UI (ex. thème, fonctionnalités activées). Pour le design, modifiez les paramètres (default\_theme dans config.json) qui sont lus par ce Store.



TTS/STT : L'intégration est faisable et recommandée via ce Store. Créez un nouveau paramètre (sttEnabled) que l'UI (MessageComposer.tsx) pourra lire pour activer/désactiver les modules.



Agent-native : Non, ce n'est pas le backend. L'agent se connecte à l'API du Homeserver. Ce Store peut être utilisé pour configurer l'URL de l'Integration Manager (integrations\_widgets\_urls dans config.json), qui permet d'intégrer le Front-end (Widget) de votre agent.



Pour l'adaptation du Design, l'exploration des fichiers se concentrera sur le répertoire src/res/themes/... afin de créer ou d'ajuster le thème global en modifiant notament es fichier css, scss , pss,...


**Résumé**



Les fichiers où l'intégration des STT/TTS est pertinent : MessageComposer.tsx, RoomView.tsx, SettingsStore.ts



Les fichier/dossier à explorer pour le design : config.json, src/res/themes/..., RoomView.tsx


