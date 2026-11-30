import type { TranslationKey } from '../dictionaries';

export const EAST_AND_GLOBAL_DICTIONARIES: Record<
  'pl' | 'ru' | 'uk' | 'tr' | 'th' | 'zh' | 'ar',
  Record<TranslationKey, string>
> = {
  pl: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Jak to działa',
    'nav.machine': 'Maszyna',
    'nav.know': 'Ważne informacje',
    'nav.privacy': 'Prywatność',
    'nav.login': 'Zaloguj się',
    'nav.workspace': 'Strefa prywatna',
    'nav.logout': 'Wyloguj',
    'nav.backHome': 'Przegląd',
    'lang.switchAria': 'Wybierz język interfejsu',
    'footer.note':
      'Sykodoc · Wywiad analizy charakteru · To nie jest usługa medyczna ani terapeutyczna.',

    'intro.title': 'Wypróbuj analizę charakteru — bezpłatnie',
    'intro.meta': 'Sykodoc · Sykobot · 13 języków · Tekst i Live-Talk',
    'intro.sub':
      'Rozmowa o Twoim dzieciństwie i młodości, a na końcu raport, przy którym zapytasz: skąd ten komputer mnie zna?',
    'intro.jump': 'Przejdź od razu do startu',
    'intro.ctaPrimary': 'Rozpocznij w chronionej przestrzeni',
    'intro.ctaSecondary': 'Jak to działa',

    'how.title': 'Jak to działa',
    'how.1':
      'Ty opowiadasz. Najlepiej jak najwięcej o tym, co Twoim zdaniem Cię określa — przeżycia, trudności, cechy. Im więcej wniesiesz od siebie, tym lepszy będzie raport.',
    'how.2':
      'Mów szczerze i swobodnie — nie ma dobrych ani złych odpowiedzi.',
    'how.3':
      'Wywiad kończy się automatycznie, gdy zbierze się wystarczająco dużo materiału.',
    'how.4':
      'Następnie przygotowywana jest Twoja ocena (trwa to kilka minut) — dostępna przez osobisty link otrzymany na końcu, opcjonalnie z powiadomieniem e-mail.',

    'machine.title': 'Rozmawiasz z maszyną',
    'machine.1':
      'Wywiad prowadzi wyłącznie maszyna. Najlepsze rezultaty uzyskasz, jeśli nie będziesz jej uczłowieczać — to nie rozmówca, który Cię rozumie, lecz zbieracz.',
    'machine.2':
      'Prowadzący wywiad nie ma dostępu do algorytmu oceny. Nie wie, co stanie się z Twoimi odpowiedziami i nie może nic o tym powiedzieć.',
    'machine.3':
      'Nie czekaj więc na idealne pytanie. Wnoś od siebie wszystko, co uważasz za ważne.',

    'daten.title': 'Co dzieje się z Twoją rozmową',
    'daten.1':
      'Domyślnie: usuwamy rozmowę, gdy tylko gotowy raport do Ciebie dotrze. Dopóki wywiad trwa, wszystko zostaje zapisane — możesz wrócić innego dnia. Obecnie człowiek przegląda każdy raport przed wysłaniem; zapis rozmowy pozostaje do tego czasu, a potem jest całkowicie usuwany. Pozostaje Twój raport — cytuje Cię, bo taki jest jego sens — oraz dostęp przez Twój link.',
    'daten.consent':
      'Chcę pomóc: możecie przechowywać moją rozmowę dłużej. Jestem otwarty na dodatkowe pytania i dam znać, jeśli coś w ocenie nie będzie się zgadzać, abyście mogli ulepszyć algorytm.',
    'daten.consentCaption': 'Opcjonalnie (do wyboru przy starcie)',

    'know.title': 'Warto wiedzieć',
    'know.1':
      'To nie jest nic medycznego. Żadna terapia, leczenie, psychoanaliza ani diagnoza. Narzędzie dla zdrowych, ciekawych osób, które chcą dowiedzieć się czegoś o sobie.',
    'know.2':
      'Jeśli masz osobiste problemy wpływające na zdrowie lub samopoczucie, skorzystaj z wykwalifikowanej pomocy. To narzędzie nie służy do tego.',
    'know.3':
      'Bardzo możliwe, że wszystko w raporcie jest błędne. Algorytm jest pragmatyczny i nienaukowy — zbudowany w dobrej wierze, ale nie udowodniony.',
    'know.4':
      'Raport jest celowo prowokacyjny i zadziorny. Służy rozrywce. Nawet jeśli całkowicie nie trafia, Twój własny sprzeciw mówi coś o Tobie — najciekawsze są fragmenty, które Cię irytują.',
    'know.5':
      'Anonimowo: zapisywany jest token dostępu i imię podane poniżej. Opcjonalny adres e-mail służy wyłącznie do jednorazowego powiadomienia.',

    'form.title': 'Zaczynamy',
    'form.subtitle':
      'Skonfiguruj poufną rozmowę z Sykobotem — pisemnie z dyktowaniem głosowym lub w spokojnym trybie Live-Talk.',
    'field.name': 'Jak mam się do Ciebie zwracać?',
    'name.placeholder': 'Imię lub pseudonim',
    'name.hint':
      'Przy kolejnym spotkaniu wpisz dokładnie to samo imię — rozmowa ruszy od miejsca, w którym się zatrzymała.',
    'name.missing': 'Podaj imię.',
    'field.age': 'Wiek w przybliżeniu',
    'age.placeholder': 'np. 34',
    'age.missing': 'Podaj przybliżony wiek (od 10 do 120).',
    'field.gender': 'Płeć',
    'gender.placeholder': 'jak sam/a to określasz (opcjonalnie)',
    'field.language': 'Język rozmowy',
    'field.konfrontation': 'Jak szczera może być ocena?',
    'konf.sanft': 'Łagodna',
    'konf.mittel': 'Średnia',
    'konf.hart': 'Bez taryfy ulgowej',
    'btn.start': 'Rozpocznij nowy wywiad',
    'btn.startVoice': 'Rozpocznij w Live-Talk',
    'btn.starting': 'Przygotowywanie …',

    'interview.heading': 'Wywiad SYKO',
    'think.pause': 'Komputer zastanawia się nad Tobą …',
    'fortschritt.aria': 'Omówione etapy życia',
    'fortschritt.hint':
      'O czym już opowiedziałeś/aś. To nie jest lista zadań — jeśli nic nie przychodzi Ci do głowy dla danego etapu, po prostu to powiedz.',
    'abschnitt.geburt': 'Narodziny',
    'abschnitt.kleinkind': 'Wczesne dzieciństwo',
    'abschnitt.vorschule': 'Przedszkole',
    'abschnitt.schule': 'Szkoła',
    'abschnitt.pubertaet': 'Dojrzewanie',
    'abschnitt.eltern': 'Rodzice',
    'btn.send': 'Wyślij',
    'btn.pause': 'Pauza',
    'btn.resume': 'Wznów',
    'btn.new': 'Nowa sesja',
    'btn.finishNow': 'Przygotuj raport teraz',
    'btn.copy': 'Kopiuj',
    'btn.copied': 'Skopiowano!',
    'btn.notify': 'Powiadom mnie',
    'btn.notified': 'Zapisano',
    'input.placeholder': 'Twoja odpowiedź...',
    'input.dictate':
      'Nie musisz pisać: użyj przycisku mikrofonu tutaj lub na klawiaturze telefonu — tekst możesz poprawić przed wysłaniem.',
    'email.placeholder': 'ty@przyklad.pl',
    'role.assistant': 'Sykobot',
    'role.user': 'Ty',
    'msg.pending': 'Sykobot pisze …',
    'msg.sendError': '[Nie udało się wysłać — spróbuj ponownie]',

    'report.title': 'Wywiad zakończony',
    'report.intro':
      'Twoja ocena jest w przygotowaniu. Zapisz poniższy link — raport będzie dostępny pod tym adresem, gdy będzie gotowy:',
    'report.notify':
      'Opcjonalnie: powiadom mnie e-mailem, gdy raport będzie gotowy.',
    'report.openLink': 'Otwórz raport',
    'rs.none': 'Zaraz się rozpocznie …',
    'rs.pending': 'Tworzenie w toku — to zajmie kilka minut.',
    'rs.ready': 'Gotowe! Otwórz swój link, aby przeczytać ocenę.',
    'rs.failed': 'Coś poszło nie tak podczas tworzenia. Skontaktuj się z nami.',
    'report.pageTitle': 'Twoja analiza charakteru',
    'report.notFound': 'Nie znaleziono tego raportu lub został już usunięty.',
    'report.toneLabel': 'Szczerość',
    'report.participantLabel': 'Rozmowa z',

    'auth.title': 'Chroniona przestrzeń',
    'auth.subtitle':
      'Zaloguj się lub utwórz prywatne konto, aby prowadzić rozmowę poufnie i wrócić do niej później.',
    'auth.tabLogin': 'Zaloguj się',
    'auth.tabRegister': 'Utwórz konto',
    'auth.displayName': 'Nazwa wyświetlana',
    'auth.displayNamePlaceholder': 'np. Alex',
    'auth.email': 'Adres e-mail',
    'auth.emailPlaceholder': 'imie@przyklad.pl',
    'auth.password': 'Hasło',
    'auth.passwordPlaceholder': 'Minimum 8 znaków',
    'auth.submitLogin': 'Zaloguj się',
    'auth.submitRegister': 'Utwórz prywatne konto',
    'auth.submitting': 'Sprawdzanie dostępu …',
    'auth.privacyTitle': 'Poufność i ochrona sesji',
    'auth.privacyBody':
      'Twoja sesja jest podpisywana po stronie serwera i przechowywana wyłącznie w pamięci. Mikrofon nigdy nie włącza się samoczynnie.',
    'auth.guardLoading': 'Weryfikacja sesji …',
    'auth.errorGeneric': 'Logowanie nie powiodło się. Sprawdź dane.',
    'auth.orContinueWith': 'lub kontynuuj przez konto',
    'auth.continueGoogle': 'Kontynuuj z Google',
    'auth.continueLine': 'Kontynuuj z LINE',
    'auth.oauthConnecting': 'Łączenie …',
    'auth.popupBlocked':
      'Przeglądarka zablokowała okno logowania. Zezwól na wyskakujące okna dla tej strony.',
    'auth.oauthNotConfigured':
      'Ten dostawca logowania nie jest jeszcze skonfigurowany na serwerze.',

    'workspace.tabInterview': 'Wywiad',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Prywatność',
    'workspace.activeSessions': 'Twoje sesje',
    'workspace.noSessions': 'Nie rozpoczęto jeszcze żadnej sesji.',
    'workspace.continueSession': 'Kontynuuj',
    'workspace.statusActive': 'Aktywna',
    'workspace.statusPaused': 'Wstrzymana',
    'workspace.statusCompleted': 'Zakończona',

    'dictation.start': 'Rozpocznij dyktowanie',
    'dictation.stop': 'Zatrzymaj dyktowanie',
    'dictation.idle': 'Dyktowanie gotowe',
    'dictation.listening': 'Słucham … mów spokojnie',
    'dictation.error':
      'Mikrofon lub rozpoznawanie niedostępne — zawsze możesz pisać normalnie.',
    'dictation.denied':
      'Odmówiono dostępu do mikrofonu — zezwól w przeglądarce lub pisz na klawiaturze.',
    'dictation.unsupported':
      'Bezpośrednie dyktowanie nie jest obsługiwane w tej przeglądarce — pisanie na klawiaturze działa bez zmian.',
    'dictation.interimLabel': 'Rozpoznawanie:',

    'live.title': 'Live-Talk z Sykobotem',
    'live.subtitle':
      'Spokojna rozmowa głosowa o dzieciństwie i młodości — zsynchronizowana z Twoimi etapami życia.',
    'live.consentTitle': 'Mikrofon wyłącznie po wyraźnym kliknięciu',
    'live.consentBody':
      'Mikrofon pozostaje całkowicie wyłączony do momentu kliknięcia «Rozpocznij rozmowę». W każdej chwili możesz go wyciszyć, przerwać lub zakończyć.',
    'live.state.disconnected': 'Rozłączono',
    'live.state.ready': 'Gotowy',
    'live.state.listening': 'Słucha…',
    'live.state.thinking': 'Myśli…',
    'live.state.speaking': 'Mówi…',
    'live.state.error': 'Połączenie przerwane',
    'live.btnStart': 'Rozpocznij rozmowę',
    'live.btnStop': 'Zakończ rozmowę',
    'live.btnMute': 'Wycisz',
    'live.btnUnmute': 'Włącz mikrofon',
    'live.btnInterrupt': 'Przerwij',
    'live.btnSendTurn': 'Wyślij wypowiedź',
    'live.mutedNote': 'Mikrofon jest wyciszony',
    'live.listeningHint':
      'Mów spokojnie we własnym tempie. Kliknij «Wyślij wypowiedź», gdy skończysz myśl.',
    'live.showTranscript': 'Pokaż transkrypcję',
    'live.hideTranscript': 'Ukryj transkrypcję',
    'live.fallbackTitle': 'Lub pisz dalej w ciszy',
    'live.needSessionTitle': 'Najpierw skonfiguruj rozmowę',
    'live.needSessionBody':
      'Aby Sykobot wiedział, jak się do Ciebie zwracać i śledził etapy życia, podaj najpierw imię, wiek i język.',
    'live.goToSetup': 'Skonfiguruj rozmowę',
    'live.switchToText': 'Przejdź do wywiadu tekstowego',
    'live.switchToVoice': 'Przejdź do Live-Talk',
  },

  ru: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Как это работает',
    'nav.machine': 'Машина',
    'nav.know': 'Важно знать',
    'nav.privacy': 'Конфиденциальность',
    'nav.login': 'Войти',
    'nav.workspace': 'Личный кабинет',
    'nav.logout': 'Выйти',
    'nav.backHome': 'Обзор',
    'lang.switchAria': 'Выбрать язык интерфейса',
    'footer.note':
      'Sykodoc · Интервью анализа характера · Не является медицинской или терапевтической услугой.',

    'intro.title': 'Пройди анализ характера — бесплатно',
    'intro.meta': 'Sykodoc · Sykobot · 13 языков · Текст и Live-Talk',
    'intro.sub':
      'Разговор о твоём детстве и юности, а в конце отчёт, читая который ты спросишь: откуда компьютер меня знает?',
    'intro.jump': 'Сразу к началу',
    'intro.ctaPrimary': 'Начать в защищённом пространстве',
    'intro.ctaSecondary': 'Как это работает',

    'how.title': 'Как это работает',
    'how.1':
      'Ты рассказываешь. Желательно как можно больше о том, что, по твоему мнению, тебя определяет — события, трудности, черты характера. Чем больше ты привносишь сам, тем точнее будет отчёт.',
    'how.2':
      'Рассказывай честно и свободно — здесь нет правильных или неправильных ответов.',
    'how.3':
      'Интервью завершается автоматически, когда собрано достаточно материала.',
    'how.4':
      'Затем готовится твоя оценка (это занимает несколько минут) — она будет доступна по личной ссылке в конце, при желании с уведомлением по e-mail.',

    'machine.title': 'Ты разговариваешь с машиной',
    'machine.1':
      'Интервью полностью ведёт машина. Лучшие результаты получаются, если не очеловечивать её — это не собеседник, который тебя понимает, а сборщик информации.',
    'machine.2':
      'У интервьюера нет доступа к алгоритму оценки. Он не знает, что будет с твоими ответами, и ничего не может об этом сказать.',
    'machine.3':
      'Поэтому не жди идеального вопроса. Сам рассказывай то, что считаешь важным.',

    'daten.title': 'Что происходит с твоим разговором',
    'daten.1':
      'По умолчанию: мы удаляем разговор, как только готовый отчёт доходит до тебя. Пока интервью продолжается, всё сохраняется — ты можешь продолжить в другой день. Сейчас человек просматривает каждый отчёт перед отправкой; запись хранится до этого момента, а затем полностью удаляется. Остаётся только твой отчёт — он цитирует тебя, в этом его смысл — и доступ по твоей ссылке.',
    'daten.consent':
      'Я хочу помочь: вы можете хранить мой разговор дольше. Я готов ответить на уточняющие вопросы и сообщу, если в оценке что-то не так, чтобы вы могли улучшить алгоритм.',
    'daten.consentCaption': 'Необязательно (выбирается перед стартом)',

    'know.title': 'Важно знать',
    'know.1':
      'Это не медицинский сервис. Не терапия, не лечение, не психоанализ и не диагноз. Он создан для здоровых, любопытных людей, желающих узнать о себе больше.',
    'know.2':
      'Если у тебя есть личные трудности, влияющие на здоровье или самочувствие, обратись к квалифицированному специалисту. Этот инструмент для этого не предназначен.',
    'know.3':
      'Вполне возможно, что всё в отчёте окажется неверным. Алгоритм прагматичен и ненаучен — сделан добросовестно, но не доказан.',
    'know.4':
      'Отчёт намеренно провокационный и дерзкий. Он создан для развлечения. И даже если он полностью промахнётся, твой собственный протест расскажет кое-что о тебе — именно те места, которые раздражают, самые интересные.',
    'know.5':
      'Анонимно: сохраняются только токен доступа и имя, указанное ниже. Необязательный e-mail используется исключительно для одного уведомления.',

    'form.title': 'Начнём',
    'form.subtitle':
      'Настрой конфиденциальную беседу с Sykobot — письменно с голосовым вводом или в спокойном Live-Talk.',
    'field.name': 'Как мне к тебе обращаться?',
    'name.placeholder': 'Имя или псевдоним',
    'name.hint':
      'В следующий раз введи точно такое же имя — разговор продолжится с того места, где остановился.',
    'name.missing': 'Пожалуйста, укажи имя.',
    'field.age': 'Примерный возраст',
    'age.placeholder': 'напр. 34',
    'age.missing': 'Укажи примерный возраст (от 10 до 120).',
    'field.gender': 'Пол',
    'gender.placeholder': 'как ты сам(а) его называешь (необязательно)',
    'field.language': 'Язык разговора',
    'field.konfrontation': 'Насколько откровенной может быть оценка?',
    'konf.sanft': 'Мягкая',
    'konf.mittel': 'Средняя',
    'konf.hart': 'Без пощады',
    'btn.start': 'Начать новое интервью',
    'btn.startVoice': 'Начать в Live-Talk',
    'btn.starting': 'Подготовка …',

    'interview.heading': 'Интервью SYKO',
    'think.pause': 'Компьютер размышляет о тебе …',
    'fortschritt.aria': 'Пройденные этапы жизни',
    'fortschritt.hint':
      'О чём ты уже рассказал(а). Это не список задач — если по какому-то этапу нечего вспомнить, просто скажи об этом.',
    'abschnitt.geburt': 'Рождение',
    'abschnitt.kleinkind': 'Раннее детство',
    'abschnitt.vorschule': 'Дошкольный возраст',
    'abschnitt.schule': 'Школа',
    'abschnitt.pubertaet': 'Юность',
    'abschnitt.eltern': 'Родители',
    'btn.send': 'Отправить',
    'btn.pause': 'Пауза',
    'btn.resume': 'Продолжить',
    'btn.new': 'Новая сессия',
    'btn.finishNow': 'Подготовить отчёт сейчас',
    'btn.copy': 'Копировать',
    'btn.copied': 'Скопировано!',
    'btn.notify': 'Уведомить меня',
    'btn.notified': 'Сохранено',
    'input.placeholder': 'Твой ответ...',
    'input.dictate':
      'Не обязательно печатать: используй кнопку микрофона здесь или на клавиатуре телефона — текст можно исправить перед отправкой.',
    'email.placeholder': 'you@example.com',
    'role.assistant': 'Sykobot',
    'role.user': 'Ты',
    'msg.pending': 'Sykobot пишет …',
    'msg.sendError': '[Не удалось отправить — попробуй снова]',

    'report.title': 'Интервью завершено',
    'report.intro':
      'Твоя оценка готовится. Сохрани следующую ссылку — отчёт появится по ней, как только будет готов:',
    'report.notify':
      'Необязательно: уведомить меня по e-mail, когда отчёт будет готов.',
    'report.openLink': 'Открыть отчёт',
    'rs.none': 'Скоро начнётся …',
    'rs.pending': 'Подготавливается — это займёт несколько минут.',
    'rs.ready': 'Готово! Открой ссылку, чтобы прочитать оценку.',
    'rs.failed': 'При создании произошла ошибка. Пожалуйста, свяжись с нами.',
    'report.pageTitle': 'Твой анализ характера',
    'report.notFound': 'Этот отчёт не найден или уже был удалён.',
    'report.toneLabel': 'Откровенность',
    'report.participantLabel': 'Разговор с',

    'auth.title': 'Защищённое пространство',
    'auth.subtitle':
      'Войди или создай личный аккаунт, чтобы вести беседу конфиденциально и вернуться к ней позже.',
    'auth.tabLogin': 'Вход',
    'auth.tabRegister': 'Регистрация',
    'auth.displayName': 'Отображаемое имя',
    'auth.displayNamePlaceholder': 'напр. Алекс',
    'auth.email': 'Электронная почта',
    'auth.emailPlaceholder': 'name@example.com',
    'auth.password': 'Пароль',
    'auth.passwordPlaceholder': 'Не менее 8 символов',
    'auth.submitLogin': 'Войти',
    'auth.submitRegister': 'Создать личный аккаунт',
    'auth.submitting': 'Проверка доступа …',
    'auth.privacyTitle': 'Конфиденциальность и защита сессии',
    'auth.privacyBody':
      'Сессия подписывается на сервере и хранится только в оперативной памяти. Микрофон никогда не включается автоматически.',
    'auth.guardLoading': 'Проверка сессии …',
    'auth.errorGeneric': 'Не удалось войти. Проверь введённые данные.',
    'auth.orContinueWith': 'или войди через аккаунт',
    'auth.continueGoogle': 'Продолжить с Google',
    'auth.continueLine': 'Продолжить с LINE',
    'auth.oauthConnecting': 'Подключение …',
    'auth.popupBlocked':
      'Браузер заблокировал всплывающее окно входа. Разреши всплывающие окна для этого сайта.',
    'auth.oauthNotConfigured':
      'Этот способ входа ещё не настроен на сервере.',

    'workspace.tabInterview': 'Интервью',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Приватность',
    'workspace.activeSessions': 'Твои сессии',
    'workspace.noSessions': 'Сессий пока нет.',
    'workspace.continueSession': 'Продолжить',
    'workspace.statusActive': 'Активна',
    'workspace.statusPaused': 'На паузе',
    'workspace.statusCompleted': 'Завершена',

    'dictation.start': 'Включить диктовку',
    'dictation.stop': 'Остановить диктовку',
    'dictation.idle': 'Диктовка готова',
    'dictation.listening': 'Слушаю … говори спокойно',
    'dictation.error':
      'Микрофон или распознавание недоступны — ты всегда можешь печатать вручную.',
    'dictation.denied':
      'Доступ к микрофону запрещён — разреши его в браузере или печатай текст.',
    'dictation.unsupported':
      'Прямая диктовка не поддерживается этим браузером — обычный ввод с клавиатуры доступен полностью.',
    'dictation.interimLabel': 'Распознаётся:',

    'live.title': 'Live-Talk с Sykobot',
    'live.subtitle':
      'Спокойный голосовой разговор о детстве и юности — синхронизированный с этапами жизни.',
    'live.consentTitle': 'Микрофон включается только по клику',
    'live.consentBody':
      'Микрофон полностью выключен, пока ты не нажмёшь «Начать разговор». В любой момент можно выключить звук, прервать или завершить беседу.',
    'live.state.disconnected': 'Соединение отключено',
    'live.state.ready': 'Готово',
    'live.state.listening': 'Слушает…',
    'live.state.thinking': 'Думает…',
    'live.state.speaking': 'Говорит…',
    'live.state.error': 'Соединение прервано',
    'live.btnStart': 'Начать разговор',
    'live.btnStop': 'Завершить разговор',
    'live.btnMute': 'Без звука',
    'live.btnUnmute': 'Включить микрофон',
    'live.btnInterrupt': 'Прервать',
    'live.btnSendTurn': 'Отправить ответ',
    'live.mutedNote': 'Микрофон выключен',
    'live.listeningHint':
      'Говори в своём ритме. Нажми «Отправить ответ», когда закончишь мысль.',
    'live.showTranscript': 'Показать расшифровку',
    'live.hideTranscript': 'Скрыть расшифровку',
    'live.fallbackTitle': 'Или продолжить тихо текстом',
    'live.needSessionTitle': 'Сначала настрой разговор',
    'live.needSessionBody':
      'Чтобы Sykobot знал, как к тебе обращаться и отслеживал этапы жизни, сначала укажи имя, возраст и язык.',
    'live.goToSetup': 'Настроить разговор',
    'live.switchToText': 'Перейти к текстовому интервью',
    'live.switchToVoice': 'Перейти в Live-Talk',
  },

  uk: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Як це працює',
    'nav.machine': 'Машина',
    'nav.know': 'Важливо знати',
    'nav.privacy': 'Конфіденційність',
    'nav.login': 'Увійти',
    'nav.workspace': 'Особистий простір',
    'nav.logout': 'Вийти',
    'nav.backHome': 'Огляд',
    'lang.switchAria': 'Обрати мову інтерфейсу',
    'footer.note':
      'Sykodoc · Інтерв’ю аналізу характеру · Не є медичною чи терапевтичною послугою.',

    'intro.title': 'Спробуй аналіз характеру — безкоштовно',
    'intro.meta': 'Sykodoc · Sykobot · 13 мов · Текст і Live-Talk',
    'intro.sub':
      'Розмова про твоє дитинство та юність, а наприкінці звіт, після якого ти запитаєш: звідки комп’ютер мене знає?',
    'intro.jump': 'Одразу до початку',
    'intro.ctaPrimary': 'Почати у захищеному просторі',
    'intro.ctaSecondary': 'Як це працює',

    'how.title': 'Як це працює',
    'how.1':
      'Ти розповідаєш. Бажано якомога більше про те, що, на твою думку, тебе визначає — події, труднощі, риси. Що більше ти вносиш від себе, то кращим буде звіт.',
    'how.2':
      'Говори щиро й невимушено — тут немає правильних чи неправильних відповідей.',
    'how.3':
      'Інтерв’ю завершується автоматично, коли зібрано достатньо матеріалу.',
    'how.4':
      'Далі готується твоя оцінка (це займає кілька хвилин) — доступна за особистим посиланням наприкінці, за бажанням із повідомленням на e-mail.',

    'machine.title': 'Ти спілкуєшся з машиною',
    'machine.1':
      'Інтерв’ю повністю веде машина. Найкращі результати будуть, якщо не олюднювати її — це не співрозмовник, який тебе розуміє, а збирач.',
    'machine.2':
      'Інтерв’юер не має доступу до алгоритму оцінювання. Він не знає, що буде з твоїми відповідями, і нічого не може про це сказати.',
    'machine.3':
      'Тому не чекай на правильне запитання. Розповідай сам(а) про те, що вважаєш важливим.',

    'daten.title': 'Що відбувається з твоєю розмовою',
    'daten.1':
      'За замовчуванням: ми видаляємо розмову, щойно готовий звіт дійде до тебе. Поки інтерв’ю триває, усе зберігається — можна продовжити іншого дня. Наразі людина переглядає кожен звіт перед надсиланням; запис зберігається до цього моменту, а потім повністю видаляється. Залишається твій звіт — він цитує тебе, у цьому його сенс — та доступ за посиланням.',
    'daten.consent':
      'Я хочу допомогти: ви можете зберігати мою розмову довше. Я відкритий(а) до уточнень і повідомлю, якщо в оцінці щось не так, щоб ви могли покращити алгоритм.',
    'daten.consentCaption': 'Необов’язково (обирається на старті)',

    'know.title': 'Важливо знати',
    'know.1':
      'Це нічого медичного. Жодної терапії, лікування, психоаналізу чи діагнозу. Створено для здорових, допитливих людей, які хочуть дізнатися щось про себе.',
    'know.2':
      'Якщо у тебе є особисті проблеми, що впливають на здоров’я чи самопочуття, звернися по кваліфіковану допомогу. Цей інструмент для цього не призначений.',
    'know.3':
      'Цілком можливо, що все у звіті помилкове. Алгоритм прагматичний і ненауковий — створений сумлінно, але не доведений.',
    'know.4':
      'Звіт навмисно провокаційний і зухвалий. Він створений для розваги. Навіть якщо він зовсім не влучить, твій власний протест скаже дещо про тебе — найцікавіші ті місця, які дратують.',
    'know.5':
      'Анонімно: зберігається лише токен доступу та ім’я, вказане нижче. Необов’язковий e-mail використовується виключно для одного сповіщення.',

    'form.title': 'Починаймо',
    'form.subtitle':
      'Налаштуй конфіденційну розмову із Sykobot — письмово з голосовим диктуванням або у спокійному Live-Talk.',
    'field.name': 'Як я можу до тебе звертатися?',
    'name.placeholder': 'Ім’я або псевдонім',
    'name.hint':
      'Наступного разу введи точно те саме ім’я — розмова продовжиться з місця зупинки.',
    'name.missing': 'Будь ласка, вкажи ім’я.',
    'field.age': 'Приблизний вік',
    'age.placeholder': 'напр. 34',
    'age.missing': 'Вкажи приблизний вік (від 10 до 120).',
    'field.gender': 'Стать',
    'gender.placeholder': 'як ти сам(а) кажеш (необов’язково)',
    'field.language': 'Мова розмови',
    'field.konfrontation': 'Наскільки відвертою може бути оцінка?',
    'konf.sanft': 'М’яка',
    'konf.mittel': 'Середня',
    'konf.hart': 'Без прикрас',
    'btn.start': 'Почати нове інтерв’ю',
    'btn.startVoice': 'Почати в Live-Talk',
    'btn.starting': 'Підготовка …',

    'interview.heading': 'Інтерв’ю SYKO',
    'think.pause': 'Комп’ютер розмірковує про тебе …',
    'fortschritt.aria': 'Охоплені етапи життя',
    'fortschritt.hint':
      'Про що ти вже розповів(ла). Це не список завдань — якщо про якийсь етап нічого не спадає на думку, просто скажи про це.',
    'abschnitt.geburt': 'Народження',
    'abschnitt.kleinkind': 'Раннє дитинство',
    'abschnitt.vorschule': 'Дошкільний вік',
    'abschnitt.schule': 'Школа',
    'abschnitt.pubertaet': 'Підлітковий вік',
    'abschnitt.eltern': 'Батьки',
    'btn.send': 'Надіслати',
    'btn.pause': 'Пауза',
    'btn.resume': 'Продовжити',
    'btn.new': 'Нова сесія',
    'btn.finishNow': 'Підготувати звіт зараз',
    'btn.copy': 'Копіювати',
    'btn.copied': 'Скопійовано!',
    'btn.notify': 'Повідомити мене',
    'btn.notified': 'Збережено',
    'input.placeholder': 'Твоя відповідь...',
    'input.dictate':
      'Не обов’язково друкувати: скористайся кнопкою мікрофона тут або на клавіатурі телефону — текст можна виправити перед надсиланням.',
    'email.placeholder': 'you@example.com',
    'role.assistant': 'Sykobot',
    'role.user': 'Ти',
    'msg.pending': 'Sykobot пише …',
    'msg.sendError': '[Не вдалося надіслати — спробуй ще раз]',

    'report.title': 'Інтерв’ю завершено',
    'report.intro':
      'Твоя оцінка готується. Збережи це посилання — звіт буде доступний там, щойно буде готовий:',
    'report.notify':
      'Необов’язково: повідомити мене на e-mail, щойно звіт буде готовий.',
    'report.openLink': 'Відкрити звіт',
    'rs.none': 'Незабаром розпочнеться …',
    'rs.pending': 'Створюється — це займе кілька хвилин.',
    'rs.ready': 'Готово! Відкрий посилання, щоб прочитати оцінку.',
    'rs.failed': 'Під час створення сталася помилка. Зв’яжися з нами.',
    'report.pageTitle': 'Твій аналіз характеру',
    'report.notFound': 'Цей звіт не знайдено або вже видалено.',
    'report.toneLabel': 'Відвертість',
    'report.participantLabel': 'Розмова з',

    'auth.title': 'Захищений простір',
    'auth.subtitle':
      'Увійди або створи приватний акаунт, щоб вести розмову конфіденційно та повернутися пізніше.',
    'auth.tabLogin': 'Увійти',
    'auth.tabRegister': 'Створити акаунт',
    'auth.displayName': 'Ім’я профілю',
    'auth.displayNamePlaceholder': 'напр. Алекс',
    'auth.email': 'Електронна пошта',
    'auth.emailPlaceholder': 'name@example.com',
    'auth.password': 'Пароль',
    'auth.passwordPlaceholder': 'Щонайменше 8 символів',
    'auth.submitLogin': 'Увійти',
    'auth.submitRegister': 'Створити приватний акаунт',
    'auth.submitting': 'Перевірка доступу …',
    'auth.privacyTitle': 'Конфіденційність і захист сесії',
    'auth.privacyBody':
      'Сесія підписується на сервері та зберігається лише в пам’яті. Мікрофон ніколи не вмикається автоматично.',
    'auth.guardLoading': 'Перевірка сесії …',
    'auth.errorGeneric': 'Не вдалося увійти. Перевір введені дані.',
    'auth.orContinueWith': 'або продовжуй через акаунт',
    'auth.continueGoogle': 'Продовжити з Google',
    'auth.continueLine': 'Продовжити з LINE',
    'auth.oauthConnecting': 'Підключення …',
    'auth.popupBlocked':
      'Браузер заблокував вікно входу. Дозволь спливні вікна для цього сайту.',
    'auth.oauthNotConfigured':
      'Цей спосіб входу ще не налаштовано на сервері.',

    'workspace.tabInterview': 'Інтерв’ю',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Приватність',
    'workspace.activeSessions': 'Твої сесії',
    'workspace.noSessions': 'Ще немає розпочатих сесій.',
    'workspace.continueSession': 'Продовжити',
    'workspace.statusActive': 'Активна',
    'workspace.statusPaused': 'На паузі',
    'workspace.statusCompleted': 'Завершена',

    'dictation.start': 'Почати диктування',
    'dictation.stop': 'Зупинити диктування',
    'dictation.idle': 'Диктування готове',
    'dictation.listening': 'Слухаю … говори спокійно',
    'dictation.error':
      'Мікрофон або розпізнавання недоступні — завжди можна друкувати вручну.',
    'dictation.denied':
      'Доступ до мікрофона заборонено — дозволь у браузері або друкуй текст.',
    'dictation.unsupported':
      'Пряме диктування не підтримується цим браузером — звичайний ввід із клавіатури доступний.',
    'dictation.interimLabel': 'Розпізнається:',

    'live.title': 'Live-Talk із Sykobot',
    'live.subtitle':
      'Спокійна голосова розмова про дитинство та юність — синхронізована з етапами життя.',
    'live.consentTitle': 'Мікрофон лише після явного натискання',
    'live.consentBody':
      'Мікрофон повністю вимкнений, доки ти не натиснеш «Почати розмову». У будь-який момент можна вимкнути звук, перервати або завершити.',
    'live.state.disconnected': 'З’єднання вимкнено',
    'live.state.ready': 'Готово',
    'live.state.listening': 'Слухає…',
    'live.state.thinking': 'Думає…',
    'live.state.speaking': 'Говорить…',
    'live.state.error': 'З’єднання перервано',
    'live.btnStart': 'Почати розмову',
    'live.btnStop': 'Завершити розмову',
    'live.btnMute': 'Вимкнути звук',
    'live.btnUnmute': 'Увімкнути мікрофон',
    'live.btnInterrupt': 'Перервати',
    'live.btnSendTurn': 'Надіслати відповідь',
    'live.mutedNote': 'Мікрофон вимкнено',
    'live.listeningHint':
      'Говори у своєму темпі. Натисни «Надіслати відповідь», коли завершиш думку.',
    'live.showTranscript': 'Показати транскрипт',
    'live.hideTranscript': 'Сховати транскрипт',
    'live.fallbackTitle': 'Або продовжити тихо текстом',
    'live.needSessionTitle': 'Спочатку налаштуй розмову',
    'live.needSessionBody':
      'Щоб Sykobot знав, як звертатися до тебе і відстежував етапи життя, спершу вкажи ім’я, вік і мову.',
    'live.goToSetup': 'Налаштувати розмову',
    'live.switchToText': 'Перейти до текстового інтерв’ю',
    'live.switchToVoice': 'Перейти в Live-Talk',
  },

  tr: {
    'brand.name': 'Sykodoc',
    'nav.how': 'Nasıl çalışır',
    'nav.machine': 'Makine',
    'nav.know': 'Başlamadan önce',
    'nav.privacy': 'Gizlilik',
    'nav.login': 'Giriş yap',
    'nav.workspace': 'Özel alan',
    'nav.logout': 'Çıkış yap',
    'nav.backHome': 'Genel bakış',
    'lang.switchAria': 'Arayüz dilini seç',
    'footer.note':
      'Sykodoc · Karakter analizi görüşmesi · Tıbbi veya terapötik bir hizmet değildir.',

    'intro.title': 'Karakter analizini dene — ücretsiz',
    'intro.meta': 'Sykodoc · Sykobot · 13 dil · Metin & Live-Talk',
    'intro.sub':
      'Çocukluğun ve gençliğin üzerine bir sohbet ve sonunda kendine şunu sorduran bir rapor: bu bilgisayar beni nereden tanıyor?',
    'intro.jump': 'Doğrudan başlangıca git',
    'intro.ctaPrimary': 'Korumalı alanda başla',
    'intro.ctaSecondary': 'Nasıl çalışır',

    'how.title': 'Nasıl çalışır',
    'how.1':
      'Sen anlatırsın. Seni sen yapan şeylerden olabildiğince fazlasını — deneyimler, zorluklar, özellikler. Kendinden ne kadar çok şey katarsan rapor o kadar iyi olur.',
    'how.2': 'İçten ve rahat anlat — doğru ya da yanlış yok.',
    'how.3': 'Yeterli materyal biriktiğinde görüşme kendiliğinden biter.',
    'how.4':
      'Ardından değerlendirmen hazırlanır (birkaç dakika sürer) — sonunda aldığın kişisel bağlantıdan ulaşabilir, istersen e-posta bildirimi alabilirsin.',

    'machine.title': 'Bir makineyle konuşuyorsun',
    'machine.1':
      'Görüşmeyi tamamen bir makine yürütür. Onu insanlaştırmazsan en iyi sonucu alırsın — seni anlayan bir muhatap değil, bir toplayıcıdır.',
    'machine.2':
      'Görüşmeci değerlendirme algoritmasına erişemez. Cevaplarından ne çıkacağını bilmez ve bununla ilgili bir şey söyleyemez.',
    'machine.3':
      'Bu yüzden doğru sorunun gelmesini bekleme. Önemli gördüğün her şeyi kendiliğinden getir.',

    'daten.title': 'Sohbetine ne oluyor',
    'daten.1':
      'Varsayılan: Hazır raporun sana ulaştığında sohbeti siliyoruz. Görüşme sürerken her şey saklanır — başka bir gün devam edebilirsin. Şu anda her rapor gönderilmeden önce bir insan tarafından gözden geçirilir; kayıt o zamana kadar saklanır ve ardından tamamen silinir. Geriye sadece raporun — seni alıntılar, amacı budur — ve bağlantın kalır.',
    'daten.consent':
      'Yardımcı olmak istiyorum: Sohbetimi daha uzun süre saklayabilirsiniz. Ek sorular için ulaşılabilirim ve değerlendirmede bir sorun olursa algoritmayı geliştirmeniz için geri bildirim veririm.',
    'daten.consentCaption': 'İsteğe bağlı (başlangıçta seçilebilir)',

    'know.title': 'Bilmen gerekenler',
    'know.1':
      'Bu tıbbi bir şey değildir. Terapi, tedavi, psikanaliz veya teşhis değildir. Kendini tanımak isteyen sağlıklı ve meraklı insanlar için tasarlanmıştır.',
    'know.2':
      'Sağlığını veya iyilik halini etkileyen kişisel sorunların varsa lütfen uzman desteği al. Bu araç bunun için yapılmamıştır.',
    'know.3':
      'Rapordaki her şeyin yanlış olması gayet mümkündür. Algoritma pragmatik ve bilimsel değildir — iyi niyetle oluşturulmuş ama kanıtlanmamıştır.',
    'know.4':
      'Rapor kasıtlı olarak kışkırtıcı ve cüretkârdır. Eğlence amaçlıdır. Tamamen yanılıyor olsa bile kendi itirazın sana kendin hakkında bir şey söyler — seni sinirlendiren yerler ilginç olanlardır.',
    'know.5':
      'Anonim: Sadece bir erişim belirteci ve aşağıda girdiğin isim saklanır. İsteğe bağlı e-posta yalnızca tek seferlik bildirim için kullanılır.',

    'form.title': 'Başlayalım',
    'form.subtitle':
      'Sykobot ile gizli görüşmeni ayarla — sesle dikte destekli yazılı görüşme ya da sakin Live-Talk.',
    'field.name': 'Sana nasıl hitap edeyim?',
    'name.placeholder': 'Ad veya takma ad',
    'name.hint':
      'Bir sonraki girişte tam olarak aynı adı gir — sohbet kaldığı yerden devam eder.',
    'name.missing': 'Lütfen bir isim gir.',
    'field.age': 'Yaklaşık yaş',
    'age.placeholder': 'örn. 34',
    'age.missing': 'Lütfen yaklaşık yaşını gir (10 ile 120 arası).',
    'field.gender': 'Cinsiyet',
    'gender.placeholder': 'kendi ifade ettiğin gibi (isteğe bağlı)',
    'field.language': 'Görüşme dili',
    'field.konfrontation': 'Değerlendirme ne kadar dürüst olsun?',
    'konf.sanft': 'Yumuşak',
    'konf.mittel': 'Orta',
    'konf.hart': 'Acımasızca dürüst',
    'btn.start': 'Yeni görüşme başlat',
    'btn.startVoice': 'Live-Talk ile başlat',
    'btn.starting': 'Hazırlanıyor …',

    'interview.heading': 'SYKO Görüşmesi',
    'think.pause': 'Bilgisayar senin hakkında düşünüyor …',
    'fortschritt.aria': 'Anlatılan yaşam dönemleri',
    'fortschritt.hint':
      'Şimdiye kadar nelerden bahsettiğin. Bu bir görev listesi değil — bir dönem hakkında aklına bir şey gelmiyorsa söylemen yeterli.',
    'abschnitt.geburt': 'Doğum',
    'abschnitt.kleinkind': 'İlk çocukluk',
    'abschnitt.vorschule': 'Okul öncesi',
    'abschnitt.schule': 'Okul',
    'abschnitt.pubertaet': 'Ergenlik',
    'abschnitt.eltern': 'Ebeveynler',
    'btn.send': 'Gönder',
    'btn.pause': 'Duraklat',
    'btn.resume': 'Devam et',
    'btn.new': 'Yeni oturum',
    'btn.finishNow': 'Raporu şimdi hazırla',
    'btn.copy': 'Kopyala',
    'btn.copied': 'Kopyalandı!',
    'btn.notify': 'Beni bilgilendir',
    'btn.notified': 'Kaydedildi',
    'input.placeholder': 'Cevabın...',
    'input.dictate':
      'Yazmak zorunda değilsin: Buradaki veya telefon klavyendeki mikrofonu kullan — göndermeden önce metni düzeltebilirsin.',
    'email.placeholder': 'sen@ornek.com',
    'role.assistant': 'Sykobot',
    'role.user': 'Sen',
    'msg.pending': 'Sykobot yazıyor …',
    'msg.sendError': '[Gönderilemedi — lütfen tekrar dene]',

    'report.title': 'Görüşme tamamlandı',
    'report.intro':
      'Değerlendirmen hazırlanıyor. Aşağıdaki bağlantıyı kaydet — rapor hazır olduğunda oradan okuyabilirsin:',
    'report.notify':
      'İsteğe bağlı: Rapor hazır olduğunda beni e-posta ile bilgilendir.',
    'report.openLink': 'Raporu aç',
    'rs.none': 'Birazdan başlıyor …',
    'rs.pending': 'Hazırlanıyor — bu birkaç dakika sürer.',
    'rs.ready': 'Hazır! Değerlendirmeyi okumak için bağlantını aç.',
    'rs.failed': 'Oluşturulurken bir sorun çıktı. Lütfen bizimle iletişime geç.',
    'report.pageTitle': 'Karakter analizin',
    'report.notFound': 'Bu rapor bulunamadı veya silinmiş.',
    'report.toneLabel': 'Dürüstlük',
    'report.participantLabel': 'Görüşme',

    'auth.title': 'Korumalı alan',
    'auth.subtitle':
      'Görüşmeni gizli tutmak ve daha sonra devam edebilmek için giriş yap veya özel hesap oluştur.',
    'auth.tabLogin': 'Giriş yap',
    'auth.tabRegister': 'Hesap oluştur',
    'auth.displayName': 'Görünen ad',
    'auth.displayNamePlaceholder': 'örn. Alex',
    'auth.email': 'E-posta adresi',
    'auth.emailPlaceholder': 'ad@ornek.com',
    'auth.password': 'Şifre',
    'auth.passwordPlaceholder': 'En az 8 karakter',
    'auth.submitLogin': 'Giriş yap',
    'auth.submitRegister': 'Özel hesap oluştur',
    'auth.submitting': 'Erişim doğrulanıyor …',
    'auth.privacyTitle': 'Gizlilik ve oturum koruması',
    'auth.privacyBody':
      'Oturumun sunucuda imzalanır ve yalnızca bellekte tutulur. Mikrofon hiçbir zaman otomatik başlamaz.',
    'auth.guardLoading': 'Oturum kontrol ediliyor …',
    'auth.errorGeneric': 'Giriş başarısız. Lütfen bilgilerini kontrol et.',
    'auth.orContinueWith': 'veya hesapla devam et',
    'auth.continueGoogle': 'Google ile devam et',
    'auth.continueLine': 'LINE ile devam et',
    'auth.oauthConnecting': 'Bağlanıyor …',
    'auth.popupBlocked':
      'Giriş penceresi tarayıcı tarafından engellendi. Lütfen bu site için açılır pencerelere izin ver.',
    'auth.oauthNotConfigured':
      'Bu giriş sağlayıcısı henüz sunucuda yapılandırılmadı.',

    'workspace.tabInterview': 'Görüşme',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'Gizlilik',
    'workspace.activeSessions': 'Oturumların',
    'workspace.noSessions': 'Henüz başlatılmış oturum yok.',
    'workspace.continueSession': 'Devam et',
    'workspace.statusActive': 'Aktif',
    'workspace.statusPaused': 'Duraklatıldı',
    'workspace.statusCompleted': 'Tamamlandı',

    'dictation.start': 'Sesli yazmayı başlat',
    'dictation.stop': 'Sesli yazmayı durdur',
    'dictation.idle': 'Sesli giriş hazır',
    'dictation.listening': 'Dinliyor … sakince konuş',
    'dictation.error':
      'Mikrofon veya konuşma tanıma kullanılamıyor — normal yazmaya devam edebilirsin.',
    'dictation.denied':
      'Mikrofon izni reddedildi — tarayıcıdan izin ver veya yazmaya devam et.',
    'dictation.unsupported':
      'Bu tarayıcıda doğrudan dikte desteklenmiyor — klavyeyle yazma her zaman kullanılabilir.',
    'dictation.interimLabel': 'Algılanıyor:',

    'live.title': 'Sykobot ile Live-Talk',
    'live.subtitle':
      'Çocukluğun ve gençliğin üzerine sakin bir sesli sohbet — yaşam dönemlerinle eşzamanlı.',
    'live.consentTitle': 'Mikrofon yalnızca açık tıklamayla açılır',
    'live.consentBody':
      '«Sohbeti başlat» düğmesine tıklayana kadar mikrofon tamamen kapalı kalır. İstediğin an sessize alabilir, sözü kesebilir veya bitirebilirsin.',
    'live.state.disconnected': 'Bağlantı kesildi',
    'live.state.ready': 'Hazır',
    'live.state.listening': 'Dinliyor…',
    'live.state.thinking': 'Düşünüyor…',
    'live.state.speaking': 'Konuşuyor…',
    'live.state.error': 'Bağlantı kesildi',
    'live.btnStart': 'Sohbeti başlat',
    'live.btnStop': 'Sohbeti bitir',
    'live.btnMute': 'Sessize al',
    'live.btnUnmute': 'Mikrofonu aç',
    'live.btnInterrupt': 'Sözünü kes',
    'live.btnSendTurn': 'Konuşmayı gönder',
    'live.mutedNote': 'Mikrofon sessizde',
    'live.listeningHint':
      'Kendi hızında konuş. Düşünceni bitirdiğinde «Konuşmayı gönder» düğmesine bas.',
    'live.showTranscript': 'Dökümü göster',
    'live.hideTranscript': 'Dökümü gizle',
    'live.fallbackTitle': 'Veya sessizce yazarak devam et',
    'live.needSessionTitle': 'Önce bir görüşme ayarla',
    'live.needSessionBody':
      'Sykobot’un sana nasıl hitap edeceğini bilmesi için önce adını, yaşını ve dilini seç.',
    'live.goToSetup': 'Görüşmeyi ayarla',
    'live.switchToText': 'Yazılı görüşmeye geç',
    'live.switchToVoice': 'Live-Talk’a geç',
  },

  th: {
    'brand.name': 'Sykodoc',
    'nav.how': 'วิธีการทำงาน',
    'nav.machine': 'ระบบอัตโนมัติ',
    'nav.know': 'ข้อควรรู้',
    'nav.privacy': 'ความเป็นส่วนตัว',
    'nav.login': 'เข้าสู่ระบบ',
    'nav.workspace': 'พื้นที่ส่วนตัว',
    'nav.logout': 'ออกจากระบบ',
    'nav.backHome': 'หน้าหลัก',
    'lang.switchAria': 'เลือกภาษาของหน้าจอ',
    'footer.note':
      'Sykodoc · บทสัมภาษณ์วิเคราะห์บุคลิกภาพ · ไม่ใช่บริการทางการแพทย์หรือการบำบัด',

    'intro.title': 'ทดลองวิเคราะห์บุคลิกภาพ — ฟรี',
    'intro.meta': 'Sykodoc · Sykobot · 14 ภาษา · ข้อความและ Live-Talk',
    'intro.sub':
      'บทสนทนาเกี่ยวกับวัยเด็กและวัยรุ่นของคุณ พร้อมรายงานตอนท้ายที่จะทำให้คุณสงสัยว่า: คอมพิวเตอร์รู้จักฉันดีขนาดนี้ได้อย่างไร?',
    'intro.jump': 'ไปที่จุดเริ่มต้นทันที',
    'intro.ctaPrimary': 'เริ่มบทสัมภาษณ์ในพื้นที่ปลอดภัย',
    'intro.ctaSecondary': 'วิธีการทำงาน',

    'how.title': 'วิธีการทำงาน',
    'how.1':
      'คุณเป็นฝ่ายเล่า เล่าให้มากที่สุดเท่าที่ทำได้เกี่ยวกับสิ่งที่คุณคิดว่าบ่งบอกความเป็นตัวคุณ — ประสบการณ์ ปัญหา และลักษณะนิสัย ยิ่งคุณแบ่งปันด้วยตัวเองมากเท่าไร รายงานก็ยิ่งดีขึ้นเท่านั้น',
    'how.2': 'เล่าอย่างตรงไปตรงมาและสบายใจ — ไม่มีคำตอบที่ถูกหรือผิด',
    'how.3': 'บทสัมภาษณ์จะจบลงโดยอัตโนมัติเมื่อรวบรวมข้อมูลได้เพียงพอแล้ว',
    'how.4':
      'หลังจากนั้นระบบจะจัดทำผลการประเมิน (ใช้เวลาไม่กี่นาที) — เปิดอ่านได้ผ่านลิงก์ส่วนตัวที่ได้รับตอนท้าย และเลือกให้แจ้งเตือนทางอีเมลได้',

    'machine.title': 'คุณกำลังคุยกับเครื่องจักร',
    'machine.1':
      'บทสัมภาษณ์ทั้งหมดดำเนินการโดยเครื่องจักร คุณจะได้ผลลัพธ์ดีที่สุดหากไม่มองว่ามันเป็นมนุษย์ — มันไม่ใช่คู่สนทนาที่เข้าใจคุณ แต่เป็นผู้รวบรวมข้อมูล',
    'machine.2':
      'ผู้สัมภาษณ์ไม่สามารถเข้าถึงอัลกอริทึมการประเมินได้ มันไม่รู้ว่าคำตอบของคุณจะถูกนำไปวิเคราะห์อย่างไรและไม่สามารถบอกอะไรคุณได้',
    'machine.3':
      'ดังนั้นอย่ารอให้คำถามที่ใช่มาถึง เล่าสิ่งที่คุณเห็นว่าสำคัญออกมาด้วยตัวเองได้เลย',

    'daten.title': 'เกิดอะไรขึ้นกับบทสนทนาของคุณ',
    'daten.1':
      'ค่าเริ่มต้น: เราจะลบบทสนทนาทันทีเมื่อรายงานฉบับสมบูรณ์ส่งถึงคุณ ระหว่างที่บทสัมภาษณ์ยังไม่จบ ข้อมูลทั้งหมดจะถูกเก็บไว้เพื่อให้คุณกลับมาเล่าต่อในวันอื่นได้ ปัจจุบันจะมีผู้ตรวจสอบรายงานทุกฉบับก่อนส่ง บันทึกการสนทนาจึงเก็บไว้จนถึงเวลานั้นแล้วลบออกทั้งหมด สิ่งที่คงอยู่คือรายงานของคุณซึ่งอ้างอิงคำพูดของคุณ และคุณเปิดดูผ่านลิงก์ส่วนตัวได้เสมอ',
    'daten.consent':
      'ฉันยินดีช่วยเหลือ: คุณสามารถเก็บบทสนทนาของฉันไว้นานขึ้นได้ ฉันยินดีตอบคำถามเพิ่มเติมและจะแจ้งให้ทราบหากมีจุดใดในรายงานไม่ตรง เพื่อช่วยปรับปรุงอัลกอริทึม',
    'daten.consentCaption': 'ตัวเลือกเสริม (เลือกได้ในหน้าเริ่มสัมภาษณ์)',

    'know.title': 'สิ่งสำคัญที่ควรรู้',
    'know.1':
      'นี่ไม่ใช่บริการทางการแพทย์ ไม่ใช่การบำบัด ไม่ใช่การรักษา ไม่ใช่จิตวิเคราะห์ และไม่ใช่การวินิจฉัยโรค ออกแบบมาสำหรับผู้ที่มีสุขภาพดีและอยากเรียนรู้เกี่ยวกับตนเอง',
    'know.2':
      'หากคุณมีปัญหาส่วนตัวที่กระทบต่อสุขภาพหรือความเป็นอยู่ โปรดขอความช่วยเหลือจากผู้เชี่ยวชาญ เครื่องมือนี้ไม่ได้สร้างมาเพื่อการนั้น',
    'know.3':
      'มีความเป็นไปได้สูงที่ทุกอย่างในรายงานอาจผิดพลาด อัลกอริทึมนี้เป็นแบบปฏิบัติและไม่ใช่วิทยาศาสตร์ — สร้างขึ้นอย่างตั้งใจแต่ไม่ได้ผ่านการพิสูจน์',
    'know.4':
      'รายงานนี้ตั้งใจเขียนให้ท้าทายและตรงไปตรงมาเพื่อความบันเทิง แม้ว่ามันจะเดาผิดทั้งหมด แต่ความรู้สึกต่อต้านของคุณเองจะบอกบางอย่างเกี่ยวกับตัวคุณ — จุดที่ทำให้คุณหงุดหงิดมักเป็นจุดที่น่าสนใจที่สุด',
    'know.5':
      'นิรนาม: ระบบเก็บเพียงโทเค็นการเข้าถึงและชื่อที่คุณกรอกด้านล่าง อีเมลเสริมจะใช้เพื่อส่งการแจ้งเตือนเพียงครั้งเดียวเท่านั้น',

    'form.title': 'เริ่มกันเลย',
    'form.subtitle':
      'ตั้งค่าการสนทนาส่วนตัวกับ Sykobot — เลือกพิมพ์พร้อมการป้อนด้วยเสียง หรือคุยเสียงอย่างสงบในโหมด Live-Talk',
    'field.name': 'ให้ฉันเรียกคุณว่าอะไรดี?',
    'name.placeholder': 'ชื่อจริงหรือชื่อเล่น',
    'name.hint':
      'หากกลับมาอีกครั้ง ให้กรอกชื่อเดิมทุกตัวอักษร — บทสนทนาจะดำเนินต่อจากจุดที่ค้างไว้',
    'name.missing': 'กรุณากรอกชื่อ',
    'field.age': 'อายุโดยประมาณ',
    'age.placeholder': 'เช่น 34',
    'age.missing': 'กรุณาระบุอายุโดยประมาณ (ระหว่าง 10 ถึง 120 ปี)',
    'field.gender': 'เพศ',
    'gender.placeholder': 'ตามที่คุณระบุเอง (ไม่บังคับ)',
    'field.language': 'ภาษาที่ใช้สนทนา',
    'field.konfrontation': 'ต้องการให้รายงานตรงไปตรงมาแค่ไหน?',
    'konf.sanft': 'อ่อนโยน',
    'konf.mittel': 'ปานกลาง',
    'konf.hart': 'ตรงไปตรงมาไม่ไว้หน้า',
    'btn.start': 'เริ่มบทสัมภาษณ์ใหม่',
    'btn.startVoice': 'เริ่มด้วย Live-Talk',
    'btn.starting': 'กำลังเตรียมความพร้อม …',

    'interview.heading': 'บทสัมภาษณ์ SYKO',
    'think.pause': 'คอมพิวเตอร์กำลังคิดเกี่ยวกับคุณ …',
    'fortschritt.aria': 'ช่วงชีวิตที่ได้เล่าแล้ว',
    'fortschritt.hint':
      'หัวข้อที่คุณเล่าไปแล้ว นี่ไม่ใช่รายการที่ต้องทำให้ครบ — หากนึกไม่ออกเกี่ยวกับช่วงใด เพียงบอกมาได้เลยก็จะถือว่าผ่านแล้ว',
    'abschnitt.geburt': 'การเกิด',
    'abschnitt.kleinkind': 'วัยทารกและเตาะแตะ',
    'abschnitt.vorschule': 'วัยก่อนเรียน',
    'abschnitt.schule': 'วัยเรียน',
    'abschnitt.pubertaet': 'วัยรุ่น',
    'abschnitt.eltern': 'พ่อแม่และครอบครัว',
    'btn.send': 'ส่ง',
    'btn.pause': 'พักไว้ก่อน',
    'btn.resume': 'ทำต่อ',
    'btn.new': 'เซสชันใหม่',
    'btn.finishNow': 'สร้างรายงานเลย',
    'btn.copy': 'คัดลอก',
    'btn.copied': 'คัดลอกแล้ว!',
    'btn.notify': 'แจ้งเตือนฉัน',
    'btn.notified': 'บันทึกแล้ว',
    'input.placeholder': 'พิมพ์หรือพูดคำตอบของคุณ...',
    'input.dictate':
      'ไม่ต้องพิมพ์ก็ได้: กดปุ่มไมโครโฟนตรงช่องนี้หรือบนแป้นพิมพ์มือถือเพื่อพูดเป็นข้อความภาษาไทย — คุณแก้ไขข้อความก่อนส่งได้เสมอ',
    'email.placeholder': 'you@example.com',
    'role.assistant': 'Sykobot',
    'role.user': 'คุณ',
    'msg.pending': 'Sykobot กำลังเขียน …',
    'msg.sendError': '[ส่งไม่สำเร็จ — กรุณาลองใหม่อีกครั้ง]',

    'report.title': 'บทสัมภาษณ์เสร็จสมบูรณ์',
    'report.intro':
      'กำลังจัดเตรียมผลการประเมินของคุณ กรุณาบันทึกลิงก์ด้านล่างไว้ — รายงานจะเปิดอ่านได้ที่นี่เมื่อพร้อม:',
    'report.notify':
      'ไม่บังคับ: แจ้งเตือนฉันทางอีเมลทันทีที่รายงานพร้อม',
    'report.openLink': 'เปิดอ่านรายงาน',
    'rs.none': 'กำลังจะเริ่ม …',
    'rs.pending': 'กำลังจัดทำรายงาน — ใช้เวลาไม่กี่นาที',
    'rs.ready': 'พร้อมแล้ว! เปิดลิงก์ของคุณเพื่ออ่านผลการประเมิน',
    'rs.failed': 'เกิดข้อผิดพลาดระหว่างจัดทำรายงาน กรุณาติดต่อเรา',
    'report.pageTitle': 'รายงานวิเคราะห์บุคลิกภาพของคุณ',
    'report.notFound': 'ไม่พบรายงานนี้หรือรายงานถูกลบออกแล้ว',
    'report.toneLabel': 'ระดับความตรงไปตรงมา',
    'report.participantLabel': 'บทสนทนากับ',

    'auth.title': 'พื้นที่ปลอดภัย',
    'auth.subtitle':
      'เข้าสู่ระบบหรือสร้างบัญชีส่วนตัวเพื่อสนทนาอย่างเป็นความลับและกลับมาทำต่อได้ภายหลัง',
    'auth.tabLogin': 'เข้าสู่ระบบ',
    'auth.tabRegister': 'สร้างบัญชี',
    'auth.displayName': 'ชื่อที่แสดง',
    'auth.displayNamePlaceholder': 'เช่น อเล็กซ์',
    'auth.email': 'อีเมล',
    'auth.emailPlaceholder': 'name@example.com',
    'auth.password': 'รหัสผ่าน',
    'auth.passwordPlaceholder': 'อย่างน้อย 8 ตัวอักษร',
    'auth.submitLogin': 'เข้าสู่ระบบ',
    'auth.submitRegister': 'สร้างบัญชีส่วนตัว',
    'auth.submitting': 'กำลังตรวจสอบสิทธิ์ …',
    'auth.privacyTitle': 'ความลับและการป้องกันเซสชัน',
    'auth.privacyBody':
      'เซสชันของคุณลงนามบนเซิร์ฟเวอร์และเก็บไว้ในหน่วยความจำเท่านั้น ไมโครโฟนจะไม่เปิดทำงานเองโดยอัตโนมัติ',
    'auth.guardLoading': 'กำลังตรวจสอบเซสชัน …',
    'auth.errorGeneric': 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบข้อมูล',
    'auth.orContinueWith': 'หรือเข้าสู่ระบบด้วยบัญชี',
    'auth.continueGoogle': 'ดำเนินการต่อด้วย Google',
    'auth.continueLine': 'ดำเนินการต่อด้วย LINE',
    'auth.oauthConnecting': 'กำลังเชื่อมต่อ …',
    'auth.popupBlocked':
      'เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ กรุณาอนุญาตป๊อปอัปสำหรับเว็บไซต์นี้',
    'auth.oauthNotConfigured':
      'ผู้ให้บริการเข้าสู่ระบบนี้ยังไม่ได้ตั้งค่าบนเซิร์ฟเวอร์',

    'workspace.tabInterview': 'สัมภาษณ์',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'ความเป็นส่วนตัว',
    'workspace.activeSessions': 'เซสชันของคุณ',
    'workspace.noSessions': 'ยังไม่มีเซสชันที่เริ่มไว้',
    'workspace.continueSession': 'ทำต่อ',
    'workspace.statusActive': 'กำลังดำเนินการ',
    'workspace.statusPaused': 'พักไว้',
    'workspace.statusCompleted': 'เสร็จสิ้น',

    'dictation.start': 'พูดเป็นข้อความ',
    'dictation.stop': 'หยุดรับเสียง',
    'dictation.idle': 'พร้อมรับเสียงภาษาไทย',
    'dictation.listening': 'กำลังฟัง … พูดได้อย่างสบายใจ',
    'dictation.error':
      'ไม่สามารถใช้ไมโครโฟนหรือระบบแปลงเสียงได้ — คุณยังพิมพ์ได้ตามปกติเสมอ',
    'dictation.denied':
      'ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน — กรุณาอนุญาตในเบราว์เซอร์หรือพิมพ์แทน',
    'dictation.unsupported':
      'เบราว์เซอร์นี้ไม่รองรับการพิมพ์ด้วยเสียงโดยตรง — คุณยังพิมพ์ข้อความได้ตามปกติ',
    'dictation.interimLabel': 'กำลังแปลงเสียง:',

    'live.title': 'Live-Talk กับ Sykobot',
    'live.subtitle':
      'การสนทนาด้วยเสียงอย่างสงบเกี่ยวกับวัยเด็กและวัยรุ่นของคุณ — เชื่อมโยงกับช่วงชีวิตทั้ง 6 โดยตรง',
    'live.consentTitle': 'เปิดไมโครโฟนเฉพาะเมื่อคุณคลิกเท่านั้น',
    'live.consentBody':
      'ไมโครโฟนจะปิดสนิทจนกว่าคุณจะคลิก «เริ่มบทสนทนา» คุณสามารถปิดเสียง ขัดจังหวะ หรือจบการสนทนาได้ทุกเมื่อ',
    'live.state.disconnected': 'ตัดการเชื่อมต่อแล้ว',
    'live.state.ready': 'พร้อมแล้ว',
    'live.state.listening': 'กำลังฟัง…',
    'live.state.thinking': 'กำลังคิด…',
    'live.state.speaking': 'กำลังพูด…',
    'live.state.error': 'การเชื่อมต่อขัดข้อง',
    'live.btnStart': 'เริ่มบทสนทนา',
    'live.btnStop': 'จบบทสนทนา',
    'live.btnMute': 'ปิดไมโครโฟน',
    'live.btnUnmute': 'เปิดไมโครโฟน',
    'live.btnInterrupt': 'ขัดจังหวะ',
    'live.btnSendTurn': 'ส่งคำตอบที่พูด',
    'live.mutedNote': 'ไมโครโฟนถูกปิดเสียงอยู่',
    'live.listeningHint':
      'พูดในจังหวะของคุณเอง เมื่อพูดจบความคิดแล้วกด «ส่งคำตอบที่พูด»',
    'live.showTranscript': 'แสดงบันทึกการสนทนา',
    'live.hideTranscript': 'ซ่อนบันทึกการสนทนา',
    'live.fallbackTitle': 'หรือพิมพ์ต่ออย่างเงียบๆ',
    'live.needSessionTitle': 'ตั้งค่าบทสนทนาก่อนเริ่ม',
    'live.needSessionBody':
      'เพื่อให้ Sykobot รู้ว่าจะเรียกคุณว่าอะไรและติดตามช่วงชีวิตได้ กรุณาระบุชื่อ อายุ และภาษาก่อน',
    'live.goToSetup': 'ตั้งค่าบทสนทนา',
    'live.switchToText': 'สลับไปโหมดข้อความ',
    'live.switchToVoice': 'สลับไปโหมด Live-Talk',
  },

  zh: {
    'brand.name': 'Sykodoc',
    'nav.how': '运作方式',
    'nav.machine': '关于机器',
    'nav.know': '重要须知',
    'nav.privacy': '隐私保护',
    'nav.login': '登录',
    'nav.workspace': '个人空间',
    'nav.logout': '退出登录',
    'nav.backHome': '返回概览',
    'lang.switchAria': '选择界面语言',
    'footer.note':
      'Sykodoc · 性格分析访谈 · 非医疗、心理咨询或治疗服务。',

    'intro.title': '免费体验性格分析',
    'intro.meta': 'Sykodoc · Sykobot · 14 种语言 · 文字与实时语音 (Live-Talk)',
    'intro.sub':
      '一场关于你童年与青春的安静对话，最后生成一份让你不禁发问的报告：计算机是怎么读懂我的？',
    'intro.jump': '直接开始',
    'intro.ctaPrimary': '在受保护空间开始访谈',
    'intro.ctaSecondary': '了解运作方式',

    'how.title': '运作方式',
    'how.1':
      '由你来讲述。尽可能多地谈谈你认为塑造了自己的事物——经历、困惑与性格特质。你主动分享得越多，最终的报告就越深刻。',
    'how.2': '坦诚、自在地讲述即可——这里没有标准答案，也不分对错。',
    'how.3': '当收集到足够的传记素材后，访谈会自动结束。',
    'how.4':
      '随后系统会为你生成专属评估报告（需几分钟）——可通过结束时获得的私人链接随时查阅，也可选择接收邮件提醒。',

    'machine.title': '你正在与机器对话',
    'machine.1':
      '整场访谈完全由机器执行。如果你不把它拟人化，反而能获得最好的效果——它不是理解你情绪的倾听者，而是一位专注的收集者。',
    'machine.2':
      '负责访谈的程序无法访问评估算法。它不知道你的回答会被如何分析，也不会对此发表看法。',
    'machine.3':
      '因此，不必等待“最恰当的问题”。只要你觉得重要，随时都可以主动提起。',

    'daten.title': '你的对话数据会如何处理',
    'daten.1':
      '默认设置：一旦完成的报告送达你手中，我们就会删除对话记录。在访谈进行期间，所有内容都会保留，方便你改天继续。目前每份报告在发送前会经过人工复核，对话记录保留至复核完成，随后彻底清除。保留下来的只有你的报告本身（其中会引用你的原话，这正是报告的意义所在）以及你的私人访问链接。',
    'daten.consent':
      '我愿意协助研究：你们可以更长时间地保留我的对话记录。我愿意接受后续回访，如果评估中有偏差我也会反馈，以帮助改进算法。',
    'daten.consentCaption': '可选（可在开始访谈前勾选）',

    'know.title': '开始前的重要须知',
    'know.1':
      '这不是医疗服务。不是心理治疗、不是医学诊疗、不是临床精神分析，也不是医疗诊断。它专为身心健康、对自己充满好奇并希望多了解自己的人设计。',
    'know.2':
      '如果你正面临影响身心健康的个人困扰，请寻求专业资质人员的帮助。本工具并非为此设计。',
    'know.3':
      '报告中的结论完全有可能是错的。这套算法务实而非学术——是我们凭诚意构建的，但并未经过科学证实。',
    'know.4':
      '报告的语气特意带有一点犀利与挑衅，旨在带来启发与趣味。即便它完全猜错，你内心的反驳与不服气本身也会让你更了解自己——那些让你感到刺耳的地方，往往最值得玩味。',
    'know.5':
      '匿名机制：系统仅保存访问令牌与你在下方填写的称呼。可选填的电子邮箱仅用于发送一次性的报告完成通知。',

    'form.title': '现在开始',
    'form.subtitle':
      '设置你与 Sykobot 的私密对话——可选择支持语音听写的文字访谈，或安静的实时语音对话 (Live-Talk)。',
    'field.name': '我该如何称呼你？',
    'name.placeholder': '名字或昵称',
    'name.hint':
      '下次回来时输入完全相同的名字，对话就会从上次停下的地方继续。',
    'name.missing': '请输入一个称呼。',
    'field.age': '大致年龄',
    'age.placeholder': '例如 34',
    'age.missing': '请输入你的大致年龄（10 至 120 岁之间）。',
    'field.gender': '性别',
    'gender.placeholder': '按你自己的方式描述（可选）',
    'field.language': '对话语言',
    'field.konfrontation': '你希望评估报告有多坦率？',
    'konf.sanft': '温和委婉',
    'konf.mittel': '适度直接',
    'konf.hart': '毫不留情',
    'btn.start': '开始新的文字访谈',
    'btn.startVoice': '以实时语音 (Live-Talk) 开始',
    'btn.starting': '正在准备 …',

    'interview.heading': 'SYKO 访谈',
    'think.pause': '计算机正在思考关于你的事 …',
    'fortschritt.aria': '已讲述的人生阶段',
    'fortschritt.hint':
      '这里显示你已经谈及的阶段。这不是任务清单——如果某个阶段你实在想不起什么，直接说一声，该阶段即视为完成。',
    'abschnitt.geburt': '出生',
    'abschnitt.kleinkind': '婴幼儿期',
    'abschnitt.vorschule': '学龄前',
    'abschnitt.schule': '学生时代',
    'abschnitt.pubertaet': '青春期',
    'abschnitt.eltern': '父母与家庭',
    'btn.send': '发送',
    'btn.pause': '暂停',
    'btn.resume': '继续',
    'btn.new': '新会话',
    'btn.finishNow': '立即生成评估报告',
    'btn.copy': '复制',
    'btn.copied': '已复制！',
    'btn.notify': '通知我',
    'btn.notified': '已保存',
    'input.placeholder': '输入或语音说出你的回答...',
    'input.dictate':
      '无需打字：点击输入框旁的麦克风按钮或使用手机键盘语音输入——发送前你可以随时修改文字。',
    'email.placeholder': 'you@example.com',
    'role.assistant': 'Sykobot',
    'role.user': '你',
    'msg.pending': 'Sykobot 正在输入 …',
    'msg.sendError': '[发送失败 — 请重试]',

    'report.title': '访谈已完成',
    'report.intro':
      '你的性格分析评估正在生成中。请保存以下私人链接——报告准备好后即可在此查阅：',
    'report.notify': '可选：报告生成完毕后通过电子邮件通知我。',
    'report.openLink': '打开报告',
    'rs.none': '即将开始生成 …',
    'rs.pending': '正在撰写分析报告 — 大约需要几分钟。',
    'rs.ready': '已完成！打开你的链接即可阅读性格分析报告。',
    'rs.failed': '生成报告时出现问题，请与我们联系。',
    'report.pageTitle': '你的性格分析报告',
    'report.notFound': '未找到该报告，或该报告已被移除。',
    'report.toneLabel': '坦率程度',
    'report.participantLabel': '访谈对象',

    'auth.title': '受保护空间',
    'auth.subtitle':
      '登录或创建私人账户，以便在加密保护下进行对话并随时继续。',
    'auth.tabLogin': '登录',
    'auth.tabRegister': '创建账户',
    'auth.displayName': '显示名称',
    'auth.displayNamePlaceholder': '例如 Alex',
    'auth.email': '电子邮箱',
    'auth.emailPlaceholder': 'name@example.com',
    'auth.password': '密码',
    'auth.passwordPlaceholder': '至少 8 位字符',
    'auth.submitLogin': '登录',
    'auth.submitRegister': '创建私人账户',
    'auth.submitting': '正在验证访问权限 …',
    'auth.privacyTitle': '机密性与会话保护',
    'auth.privacyBody':
      '你的会话在服务器端签名并仅保留在内存中。麦克风与录音绝不会自动开启。',
    'auth.guardLoading': '正在验证会话 …',
    'auth.errorGeneric': '登录失败，请检查你的输入信息。',
    'auth.orContinueWith': '或使用第三方账号继续',
    'auth.continueGoogle': '通过 Google 继续',
    'auth.continueLine': '通过 LINE 继续',
    'auth.oauthConnecting': '正在连接 …',
    'auth.popupBlocked': '浏览器拦截了登录窗口，请允许本站弹出窗口。',
    'auth.oauthNotConfigured': '服务器尚未配置该登录方式。',

    'workspace.tabInterview': '访谈',
    'workspace.tabLiveTalk': '实时语音',
    'workspace.tabPrivacy': '隐私与备份',
    'workspace.activeSessions': '你的会话',
    'workspace.noSessions': '尚未开始任何会话。',
    'workspace.continueSession': '继续',
    'workspace.statusActive': '进行中',
    'workspace.statusPaused': '已暂停',
    'workspace.statusCompleted': '已完成',

    'dictation.start': '开始语音输入',
    'dictation.stop': '停止语音输入',
    'dictation.idle': '语音输入已就绪',
    'dictation.listening': '正在倾听 … 请平静地对着麦克风说话',
    'dictation.error': '麦克风或语音识别暂不可用——你随时可以直接打字输入。',
    'dictation.denied': '麦克风权限被拒绝——请在浏览器中授权或直接打字。',
    'dictation.unsupported': '当前浏览器不支持直接语音听写——文字输入完全正常可用。',
    'dictation.interimLabel': '正在识别：',

    'live.title': '与 Sykobot 实时语音 (Live-Talk)',
    'live.subtitle':
      '一场关于童年与青春的安静语音对话——与你的六个成长阶段实时同步。',
    'live.consentTitle': '仅在你明确点击后才会启用麦克风',
    'live.consentBody':
      '在你点击“开始对话”之前，麦克风保持完全关闭。你可以随时静音、打断或结束对话。',
    'live.state.disconnected': '未连接',
    'live.state.ready': '已就绪',
    'live.state.listening': '正在倾听…',
    'live.state.thinking': '正在思考…',
    'live.state.speaking': '正在回答…',
    'live.state.error': '连接中断',
    'live.btnStart': '开始对话',
    'live.btnStop': '结束对话',
    'live.btnMute': '静音',
    'live.btnUnmute': '取消静音',
    'live.btnInterrupt': '打断',
    'live.btnSendTurn': '发送语音回答',
    'live.mutedNote': '麦克风已静音',
    'live.listeningHint':
      '请按你自己的节奏平静讲述。讲完一段想法后，点击“发送语音回答”。',
    'live.showTranscript': '显示对话记录',
    'live.hideTranscript': '隐藏对话记录',
    'live.fallbackTitle': '或者安静地用文字继续回答',
    'live.needSessionTitle': '请先设置一场对话',
    'live.needSessionBody':
      '为了让 Sykobot 知道如何称呼你并记录你的人生阶段，请先填写称呼、年龄与语言。',
    'live.goToSetup': '设置对话',
    'live.switchToText': '切换到文字访谈',
    'live.switchToVoice': '切换到实时语音 (Live-Talk)',
  },

  ar: {
    'brand.name': 'Sykodoc',
    'nav.how': 'كيف يعمل',
    'nav.machine': 'الآلة',
    'nav.know': 'قبل أن تبدأ',
    'nav.privacy': 'الخصوصية',
    'nav.login': 'تسجيل الدخول',
    'nav.workspace': 'المساحة الخاصة',
    'nav.logout': 'تسجيل الخروج',
    'nav.backHome': 'نظرة عامة',
    'lang.switchAria': 'اختر لغة الواجهة',
    'footer.note':
      'Sykodoc · مقابلة تحليل الشخصية · ليست خدمة طبية أو علاجية.',

    'intro.title': 'جرّب تحليل الشخصية — مجاناً',
    'intro.meta': 'Sykodoc · Sykobot · 13 لغة · نص و Live-Talk',
    'intro.sub':
      'محادثة حول طفولتك وشبابك، وفي النهاية تقرير يجعلك تتساءل: من أين يعرفني الحاسوب؟',
    'intro.jump': 'مباشرة إلى البداية',
    'intro.ctaPrimary': 'ابدأ في المساحة المحمية',
    'intro.ctaSecondary': 'كيف يعمل',

    'how.title': 'كيف يعمل',
    'how.1':
      'أنت تحكي. من الأفضل أن تحكي قدر الإمكان عمّا تظن أنه يعبّر عنك — التجارب والمشكلات والصفات. كلما بادرت بمشاركة المزيد، كان التقرير أفضل.',
    'how.2': 'تحدث بصراحة وعفوية — لا توجد إجابة صحيحة أو خاطئة.',
    'how.3': 'تنتهي المقابلة تلقائياً بمجرد تجمع مادة كافية.',
    'how.4':
      'بعد ذلك يتم إعداد تقييمك (يستغرق بضع دقائق) — متاح عبر رابط شخصي تتلقاه في النهاية، مع إشعار اختياري بالبريد الإلكتروني.',

    'machine.title': 'أنت تتحدث إلى آلة',
    'machine.1':
      'تُدار المقابلة بالكامل بواسطة آلة. تحصل على أفضل النتائج إذا لم تُضفِ عليها طابعاً إنسانياً — إنها ليست طرفاً يفهمك، بل جامع للمعلومات.',
    'machine.2':
      'المحاور ليس لديه وصول إلى خوارزمية التقييم. لا يعرف ماذا سيحدث لإجاباتك ولا يستطيع إخبارك بشيء عنها.',
    'machine.3':
      'لذلك لا تنتظر السؤال المناسب. بادر بنفسك بطرح كل ما تراه مهماً.',

    'daten.title': 'ماذا يحدث لمحادثتك',
    'daten.1':
      'الوضع الافتراضي: نحذف المحادثة فور وصول تقريرك النهائي إليك. وطالما أن المقابلة مستمرة، يبقى كل شيء محفوظاً لتتمكن من المتابعة في يوم آخر. حالياً يراجع إنسان كل تقرير قبل إرساله؛ لذلك يبقى النص محفوظاً حتى ذلك الحين ثم يُزال بالكامل. ما يبقى هو تقريرك — فهو يقتبس كلامك، وهذا هو معناه — ويبقى متاحاً عبر رابطك الشخصي.',
    'daten.consent':
      'أرغب في المساعدة: يمكنكم الاحتفاظ بمحادثتي لفترة أطول. أنا متاح لأسئلة المتابعة وسأتواصل معكم إذا كان هناك شيء غير دقيق في التقييم لتحسين الخوارزمية.',
    'daten.consentCaption': 'اختياري (يمكن تحديده عند البدء)',

    'know.title': 'مهم أن تعرف',
    'know.1':
      'هذا ليس عملاً طبياً. لا علاج ولا طبابة ولا تحليل نفسي ولا تشخيص. إنه مخصص للأشخاص الأصحاء الفضوليين الراغبين في معرفة المزيد عن أنفسهم.',
    'know.2':
      'إذا كنت تعاني من مشكلات شخصية تؤثر على صحتك أو عافيتك، يرجى طلب مساعدة مختصة. هذه الأداة غير مصممة لذلك.',
    'know.3':
      'من المحتمل جداً أن يكون كل ما في التقرير خاطئاً. الخوارزمية عملية وغير علمية — بُنيت باجتهاد ولكنها غير مثبتة.',
    'know.4':
      'التقرير مستفز وجريء عن قصد. الغرض منه الترفيه. وحتى لو أخطأ تماماً، فإن اعتراضك نفسه يخبرك شيئاً عن ذاتك — المواضع التي تغضبك هي الأكثر إثارة للاهتمام.',
    'know.5':
      'مجهول الهوية: يتم حفظ رمز وصول والاسم الذي تدخله أدناه فقط. يُستخدم البريد الإلكتروني الاختياري حصراً لإشعار واحد فقط.',

    'form.title': 'لنبدأ',
    'form.subtitle':
      'جهّز محادثتك السرية مع Sykobot — كتابةً مع الإملاء الصوتي أو عبر محادثة Live-Talk هادئة.',
    'field.name': 'بماذا أناديك؟',
    'name.placeholder': 'الاسم الأول أو اللقب',
    'name.hint':
      'في المرة القادمة أدخل نفس الاسم تماماً — وستستكمل المحادثة من حيث توقفت.',
    'name.missing': 'يرجى إدخال اسم.',
    'field.age': 'العمر التقريبي',
    'age.placeholder': 'مثلاً 34',
    'age.missing': 'يرجى إدخال عمرك التقريبي (بين 10 و 120).',
    'field.gender': 'الجنس',
    'gender.placeholder': 'كما تصفه بنفسك (اختياري)',
    'field.language': 'لغة المحادثة',
    'field.konfrontation': 'ما مدى الصراحة التي تريدها في التقييم؟',
    'konf.sanft': 'لطيف',
    'konf.mittel': 'متوسط',
    'konf.hart': 'صريح بلا مجاملة',
    'btn.start': 'ابدأ مقابلة جديدة',
    'btn.startVoice': 'ابدأ عبر Live-Talk',
    'btn.starting': 'جارٍ التحضير …',

    'interview.heading': 'مقابلة SYKO',
    'think.pause': 'الحاسوب يفكر بشأنك …',
    'fortschritt.aria': 'مراحل الحياة التي تم تناولها',
    'fortschritt.hint':
      'ما تحدثت عنه حتى الآن. هذه ليست قائمة مهام — إذا لم يخطر ببالك شيء لمرحلة ما، يكفي أن تقول ذلك.',
    'abschnitt.geburt': 'الولادة',
    'abschnitt.kleinkind': 'الطفولة المبكرة',
    'abschnitt.vorschule': 'ما قبل المدرسة',
    'abschnitt.schule': 'المدرسة',
    'abschnitt.pubertaet': 'المراهقة',
    'abschnitt.eltern': 'الوالدان',
    'btn.send': 'إرسال',
    'btn.pause': 'إيقاف مؤقت',
    'btn.resume': 'متابعة',
    'btn.new': 'جلسة جديدة',
    'btn.finishNow': 'إعداد التقرير الآن',
    'btn.copy': 'نسخ',
    'btn.copied': 'تم النسخ!',
    'btn.notify': 'أبلغني',
    'btn.notified': 'تم الحفظ',
    'input.placeholder': 'إجابتك...',
    'input.dictate':
      'لست مضطراً للكتابة: استخدم زر الميكروفون هنا أو ميكروفون لوحة مفاتيح هاتفك — ويمكنك تعديل النص قبل الإرسال.',
    'email.placeholder': 'you@example.com',
    'role.assistant': 'Sykobot',
    'role.user': 'أنت',
    'msg.pending': 'Sykobot يكتب …',
    'msg.sendError': '[تعذر الإرسال — يرجى المحاولة مجدداً]',

    'report.title': 'اكتملت المقابلة',
    'report.intro':
      'يجري إعداد تقييمك. احفظ الرابط التالي — سيكون التقرير متاحاً هناك فور جهوزه:',
    'report.notify':
      'اختياري: أبلغني عبر البريد الإلكتروني فور جاهزية التقرير.',
    'report.openLink': 'فتح التقرير',
    'rs.none': 'يبدأ قريباً …',
    'rs.pending': 'قيد الإعداد — يستغرق هذا بضع دقائق.',
    'rs.ready': 'جاهز! افتح رابطك لقراءة التقييم.',
    'rs.failed': 'حدث خطأ أثناء الإعداد. يرجى التواصل معنا.',
    'report.pageTitle': 'تحليل شخصيتك',
    'report.notFound': 'تعذر العثور على هذا التقرير أو تمت إزالته بالفعل.',
    'report.toneLabel': 'الصراحة',
    'report.participantLabel': 'محادثة مع',

    'auth.title': 'المساحة المحمية',
    'auth.subtitle':
      'سجّل الدخول أو أنشئ حساباً خاصاً لإجراء محادثتك بسرية ومتابعتها لاحقاً.',
    'auth.tabLogin': 'تسجيل الدخول',
    'auth.tabRegister': 'إنشاء حساب',
    'auth.displayName': 'الاسم المعروض',
    'auth.displayNamePlaceholder': 'مثلاً أليكس',
    'auth.email': 'البريد الإلكتروني',
    'auth.emailPlaceholder': 'name@example.com',
    'auth.password': 'كلمة المرور',
    'auth.passwordPlaceholder': '8 أحرف على الأقل',
    'auth.submitLogin': 'تسجيل الدخول',
    'auth.submitRegister': 'إنشاء حساب خاص',
    'auth.submitting': 'جارٍ التحقق …',
    'auth.privacyTitle': 'السرية وحماية الجلسة',
    'auth.privacyBody':
      'يتم توقيع جلستك على الخادم وحفظها في الذاكرة فقط. لا يعمل الميكروفون تلقائياً أبداً.',
    'auth.guardLoading': 'جارٍ التحقق من الجلسة …',
    'auth.errorGeneric': 'فشل تسجيل الدخول. يرجى التحقق من بياناتك.',
    'auth.orContinueWith': 'أو المتابعة باستخدام حساب',
    'auth.continueGoogle': 'المتابعة باستخدام Google',
    'auth.continueLine': 'المتابعة باستخدام LINE',
    'auth.oauthConnecting': 'جارٍ الاتصال …',
    'auth.popupBlocked':
      'حظر المتصفح نافذة تسجيل الدخول. يرجى السماح بالنوافذ المنبثقة لهذا الموقع.',
    'auth.oauthNotConfigured':
      'مزود تسجيل الدخول هذا غير مُعدّ بعد على الخادم.',

    'workspace.tabInterview': 'المقابلة',
    'workspace.tabLiveTalk': 'Live-Talk',
    'workspace.tabPrivacy': 'الخصوصية',
    'workspace.activeSessions': 'جلساتك',
    'workspace.noSessions': 'لم تبدأ أي جلسة بعد.',
    'workspace.continueSession': 'متابعة',
    'workspace.statusActive': 'نشطة',
    'workspace.statusPaused': 'متوقفة مؤقتاً',
    'workspace.statusCompleted': 'مكتملة',

    'dictation.start': 'بدء الإملاء الصوتي',
    'dictation.stop': 'إيقاف الإملاء',
    'dictation.idle': 'الإملاء الصوتي جاهز',
    'dictation.listening': 'جارٍ الاستماع … تحدث بهدوء',
    'dictation.error':
      'الميكروفون أو التعرف الصوتي غير متاح — يمكنك دائماً الكتابة بشكل طبيعي.',
    'dictation.denied':
      'تم رفض إذن الميكروفون — اسمح به من المتصفح أو واصل الكتابة.',
    'dictation.unsupported':
      'الإملاء المباشر غير مدعوم في هذا المتصفح — الكتابة العادية متاحة بالكامل.',
    'dictation.interimLabel': 'جارٍ التعرف:',

    'live.title': 'Live-Talk مع Sykobot',
    'live.subtitle':
      'محادثة صوتية هادئة حول طفولتك وشبابك — متزامنة مباشرة مع مراحل حياتك.',
    'live.consentTitle': 'الميكروفون يعمل فقط بعد نقرة صريحة',
    'live.consentBody':
      'يبقى الميكروفون مغلقاً تماماً حتى تنقر «بدء المحادثة». يمكنك كتم الصوت أو المقاطعة أو الإنهاء في أي لحظة.',
    'live.state.disconnected': 'غير متصل',
    'live.state.ready': 'جاهز',
    'live.state.listening': 'يستمع…',
    'live.state.thinking': 'يفكر…',
    'live.state.speaking': 'يتحدث…',
    'live.state.error': 'انقطع الاتصال',
    'live.btnStart': 'بدء المحادثة',
    'live.btnStop': 'إنهاء المحادثة',
    'live.btnMute': 'كتم الصوت',
    'live.btnUnmute': 'تفعيل الميكروفون',
    'live.btnInterrupt': 'مقاطعة',
    'live.btnSendTurn': 'إرسال الإجابة الصوتية',
    'live.mutedNote': 'الميكروفون مكتوم',
    'live.listeningHint':
      'تحدث بهدوء على وتيرتك. اضغط «إرسال الإجابة الصوتية» عند انتهاء فكرتك.',
    'live.showTranscript': 'عرض النص المكتوب',
    'live.hideTranscript': 'إخفاء النص المكتوب',
    'live.fallbackTitle': 'أو واصل الكتابة بهدوء',
    'live.needSessionTitle': 'جهّز محادثة أولاً',
    'live.needSessionBody':
      'لكي يعرف Sykobot كيف يناديك ويتابع مراحل حياتك، حدّد الاسم والعمر واللغة أولاً.',
    'live.goToSetup': 'إعداد المحادثة',
    'live.switchToText': 'الانتقال إلى المقابلة النصية',
    'live.switchToVoice': 'الانتقال إلى Live-Talk',
  },
};
