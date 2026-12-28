// Усі дані сайту в одному місці.
// Порядок робіт на сайті = порядок у списку works. Відтінок рожевого рахується сам: від молока до ягоди.
// Нові роботи зручніше додавати через studio.html, він сам перепише цей файл.
window.MIRA = {
  name: 'Мірослава Довженко',
  nick: 'Mira Dovzhenko',
  telegram: 'nonameSlavik',
  price: 50,        // ціна за одну роботу
  currency: '$',
  works: [
    {
      id: "ai-chat",
      title: "AI-чат",
      kind: "Дизайн застосунку",
      group: "Застосунки",
      text: "Мобільний застосунок з AI-помічником. Чотири екрани: список чатів, новий чат, діалог і голосовий режим. Пастельні картки на старті підказують, про що можна попросити.",
      link: "https://www.figma.com/design/8tpyZncwLGNPSbH1OBqOdu/Untitled?node-id=0-1",
      cover: 1,         // з якого кадру починати обкладинку (0 = перший)
      images: [
        { src: 'img/works/01-ai-chat-1.webp', small: 'img/works/01-ai-chat-1-s.webp', w: 900, h: 1890, alt: "Список чатів" },
        { src: 'img/works/01-ai-chat-2.webp', small: 'img/works/01-ai-chat-2-s.webp', w: 900, h: 1886, alt: "Новий чат із вітанням «Hi Mira!» і чотирма пастельними картками" },
        { src: 'img/works/01-ai-chat-3.webp', small: 'img/works/01-ai-chat-3-s.webp', w: 900, h: 1886, alt: "Діалог з помічником" },
        { src: 'img/works/01-ai-chat-4.webp', small: 'img/works/01-ai-chat-4-s.webp', w: 900, h: 1890, alt: "Голосовий режим на темному тлі" },
      ],
    },
    {
      id: "elixir-beauty",
      title: "Elixir Beauty",
      kind: "Інфографіка товару",
      group: "Інфографіка",
      text: "П’ять слайдів для рідкого колагену. Кожен відповідає на одне питання покупця: що це, що всередині, кому потрібно, як пити й скільки коштує.",
      link: "https://www.figma.com/design/fuwpfL9mdpZ87Fht4PnE2H/Untitled",
      images: [
        { src: 'img/works/02-elixir-beauty-1.webp', small: 'img/works/02-elixir-beauty-1-s.webp', w: 1080, h: 1441, alt: "Головний слайд: пляшка колагену серед манго" },
        { src: 'img/works/02-elixir-beauty-2.webp', small: 'img/works/02-elixir-beauty-2-s.webp', w: 1080, h: 1441, alt: "Склад: колаген, вітамін C, біотин та екстракти" },
        { src: 'img/works/02-elixir-beauty-3.webp', small: 'img/works/02-elixir-beauty-3-s.webp', w: 1080, h: 1439, alt: "Шість ознак, що колаген потрібен" },
        { src: 'img/works/02-elixir-beauty-4.webp', small: 'img/works/02-elixir-beauty-4-s.webp', w: 1080, h: 1445, alt: "Як пити: одразу або з улюбленими напоями" },
        { src: 'img/works/02-elixir-beauty-5.webp', small: 'img/works/02-elixir-beauty-5-s.webp', w: 1080, h: 1437, alt: "Два формати на вибір і ціна" },
      ],
    },
    {
      id: "strichka",
      title: "Особистий бренд",
      kind: "Стрічка Instagram",
      group: "Instagram",
      text: "Шість чорно-білих постів для блогу про власну справу. Портрет, деталі, цитата й місто чергуються, щоб профіль читався як одна історія.",
      link: "https://www.figma.com/design/CFsAgyOQr2G68QCVLpIrCX/Untitled",
      images: [
        { src: 'img/works/03-strichka-1.webp', small: 'img/works/03-strichka-1-s.webp', w: 900, h: 900, alt: "Чорно-білий портрет" },
        { src: 'img/works/03-strichka-2.webp', small: 'img/works/03-strichka-2-s.webp', w: 900, h: 900, alt: "Кава й записник на столі" },
        { src: 'img/works/03-strichka-3.webp', small: 'img/works/03-strichka-3-s.webp', w: 900, h: 900, alt: "Робота за ноутбуком" },
        { src: 'img/works/03-strichka-4.webp', small: 'img/works/03-strichka-4-s.webp', w: 900, h: 900, alt: "Цитата: якщо твій план не працює, змінюй план, але не ціль" },
        { src: 'img/works/03-strichka-5.webp', small: 'img/works/03-strichka-5-s.webp', w: 900, h: 900, alt: "Робочий стіл біля вікна" },
        { src: 'img/works/03-strichka-6.webp', small: 'img/works/03-strichka-6-s.webp', w: 900, h: 900, alt: "Жінка переходить вулицю" },
      ],
    },
    {
      id: "gigi",
      title: "Gigi",
      kind: "Логотип",
      group: "Логотипи",
      text: "Каліграфічний напис на акварельній плямі пудрово-рожевого кольору.",
      link: "https://www.figma.com/design/gtmRW1t1M9CTwN3LFZKs0u/Logo",
      images: [
        { src: 'img/works/04-gigi-1.webp', small: 'img/works/04-gigi-1-s.webp', w: 1080, h: 1078, alt: "Логотип Gigi: біла каліграфія на рожевій акварелі" },
      ],
    },
    {
      id: "shokoladna-fabryka",
      title: "Шоколадна фабрика",
      kind: "Рекламний креатив",
      group: "Сторіс",
      text: "Вакансія в Гамбурзі, подана як кадр із казки про шоколад. Зарплату, місто й умови видно з першого погляду.",
      link: "https://www.figma.com/design/jSRIVm0eoK7IUztx5TzmMu/Untitled",
      images: [
        { src: 'img/works/05-shokoladna-fabryka-1.webp', small: 'img/works/05-shokoladna-fabryka-1-s.webp', w: 1080, h: 1922, alt: "Креатив «Шоколадна фабрика»: робота в Німеччині, від 2500 євро на місяць" },
      ],
    },
    {
      id: "christmas-gnome",
      title: "Christmas Gnome",
      kind: "Картки товару",
      group: "Інфографіка",
      text: "Дві картки для новорічного гнома: одна з перевагами, друга чиста, без зайвих слів. Сніг, гірлянди й дерево створюють настрій ще до тексту.",
      link: "https://www.figma.com/design/rKCn9WE1QP5JwjK9ItlBBi/Untitled",
      images: [
        { src: 'img/works/06-christmas-gnome-1.webp', small: 'img/works/06-christmas-gnome-1-s.webp', w: 1080, h: 1543, alt: "Картка з трьома перевагами гнома" },
        { src: 'img/works/06-christmas-gnome-2.webp', small: 'img/works/06-christmas-gnome-2-s.webp', w: 1080, h: 1543, alt: "Чиста картка з гномом на дерев’яній підставці" },
      ],
    },
    {
      id: "vogue",
      title: "Vogue",
      kind: "Обкладинка журналу",
      group: "Колажі",
      text: "Концепт обкладинки, де героїня номера я сама. Ліпнина, пудровий фон і заголовки кольору капучино.",
      link: "",
      images: [
        { src: 'img/works/07-vogue-1.webp', small: 'img/works/07-vogue-1-s.webp', w: 1080, h: 1920, alt: "Концепт обкладинки Vogue з Мірославою Довженко в білому костюмі" },
      ],
    },
    {
      id: "nana",
      title: "Nana",
      kind: "Колаж",
      group: "Колажі",
      text: "Колаж у настрої аніме «Nana»: темне мереживо, ланцюги, полуниця й кадри з моєї зйомки.",
      link: "",
      images: [
        { src: 'img/works/08-nana-1.webp', small: 'img/works/08-nana-1-s.webp', w: 1080, h: 1718, alt: "Колаж із фотографій Міри та кадрів аніме «Nana»" },
      ],
    },
    {
      id: "perfumery",
      title: "Perfumery",
      kind: "Постер",
      group: "Мудборди",
      text: "Полиця ароматів на одному аркуші: Tom Ford, Victoria’s Secret, Miss Dior, Yves Saint Laurent та інші.",
      link: "",
      images: [
        { src: 'img/works/09-perfumery-1.webp', small: 'img/works/09-perfumery-1-s.webp', w: 1080, h: 1350, alt: "Постер із добіркою парфумів на персиковому тлі" },
      ],
    },
    {
      id: "moodboard",
      title: "Moodboard Lifestyle",
      kind: "Мудборд",
      group: "Мудборди",
      text: "Мереживо, макіяж, круасан з малиною і матча з полуницею. Звідси взято й кольори цього сайту: Pink Marshmallow та Chocolate Fondant з палітри Pantone.",
      link: "",
      images: [
        { src: 'img/works/10-moodboard-1.webp', small: 'img/works/10-moodboard-1-s.webp', w: 2000, h: 1414, alt: "Мудборд Lifestyle: мереживо, косметика, матча та зразки Pantone" },
      ],
    },
    {
      id: "mechanix",
      title: "Mechanix",
      kind: "Сторіс",
      group: "Сторіс",
      text: "Три сторіс про рукавиці для магазину Abrams: копії проти оригіналу, промо й знайомий біль, коли екіпірування підводить.",
      link: "",
      images: [
        { src: 'img/works/11-mechanix-1.webp', small: 'img/works/11-mechanix-1-s.webp', w: 1080, h: 1920, alt: "Чому дешеві аналоги — це викинуті гроші?" },
        { src: 'img/works/11-mechanix-2.webp', small: 'img/works/11-mechanix-2-s.webp', w: 1080, h: 1920, alt: "Легендарні Mechanix в Abrams" },
        { src: 'img/works/11-mechanix-3.webp', small: 'img/works/11-mechanix-3-s.webp', w: 1080, h: 1920, alt: "Кілька днів навантажень, і від нових рукавиць залишились ганчірки?" },
      ],
    },
    {
      id: "abrams",
      title: "Abrams",
      kind: "Сторіс",
      group: "Сторіс",
      text: "Три сторіс про зимові куртки: чому купують саме тут, від чого мерзнеш і що вдягнути натомість.",
      link: "",
      images: [
        { src: 'img/works/12-abrams-1.webp', small: 'img/works/12-abrams-1-s.webp', w: 1080, h: 1920, alt: "Чому купують в Abrams, а не в інших магазинах?" },
        { src: 'img/works/12-abrams-2.webp', small: 'img/works/12-abrams-2-s.webp', w: 1080, h: 1920, alt: "Ти швидко замерзаєш" },
        { src: 'img/works/12-abrams-3.webp', small: 'img/works/12-abrams-3-s.webp', w: 1080, h: 1920, alt: "Viktos, ексклюзивні куртки" },
      ],
    },
    {
      id: "just-do-it",
      title: "Don’t shy, just do it",
      kind: "Банер-колаж",
      group: "Колажі",
      text: "Кімната маленьких радощів: книжки, свічки, кіт на дивані й матча з полуницею на столику. А посередині я.",
      link: "",
      images: [
        { src: 'img/works/13-just-do-it-1.webp', small: 'img/works/13-just-do-it-1-s.webp', w: 2600, h: 1300, alt: "Банер-колаж: Міра на дивані серед постерів, котів, книжок і напоїв" },
      ],
    },
  ],
};
