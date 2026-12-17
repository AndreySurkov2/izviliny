/* Чтобы добавить товар, скопируйте любой блок из products и поменяйте поля. price: число (рубли) или null для «Цена по запросу». priceFrom: true покажет «от». image: путь к фото. featured: true покажет товар на главной. demo: true помечает примерный товар, удалите это поле у настоящих. */
window.IZ_PRODUCTS = {
  "categories": [
    {
      "id": "gifts",
      "name": "Подарки"
    },
    {
      "id": "decor",
      "name": "Декор"
    },
    {
      "id": "figures",
      "name": "Фигурки на заказ"
    },
    {
      "id": "toppers",
      "name": "Топперы для стаканов"
    },
    {
      "id": "jewelry",
      "name": "Украшения и аксессуары"
    },
    {
      "id": "spaces",
      "name": "Оформление пространств"
    },
    {
      "id": "photozones",
      "name": "Фотозоны"
    },
    {
      "id": "custom",
      "name": "Индивидуальные проекты"
    }
  ],
  "products": [
    {
      "id": "gift-brainstorm",
      "category": "gifts",
      "name": "Подарочный набор «Мозговой штурм»",
      "short": "Набор весёлых сувениров в яркой коробке.",
      "description": "Несколько напечатанных сувениров, собранных в один подарок. Состав, цвета и надписи обсуждаем под повод и человека.",
      "image": "assets/img/mascot/xmas2.webp",
      "tone": "pink",
      "price": null,
      "priceFrom": false,
      "featured": true,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати, подбираем под задачу"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "gift-named",
      "category": "gifts",
      "name": "Именной сувенир с характером",
      "short": "Брелок, магнит или подставка с вашим именем.",
      "description": "Небольшая вещь с именем или короткой фразой. Подходит как подарок коллегам, друзьям и гостям праздника.",
      "image": "assets/img/mascot/heart.webp",
      "tone": "lav",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "decor-vase",
      "category": "decor",
      "name": "Ваза «Извилистая»",
      "short": "Ваза с рельефом, который ловит свет.",
      "description": "Рельефная ваза для сухоцветов или просто для красоты. Высоту, форму и цвет подбираем под ваш интерьер.",
      "image": "assets/img/mascot/vase.webp",
      "tone": "violet",
      "price": null,
      "priceFrom": false,
      "featured": true,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "decor-stand",
      "category": "decor",
      "name": "Подставка-завиток",
      "short": "Подставка для мелочей, телефона или кисточек.",
      "description": "Практичная вещь на стол с плавными изгибами. Можно сделать под конкретные предметы.",
      "image": "assets/img/mascot/idea.webp",
      "tone": "milk",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "figure-photo",
      "category": "figures",
      "name": "Фигурка по вашему фото",
      "short": "Мини-версия человека, питомца или героя.",
      "description": "Пришлите фото или рисунок, и мы сделаем объёмную фигурку. Стиль может быть смешным, милым или максимально похожим.",
      "image": "assets/img/mascot/thumbs.webp",
      "tone": "pink",
      "price": null,
      "priceFrom": false,
      "featured": true,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "figure-char",
      "category": "figures",
      "name": "Ваш персонаж в 3D",
      "short": "Талисман бренда или герой настольной игры.",
      "description": "Превратим логотип, маскота или персонажа в объёмную модель и напечатаем тираж.",
      "image": "assets/img/mascot/cool.webp",
      "tone": "lav",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "topper-heart",
      "category": "toppers",
      "name": "Топпер «Сердечко»",
      "short": "Топпер на стакан, который заметят все.",
      "description": "Лёгкий топпер для напитков. Форму, цвет и размер подбираем под ваши стаканы или кофейню.",
      "image": "assets/img/items/topper.svg",
      "tone": "milk",
      "price": null,
      "priceFrom": false,
      "featured": true,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "под ваш стакан"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "topper-name",
      "category": "toppers",
      "name": "Топпер с именем",
      "short": "Именные топперы для праздников и мероприятий.",
      "description": "Каждому гостю свой топпер с именем. Подходит для свадеб, дней рождения и корпоративов.",
      "image": "assets/img/items/topper.svg",
      "tone": "pink",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "под ваш стакан"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "jewelry-drop",
      "category": "jewelry",
      "name": "Серьги «Капля»",
      "short": "Лёгкие серьги необычной формы.",
      "description": "Небольшие украшения из лёгкого пластика. Цвет и форму можно менять под образ.",
      "image": "assets/img/items/jewelry.svg",
      "tone": "lav",
      "price": null,
      "priceFrom": false,
      "featured": true,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "jewelry-keychain",
      "category": "jewelry",
      "name": "Брелок «Мозги набекрень»",
      "short": "Брелок для ключей, сумки или рюкзака.",
      "description": "Забавный брелок с вашим дизайном. Хорошо работает как мерч для команды.",
      "image": "assets/img/mascot/wow.webp",
      "tone": "violet",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "space-panels",
      "category": "spaces",
      "name": "Шестигранные панели",
      "short": "Объёмные панели для стены кафе, студии или комнаты.",
      "description": "Набор панелей, из которого собирается любой узор. Цвета подбираем под вашу палитру.",
      "image": "assets/img/items/space.svg",
      "tone": "violet",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "space-letters",
      "category": "spaces",
      "name": "Объёмные буквы",
      "short": "Название бренда или слово для стены и витрины.",
      "description": "Объёмные буквы нужного размера. Можно добавить подсветку на этапе проектирования.",
      "image": "assets/img/mascot/point.webp",
      "tone": "pink",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "photo-arch",
      "category": "photozones",
      "name": "Арка для фотозоны",
      "short": "Яркая арка для праздника и съёмок.",
      "description": "Декор для фотозоны из напечатанных элементов. Придумаем форму под тему мероприятия.",
      "image": "assets/img/items/photozone.svg",
      "tone": "lav",
      "price": null,
      "priceFrom": false,
      "featured": true,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "photo-party",
      "category": "photozones",
      "name": "Фотозона к празднику",
      "short": "Декор и мелкие детали для детского праздника или вечеринки.",
      "description": "Комплект элементов под тему: цифры, буквы, фигурки, подставки.",
      "image": "assets/img/mascot/laugh.webp",
      "tone": "milk",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "пластик для 3D-печати"
        ],
        [
          "Размер",
          "по согласованию"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "custom-part",
      "category": "custom",
      "name": "Деталь под вашу задачу",
      "short": "Корпус, крепление, переходник, запчасть.",
      "description": "Если есть файл модели, проверим его и напечатаем. Если файла нет, нарисуем по размерам и фото.",
      "image": "assets/img/mascot/think.webp",
      "tone": "violet",
      "price": null,
      "priceFrom": false,
      "featured": false,
      "demo": true,
      "details": [
        [
          "Материал",
          "подбираем под нагрузку"
        ],
        [
          "Размер",
          "по чертежу или образцу"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    },
    {
      "id": "custom-project",
      "category": "custom",
      "name": "Проект «с нуля»",
      "short": "Расскажите идею, а мы придумаем, как её напечатать.",
      "description": "Для задач, которые не вписываются в каталог. Обсудим идею, предложим варианты и согласуем результат.",
      "image": "assets/img/mascot/spool.webp",
      "tone": "pink",
      "price": null,
      "priceFrom": false,
      "featured": true,
      "demo": true,
      "details": [
        [
          "Материал",
          "обсуждаем"
        ],
        [
          "Размер",
          "обсуждаем"
        ],
        [
          "Срок",
          "уточняется при заказе"
        ]
      ]
    }
  ]
};
