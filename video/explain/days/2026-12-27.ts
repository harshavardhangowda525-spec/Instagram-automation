/** 27 December 2026. Every reel opens on a person. The short and long slots are swapped from yesterday. The reasons are in config/plans/2026-12-27.md. */
import type {Film, Story} from '../spec.ts';
const AUTO = {card: 'AI automations\nfor businesses', badge: 'AI\nautomations', icon: 'bolt', on: 'AI automations', word: 'AUTOMATION'}, APP = {card: 'Mobile apps\nfor businesses', badge: 'Mobile\napps', icon: 'phone', on: 'mobile apps', word: 'APP'};
const ORBIT: Story['promise'] = {k: 'orbit', name: 'Orbit', team: 'AI team', soon: 'coming soon'};
const PRICE = 'At Infinity Web and Apps, we build websites for small businesses in Bengaluru, for ₹10,000.';

export const notWelcome: Film = {
  project: 'website', shop: {name: 'Example bakery', kind: 'Bakery'},
  parts: [{title: 'What you do', ask: 'Say what\nyou do', icon: 'cake'}, {title: 'Where', ask: 'Say where\nyou are', icon: 'pin'}, {title: 'Who for', ask: 'Say who\nit is for', icon: 'person'}, {title: 'What next', ask: 'Say what\nto do next', icon: 'tick'}],
  beats: [
    {say: 'Do not write Welcome at the top of your website. It says nothing.', keys: ['Do not write', 'says nothing']},
    {say: 'That is the first line people read. Give it four jobs instead.', keys: ['first line', 'four jobs']},
    {say: 'Because Welcome does not tell them what you sell, or where you are.', keys: ['what you sell', 'where you are']},
    {say: 'One. Say what you do. Birthday cakes, baked fresh.', keys: ['what you do', 'Birthday cakes']},
    {say: 'Two. Say where you are. In Jayanagar, Bengaluru.', keys: ['where you are', 'Jayanagar']},
    {say: 'Three. Say who it is for. For home parties, and for offices.', keys: ['who it is for', 'home parties']},
    {say: 'Four. Say what to do next. One clear button. Order a cake.', keys: ['what to do next', 'Order a cake']},
    {say: `Now the top of your page is doing its job. ${PRICE}`, keys: ['doing its job', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us the first line on yours.', keys: ['WEBSITE']},
  ],
  story: {turn: 1, reply: 'Mine says Welcome.', aside: {icon: 'tick', text: 'Four jobs,\none screen'}, last: {skin: 'site', title: 'Sweet Corner', blocks: [{k: 'hero', text: 'Birthday cakes,\nbaked fresh', chips: ['Jayanagar', 'Homes', 'Offices']}, {k: 'photos', icons: ['cake', 'cookie', 'gift']}, {k: 'button', icon: 'bag', text: 'Order a cake'}]},
    hook: {k: 'draw', art: 'sign', on: 'It says'}, promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'site', title: 'Sweet Corner', blocks: [{k: 'hero', text: 'Welcome to\nour website'}, {k: 'row', icon: 'cross', a: 'What do you sell?', look: 'bad', on: 'what you sell'}, {k: 'row', icon: 'cross', a: 'Where are you?', look: 'bad', on: 'where you'}]}},
    parts: [
      {dock: 'Birthday cakes', p: {skin: 'site', title: 'Sweet Corner', blocks: [{k: 'hero', text: 'Birthday cakes,\nbaked fresh', on: 'Birthday cakes'}, {k: 'photos', icons: ['cake', 'cookie', 'cake'], on: 'baked fresh'}]}},
      {dock: 'In Jayanagar', p: {skin: 'site', title: 'Sweet Corner', blocks: [{k: 'hero', text: 'Birthday cakes,\nbaked fresh'}, {k: 'map', text: 'Jayanagar, Bengaluru', on: 'In Jayanagar'}]}},
      {dock: 'For home', p: {skin: 'site', title: 'Sweet Corner', blocks: [{k: 'row', icon: 'gift', a: 'Home parties', look: 'tint', on: 'For home'}, {k: 'row', icon: 'bag', a: 'Offices', look: 'tint', on: 'and for'}, {k: 'photos', icons: ['cake', 'heart', 'star'], on: 'offices'}]}},
      {dock: 'One clear', p: {skin: 'site', title: 'Sweet Corner', blocks: [{k: 'hero', text: 'Birthday cakes,\nbaked fresh', chips: ['Jayanagar', 'Homes', 'Offices']}, {k: 'button', icon: 'bag', text: 'Order a cake', on: 'One clear', tap: 'a cake', done: 'Order a cake'}]}},
    ]},
};
export const openOnFirst: Film = {
  project: 'website', shop: {name: 'Example shop', kind: 'Shop'}, parts: [],
  beats: [
    {say: 'Are you open on the first? You will answer that all week.', keys: ['open on the first', 'all week']},
    {say: 'What if everyone who asks got the answer straight away, while you serve the person in front of you?', keys: ['straight away', 'in front of you']},
    {say: 'We are Infinity Web and Apps. We build AI automations for businesses in Bengaluru.', keys: ['Infinity Web and Apps', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us what people ask you most.', keys: ['AUTOMATION']},
  ],
  story: {turn: 0, reply: 'They ask if we are open.', service: AUTO, parts: [],
    hook: {k: 'draw', art: 'openq', on: 'all week'},
    promise: {k: 'one', p: {skin: 'phone', title: 'Example bakery', blocks: [{k: 'say', who: 'Customer', text: 'Are you open on the 1st?', on: 'everyone'}, {k: 'say', who: 'Sent automatically', mine: true, text: 'Yes, from 11 AM to 6 PM. See you!', on: 'the answer'}, {k: 'row', icon: 'person', a: 'You: with a customer', look: 'good', on: 'while you'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'bolt', text: 'AI automations', look: 'tint'}, {k: 'row', icon: 'chat', a: 'Same question?', b: 'Answered for you', look: 'good', on: 'We build'}, {k: 'map', text: 'Bengaluru', on: 'for businesses'}]}}},
};
export const stampCard: Film = {
  project: 'website', shop: {name: 'Example cafe', kind: 'Cafe'},
  parts: [{title: 'In her phone', ask: 'It lives in\nher phone', icon: 'phone'}, {title: 'Your stamp', ask: 'You add\nthe stamp', icon: 'tick'}, {title: 'It grows', ask: 'She sees it\ngrow', icon: 'heart'}, {title: 'The reward', ask: 'It tells her\nit is ready', icon: 'gift'}],
  beats: [
    {say: 'Do not print another stamp card. She lost the last one.', keys: ['Do not print', 'lost the last one']},
    {say: 'Here is how a mobile app could keep it safe for her.', keys: ['mobile app', 'keep it safe']},
    {say: 'Because a lost card means starting again from zero. And who wants that?', keys: ['a lost card', 'from zero']},
    {say: 'One. The card lives in her phone. No paper to lose.', keys: ['in her phone', 'No paper']},
    {say: 'Two. You add the stamp. One tap at the counter, when she pays.', keys: ['add the stamp', 'One tap']},
    {say: 'Three. She watches it grow. Eight coffees done, two to go.', keys: ['watches it grow', 'two to go']},
    {say: 'Four. It tells her when the reward is ready. This coffee is free.', keys: ['the reward is ready', 'is free']},
    {say: 'So every stamp counts. At Infinity Web and Apps, we build mobile apps for businesses in Bengaluru.', keys: ['every stamp counts', 'mobile apps']},
    {say: 'Send us a message that says APP, and tell us what you do for your regulars.', keys: ['APP']},
  ],
  story: {turn: 2, reply: 'A free coffee after ten.', service: APP, aside: {icon: 'gift', text: 'Every stamp\ncounts'}, last: {skin: 'phone', title: 'Example cafe app', blocks: [{k: 'big', icon: 'cup', text: '10 of 10 stamps', look: 'good'}, {k: 'button', icon: 'gift', text: 'Use my free coffee'}]},
    hook: {k: 'draw', art: 'stamp', on: 'the last'}, promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'note', title: 'Paper stamp card', blocks: [{k: 'row', icon: 'cup', a: '9 of 10 stamps', look: 'good', then: 'a lost', to: {a: 'Card lost', look: 'bad', icon: 'cross'}}, {k: 'big', icon: 'repeat', text: 'Back to 0 of 10', look: 'bad', on: 'from zero'}]}},
    parts: [
      {dock: 'The card', p: {skin: 'phone', title: 'Example cafe app', blocks: [{k: 'big', icon: 'cup', text: 'Your coffee card', look: 'tint', on: 'The card'}, {k: 'row', icon: 'tick', a: '7 of 10 stamps', look: 'good', on: 'No paper'}]}},
      {dock: 'One tap', p: {skin: 'phone', title: 'At the counter', blocks: [{k: 'row', icon: 'person', a: 'Kavya', b: 'Paid for one coffee', look: 'plain'}, {k: 'button', icon: 'cup', text: 'Add a stamp', done: 'Stamp added', on: 'One tap', tap: 'when she'}, {k: 'row', icon: 'cup', a: '7 of 10', look: 'plain', on: 'at the', then: 'she pays', to: {a: '8 of 10', look: 'good', icon: 'tick'}}]}},
      {dock: 'it grow', p: {skin: 'phone', title: "Kavya's card", blocks: [{k: 'photos', icons: ['cup', 'cup', 'cup', 'cup'], on: 'it grow'}, {k: 'photos', icons: ['cup', 'cup', 'cup', 'cup'], on: 'Eight coffees'}, {k: 'row', icon: 'tick', a: '8 of 10 stamps', look: 'good', on: 'done'}, {k: 'row', icon: 'gift', a: '2 more to go', look: 'tint', on: 'two to'}]}},
      {dock: 'This coffee', p: {skin: 'phone', title: "Kavya's phone", blocks: [{k: 'toast', icon: 'gift', title: 'Example cafe', text: 'Your reward is ready', on: 'This coffee'}, {k: 'big', icon: 'cup', text: 'This one is free', look: 'good', on: 'is free'}]}},
    ]},
};
export const fourPlaces: Film = {
  project: 'website', shop: {name: 'Example cafe', kind: 'Cafe'}, parts: [],
  beats: [
    {say: 'You changed one price. Four places still show the old one.', keys: ['one price', 'the old one']},
    {say: 'What if you changed it once, and the other four all followed?', keys: ['changed it once', 'all followed']},
    {say: 'At Infinity Web and Apps, we build AI automations for jobs like this, for businesses in Bengaluru.', keys: ['Infinity Web and Apps', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us where your prices are written.', keys: ['AUTOMATION']},
  ],
  story: {turn: 3, reply: 'On the menu and the website.', service: AUTO, parts: [],
    hook: {k: 'draw', art: 'places', on: 'Four places'},
    promise: {k: 'one', p: {skin: 'note', title: 'Menu: ₹280, typed once', blocks: [{k: 'row', icon: 'globe', a: 'Website: ₹250', look: 'bad', then: 'the other', to: {a: 'Website: ₹280', look: 'good', icon: 'tick'}}, {k: 'row', icon: 'list', a: 'Price list: ₹250', look: 'bad', then: 'four all', to: {a: 'Price list: ₹280', look: 'good', icon: 'tick'}}, {k: 'row', icon: 'pin', a: 'Poster: ₹250', look: 'bad', then: 'all followed', to: {a: 'Poster: ₹280', look: 'good', icon: 'tick'}}, {k: 'row', icon: 'book', a: 'Catalogue: ₹250', look: 'bad', then: 'followed', to: {a: 'Catalogue: ₹280', look: 'good', icon: 'tick'}}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'bolt', text: 'AI automations', look: 'tint'}, {k: 'row', icon: 'pen', a: 'Change it once', look: 'good', on: 'jobs like'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}]}}},
};
export const lookYourselfUp: Film = {
  project: 'website', shop: {name: 'Example shop', kind: 'Shop'},
  parts: [{title: 'Is it you?', ask: 'Is it\nreally you?', icon: 'search'}, {title: 'The timings', ask: 'Are the\ntimings right?', icon: 'clock'}, {title: 'The photo', ask: 'How old is\nthe photo?', icon: 'camera'}, {title: 'The website', ask: 'Is there a\nwebsite?', icon: 'globe'}],
  beats: [
    {say: 'Pick up your phone. Search for your own shop. What comes up?', keys: ['your own shop', 'What comes up']},
    {say: 'Check four things, the way a new customer would.', keys: ['four things', 'new customer']},
    {say: 'Because people look you up before they visit. And you rarely see what they see.', keys: ['look you up', 'what they see']},
    {say: 'One. Is it really you? Check the name, and check the street.', keys: ['really you', 'the street']},
    {say: 'Two. Are the timings right? Look at Sunday. Look at the holidays.', keys: ['the timings right', 'the holidays']},
    {say: 'Three. How old is the photo? Is that still your board, and your work?', keys: ['How old', 'your board']},
    {say: 'Four. Is there a website to open? Tap it. Does it answer their questions?', keys: ['a website to open', 'answer their questions']},
    {say: `Found something wrong? Fix it today. ${PRICE}`, keys: ['Fix it today', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us what you found.', keys: ['WEBSITE']},
  ],
  story: {turn: 0, reply: 'My timings were wrong.', aside: {icon: 'search', text: 'Try it\nright now'}, last: {skin: 'search', title: 'your shop', blocks: [{k: 'row', icon: 'tick', a: 'Name and street', look: 'good'}, {k: 'row', icon: 'tick', a: 'Timings', look: 'good'}, {k: 'row', icon: 'tick', a: 'New photo', look: 'good'}, {k: 'row', icon: 'tick', a: 'A website to open', look: 'good'}]},
    hook: {k: 'draw', art: 'lookup', on: 'What comes'}, promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'phone', title: "A customer's phone", blocks: [{k: 'row', icon: 'search', a: 'Looks you up', look: 'tint', on: 'look you'}, {k: 'row', icon: 'pin', a: 'Decides to visit', look: 'plain', on: 'before they'}, {k: 'big', icon: 'person', text: 'What did they see?', look: 'bad', on: 'what they'}]}},
    parts: [
      {dock: 'Check the name', p: {skin: 'search', title: 'green leaf plants', blocks: [{k: 'row', icon: 'tick', a: 'Green Leaf Plants', b: 'Your name', look: 'good', on: 'the name'}, {k: 'map', text: '9th Cross? Or 4th?', on: 'the street'}]}},
      {dock: 'Look at Sunday', p: {skin: 'search', title: 'green leaf plants', blocks: [{k: 'row', icon: 'clock', a: 'Sunday: Closed', look: 'plain', on: 'Sunday', then: 'Look at the', to: {a: 'Sunday: Closed', b: 'But you are open!', look: 'bad', icon: 'cross'}}, {k: 'row', icon: 'calendar', a: '1 January: ?', look: 'plain', on: 'the holidays'}]}},
      {dock: 'Is that', p: {skin: 'search', title: 'green leaf plants', blocks: [{k: 'big', icon: 'camera', text: 'Photo from 2019', look: 'bad', on: 'Is that'}, {k: 'row', icon: 'cross', a: 'Your old board', look: 'bad', on: 'your board'}]}},
      {dock: 'Tap it', p: {skin: 'search', title: 'green leaf plants', blocks: [{k: 'button', icon: 'globe', text: 'Open website', on: 'Tap it', tap: 'Tap it', done: 'Opening…'}, {k: 'row', icon: 'rupee', a: 'Your prices?', look: 'plain', on: 'Does it'}, {k: 'row', icon: 'clock', a: 'Your timings?', look: 'plain', on: 'their questions'}]}},
    ]},
};

export const askOrbit: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'},
  parts: [{title: 'Not paid?', ask: 'Who has\nnot paid?', icon: 'rupee'}, {title: 'Tomorrow?', ask: 'What is on\ntomorrow?', icon: 'calendar'}, {title: 'This week?', ask: 'How was\nthis week?', icon: 'list'}, {title: 'Last visit?', ask: 'When did she\nlast come?', icon: 'person'}],
  beats: [
    {say: 'Who still owes you money? The answer is in three places.', keys: ['owes you money', 'three places']},
    {say: 'What if you could just ask? This is Orbit, an AI team for small businesses, coming soon.', keys: ['just ask', 'Orbit', 'AI team', 'coming soon']},
    {say: 'Because you know your business. You just do not have time to dig.', keys: ['your business', 'time to dig']},
    {say: 'Ask, who has not paid? You see the names, the amounts, and the due dates.', keys: ['has not paid', 'the due dates']},
    {say: 'Ask, what is on tomorrow? You see every booking, and who is coming.', keys: ['on tomorrow', 'every booking']},
    {say: 'Ask, how was this week? You see the bookings, and the new customers.', keys: ['this week', 'new customers']},
    {say: 'Ask, when did Meena last come? You see the date of her last visit.', keys: ['last come', 'her last visit']},
    {say: 'It can open the right page for you too. You ask, and it takes you there.', keys: ['the right page', 'takes you there']},
    {say: 'Orbit. The AI team for small businesses. Follow us, and see it first.', keys: ['Follow us']},
  ],
  story: {turn: 3, hook: {k: 'draw', art: 'owed', on: 'three places'}, promise: ORBIT,
    problem: {k: 'one', p: {skin: 'note', title: 'Where is it? (example)', blocks: [{k: 'row', icon: 'phone', a: 'In a chat?', look: 'plain', on: 'you know'}, {k: 'row', icon: 'book', a: 'In the notebook?', look: 'plain', on: 'You just'}, {k: 'row', icon: 'bag', a: 'In the bag of bills?', look: 'plain', on: 'to dig'}]}},
    parts: [
      {dock: 'You see', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'say', who: 'You', mine: true, text: 'Who has not paid?'}, {k: 'row', icon: 'person', a: 'Asha: ₹1,200', b: 'Due 20 December', look: 'bad', on: 'the names'}, {k: 'row', icon: 'person', a: 'Rohan: ₹800', b: 'Due 30 December', look: 'tint', on: 'the amounts'}]}},
      {dock: 'You see', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'say', who: 'You', mine: true, text: 'What is on tomorrow?'}, {k: 'row', icon: 'clock', a: '10 AM: Riya', b: 'Haircut', look: 'tint', on: 'every booking'}, {k: 'row', icon: 'clock', a: '12 PM: Neha', b: 'Hair colour', look: 'tint', on: 'who is'}]}},
      {dock: 'You see', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'say', who: 'You', mine: true, text: 'How was this week?'}, {k: 'row', icon: 'calendar', a: '42 bookings', look: 'good', on: 'the bookings'}, {k: 'row', icon: 'person', a: '6 new customers', look: 'good', on: 'new customers'}]}},
      {dock: 'You see', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'say', who: 'You', mine: true, text: 'When did Meena last come?'}, {k: 'row', icon: 'scissors', a: '14 November', b: 'Haircut', look: 'good', on: 'the date'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'say', who: 'You', mine: true, text: 'Open my unpaid invoices', on: 'the right'}, {k: 'row', icon: 'rupee', a: 'Asha: ₹1,200', b: 'Unpaid', look: 'bad', on: 'You ask'}, {k: 'row', icon: 'rupee', a: 'Rohan: ₹800', b: 'Unpaid', look: 'bad', on: 'takes you'}]}}},
};
export const quietWeek: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'}, parts: [],
  beats: [
    {say: 'The holidays end. The chairs go empty. Now what?', keys: ['go empty', 'Now what']},
    {say: 'Spark is an agent we are planning. It will suggest an offer, write it for you, and wait for your yes.', keys: ['Spark', 'we are planning', 'suggest an offer', 'your yes']},
    {say: 'It will join Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'The rest of the team comes first, and Spark comes later. Follow us, and watch it grow.', keys: ['Spark comes later', 'Follow us']},
  ],
  story: {turn: 2, icons: ['chat', 'calendar', 'rupee', 'book'], parts: [],
    hook: {k: 'draw', art: 'quiet', on: 'Now what'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Spark: planned', blocks: [{k: 'row', icon: 'calendar', a: 'Next week: quiet', look: 'bad', on: 'we are'}, {k: 'row', icon: 'gift', a: 'Idea: a weekday offer', look: 'tint', on: 'an offer'}, {k: 'row', icon: 'pen', a: 'Haircut + head massage', b: 'Weekdays only', look: 'tint', on: 'write it'}, {k: 'row', icon: 'clock', a: 'Waiting for your yes', look: 'good', on: 'wait for'}]}},
    problem: ORBIT},
};
export const herLanguage: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'},
  parts: [{title: 'Kannada', ask: 'She writes\nin Kannada', icon: 'chat'}, {title: 'Hindi', ask: 'He writes\nin Hindi', icon: 'chat'}, {title: 'Your price', ask: 'The price\nis yours', icon: 'rupee'}, {title: 'The booking', ask: 'It books\nthe visit', icon: 'calendar'}],
  beats: [
    {say: 'She writes in Kannada. You type in English. So she waits.', keys: ['in Kannada', 'she waits']},
    {say: 'Aria replies her way. Aria is the front desk in Orbit, an AI team for small businesses, coming soon.', keys: ['Aria', 'Orbit', 'AI team', 'coming soon']},
    {say: 'Because it is easier to ask in the language you speak at home.', keys: ['easier to ask', 'at home']},
    {say: 'A question comes in Kannada. The answer goes back in Kannada.', keys: ['comes in Kannada', 'back in Kannada']},
    {say: 'The next one is in Hindi. So the reply is in Hindi too.', keys: ['in Hindi', 'The next one']},
    {say: 'And the price is always yours. Aria reads it from your list.', keys: ['always yours', 'your list']},
    {say: 'Then Aria checks your free times, and books the visit in the same chat.', keys: ['your free times', 'books the visit']},
    {say: 'And when someone asks for a person, Aria hands the chat to you.', keys: ['asks for a person', 'to you']},
    {say: 'Aria, by Orbit. The AI team for small businesses. Follow us, and see it first.', keys: ['Follow us']},
  ],
  story: {turn: 1, hook: {k: 'draw', art: 'scripts', on: 'So she'}, promise: ORBIT,
    problem: {k: 'one', p: {skin: 'note', title: 'At home (example)', blocks: [{k: 'row', icon: 'chat', a: 'ಕನ್ನಡ', b: 'Kannada', look: 'tint', on: 'easier'}, {k: 'row', icon: 'chat', a: 'हिन्दी', b: 'Hindi', look: 'tint', on: 'the language'}, {k: 'row', icon: 'chat', a: 'English', look: 'tint', on: 'you speak'}]}},
    parts: [
      {dock: 'The answer', p: {skin: 'orbit', title: 'Aria, by Orbit', blocks: [{k: 'say', who: 'Customer, on your website', text: 'ನಾಳೆ ಸಮಯ ಇದೆಯಾ?'}, {k: 'say', who: 'Aria', mine: true, text: 'ಹೌದು, ನಾಳೆ 4 ಗಂಟೆಗೆ ಇದೆ.', on: 'goes back'}, {k: 'row', icon: 'tick', a: 'Tomorrow, 4 PM is free', look: 'good', on: 'in Kannada'}]}},
      {dock: 'So the', p: {skin: 'orbit', title: 'Aria, by Orbit', blocks: [{k: 'say', who: 'Customer, on your website', text: 'कल समय है?'}, {k: 'say', who: 'Aria', mine: true, text: 'हाँ, कल 5 बजे समय है।', on: 'the reply'}, {k: 'row', icon: 'tick', a: 'Tomorrow, 5 PM is free', look: 'good', on: 'Hindi too'}]}},
      {dock: 'Aria reads', p: {skin: 'orbit', title: 'Your price list', blocks: [{k: 'row', icon: 'scissors', a: 'Haircut', b: '₹400', look: 'tint', on: 'Aria reads'}, {k: 'row', icon: 'star', a: 'Hair spa', b: '₹900', look: 'tint', on: 'from your'}, {k: 'row', icon: 'pen', a: 'You set these', look: 'good', on: 'list'}]}},
      {dock: 'and books', p: {skin: 'orbit', title: 'Aria, by Orbit', blocks: [{k: 'say', who: 'Lakshmi', text: 'ಸರಿ, 4 ಗಂಟೆಗೆ ಬರ್ತೀನಿ.'}, {k: 'row', icon: 'calendar', a: 'Tomorrow, 4 PM', b: 'Free', look: 'plain', then: 'books the', to: {a: 'Tomorrow, 4 PM', b: 'Lakshmi, booked', look: 'good', icon: 'tick'}}, {k: 'say', who: 'Aria', mine: true, text: 'ಬುಕ್ ಆಗಿದೆ!', on: 'the same'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Your inbox', blocks: [{k: 'say', who: 'Customer', text: 'Can I talk to someone?', on: 'asks for'}, {k: 'toast', icon: 'person', title: 'This chat is yours now', text: 'A customer wants to talk to you', on: 'hands the'}]}}},
};
export const shoebox: Film = {
  project: 'orbit', shop: {name: 'Example shop', kind: 'Shop'}, parts: [],
  beats: [
    {say: 'Where are all the December bills? In a shoebox. And your accountant wants them.', keys: ['December bills', 'a shoebox', 'accountant']},
    {say: 'With Khata, you take a photo of each bill. Then the month is on one page, ready to print.', keys: ['Khata', 'a photo', 'one page', 'ready to print']},
    {say: 'Khata keeps the books in Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'One page, not one big box. Follow us, and see it first.', keys: ['One page', 'Follow us']},
  ],
  story: {turn: 1, icons: ['camera', 'tick', 'list', 'book'], parts: [],
    hook: {k: 'draw', art: 'shoebox', on: 'a shoebox'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Khata, by Orbit', blocks: [{k: 'row', icon: 'camera', a: 'Photo of a bill', b: 'Shop supplies, ₹1,850', look: 'tint', on: 'a photo'}, {k: 'sum', title: 'December: 3 bills', rows: [['Shop supplies', '₹1,850'], ['Electricity', '₹3,200'], ['Rent', '₹18,000']], on: 'the month'}, {k: 'button', icon: 'note', text: 'Print or save', on: 'ready to'}]}},
    problem: ORBIT},
};
export const runningLate: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'}, parts: [],
  beats: [
    {say: 'She is twenty minutes late. And your next customer is at five.', keys: ['twenty minutes late', 'at five']},
    {say: 'Aria checks the gap. If there is room, she can still come, and you are told. If not, Aria offers another time.', keys: ['Aria', 'you are told', 'another time']},
    {say: 'Aria is the front desk in Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'You keep working. Your day keeps moving. Follow us, and see it first.', keys: ['keep working', 'Follow us']},
  ],
  story: {turn: 0, icons: ['chat', 'clock', 'calendar', 'tick'], parts: [],
    hook: {k: 'draw', art: 'late', on: 'your next'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Aria, by Orbit', blocks: [{k: 'say', who: 'Riya, on your website', text: 'I am 20 minutes late, sorry!'}, {k: 'row', icon: 'clock', a: 'Room before 5 PM?', look: 'tint', on: 'the gap'}, {k: 'row', icon: 'tick', a: 'Yes: come, and you are told', look: 'good', on: 'If there'}, {k: 'row', icon: 'calendar', a: 'No: another time', look: 'plain', on: 'If not'}]}},
    problem: ORBIT},
};
