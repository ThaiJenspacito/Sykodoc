import type { TranslationKey } from '../dictionaries';

export const WEST_EUROPE_DICTIONARIES: Record<
  'fr' | 'es' | 'it' | 'pt' | 'nl',
  Record<TranslationKey, string>
> = {
  fr: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Comment ça marche',
    'nav.machine': 'Machine',
    'nav.know': 'Avant de commencer',
    'nav.privacy': 'Confidentialité',
    'nav.login': 'Connexion',
    'nav.workspace': 'Espace privé',
    'nav.logout': 'Déconnexion',
    'nav.backHome': 'Accueil',
    'lang.switchAria': 'Choisir la langue de l’interface',
    'footer.note':
      'Sykodoc · Entretien d’analyse de caractère · Aucun service médical ni thérapeutique.',

    'intro.title': 'Testez l’analyse de caractère — gratuitement',
    'intro.meta': 'Sykodoc · Sykobot · 13 langues · Texte & Live-Talk',
    'intro.sub':
      'Une conversation sur votre enfance et votre jeunesse, et à la fin un rapport qui vous fait demander : comment l’ordinateur me connaît-il ?',
    'intro.jump': 'Aller directement au départ',
    'intro.ctaPrimary': 'Commencer dans l’espace protégé',
    'intro.ctaSecondary': 'Comment ça marche',

    'how.title': 'Comment ça marche',
    'how.1':
      'Vous racontez. Idéalement autant que possible sur ce qui vous définit selon vous — expériences, difficultés, traits de caractère. Plus vous partagez de vous-même, meilleur sera le rapport.',
    'how.2':
      'Parlez librement et sincèrement — il n’y a ni bonne ni mauvaise réponse.',
    'how.3':
      'L’entretien se termine automatiquement dès qu’assez de matière a été rassemblée.',
    'how.4':
      'Votre évaluation est ensuite préparée (cela prend quelques minutes) — accessible via un lien personnel reçu à la fin, avec notification par e-mail en option.',

    'machine.title': 'Vous parlez à une machine',
    'machine.1':
      'L’entretien est mené entièrement par une machine. Les meilleurs résultats viennent lorsque vous ne l’humanisez pas — ce n’est pas un interlocuteur qui vous comprend, c’est un collecteur.',
    'machine.2':
      'L’interviewer n’a aucun accès à l’algorithme d’évaluation. Il ne sait pas ce que deviennent vos réponses et ne peut rien vous en dire.',
    'machine.3':
      'N’attendez donc pas la bonne question. Apportez de vous-même ce qui vous semble important.',

    'daten.title': 'Ce qu’il advient de votre conversation',
    'daten.1':
      'Par défaut : nous supprimons la conversation dès que votre rapport terminé vous est parvenu. Tant que l’entretien est en cours, tout reste conservé — vous pouvez continuer un autre jour. Actuellement, un humain relit chaque rapport avant envoi ; la transcription reste donc conservée jusque-là puis entièrement effacée. Ce qui demeure, c’est votre rapport — il vous cite, c’est son sens —, l’évaluation associée, et le rapport reste consultable via votre lien.',
    'daten.consent':
      'Je souhaite aider : vous pouvez conserver ma conversation plus longtemps. Je reste disponible pour des questions complémentaires et je vous signalerai si quelque chose cloche dans l’évaluation afin d’améliorer l’algorithme.',
    'daten.consentCaption': 'Optionnel (sélectionnable au démarrage)',

    'know.title': 'Important à savoir',
    'know.1':
      'Ceci n’a rien de médical. Pas de thérapie, pas de traitement, pas de psychanalyse ni de diagnostic. C’est destiné à des personnes en bonne santé et curieuses d’en apprendre sur elles-mêmes.',
    'know.2':
      'Si vous traversez des difficultés personnelles affectant votre santé ou votre bien-être, veuillez consulter un professionnel qualifié. Cet outil n’est pas conçu pour cela.',
    'know.3':
      'Il est tout à fait possible que tout dans le rapport soit faux. L’algorithme est pragmatique et non scientifique — construit avec soin, mais construit et non prouvé.',
    'know.4':
      'Le rapport est volontairement provocateur et impertinent. Il est conçu pour divertir. Même s’il tombe complètement à côté, votre propre protestation vous apprend quelque chose sur vous — les passages qui vous agacent sont les plus intéressants.',
    'know.5':
      'Anonyme : seuls un jeton d’accès et le nom saisi ci-dessous sont enregistrés. Une adresse e-mail optionnelle sert uniquement à une notification unique.',

    'form.title': 'C’est parti',
    'form.subtitle':
      'Configurez votre entretien confidentiel avec Sykobot — par écrit avec dictée vocale ou en Live-Talk apaisé.',
    'field.name': 'Comment puis-je vous appeler ?',
    'name.placeholder': 'Prénom ou surnom',
    'name.hint':
      'Lors d’une prochaine visite, saisissez exactement le même nom — la conversation reprendra là où elle s’était arrêtée.',
    'name.missing': 'Veuillez indiquer un nom.',
    'field.age': 'Âge approximatif',
    'age.placeholder': 'ex. 34',
    'age.missing': 'Veuillez indiquer votre âge approximatif (entre 10 et 120).',
    'field.gender': 'Genre',
    'gender.placeholder': 'selon vos propres mots (optionnel)',
    'field.language': 'Langue de l’entretien',
    'field.konfrontation': 'À quel point l’évaluation peut-elle être franche ?',
    'konf.sanft': 'Douce',
    'konf.mittel': 'Modérée',
    'konf.hart': 'Sans détour',
    'btn.start': 'Démarrer un nouvel entretien',
    'btn.startVoice': 'Démarrer en Live-Talk',
    'btn.starting': 'Préparation …',

    'interview.heading': 'Entretien SYKO',
    'think.pause': 'L’ordinateur réfléchit à votre sujet …',
    'fortschritt.aria': 'Étapes de vie abordées',
    'fortschritt.hint':
      'Ce dont vous avez déjà parlé. Ce n’est pas une liste de tâches — si rien ne vous vient pour une étape, dites-le simplement et elle sera considérée comme couverte.',
    'abschnitt.geburt': 'Naissance',
    'abschnitt.kleinkind': 'Petite enfance',
    'abschnitt.vorschule': 'Maternelle',
    'abschnitt.schule': 'École',
    'abschnitt.pubertaet': 'Adolescence',
    'abschnitt.eltern': 'Parents',
    'btn.send': 'Envoyer',
    'btn.pause': 'Pause',
    'btn.resume': 'Reprendre',
    'btn.new': 'Nouvelle session',
    'btn.finishNow': 'Préparer le rapport maintenant',
    'btn.copy': 'Copier',
    'btn.copied': 'Copié !',
    'btn.notify': 'Me prévenir',
    'btn.notified': 'Enregistré',
    'input.placeholder': 'Votre réponse...',
    'input.dictate':
      'Pas besoin de taper : utilisez le bouton micro ici ou celui du clavier de votre téléphone — vous pouvez toujours corriger le texte avant l’envoi.',
    'email.placeholder': 'vous@exemple.fr',
    'role.assistant': 'Sykobot',
    'role.user': 'Vous',
    'msg.pending': 'Sykobot écrit …',
    'msg.sendError': '[Échec de l’envoi — veuillez réessayer]',

    'report.title': 'Entretien terminé',
    'report.intro':
      'Votre évaluation est en préparation. Conservez le lien ci-dessous — votre rapport y sera disponible dès qu’il sera prêt :',
    'report.notify':
      'Optionnel : prévenez-moi par e-mail dès que le rapport est prêt.',
    'report.openLink': 'Ouvrir le rapport',
    'rs.none': 'Démarrage imminent …',
    'rs.pending': 'En cours de rédaction — cela prend quelques minutes.',
    'rs.ready': 'Terminé ! Ouvrez votre lien pour lire l’évaluation.',
    'rs.failed':
      'Une erreur est survenue lors de la création. Veuillez nous contacter.',
    'report.pageTitle': 'Votre analyse de caractère',
    'report.notFound':
      'Ce rapport est introuvable ou a déjà été supprimé.',
    'report.toneLabel': 'Franchise',
    'report.participantLabel': 'Entretien avec',

    'auth.title': 'Espace protégé',
    'auth.subtitle':
      'Connectez-vous ou créez un compte privé pour mener votre entretien en toute confidentialité et le reprendre plus tard.',
    'auth.tabLogin': 'Connexion',
    'auth.tabRegister': 'Créer un compte',
    'auth.displayName': 'Nom affiché',
    'auth.displayNamePlaceholder': 'ex. Alex',
    'auth.email': 'Adresse e-mail',
    'auth.emailPlaceholder': 'nom@exemple.fr',
    'auth.password': 'Mot de passe',
    'auth.passwordPlaceholder': 'Au moins 8 caractères',
    'auth.submitLogin': 'Se connecter',
    'auth.submitRegister': 'Créer un compte privé',
    'auth.submitting': 'Vérification …',
    'auth.privacyTitle': 'Confidentialité et protection de session',
    'auth.privacyBody':
      'Votre session est signée côté serveur et conservée uniquement en mémoire vive. Le microphone ne s’active jamais automatiquement.',
    'auth.guardLoading': 'Vérification de la session …',
    'auth.errorGeneric': 'Échec de connexion. Veuillez vérifier vos informations.',
    'auth.orContinueWith': 'ou continuer avec un compte',
    'auth.continueGoogle': 'Continuer avec Google',
    'auth.continueLine': 'Continuer avec LINE',
    'auth.oauthConnecting': 'Connexion …',
    'auth.popupBlocked':
      'La fenêtre de connexion a été bloquée. Veuillez autoriser les pop-ups pour ce site.',
    'auth.oauthNotConfigured':
      'Ce fournisseur de connexion n’est pas encore configuré sur le serveur.',

    'workspace.tabInterview': 'Entretien',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Confidentialité',
    'workspace.activeSessions': 'Vos sessions',
    'workspace.noSessions': 'Aucune session démarrée.',
    'workspace.continueSession': 'Continuer',
    'workspace.statusActive': 'En cours',
    'workspace.statusPaused': 'En pause',
    'workspace.statusCompleted': 'Terminé',

    'dictation.start': 'Démarrer la dictée',
    'dictation.stop': 'Arrêter la dictée',
    'dictation.idle': 'Dictée prête',
    'dictation.listening': 'Écoute en cours … parlez calmement',
    'dictation.error':
      'Microphone ou reconnaissance indisponible — vous pouvez toujours écrire normalement.',
    'dictation.denied':
      'Accès au microphone refusé — autorisez-le dans le navigateur ou continuez au clavier.',
    'dictation.unsupported':
      'La dictée directe n’est pas prise en charge par ce navigateur — la saisie clavier reste entièrement disponible.',
    'dictation.interimLabel': 'Reconnaissance :',

    'live.title': 'Live-Talk avec Sykobot',
    'live.subtitle':
      'Une conversation vocale calme sur votre enfance et votre jeunesse — synchronisée avec vos étapes de vie.',
    'live.consentTitle': 'Microphone activé uniquement sur clic explicite',
    'live.consentBody':
      'Votre microphone reste totalement coupé jusqu’à ce que vous cliquiez sur « Démarrer la conversation ». Vous pouvez couper le son, interrompre ou arrêter à tout moment.',
    'live.state.disconnected': 'Déconnecté',
    'live.state.ready': 'Prêt',
    'live.state.listening': 'Écoute…',
    'live.state.thinking': 'Réfléchit…',
    'live.state.speaking': 'Parle…',
    'live.state.error': 'Connexion interrompue',
    'live.btnStart': 'Démarrer la conversation',
    'live.btnStop': 'Terminer la conversation',
    'live.btnMute': 'Couper le micro',
    'live.btnUnmute': 'Réactiver le micro',
    'live.btnInterrupt': 'Interrompre',
    'live.btnSendTurn': 'Envoyer la réponse vocale',
    'live.mutedNote': 'Le microphone est coupé',
    'live.listeningHint':
      'Parlez à votre rythme. Cliquez sur « Envoyer la réponse vocale » lorsque vous avez terminé votre pensée.',
    'live.showTranscript': 'Afficher la transcription',
    'live.hideTranscript': 'Masquer la transcription',
    'live.fallbackTitle': 'Ou continuer silencieusement par écrit',
    'live.needSessionTitle': 'Configurez d’abord un entretien',
    'live.needSessionBody':
      'Pour que Sykobot sache comment s’adresser à vous et suivre vos étapes de vie, indiquez d’abord votre nom, âge et langue.',
    'live.goToSetup': 'Configurer l’entretien',
    'live.switchToText': 'Passer à l’entretien écrit',
    'live.switchToVoice': 'Passer au Live-Talk',
  },

  es: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Cómo funciona',
    'nav.machine': 'Máquina',
    'nav.know': 'Antes de empezar',
    'nav.privacy': 'Privacidad',
    'nav.login': 'Iniciar sesión',
    'nav.workspace': 'Espacio privado',
    'nav.logout': 'Cerrar sesión',
    'nav.backHome': 'Inicio',
    'lang.switchAria': 'Elegir el idioma de la interfaz',
    'footer.note':
      'Sykodoc · Entrevista de análisis de carácter · No es un servicio médico ni terapéutico.',

    'intro.title': 'Prueba el análisis de carácter — gratis',
    'intro.meta': 'Sykodoc · Sykobot · 13 idiomas · Texto y Live-Talk',
    'intro.sub':
      'Una conversación sobre tu infancia y juventud, y al final un informe que te hará preguntarte: ¿de dónde me conoce el ordenador?',
    'intro.jump': 'Ir directo al inicio',
    'intro.ctaPrimary': 'Empezar en el espacio protegido',
    'intro.ctaSecondary': 'Cómo funciona',

    'how.title': 'Cómo funciona',
    'how.1':
      'Tú cuentas tu historia. Cuanto más compartas sobre lo que consideras que te define — vivencias, problemas, rasgos — mejor será el informe.',
    'how.2':
      'Habla con sinceridad y sin presión — no hay respuestas correctas ni incorrectas.',
    'how.3':
      'La entrevista termina automáticamente cuando se ha reunido suficiente material.',
    'how.4':
      'Después se prepara tu evaluación (tarda unos minutos) — disponible mediante un enlace personal al finalizar, con aviso opcional por correo.',

    'machine.title': 'Estás hablando con una máquina',
    'machine.1':
      'La entrevista la conduce íntegramente una máquina. Obtienes los mejores resultados si no la humanizas — no es un interlocutor que te comprende, sino un recopilador.',
    'machine.2':
      'El entrevistador no tiene acceso al algoritmo de evaluación. No sabe qué ocurre con tus respuestas y no puede decirte nada al respecto.',
    'machine.3':
      'Por eso no esperes a que llegue la pregunta perfecta. Aporta por iniciativa propia lo que consideres importante.',

    'daten.title': 'Qué ocurre con tu conversación',
    'daten.1':
      'Por defecto: borramos la conversación en cuanto recibes tu informe terminado. Mientras la entrevista sigue abierta, todo se conserva — puedes continuar otro día. Actualmente una persona revisa cada informe antes de enviarlo; el historial permanece guardado hasta entonces y después se elimina por completo. Lo que queda es tu informe — te cita, ese es su sentido —, la evaluación detrás de él y su acceso mediante tu enlace.',
    'daten.consent':
      'Quiero ayudar: podéis guardar mi conversación durante más tiempo. Estoy disponible para preguntas posteriores y avisaré si algo no encaja en la evaluación para mejorar el algoritmo.',
    'daten.consentCaption': 'Opcional (seleccionable al iniciar)',

    'know.title': 'Importante saber',
    'know.1':
      'Esto no es nada médico. Ni terapia, ni tratamiento, ni psicoanálisis ni diagnóstico. Está pensado para personas sanas y curiosas que desean saber algo sobre sí mismas.',
    'know.2':
      'Si tienes problemas personales que afectan a tu salud o bienestar, busca ayuda cualificada. Esta herramienta no está diseñada para ello.',
    'know.3':
      'Es muy posible que todo en el informe sea erróneo. El algoritmo es pragmático y no científico — construido con criterio, pero no demostrado.',
    'know.4':
      'El informe es deliberadamente provocador y atrevido. Sirve para entretener. Incluso si se equivoca por completo, tu propia protesta revela algo sobre ti — los puntos que te molestan son los interesantes.',
    'know.5':
      'Anónimo: solo se guarda un token de acceso y el nombre que indiques abajo. Un correo opcional se usa exclusivamente para una única notificación.',

    'form.title': 'Empecemos',
    'form.subtitle':
      'Configura tu conversación confidencial con Sykobot — por escrito con dictado de voz o en Live-Talk tranquilo.',
    'field.name': '¿Cómo puedo llamarte?',
    'name.placeholder': 'Nombre o apodo',
    'name.hint':
      'En una próxima sesión introduce exactamente el mismo nombre — la conversación continuará donde se quedó.',
    'name.missing': 'Por favor, indica un nombre.',
    'field.age': 'Edad aproximada',
    'age.placeholder': 'p. ej. 34',
    'age.missing': 'Indica tu edad aproximada (entre 10 y 120).',
    'field.gender': 'Género',
    'gender.placeholder': 'como tú lo describas (opcional)',
    'field.language': 'Idioma de la conversación',
    'field.konfrontation': '¿Qué tan sincera puede ser la evaluación?',
    'konf.sanft': 'Suave',
    'konf.mittel': 'Media',
    'konf.hart': 'Sin filtros',
    'btn.start': 'Iniciar nueva entrevista',
    'btn.startVoice': 'Iniciar en Live-Talk',
    'btn.starting': 'Preparando …',

    'interview.heading': 'Entrevista SYKO',
    'think.pause': 'El ordenador está pensando sobre ti …',
    'fortschritt.aria': 'Etapas de vida comentadas',
    'fortschritt.hint':
      'Sobre lo que ya has hablado. No es una lista obligatoria — si no te viene nada a la mente para una etapa, dilo y quedará completada.',
    'abschnitt.geburt': 'Nacimiento',
    'abschnitt.kleinkind': 'Primera infancia',
    'abschnitt.vorschule': 'Preescolar',
    'abschnitt.schule': 'Escuela',
    'abschnitt.pubertaet': 'Adolescencia',
    'abschnitt.eltern': 'Padres',
    'btn.send': 'Enviar',
    'btn.pause': 'Pausa',
    'btn.resume': 'Continuar',
    'btn.new': 'Nueva sesión',
    'btn.finishNow': 'Preparar evaluación ahora',
    'btn.copy': 'Copiar',
    'btn.copied': '¡Copiado!',
    'btn.notify': 'Avisarme',
    'btn.notified': 'Guardado',
    'input.placeholder': 'Tu respuesta...',
    'input.dictate':
      'No tienes que escribir: usa el botón de micrófono aquí o el del teclado de tu teléfono — puedes corregir el texto antes de enviarlo.',
    'email.placeholder': 'tu@correo.es',
    'role.assistant': 'Sykobot',
    'role.user': 'Tú',
    'msg.pending': 'Sykobot está escribiendo …',
    'msg.sendError': '[Error al enviar — inténtalo de nuevo]',

    'report.title': 'Entrevista completada',
    'report.intro':
      'Tu evaluación se está preparando. Guarda el siguiente enlace — tu informe estará disponible allí en cuanto esté listo:',
    'report.notify':
      'Opcional: avísame por correo electrónico en cuanto el informe esté listo.',
    'report.openLink': 'Abrir informe',
    'rs.none': 'Comenzando enseguida …',
    'rs.pending': 'En preparación — esto tarda unos minutos.',
    'rs.ready': '¡Listo! Abre tu enlace para leer la evaluación.',
    'rs.failed': 'Algo salió mal al crearlo. Por favor, contáctanos.',
    'report.pageTitle': 'Tu análisis de carácter',
    'report.notFound': 'Este informe no se encontró o ya fue eliminado.',
    'report.toneLabel': 'Sinceridad',
    'report.participantLabel': 'Conversación con',

    'auth.title': 'Espacio protegido',
    'auth.subtitle':
      'Inicia sesión o crea una cuenta privada para conversar con confidencialidad y continuar más adelante.',
    'auth.tabLogin': 'Iniciar sesión',
    'auth.tabRegister': 'Crear cuenta',
    'auth.displayName': 'Nombre visible',
    'auth.displayNamePlaceholder': 'p. ej. Alex',
    'auth.email': 'Correo electrónico',
    'auth.emailPlaceholder': 'nombre@ejemplo.es',
    'auth.password': 'Contraseña',
    'auth.passwordPlaceholder': 'Mínimo 8 caracteres',
    'auth.submitLogin': 'Iniciar sesión',
    'auth.submitRegister': 'Crear cuenta privada',
    'auth.submitting': 'Verificando acceso …',
    'auth.privacyTitle': 'Confidencialidad y protección de sesión',
    'auth.privacyBody':
      'Tu sesión se firma en el servidor y se mantiene solo en memoria. El micrófono nunca se activa automáticamente.',
    'auth.guardLoading': 'Comprobando sesión …',
    'auth.errorGeneric': 'Error al iniciar sesión. Revisa tus datos.',
    'auth.orContinueWith': 'o continúa con una cuenta',
    'auth.continueGoogle': 'Continuar con Google',
    'auth.continueLine': 'Continuar con LINE',
    'auth.oauthConnecting': 'Conectando …',
    'auth.popupBlocked':
      'El navegador bloqueó la ventana emergente. Permite pop-ups para este sitio.',
    'auth.oauthNotConfigured':
      'Este proveedor de inicio de sesión aún no está configurado en el servidor.',

    'workspace.tabInterview': 'Entrevista',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Privacidad',
    'workspace.activeSessions': 'Tus sesiones',
    'workspace.noSessions': 'Aún no hay sesiones iniciadas.',
    'workspace.continueSession': 'Continuar',
    'workspace.statusActive': 'Activa',
    'workspace.statusPaused': 'En pausa',
    'workspace.statusCompleted': 'Completada',

    'dictation.start': 'Iniciar dictado',
    'dictation.stop': 'Detener dictado',
    'dictation.idle': 'Dictado listo',
    'dictation.listening': 'Escuchando … habla con calma',
    'dictation.error':
      'Micrófono o reconocimiento no disponible — siempre puedes escribir normalmente.',
    'dictation.denied':
      'Permiso de micrófono denegado — actívalo en el navegador o sigue escribiendo.',
    'dictation.unsupported':
      'El dictado directo no es compatible con este navegador — escribir normalmente sigue disponible.',
    'dictation.interimLabel': 'Reconociendo:',

    'live.title': 'Live-Talk con Sykobot',
    'live.subtitle':
      'Una conversación de voz tranquila sobre tu infancia y juventud — sincronizada con tus etapas de vida.',
    'live.consentTitle': 'Micrófono solo tras clic explícito',
    'live.consentBody':
      'Tu micrófono permanece apagado hasta que pulses «Iniciar conversación». Puedes silenciar, interrumpir o finalizar en cualquier momento.',
    'live.state.disconnected': 'Desconectado',
    'live.state.ready': 'Listo',
    'live.state.listening': 'Escuchando…',
    'live.state.thinking': 'Pensando…',
    'live.state.speaking': 'Hablando…',
    'live.state.error': 'Conexión interrumpida',
    'live.btnStart': 'Iniciar conversación',
    'live.btnStop': 'Finalizar conversación',
    'live.btnMute': 'Silenciar',
    'live.btnUnmute': 'Activar micrófono',
    'live.btnInterrupt': 'Interrumpir',
    'live.btnSendTurn': 'Enviar respuesta hablada',
    'live.mutedNote': 'El micrófono está silenciado',
    'live.listeningHint':
      'Habla a tu ritmo. Pulsa «Enviar respuesta hablada» cuando termines tu idea.',
    'live.showTranscript': 'Mostrar transcripción',
    'live.hideTranscript': 'Ocultar transcripción',
    'live.fallbackTitle': 'O continúa en silencio escribiendo',
    'live.needSessionTitle': 'Configura primero una conversación',
    'live.needSessionBody':
      'Para que Sykobot sepa cómo llamarte y registrar tus etapas de vida, indica primero nombre, edad e idioma.',
    'live.goToSetup': 'Configurar conversación',
    'live.switchToText': 'Cambiar a entrevista escrita',
    'live.switchToVoice': 'Cambiar a Live-Talk',
  },

  it: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Come funziona',
    'nav.machine': 'Macchina',
    'nav.know': 'Prima di iniziare',
    'nav.privacy': 'Privacy',
    'nav.login': 'Accedi',
    'nav.workspace': 'Area riservata',
    'nav.logout': 'Esci',
    'nav.backHome': 'Panoramica',
    'lang.switchAria': 'Scegli la lingua dell’interfaccia',
    'footer.note':
      'Sykodoc · Intervista di analisi del carattere · Nessun servizio medico o terapeutico.',

    'intro.title': 'Prova l’analisi del carattere — gratis',
    'intro.meta': 'Sykodoc · Sykobot · 13 lingue · Testo & Live-Talk',
    'intro.sub':
      'Una conversazione sulla tua infanzia e giovinezza, e alla fine un report che ti fa chiedere: come fa il computer a conoscermi?',
    'intro.jump': 'Vai subito all’inizio',
    'intro.ctaPrimary': 'Inizia nell’area protetta',
    'intro.ctaSecondary': 'Come funziona',

    'how.title': 'Come funziona',
    'how.1':
      'Racconti tu. Idealmente il più possibile di ciò che pensi ti definisca — esperienze, difficoltà, tratti personali. Più porti da te, migliore sarà il report.',
    'how.2': 'Parla con sincerità e naturalezza — non esiste giusto o sbagliato.',
    'how.3':
      'L’intervista si conclude automaticamente quando c’è abbastanza materiale.',
    'how.4':
      'Poi viene preparata la tua valutazione (richiede alcuni minuti) — accessibile tramite un link personale alla fine, con notifica email opzionale.',

    'machine.title': 'Stai parlando con una macchina',
    'machine.1':
      'L’intervista è condotta interamente da una macchina. Ottieni i risultati migliori se non la umanizzi — non è un interlocutore che ti capisce, è un raccoglitore.',
    'machine.2':
      'L’intervistatore non ha accesso all’algoritmo di valutazione. Non sa cosa succede alle tue risposte e non può dirtene nulla.',
    'machine.3':
      'Non aspettare quindi la domanda giusta. Porta spontaneamente ciò che ritieni importante.',

    'daten.title': 'Cosa succede alla tua conversazione',
    'daten.1':
      'Predefinito: eliminiamo la conversazione non appena il report finale ti raggiunge. Finché l’intervista è in corso, tutto resta salvato — puoi riprendere un altro giorno. Al momento una persona rivede ogni report prima dell’invio; la trascrizione rimane fino ad allora e poi viene rimossa completamente. Resta il tuo report — ti cita, è il suo senso — e il link personale.',
    'daten.consent':
      'Voglio aiutare: potete conservare la mia conversazione più a lungo. Sono disponibile per domande di approfondimento e vi segnalerò eventuali imprecisioni per migliorare l’algoritmo.',
    'daten.consentCaption': 'Opzionale (selezionabile all’avvio)',

    'know.title': 'Importante da sapere',
    'know.1':
      'Non è nulla di medico. Nessuna terapia, cura, psicoanalisi o diagnosi. È pensato per persone sane e curiose di scoprire qualcosa su di sé.',
    'know.2':
      'Se hai difficoltà personali che incidono sulla tua salute o benessere, rivolgiti a un professionista qualificato. Questo strumento non è fatto per questo.',
    'know.3':
      'È possibile che tutto nel report sia sbagliato. L’algoritmo è pragmatico e non scientifico — costruito con cura, ma non dimostrato.',
    'know.4':
      'Il report è volutamente provocatorio e diretto. Serve a intrattenere. Anche quando sbaglia del tutto, la tua protesta ti rivela qualcosa su di te — i punti che ti infastidiscono sono quelli interessanti.',
    'know.5':
      'Anonimo: vengono salvati solo un token di accesso e il nome indicato qui sotto. Un’eventuale email viene usata solo per una singola notifica.',

    'form.title': 'Iniziamo',
    'form.subtitle':
      'Imposta la tua conversazione riservata con Sykobot — scritta con dettatura vocale o in un tranquillo Live-Talk.',
    'field.name': 'Come posso chiamarti?',
    'name.placeholder': 'Nome o soprannome',
    'name.hint':
      'Al prossimo accesso inserisci esattamente lo stesso nome — la conversazione riprenderà da dove si era fermata.',
    'name.missing': 'Inserisci un nome.',
    'field.age': 'Età approssimativa',
    'age.placeholder': 'es. 34',
    'age.missing': 'Inserisci la tua età approssimativa (tra 10 e 120).',
    'field.gender': 'Genere',
    'gender.placeholder': 'come lo descrivi tu (opzionale)',
    'field.language': 'Lingua della conversazione',
    'field.konfrontation': 'Quanto può essere sincera la valutazione?',
    'konf.sanft': 'Delicata',
    'konf.mittel': 'Media',
    'konf.hart': 'Senza filtri',
    'btn.start': 'Avvia nuova intervista',
    'btn.startVoice': 'Avvia in Live-Talk',
    'btn.starting': 'Preparazione …',

    'interview.heading': 'Intervista SYKO',
    'think.pause': 'Il computer sta riflettendo su di te …',
    'fortschritt.aria': 'Fasi di vita raccontate',
    'fortschritt.hint':
      'Ciò di cui hai già parlato. Non è una lista obbligatoria — se non ti viene in mente nulla per una fase, dillo pure e sarà completata.',
    'abschnitt.geburt': 'Nascita',
    'abschnitt.kleinkind': 'Prima infanzia',
    'abschnitt.vorschule': 'Asilo',
    'abschnitt.schule': 'Scuola',
    'abschnitt.pubertaet': 'Adolescenza',
    'abschnitt.eltern': 'Genitori',
    'btn.send': 'Invia',
    'btn.pause': 'Pausa',
    'btn.resume': 'Riprendi',
    'btn.new': 'Nuova sessione',
    'btn.finishNow': 'Prepara ora il report',
    'btn.copy': 'Copia',
    'btn.copied': 'Copiato!',
    'btn.notify': 'Avvisami',
    'btn.notified': 'Salvato',
    'input.placeholder': 'La tua risposta...',
    'input.dictate':
      'Non devi digitare: usa il pulsante microfono qui o quello della tastiera del telefono — puoi correggere il testo prima di inviare.',
    'email.placeholder': 'tu@esempio.it',
    'role.assistant': 'Sykobot',
    'role.user': 'Tu',
    'msg.pending': 'Sykobot sta scrivendo …',
    'msg.sendError': '[Invio non riuscito — riprova]',

    'report.title': 'Intervista completata',
    'report.intro':
      'La tua valutazione è in preparazione. Salva questo link — il report sarà disponibile lì appena pronto:',
    'report.notify':
      'Opzionale: avvisami via email appena il report è pronto.',
    'report.openLink': 'Apri il report',
    'rs.none': 'Avvio a breve …',
    'rs.pending': 'In preparazione — richiede alcuni minuti.',
    'rs.ready': 'Pronto! Apri il tuo link per leggere la valutazione.',
    'rs.failed': 'Qualcosa è andato storto. Contattaci.',
    'report.pageTitle': 'La tua analisi del carattere',
    'report.notFound': 'Questo report non è stato trovato o è già stato rimosso.',
    'report.toneLabel': 'Sincerità',
    'report.participantLabel': 'Conversazione con',

    'auth.title': 'Area protetta',
    'auth.subtitle':
      'Accedi o crea un account privato per svolgere la tua conversazione in modo riservato e riprenderla in seguito.',
    'auth.tabLogin': 'Accedi',
    'auth.tabRegister': 'Crea account',
    'auth.displayName': 'Nome visualizzato',
    'auth.displayNamePlaceholder': 'es. Alex',
    'auth.email': 'Indirizzo email',
    'auth.emailPlaceholder': 'nome@esempio.it',
    'auth.password': 'Password',
    'auth.passwordPlaceholder': 'Almeno 8 caratteri',
    'auth.submitLogin': 'Accedi',
    'auth.submitRegister': 'Crea account privato',
    'auth.submitting': 'Verifica in corso …',
    'auth.privacyTitle': 'Riservatezza e protezione sessione',
    'auth.privacyBody':
      'La sessione è firmata sul server e mantenuta solo in memoria. Il microfono non si attiva mai automaticamente.',
    'auth.guardLoading': 'Verifica della sessione …',
    'auth.errorGeneric': 'Accesso non riuscito. Controlla i dati inseriti.',
    'auth.orContinueWith': 'oppure continua con un account',
    'auth.continueGoogle': 'Continua con Google',
    'auth.continueLine': 'Continua con LINE',
    'auth.oauthConnecting': 'Connessione …',
    'auth.popupBlocked':
      'La finestra di accesso è stata bloccata dal browser. Consenti i popup per questo sito.',
    'auth.oauthNotConfigured':
      'Questo provider di accesso non è ancora configurato sul server.',

    'workspace.tabInterview': 'Intervista',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Privacy',
    'workspace.activeSessions': 'Le tue sessioni',
    'workspace.noSessions': 'Nessuna sessione avviata.',
    'workspace.continueSession': 'Continua',
    'workspace.statusActive': 'Attiva',
    'workspace.statusPaused': 'In pausa',
    'workspace.statusCompleted': 'Completata',

    'dictation.start': 'Avvia dettatura',
    'dictation.stop': 'Ferma dettatura',
    'dictation.idle': 'Dettatura pronta',
    'dictation.listening': 'In ascolto … parla con calma',
    'dictation.error':
      'Microfono o riconoscimento non disponibile — puoi sempre digitare normalmente.',
    'dictation.denied':
      'Accesso al microfono negato — abilitalo nel browser o continua scrivendo.',
    'dictation.unsupported':
      'La dettatura diretta non è supportata su questo browser — la digitazione resta pienamente disponibile.',
    'dictation.interimLabel': 'Riconoscimento:',

    'live.title': 'Live-Talk con Sykobot',
    'live.subtitle':
      'Una conversazione vocale calma sulla tua infanzia e giovinezza — sincronizzata con le tue fasi di vita.',
    'live.consentTitle': 'Microfono solo su clic esplicito',
    'live.consentBody':
      'Il microfono rimane spento finché non clicchi «Inizia conversazione». Puoi silenziare, interrompere o terminare in qualsiasi momento.',
    'live.state.disconnected': 'Disconnesso',
    'live.state.ready': 'Pronto',
    'live.state.listening': 'In ascolto…',
    'live.state.thinking': 'Sta riflettendo…',
    'live.state.speaking': 'Sta parlando…',
    'live.state.error': 'Connessione interrotta',
    'live.btnStart': 'Inizia conversazione',
    'live.btnStop': 'Termina conversazione',
    'live.btnMute': 'Silenzia',
    'live.btnUnmute': 'Riattiva microfono',
    'live.btnInterrupt': 'Interrompi',
    'live.btnSendTurn': 'Invia risposta vocale',
    'live.mutedNote': 'Il microfono è silenziato',
    'live.listeningHint':
      'Parla con calma. Premi «Invia risposta vocale» quando hai completato il pensiero.',
    'live.showTranscript': 'Mostra trascrizione',
    'live.hideTranscript': 'Nascondi trascrizione',
    'live.fallbackTitle': 'Oppure continua in silenzio scrivendo',
    'live.needSessionTitle': 'Imposta prima una conversazione',
    'live.needSessionBody':
      'Perché Sykobot sappia come rivolgersi a te e seguire le fasi di vita, inserisci prima nome, età e lingua.',
    'live.goToSetup': 'Imposta conversazione',
    'live.switchToText': 'Passa all’intervista scritta',
    'live.switchToVoice': 'Passa al Live-Talk',
  },

  pt: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Como funciona',
    'nav.machine': 'Máquina',
    'nav.know': 'Antes de começar',
    'nav.privacy': 'Privacidade',
    'nav.login': 'Entrar',
    'nav.workspace': 'Espaço privado',
    'nav.logout': 'Sair',
    'nav.backHome': 'Início',
    'lang.switchAria': 'Escolher o idioma da interface',
    'footer.note':
      'Sykodoc · Entrevista de análise de caráter · Não é um serviço médico nem terapêutico.',

    'intro.title': 'Experimenta a análise de caráter — grátis',
    'intro.meta': 'Sykodoc · Sykobot · 13 idiomas · Texto & Live-Talk',
    'intro.sub':
      'Uma conversa sobre a tua infância e juventude e, no final, um relatório que te faz perguntar: de onde é que o computador me conhece?',
    'intro.jump': 'Ir direto ao início',
    'intro.ctaPrimary': 'Começar na área protegida',
    'intro.ctaSecondary': 'Como funciona',

    'how.title': 'Como funciona',
    'how.1':
      'Tu contas. Idealmente o máximo possível sobre o que achas que te define — vivências, problemas, traços. Quanto mais trouxeres de ti, melhor será o relatório.',
    'how.2':
      'Fala com sinceridade e à vontade — não existe certo nem errado.',
    'how.3':
      'A entrevista termina automaticamente quando houver material suficiente.',
    'how.4':
      'Depois a tua avaliação é preparada (leva alguns minutos) — acessível através de um link pessoal no fim, com aviso opcional por e-mail.',

    'machine.title': 'Estás a falar com uma máquina',
    'machine.1':
      'A entrevista é conduzida inteiramente por uma máquina. Os melhores resultados surgem quando não a humanizas — não é um interlocutor que te entende, é um coletor.',
    'machine.2':
      'O entrevistador não tem acesso ao algoritmo de avaliação. Não sabe o que acontece às tuas respostas nem te pode dizer nada sobre isso.',
    'machine.3':
      'Por isso não fiques à espera da pergunta certa. Traz por iniciativa própria o que consideras importante.',

    'daten.title': 'O que acontece à tua conversa',
    'daten.1':
      'Padrão: apagamos a conversa assim que o teu relatório concluído chegar até ti. Enquanto a entrevista decorre, tudo fica guardado — podes continuar noutro dia. Atualmente uma pessoa revê cada relatório antes do envio; a transcrição fica guardada até lá e depois é removida por completo. O que permanece é o teu relatório — cita-te, é esse o seu sentido — e o acesso pelo teu link.',
    'daten.consent':
      'Quero ajudar: podem guardar a minha conversa por mais tempo. Fico disponível para perguntas de acompanhamento e avisarei se algo na avaliação estiver errado, para melhorarem o algoritmo.',
    'daten.consentCaption': 'Opcional (selecionável ao iniciar)',

    'know.title': 'Importante saber',
    'know.1':
      'Isto não é médico. Nenhuma terapia, tratamento, psicanálise ou diagnóstico. Foi pensado para pessoas saudáveis e curiosas que querem saber algo sobre si.',
    'know.2':
      'Se tens problemas pessoais que afetam a tua saúde ou bem-estar, procura ajuda qualificada. Esta ferramenta não serve para isso.',
    'know.3':
      'É bem possível que tudo no relatório esteja errado. O algoritmo é pragmático e não científico — construído com cuidado, mas não provado.',
    'know.4':
      'O relatório é propositadamente provocador e ousado. Serve para entreter. Mesmo que esteja totalmente errado, o teu próprio protesto revela algo sobre ti — as partes que te irritam são as interessantes.',
    'know.5':
      'Anónimo: guarda-se apenas um token de acesso e o nome que indicares abaixo. Um e-mail opcional serve exclusivamente para uma única notificação.',

    'form.title': 'Vamos começar',
    'form.subtitle':
      'Configura a tua conversa confidencial com o Sykobot — por escrito com ditado por voz ou em Live-Talk tranquilo.',
    'field.name': 'Como te posso chamar?',
    'name.placeholder': 'Primeiro nome ou alcunha',
    'name.hint':
      'Numa próxima sessão indica exatamente o mesmo nome — a conversa continuará onde ficou.',
    'name.missing': 'Por favor, indica um nome.',
    'field.age': 'Idade aproximada',
    'age.placeholder': 'ex. 34',
    'age.missing': 'Indica a tua idade aproximada (entre 10 e 120).',
    'field.gender': 'Género',
    'gender.placeholder': 'como preferires dizer (opcional)',
    'field.language': 'Idioma da conversa',
    'field.konfrontation': 'Quão honesta pode ser a avaliação?',
    'konf.sanft': 'Suave',
    'konf.mittel': 'Média',
    'konf.hart': 'Sem rodeios',
    'btn.start': 'Iniciar nova entrevista',
    'btn.startVoice': 'Iniciar em Live-Talk',
    'btn.starting': 'A preparar …',

    'interview.heading': 'Entrevista SYKO',
    'think.pause': 'O computador está a pensar sobre ti …',
    'fortschritt.aria': 'Fases de vida abordadas',
    'fortschritt.hint':
      'Sobre o que já falaste. Não é uma lista de tarefas — se não te ocorrer nada para uma fase, basta dizê-lo e fica concluída.',
    'abschnitt.geburt': 'Nascimento',
    'abschnitt.kleinkind': 'Primeira infância',
    'abschnitt.vorschule': 'Pré-escola',
    'abschnitt.schule': 'Escola',
    'abschnitt.pubertaet': 'Adolescência',
    'abschnitt.eltern': 'Pais',
    'btn.send': 'Enviar',
    'btn.pause': 'Pausa',
    'btn.resume': 'Retomar',
    'btn.new': 'Nova sessão',
    'btn.finishNow': 'Preparar avaliação agora',
    'btn.copy': 'Copiar',
    'btn.copied': 'Copiado!',
    'btn.notify': 'Notificar-me',
    'btn.notified': 'Guardado',
    'input.placeholder': 'A tua resposta...',
    'input.dictate':
      'Não precisas de digitar: usa o botão de microfone aqui ou o do teclado do telemóvel — podes corrigir o texto antes de enviar.',
    'email.placeholder': 'tu@exemplo.pt',
    'role.assistant': 'Sykobot',
    'role.user': 'Tu',
    'msg.pending': 'Sykobot está a escrever …',
    'msg.sendError': '[Erro ao enviar — tenta novamente]',

    'report.title': 'Entrevista concluída',
    'report.intro':
      'A tua avaliação está a ser preparada. Guarda o link seguinte — o relatório ficará disponível lá assim que estiver pronto:',
    'report.notify':
      'Opcional: avisa-me por e-mail assim que o relatório estiver pronto.',
    'report.openLink': 'Abrir relatório',
    'rs.none': 'A iniciar em breve …',
    'rs.pending': 'A ser redigido — demora alguns minutos.',
    'rs.ready': 'Pronto! Abre o teu link para ler a avaliação.',
    'rs.failed': 'Algo correu mal na criação. Contacta-nos.',
    'report.pageTitle': 'A tua análise de caráter',
    'report.notFound': 'Este relatório não foi encontrado ou já foi removido.',
    'report.toneLabel': 'Honestidade',
    'report.participantLabel': 'Conversa com',

    'auth.title': 'Área protegida',
    'auth.subtitle':
      'Inicia sessão ou cria uma conta privada para conversar com confidencialidade e retomar mais tarde.',
    'auth.tabLogin': 'Entrar',
    'auth.tabRegister': 'Criar conta',
    'auth.displayName': 'Nome exibido',
    'auth.displayNamePlaceholder': 'ex. Alex',
    'auth.email': 'Endereço de e-mail',
    'auth.emailPlaceholder': 'nome@exemplo.pt',
    'auth.password': 'Palavra-passe',
    'auth.passwordPlaceholder': 'Mínimo 8 caracteres',
    'auth.submitLogin': 'Entrar',
    'auth.submitRegister': 'Criar conta privada',
    'auth.submitting': 'A verificar acesso …',
    'auth.privacyTitle': 'Confidencialidade e proteção de sessão',
    'auth.privacyBody':
      'A tua sessão é assinada no servidor e mantida apenas em memória. O microfone nunca liga automaticamente.',
    'auth.guardLoading': 'A verificar sessão …',
    'auth.errorGeneric': 'Falha no início de sessão. Verifica os dados.',
    'auth.orContinueWith': 'ou continua com uma conta',
    'auth.continueGoogle': 'Continuar com Google',
    'auth.continueLine': 'Continuar com LINE',
    'auth.oauthConnecting': 'A ligar …',
    'auth.popupBlocked':
      'A janela de início de sessão foi bloqueada pelo navegador. Permite pop-ups para este site.',
    'auth.oauthNotConfigured':
      'Este fornecedor de login ainda não está configurado no servidor.',

    'workspace.tabInterview': 'Entrevista',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Privacidade',
    'workspace.activeSessions': 'As tuas sessões',
    'workspace.noSessions': 'Nenhuma sessão iniciada ainda.',
    'workspace.continueSession': 'Continuar',
    'workspace.statusActive': 'Ativa',
    'workspace.statusPaused': 'Em pausa',
    'workspace.statusCompleted': 'Concluída',

    'dictation.start': 'Iniciar ditado',
    'dictation.stop': 'Parar ditado',
    'dictation.idle': 'Ditado pronto',
    'dictation.listening': 'A ouvir … fala com calma',
    'dictation.error':
      'Microfone ou reconhecimento indisponível — podes sempre digitar normalmente.',
    'dictation.denied':
      'Acesso ao microfone negado — permite no navegador ou continua a digitar.',
    'dictation.unsupported':
      'O ditado direto não é suportado neste navegador — escrever normalmente continua disponível.',
    'dictation.interimLabel': 'A reconhecer:',

    'live.title': 'Live-Talk com Sykobot',
    'live.subtitle':
      'Uma conversa por voz calma sobre a tua infância e juventude — sincronizada com as tuas fases de vida.',
    'live.consentTitle': 'Microfone apenas após clique explícito',
    'live.consentBody':
      'O microfone permanece desligado até clicares em «Iniciar conversa». Podes silenciar, interromper ou terminar a qualquer momento.',
    'live.state.disconnected': 'Desligado',
    'live.state.ready': 'Pronto',
    'live.state.listening': 'A ouvir…',
    'live.state.thinking': 'A pensar…',
    'live.state.speaking': 'A falar…',
    'live.state.error': 'Ligação interrompida',
    'live.btnStart': 'Iniciar conversa',
    'live.btnStop': 'Terminar conversa',
    'live.btnMute': 'Silenciar',
    'live.btnUnmute': 'Ativar microfone',
    'live.btnInterrupt': 'Interromper',
    'live.btnSendTurn': 'Enviar resposta falada',
    'live.mutedNote': 'O microfone está silenciado',
    'live.listeningHint':
      'Fala ao teu ritmo. Carrega em «Enviar resposta falada» quando concluíres o teu pensamento.',
    'live.showTranscript': 'Mostrar transcrição',
    'live.hideTranscript': 'Ocultar transcrição',
    'live.fallbackTitle': 'Ou continua em silêncio a escrever',
    'live.needSessionTitle': 'Configura primeiro uma conversa',
    'live.needSessionBody':
      'Para o Sykobot saber como te tratar e acompanhar as fases de vida, define primeiro nome, idade e idioma.',
    'live.goToSetup': 'Configurar conversa',
    'live.switchToText': 'Mudar para entrevista escrita',
    'live.switchToVoice': 'Mudar para Live-Talk',
  },

  nl: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Zo werkt het',
    'nav.machine': 'Machine',
    'nav.know': 'Belangrijk',
    'nav.privacy': 'Privacy',
    'nav.login': 'Inloggen',
    'nav.workspace': 'Privéruimte',
    'nav.logout': 'Uitloggen',
    'nav.backHome': 'Overzicht',
    'lang.switchAria': 'Kies de taal van de interface',
    'footer.note':
      'Sykodoc · Karakteranalyse-interview · Geen medische of therapeutische dienst.',

    'intro.title': 'Test de karakteranalyse — gratis',
    'intro.meta': 'Sykodoc · Sykobot · 13 talen · Tekst & Live-Talk',
    'intro.sub':
      'Een gesprek over je jeugd en kindertijd, en aan het eind een rapport waarbij je je afvraagt: waar kent de computer mij van?',
    'intro.jump': 'Direct naar de start',
    'intro.ctaPrimary': 'Start in de beveiligde ruimte',
    'intro.ctaSecondary': 'Zo werkt het',

    'how.title': 'Zo werkt het',
    'how.1':
      'Jij vertelt. Liefst zoveel mogelijk over wat jou volgens jou typeert — ervaringen, problemen, eigenschappen. Hoe meer je zelf inbrengt, hoe beter het rapport.',
    'how.2': 'Vertel eerlijk en vrijuit — er is geen goed of fout.',
    'how.3':
      'Het interview stopt vanzelf zodra er genoeg materiaal verzameld is.',
    'how.4':
      'Daarna wordt je evaluatie opgesteld (dat duurt enkele minuten) — bereikbaar via een persoonlijke link aan het eind, optioneel met e-mailmelding.',

    'machine.title': 'Je praat met een machine',
    'machine.1':
      'Het interview wordt volledig door een machine gevoerd. Je krijgt de beste resultaten als je haar niet vermenselijkt — het is geen gesprekspartner die je begrijpt, maar een verzamelaar.',
    'machine.2':
      'De interviewer heeft geen toegang tot het evaluatie-algoritme. Hij weet niet wat er met je antwoorden gebeurt en kan er niets over vertellen.',
    'machine.3':
      'Wacht daarom niet op de juiste vraag. Breng zelf in wat jij belangrijk vindt.',

    'daten.title': 'Wat er met je gesprek gebeurt',
    'daten.1':
      'Standaard: we verwijderen het gesprek zodra je definitieve rapport je bereikt heeft. Zolang het interview loopt, blijft alles staan — je kunt een andere dag verdergaan. Momenteel bekijkt een mens elk rapport vóór verzending; het transcript blijft tot dan bewaard en wordt daarna volledig verwijderd. Wat blijft is je rapport — het citeert je, dat is het doel — en de toegang via jouw link.',
    'daten.consent':
      'Ik help mee: jullie mogen mijn gesprek langer bewaren. Ik ben beschikbaar voor vervolgvragen en meld het als er iets niet klopt, zodat jullie het algoritme kunnen verbeteren.',
    'daten.consentCaption': 'Optioneel (kiesbaar bij de start)',

    'know.title': 'Belangrijk om te weten',
    'know.1':
      'Dit is niets medisch. Geen therapie, geen behandeling, geen psychoanalyse en geen diagnose. Bedoeld voor gezonde, nieuwsgierige mensen.',
    'know.2':
      'Heb je persoonlijke problemen die je gezondheid of welzijn raken, zoek dan gekwalificeerde hulp. Dit hulpmiddel is daar niet voor gemaakt.',
    'know.3':
      'Het is goed mogelijk dat alles in het rapport fout is. Het algoritme is pragmatisch en onwetenschappelijk — zorgvuldig gebouwd, niet bewezen.',
    'know.4':
      'Het rapport is opzettelijk prikkelend en brutaal. Het dient ter vermaak. Zelfs als het er helemaal naast zit, leert je eigen protest je iets over jezelf — de plekken waar je geïrriteerd raakt zijn het interessantst.',
    'know.5':
      'Anoniem: alleen een toegangstoken en de naam die je hieronder invult worden opgeslagen. Een optioneel e-mailadres wordt uitsluitend gebruikt voor één melding.',

    'form.title': 'Laten we beginnen',
    'form.subtitle':
      'Stel je vertrouwelijke gesprek met Sykobot in — schriftelijk met spraakdictee of via rustige Live-Talk.',
    'field.name': 'Hoe mag ik je noemen?',
    'name.placeholder': 'Voornaam of bijnaam',
    'name.hint':
      'Vul bij een volgend bezoek exact dezelfde naam in — dan gaat het gesprek verder waar het stopte.',
    'name.missing': 'Vul een naam in.',
    'field.age': 'Leeftijd ongeveer',
    'age.placeholder': 'bijv. 34',
    'age.missing': 'Vul je geschatte leeftijd in (tussen 10 en 120).',
    'field.gender': 'Geslacht',
    'gender.placeholder': 'zoals je het zelf zegt (optioneel)',
    'field.language': 'Taal van het gesprek',
    'field.konfrontation': 'Hoe eerlijk mag de evaluatie zijn?',
    'konf.sanft': 'Zacht',
    'konf.mittel': 'Gemiddeld',
    'konf.hart': 'Meedogenloos',
    'btn.start': 'Nieuw interview starten',
    'btn.startVoice': 'Starten in Live-Talk',
    'btn.starting': 'Wordt voorbereid …',

    'interview.heading': 'SYKO Interview',
    'think.pause': 'De computer denkt over je na …',
    'fortschritt.aria': 'Besproken levensfasen',
    'fortschritt.hint':
      'Waar je al over verteld hebt. Geen takenlijst — schiet je bij een fase niets te binnen, zeg dat gewoon en dan is die klaar.',
    'abschnitt.geburt': 'Geboorte',
    'abschnitt.kleinkind': 'Peutertijd',
    'abschnitt.vorschule': 'Kleutertijd',
    'abschnitt.schule': 'School',
    'abschnitt.pubertaet': 'Puberteit',
    'abschnitt.eltern': 'Ouders',
    'btn.send': 'Versturen',
    'btn.pause': 'Pauze',
    'btn.resume': 'Hervatten',
    'btn.new': 'Nieuwe sessie',
    'btn.finishNow': 'Rapport nu opstellen',
    'btn.copy': 'Kopiëren',
    'btn.copied': 'Gekopieerd!',
    'btn.notify': 'Meld mij',
    'btn.notified': 'Opgeslagen',
    'input.placeholder': 'Jouw antwoord...',
    'input.dictate':
      'Je hoeft niet te typen: gebruik de microfoonknop hier of op je telefoontoetsenbord — je kunt de tekst voor verzenden nog aanpassen.',
    'email.placeholder': 'jij@voorbeeld.nl',
    'role.assistant': 'Sykobot',
    'role.user': 'Jij',
    'msg.pending': 'Sykobot schrijft …',
    'msg.sendError': '[Verzenden mislukt — probeer het opnieuw]',

    'report.title': 'Interview afgerond',
    'report.intro':
      'Je evaluatie wordt voorbereid. Bewaar onderstaande link — zodra het rapport klaar is kun je het daar openen:',
    'report.notify':
      'Optioneel: stuur mij een e-mail zodra het rapport klaar is.',
    'report.openLink': 'Rapport openen',
    'rs.none': 'Start zo dadelijk …',
    'rs.pending': 'Wordt opgesteld — dit duurt enkele minuten.',
    'rs.ready': 'Klaar! Open je link om de evaluatie te lezen.',
    'rs.failed': 'Er ging iets mis bij het maken. Neem contact met ons op.',
    'report.pageTitle': 'Jouw karakteranalyse',
    'report.notFound': 'Dit rapport is niet gevonden of reeds verwijderd.',
    'report.toneLabel': 'Eerlijkheid',
    'report.participantLabel': 'Gesprek met',

    'auth.title': 'Beveiligde ruimte',
    'auth.subtitle':
      'Log in of maak een privéaccount aan om je gesprek vertrouwelijk te voeren en later voort te zetten.',
    'auth.tabLogin': 'Inloggen',
    'auth.tabRegister': 'Account aanmaken',
    'auth.displayName': 'Weergavenaam',
    'auth.displayNamePlaceholder': 'bijv. Alex',
    'auth.email': 'E-mailadres',
    'auth.emailPlaceholder': 'naam@voorbeeld.nl',
    'auth.password': 'Wachtwoord',
    'auth.passwordPlaceholder': 'Minimaal 8 tekens',
    'auth.submitLogin': 'Inloggen',
    'auth.submitRegister': 'Privéaccount aanmaken',
    'auth.submitting': 'Toegang controleren …',
    'auth.privacyTitle': 'Vertrouwelijkheid & sessiebeveiliging',
    'auth.privacyBody':
      'Je sessie wordt op de server ondertekend en alleen in het werkgeheugen bewaard. De microfoon start nooit automatisch.',
    'auth.guardLoading': 'Sessie controleren …',
    'auth.errorGeneric': 'Inloggen mislukt. Controleer je gegevens.',
    'auth.orContinueWith': 'of ga verder met een account',
    'auth.continueGoogle': 'Doorgaan met Google',
    'auth.continueLine': 'Doorgaan met LINE',
    'auth.oauthConnecting': 'Verbinden …',
    'auth.popupBlocked':
      'Het inlogvenster is geblokkeerd door je browser. Sta pop-ups toe voor deze site.',
    'auth.oauthNotConfigured':
      'Deze inlogprovider is nog niet op de server geconfigureerd.',

    'workspace.tabInterview': 'Interview',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Privacy',
    'workspace.activeSessions': 'Jouw sessies',
    'workspace.noSessions': 'Nog geen sessie gestart.',
    'workspace.continueSession': 'Doorgaan',
    'workspace.statusActive': 'Actief',
    'workspace.statusPaused': 'Gepauzeerd',
    'workspace.statusCompleted': 'Afgerond',

    'dictation.start': 'Spraakinvoer starten',
    'dictation.stop': 'Spraakinvoer stoppen',
    'dictation.idle': 'Spraakinvoer gereed',
    'dictation.listening': 'Luistert … spreek rustig',
    'dictation.error':
      'Microfoon of spraakherkenning niet beschikbaar — normaal typen blijft altijd mogelijk.',
    'dictation.denied':
      'Microfoontoegang geweigerd — sta toegang toe in je browser of typ verder.',
    'dictation.unsupported':
      'Directe spraakinvoer wordt in deze browser niet ondersteund — gewoon typen blijft mogelijk.',
    'dictation.interimLabel': 'Herkenning:',

    'live.title': 'Live-Talk met Sykobot',
    'live.subtitle':
      'Een rustig spraakgesprek over je kindertijd en jeugd — direct gesynchroniseerd met je levensfasen.',
    'live.consentTitle': 'Microfoon alleen na expliciete klik',
    'live.consentBody':
      'Je microfoon blijft volledig uit totdat je op «Gesprek starten» klikt. Je kunt altijd dempen, onderbreken of stoppen.',
    'live.state.disconnected': 'Verbinding verbroken',
    'live.state.ready': 'Gereed',
    'live.state.listening': 'Luistert…',
    'live.state.thinking': 'Denkt na…',
    'live.state.speaking': 'Spreekt…',
    'live.state.error': 'Verbinding onderbroken',
    'live.btnStart': 'Gesprek starten',
    'live.btnStop': 'Gesprek beëindigen',
    'live.btnMute': 'Dempen',
    'live.btnUnmute': 'Microfoon aan',
    'live.btnInterrupt': 'Onderbreken',
    'live.btnSendTurn': 'Gesproken antwoord sturen',
    'live.mutedNote': 'Microfoon is gedempt',
    'live.listeningHint':
      'Spreek op je eigen tempo. Klik op «Gesproken antwoord sturen» zodra je gedachte af is.',
    'live.showTranscript': 'Transcript tonen',
    'live.hideTranscript': 'Transcript verbergen',
    'live.fallbackTitle': 'Of rustig verder typen',
    'live.needSessionTitle': 'Stel eerst een gesprek in',
    'live.needSessionBody':
      'Vul eerst kort naam, leeftijd en taal in zodat Sykobot je kan aanspreken en je levensfasen kan bijhouden.',
    'live.goToSetup': 'Gesprek instellen',
    'live.switchToText': 'Naar tekstinterview',
    'live.switchToVoice': 'Naar Live-Talk',
  },
};
