const defaults = {
  name: 'Алексей',
  age: 50,
  dateLabel: '4 января 2027',
  timeLabel: '15:00',
  // Pushkin uses Moscow time (UTC+3), so the deadline stays correct for guests abroad.
  eventDate: '2027-01-04T12:00:00.000Z',
  monthLabel: 'Январь',
  address: 'г. Пушкин, ул. Леонтьевская, д. 18',
  phone: '+7 921 751 26 97',
  phoneHref: '+79217512697',
  venue: 'МУЗЕЙ ДЛЯ ДРУЗЕЙ',
  venueImageUrl: 'https://kanoner.com/pics/2014/07/pushkyn-leontevskaja-ulyca-18-dom-kanobyo.jpg',
  mapUrl: 'https://yandex.ru/maps/?text=%D0%9C%D1%83%D0%B7%D0%B5%D0%B9%20%D0%B4%D0%BB%D1%8F%20%D0%B4%D1%80%D1%83%D0%B7%D0%B5%D0%B9%2C%20%D0%9B%D0%B5%D0%BE%D0%BD%D1%82%D1%8C%D0%B5%D0%B2%D1%81%D0%BA%D0%B0%D1%8F%2018%2C%20%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD',
  greeting: 'Дорогие гости!',
  intro: 'Внимание: объявлен апгрейд.',
  message: 'Алексею исполняется 50. Это не кризис — это версия 5.0. Впереди ещё много интересного, поэтому собираем самых близких. Берите с собой хорошее настроение и классные истории.',
  signoff: 'С любовью и чувством юмора, Алексей',
  contactText: 'По организационным вопросам можно написать Марии',
};

const runtimeConfig = globalThis.INVITATION_CONFIG ?? {};
export const invitation = {
  ...defaults,
  ...runtimeConfig,
  eventDate: new Date(runtimeConfig.eventDate ?? defaults.eventDate),
};
