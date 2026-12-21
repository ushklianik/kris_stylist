// Образы для новогодней рулетки. Используется и фронтом, и эндпоинтами.
// Правило названий: стильным образам — кринжовые названия, кринжовым — пафосно-стильные. Только по-русски, без иностранных слов.
// kind нигде не показываем пользователю.
// Фото: public/looks/<id>.webp

export const LOOKS = [
  { id: 'look-01', kind: 'stylish', name: 'Фламинго после корпоратива' },
  { id: 'look-02', kind: 'stylish', name: 'Сугроб, который выиграл в лотерею' },
  { id: 'look-03', kind: 'stylish', name: 'Тётя Люда вышла за хлебом' },
  { id: 'look-04', kind: 'stylish', name: 'Леденец, который устал' },
  { id: 'look-05', kind: 'stylish', name: 'Пижама сбежала за мандаринами' },
  { id: 'look-06', kind: 'stylish', name: 'Супергероиня на пенсии' },
  { id: 'look-07', kind: 'stylish', name: 'Курочка в фольге' },
  { id: 'look-08', kind: 'stylish', name: 'Звёздное небо над подъездом' },
  { id: 'look-09', kind: 'stylish', name: 'Шторы из бабушкиной гостиной' },
  { id: 'look-10', kind: 'stylish', name: 'Обивка от дивана' },
  { id: 'look-11', kind: 'stylish', name: 'Русалка на планёрке' },
  { id: 'look-12', kind: 'stylish', name: 'Щелкунчик ушёл в загул' },
  { id: 'look-13', kind: 'cringe', name: 'Багряное искушение' },
  { id: 'look-14', kind: 'stylish', name: 'Люстра из Дома культуры' },
  { id: 'look-15', kind: 'cringe', name: 'Игристая элегантность' },
  { id: 'look-16', kind: 'cringe', name: 'Снежная элегантность на двоих' },
  { id: 'look-17', kind: 'cringe', name: 'Вечнозелёная вертикаль' },
  { id: 'look-18', kind: 'cringe', name: 'Авангард в стеклянных сферах' },
  { id: 'look-19', kind: 'stylish', name: 'Ёлка, которую не выбросили до марта' },
  { id: 'look-20', kind: 'cringe', name: 'Изумрудное послевкусие' },
  { id: 'look-21', kind: 'cringe', name: 'Изумруд и розовый кварц' },
  { id: 'look-22', kind: 'cringe', name: 'Рождественский смокинг' },
  { id: 'look-23', kind: 'cringe', name: 'Алая премьера' },
  { id: 'look-24', kind: 'cringe', name: 'Бордо урожая 2027' },
  { id: 'look-25', kind: 'stylish', name: 'Чайка в жемчугах' },
  { id: 'look-26', kind: 'stylish', name: 'Бухгалтерия на корпоративе' },
  { id: 'look-27', kind: 'stylish', name: 'Подарок, который забыли распаковать' },
];

export const LOOK_IDS = LOOKS.map((l) => l.id);
