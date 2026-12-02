import { AppLanguage } from '../types';

export const TRANSLATIONS: Record<AppLanguage, {
  nav: {
    movies: string;
    series: string;
    games: string;
    downloads: string;
    settings: string;
    installApp: string;
    installed: string;
  };
  topbar: {
    back: string;
    searchPlaceholder: string;
    filters: string;
  };
  filters: {
    allMovies: string;
    allSeries: string;
    allGames: string;
    favorites: string;
    watched: string;
    genres: string;
    countries: string;
    year: string;
    rating: string;
    quality: string;
    platform: string;
    sortBy: string;
    all: string;
    allGenres: string;
    sortPopularity: string;
    sortRating: string;
    sortYear: string;
    sortTitle: string;
    reset: string;
    apply: string;
  };
  detail: {
    watchOnline: string;
    watchTrailer: string;
    download: string;
    downloadGame: string;
    inDownloads: string;
    favorite: string;
    watched: string;
    year: string;
    budget: string;
    duration: string;
    platform: string;
    seasonsCount: string;
    originalTitle: string;
    rating: string;
    boxOffice: string;
    countries: string;
    genres: string;
    premiere: string;
    director: string;
    developer: string;
    cast: string;
    publisher: string;
    episodesTitle: string;
    season: string;
    episode: string;
    variantsCount: (n: number) => string;
    colSeeds: string;
    colQuality: string;
    colVideo: string;
    colLanguage: string;
    colSubtitles: string;
    colVoice: string;
    colSize: string;
    qualityHigh: string;
    qualityMedium: string;
    qualityLow: string;
    related: string;
    addedToDownloads: string;
  };
  downloads: {
    all: string;
    active: string;
    completed: string;
    resume: string;
    pause: string;
    play: string;
    saveFile: string;
    add: string;
    remove: string;
    emptyTitle: string;
    emptyDesc: string;
    goToCatalog: string;
    statusDownloading: string;
    statusPaused: string;
    statusQueued: string;
    statusCompleted: string;
    of: string;
    addModalTitle: string;
    addModalPlaceholder: string;
    addModalNamePlaceholder: string;
    addModalSubmit: string;
    cancel: string;
  };
  settings: {
    generalTitle: string;
    language: string;
    scale: string;
    scaleAuto: string;
    platformInstallTitle: string;
    platformInstallDesc: string;
    installButton: string;
    alreadyInstalled: string;
    autoLaunch: string;
    captureTorrent: string;
    hideAdult: string;
    dlnaShare: string;
    priorityTitle: string;
    priorityHint: string;
    audioLabel: string;
    subsLabel: string;
    addLanguage: string;
    hideWithoutMatch: string;
    downloadsTitle: string;
    maxConcurrent: string;
    torrentsWord: string;
    downloadFolder: string;
    speedLimit: string;
    downloadUnlimited: string;
    uploadUnlimited: string;
    resetDefaults: string;
  };
}> = {
  ru: {
    nav: {
      movies: 'Фильмы',
      series: 'Сериалы',
      games: 'Игры',
      downloads: 'Загрузки',
      settings: 'Настройки',
      installApp: 'Установить приложение',
      installed: 'Установлено на устройство',
    },
    topbar: {
      back: 'Назад',
      searchPlaceholder: 'Фильм, сериал, игра, актёр или режиссёр',
      filters: 'Фильтры',
    },
    filters: {
      allMovies: 'Все фильмы',
      allSeries: 'Все сериалы',
      allGames: 'Все игры',
      favorites: 'Избранные',
      watched: 'Смотрел',
      genres: 'Жанры',
      countries: 'Страны',
      year: 'Год',
      rating: 'Рейтинг',
      quality: 'Качество',
      platform: 'Платформа',
      sortBy: 'Сортировка',
      all: 'Все',
      allGenres: 'Все жанры',
      sortPopularity: 'По популярности',
      sortRating: 'По рейтингу',
      sortYear: 'По новизне',
      sortTitle: 'По названию',
      reset: 'Сбросить',
      apply: 'Применить',
    },
    detail: {
      watchOnline: 'Смотреть в высоком качестве',
      watchTrailer: 'Смотреть обзор',
      download: 'Скачать',
      downloadGame: 'Скачать сборку',
      inDownloads: 'В загрузках',
      favorite: 'В избранное',
      watched: 'Просмотрено',
      year: 'год',
      budget: 'бюджет',
      duration: 'длительность',
      platform: 'платформа',
      seasonsCount: 'сезонов',
      originalTitle: 'Название',
      rating: 'Рейтинг',
      boxOffice: 'Сборы',
      countries: 'Страны',
      genres: 'Жанры',
      premiere: 'Премьера',
      director: 'Режиссёры',
      developer: 'Разработчик',
      cast: 'В ролях',
      publisher: 'Издатель',
      episodesTitle: 'Сезоны и серии',
      season: 'Сезон',
      episode: 'Серия',
      variantsCount: (n: number) => `${n} вариантов скачивания и качества`,
      colSeeds: 'сиды',
      colQuality: 'качество',
      colVideo: 'видео / сборка',
      colLanguage: 'язык',
      colSubtitles: 'субтитры',
      colVoice: 'озвучка / релиз',
      colSize: 'объём',
      qualityHigh: 'высокое',
      qualityMedium: 'среднее',
      qualityLow: 'низкое',
      related: 'Рекомендуем посмотреть также',
      addedToDownloads: 'Добавлено в загрузки',
    },
    downloads: {
      all: 'Все загрузки',
      active: 'В процессе',
      completed: 'Готовые',
      resume: 'Продолжить',
      pause: 'Остановить',
      play: 'Воспроизвести',
      saveFile: 'Сохранить файл',
      add: 'Добавить...',
      remove: 'Удалить',
      emptyTitle: 'Список загрузок пуст',
      emptyDesc: 'Выберите фильм, сериал или игру в каталоге и нажмите «Скачать», либо добавьте magnet-ссылку вручную.',
      goToCatalog: 'Перейти в каталог',
      statusDownloading: 'Загружается',
      statusPaused: 'На паузе',
      statusQueued: 'В очереди',
      statusCompleted: 'Готово',
      of: 'из',
      addModalTitle: 'Добавить загрузку по ссылке',
      addModalPlaceholder: 'Вставьте magnet:?xt=urn:btih:... или URL файла',
      addModalNamePlaceholder: 'Название файла или раздачи (необязательно)',
      addModalSubmit: 'Начать загрузку',
      cancel: 'Отмена',
    },
    settings: {
      generalTitle: 'Основные настройки',
      language: 'Язык',
      scale: 'Масштаб',
      scaleAuto: 'Авто',
      platformInstallTitle: 'Установка для Windows и Android',
      platformInstallDesc: 'Установите приложение на рабочий стол Windows или экран Android для запуска в отдельном окне и офлайн-доступа.',
      installButton: 'Установить приложение',
      alreadyInstalled: 'Приложение установлено в автономном режиме',
      autoLaunch: 'Открывать приложение при включении устройства для завершения загрузок',
      captureTorrent: 'Открывать файлы .torrent и magnet-ссылки в приложении',
      hideAdult: 'Не показывать материалы с рейтингом 18+',
      dlnaShare: 'Показывать скачанные файлы на устройствах с DLNA',
      priorityTitle: 'Приоритет языка озвучки, студии перевода и субтитров',
      priorityHint: 'При просмотре и скачивании по возможности включится наиболее приоритетный вариант',
      audioLabel: 'Озвучка',
      subsLabel: 'Субтитры',
      addLanguage: 'Добавить язык',
      hideWithoutMatch: 'Скрывать релизы без выбранных вариантов',
      downloadsTitle: 'Загрузки',
      maxConcurrent: 'Загружать одновременно не более',
      torrentsWord: 'файлов',
      downloadFolder: 'Папка загрузок',
      speedLimit: 'Ограничить скорость',
      downloadUnlimited: 'Загрузки без лимита',
      uploadUnlimited: 'Отдачи без лимита',
      resetDefaults: 'Сбросить настройки',
    },
  },
  uk: {
    nav: {
      movies: 'Фільми',
      series: 'Серіали',
      games: 'Ігри',
      downloads: 'Завантаження',
      settings: 'Налаштування',
      installApp: 'Встановити додаток',
      installed: 'Встановлено на пристрій',
    },
    topbar: {
      back: 'Назад',
      searchPlaceholder: 'Фільм, серіал, гра, актор або режисер',
      filters: 'Фільтри',
    },
    filters: {
      allMovies: 'Усі фільми',
      allSeries: 'Усі серіали',
      allGames: 'Усі ігри',
      favorites: 'Вибрані',
      watched: 'Дивився',
      genres: 'Жанри',
      countries: 'Країни',
      year: 'Рік',
      rating: 'Рейтинг',
      quality: 'Якість',
      platform: 'Платформа',
      sortBy: 'Сортування',
      all: 'Усі',
      allGenres: 'Усі жанри',
      sortPopularity: 'За популярністю',
      sortRating: 'За рейтингом',
      sortYear: 'За новизною',
      sortTitle: 'За назвою',
      reset: 'Скинути',
      apply: 'Застосувати',
    },
    detail: {
      watchOnline: 'Дивитись у високій якості',
      watchTrailer: 'Дивитись огляд',
      download: 'Завантажити',
      downloadGame: 'Завантажити збірку',
      inDownloads: 'У завантаженнях',
      favorite: 'До вибраного',
      watched: 'Переглянуто',
      year: 'рік',
      budget: 'бюджет',
      duration: 'тривалість',
      platform: 'платформа',
      seasonsCount: 'сезонів',
      originalTitle: 'Назва',
      rating: 'Рейтинг',
      boxOffice: 'Збори',
      countries: 'Країни',
      genres: 'Жанри',
      premiere: 'Прем’єра',
      director: 'Режисери',
      developer: 'Розробник',
      cast: 'У ролях',
      publisher: 'Видавець',
      episodesTitle: 'Сезони та серії',
      season: 'Сезон',
      episode: 'Серія',
      variantsCount: (n: number) => `${n} варіантів завантаження та якості`,
      colSeeds: 'сіди',
      colQuality: 'якість',
      colVideo: 'відео / збірка',
      colLanguage: 'мова',
      colSubtitles: 'субтитри',
      colVoice: 'озвучка / реліз',
      colSize: 'об’єм',
      qualityHigh: 'висока',
      qualityMedium: 'середня',
      qualityLow: 'низька',
      related: 'Рекомендуємо переглянути також',
      addedToDownloads: 'Додано до завантажень',
    },
    downloads: {
      all: 'Усі завантаження',
      active: 'У процесі',
      completed: 'Готові',
      resume: 'Продовжити',
      pause: 'Зупинити',
      play: 'Відтворити',
      saveFile: 'Зберегти файл',
      add: 'Додати...',
      remove: 'Видалити',
      emptyTitle: 'Список завантажень порожній',
      emptyDesc: 'Оберіть фільм, серіал або гру в каталозі та натисніть «Завантажити», або додайте magnet-посилання.',
      goToCatalog: 'Перейти до каталогу',
      statusDownloading: 'Завантажується',
      statusPaused: 'На паузі',
      statusQueued: 'У черзі',
      statusCompleted: 'Готово',
      of: 'з',
      addModalTitle: 'Додати завантаження за посиланням',
      addModalPlaceholder: 'Вставте magnet:?xt=urn:btih:... або URL файлу',
      addModalNamePlaceholder: 'Назва файлу або роздачі (необов’язково)',
      addModalSubmit: 'Почати завантаження',
      cancel: 'Скасувати',
    },
    settings: {
      generalTitle: 'Основні налаштування',
      language: 'Мова',
      scale: 'Масштаб',
      scaleAuto: 'Авто',
      platformInstallTitle: 'Встановлення для Windows та Android',
      platformInstallDesc: 'Встановіть додаток на робочий стіл Windows або екран Android для запуску в окремому вікні.',
      installButton: 'Встановити додаток',
      alreadyInstalled: 'Додаток встановлено в автономному режимі',
      autoLaunch: 'Відкривати додаток при ввімкненні пристрою для завершення завантажень',
      captureTorrent: 'Відкривати файли .torrent та magnet-посилання у додатку',
      hideAdult: 'Не показувати матеріали з рейтингом 18+',
      dlnaShare: 'Показувати завантажені файли на пристроях з DLNA',
      priorityTitle: 'Пріоритет мови озвучки, студії перекладу та субтитрів',
      priorityHint: 'Під час перегляду та завантаження за можливості увімкнеться найбільш пріоритетний варіант',
      audioLabel: 'Озвучка',
      subsLabel: 'Субтитри',
      addLanguage: 'Додати мову',
      hideWithoutMatch: 'Приховувати релізи без обраних варіантів',
      downloadsTitle: 'Завантаження',
      maxConcurrent: 'Завантажувати одночасно не більше',
      torrentsWord: 'файлів',
      downloadFolder: 'Папка завантажень',
      speedLimit: 'Обмежити швидкість',
      downloadUnlimited: 'Завантаження без ліміту',
      uploadUnlimited: 'Віддачі без ліміту',
      resetDefaults: 'Скинути налаштування',
    },
  },
  en: {
    nav: {
      movies: 'Movies',
      series: 'Series',
      games: 'Games',
      downloads: 'Downloads',
      settings: 'Settings',
      installApp: 'Install App',
      installed: 'Installed on device',
    },
    topbar: {
      back: 'Back',
      searchPlaceholder: 'Movie, series, game, actor or director',
      filters: 'Filters',
    },
    filters: {
      allMovies: 'All movies',
      allSeries: 'All series',
      allGames: 'All games',
      favorites: 'Favorites',
      watched: 'Watched',
      genres: 'Genres',
      countries: 'Countries',
      year: 'Year',
      rating: 'Rating',
      quality: 'Quality',
      platform: 'Platform',
      sortBy: 'Sort by',
      all: 'All',
      allGenres: 'All genres',
      sortPopularity: 'By popularity',
      sortRating: 'By rating',
      sortYear: 'Newest first',
      sortTitle: 'By title',
      reset: 'Reset',
      apply: 'Apply',
    },
    detail: {
      watchOnline: 'Stream in high quality',
      watchTrailer: 'Watch preview',
      download: 'Download',
      downloadGame: 'Download build',
      inDownloads: 'In downloads',
      favorite: 'Favorite',
      watched: 'Watched',
      year: 'year',
      budget: 'budget',
      duration: 'duration',
      platform: 'platform',
      seasonsCount: 'seasons',
      originalTitle: 'Original title',
      rating: 'Rating',
      boxOffice: 'Box office',
      countries: 'Countries',
      genres: 'Genres',
      premiere: 'Premiere',
      director: 'Directors',
      developer: 'Developer',
      cast: 'Cast',
      publisher: 'Publisher',
      episodesTitle: 'Seasons & Episodes',
      season: 'Season',
      episode: 'Episode',
      variantsCount: (n: number) => `${n} quality & download options`,
      colSeeds: 'seeds',
      colQuality: 'quality',
      colVideo: 'video / build',
      colLanguage: 'audio',
      colSubtitles: 'subtitles',
      colVoice: 'voice / release',
      colSize: 'size',
      qualityHigh: 'high',
      qualityMedium: 'medium',
      qualityLow: 'low',
      related: 'Recommended next',
      addedToDownloads: 'Added to downloads',
    },
    downloads: {
      all: 'All downloads',
      active: 'Active',
      completed: 'Completed',
      resume: 'Resume',
      pause: 'Pause',
      play: 'Play',
      saveFile: 'Save file',
      add: 'Add...',
      remove: 'Remove',
      emptyTitle: 'No downloads yet',
      emptyDesc: 'Pick any movie, series, or game from the catalog and click Download, or add a magnet link manually.',
      goToCatalog: 'Browse catalog',
      statusDownloading: 'Downloading',
      statusPaused: 'Paused',
      statusQueued: 'Queued',
      statusCompleted: 'Completed',
      of: 'of',
      addModalTitle: 'Add download by link',
      addModalPlaceholder: 'Paste magnet:?xt=urn:btih:... or direct URL',
      addModalNamePlaceholder: 'File or release name (optional)',
      addModalSubmit: 'Start download',
      cancel: 'Cancel',
    },
    settings: {
      generalTitle: 'General Settings',
      language: 'Language',
      scale: 'Scale',
      scaleAuto: 'Auto',
      platformInstallTitle: 'Windows & Android Installation',
      platformInstallDesc: 'Install as a standalone app on Windows Desktop or Android Home Screen with offline support.',
      installButton: 'Install App',
      alreadyInstalled: 'App is running in standalone mode',
      autoLaunch: 'Launch on startup to finish pending downloads',
      captureTorrent: 'Handle .torrent files and magnet links automatically',
      hideAdult: 'Hide 18+ rated titles',
      dlnaShare: 'Share downloaded media on local DLNA devices',
      priorityTitle: 'Audio, Translation Studio & Subtitle Priority',
      priorityHint: 'Highest matching priority track is selected automatically when streaming or downloading',
      audioLabel: 'Audio',
      subsLabel: 'Subtitles',
      addLanguage: 'Add rule',
      hideWithoutMatch: 'Hide releases without matching options',
      downloadsTitle: 'Downloads',
      maxConcurrent: 'Maximum simultaneous downloads',
      torrentsWord: 'files',
      downloadFolder: 'Download folder',
      speedLimit: 'Speed limit',
      downloadUnlimited: 'Unlimited download',
      uploadUnlimited: 'Unlimited upload',
      resetDefaults: 'Reset defaults',
    },
  },
};
