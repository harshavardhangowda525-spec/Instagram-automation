/** 26 December 2026. Every reel opens on a drawn scene. Five are short (one idea, four lines), five are long. */
import type {Film, Story} from '../spec.ts';
const AUTO = {card: 'AI automations\nfor businesses', badge: 'AI\nautomations', icon: 'bolt', on: 'AI automations', word: 'AUTOMATION'}, APP = {card: 'Mobile apps\nfor businesses', badge: 'Mobile\napps', icon: 'phone', on: 'mobile apps', word: 'APP'};
const ORBIT: Story['promise'] = {k: 'orbit', name: 'Orbit', team: 'AI team', soon: 'coming soon'};

export const cancelled: Film = {
  project: 'website', shop: {name: 'Example salon', kind: 'Salon'}, parts: [],
  beats: [
    {say: 'Your five o’clock just cancelled. Now that hour is empty.', keys: ['just cancelled', 'empty']},
    {say: 'What if the next person waiting got a message straight away, and said yes?', keys: ['next person waiting', 'said yes']},
    {say: 'At Infinity Web and Apps, we build AI automations for jobs like this, for businesses in Bengaluru.', keys: ['Infinity Web and Apps', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us what happens when someone cancels.', keys: ['AUTOMATION']},
  ],
  story: {turn: 2, reply: 'I call people one by one.', service: AUTO, parts: [],
    hook: {k: 'draw', art: 'chair', on: 'just cancelled'},
    promise: {k: 'one', p: {skin: 'note', title: 'Waiting list (example)', blocks: [{k: 'row', icon: 'cross', a: '5 PM: empty', look: 'bad', then: 'said yes', to: {a: '5 PM: Asha', b: 'Booked', look: 'good', icon: 'tick'}}, {k: 'say', who: 'Sent automatically', text: '5 PM is free today. Want it?', on: 'waiting'}, {k: 'say', who: 'Asha', mine: true, text: 'Yes!', on: 'and said'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'bolt', text: 'AI automations', look: 'tint'}, {k: 'row', icon: 'chat', a: 'Empty slot?', b: 'Ask the next person', look: 'good', on: 'jobs'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}]}}},
};

export const endOfDay: Film = {
  project: 'website', shop: {name: 'Example shop', kind: 'Shop'}, parts: [],
  beats: [
    {say: 'Your shop is shut. And you are still adding up the day.', keys: ['shut', 'still adding']},
    {say: 'What if the day came to your phone, already added up? Sales, orders, and what is running low.', keys: ['already added up']},
    {say: 'We are Infinity Web and Apps. We build AI automations for businesses in Bengaluru.', keys: ['Infinity Web and Apps', 'AI automations']},
    {say: 'Send us a message that says AUTOMATION, and tell us what you still do after closing time.', keys: ['AUTOMATION']},
  ],
  story: {turn: 0, reply: 'I count the cash and orders.', service: AUTO, parts: [],
    hook: {k: 'draw', art: 'shopOwner', on: 'still adding'},
    promise: {k: 'one', p: {skin: 'phone', title: 'Your day', blocks: [{k: 'toast', icon: 'moon', title: 'Shop closed', text: 'Here is your day', on: 'the day came'}, {k: 'row', icon: 'rupee', a: 'Sales: ₹14,200', look: 'good', on: 'Sales'}, {k: 'row', icon: 'bag', a: 'Orders: 31', look: 'tint', on: 'orders'}, {k: 'row', icon: 'bell', a: 'Low: milk, sugar', look: 'bad', on: 'running low'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'bolt', text: 'AI automations', look: 'tint'}, {k: 'row', icon: 'moon', a: 'The day, added up', look: 'good', on: 'We build'}, {k: 'map', text: 'Bengaluru', on: 'for businesses'}]}}},
};
export const sameCake: Film = {
  project: 'website', shop: {name: 'Example bakery', kind: 'Bakery'}, parts: [],
  beats: [
    {say: 'Same cake. Two photos. Which one would you order?', keys: ['Same cake', 'Which one']},
    {say: 'On your website, the photo speaks before you do. So put your best one first.', keys: ['the photo speaks', 'best one first']},
    {say: 'We are Infinity Web and Apps. We build websites for small businesses in Bengaluru, for ₹10,000.', keys: ['Infinity Web and Apps', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us what you sell.', keys: ['WEBSITE']},
  ],
  story: {turn: 1, reply: 'I bake birthday cakes.', parts: [],
    hook: {k: 'draw', art: 'photos', on: 'Which one'},
    promise: {k: 'one', p: {skin: 'site', title: 'Sweet Corner', blocks: [{k: 'big', icon: 'camera', text: 'Dark, blurry photo', look: 'bad', then: 'best one', to: {icon: 'cake', text: 'Your best photo', look: 'good'}}, {k: 'button', icon: 'bag', text: 'Order this cake', on: 'first'}]}},
    problem: {k: 'one', p: {skin: 'note', title: 'Infinity Web & Apps', blocks: [{k: 'big', icon: 'globe', text: 'Websites', look: 'tint'}, {k: 'map', text: 'Bengaluru', on: 'Bengaluru'}, {k: 'row', icon: 'rupee', a: '₹10,000', look: 'good', on: '₹10,000'}]}}},
};
export const fiveTaps: Film = {
  project: 'website', shop: {name: 'Example cafe', kind: 'Cafe'},
  parts: [{title: 'Look first', ask: 'No sign-up\nto look', icon: 'search'}, {title: 'The usual', ask: 'The usual,\non top', icon: 'heart'}, {title: 'Saved', ask: 'Type it once,\nnever again', icon: 'pen'}, {title: 'One button', ask: 'One button\nto order', icon: 'tick'}],
  beats: [
    {say: 'Five taps to order a coffee. Your customer gave up at three.', keys: ['Five taps', 'gave up']},
    {say: 'Here is how a mobile app could bring it down to two.', keys: ['mobile app', 'down to two']},
    {say: 'Because every extra screen is one more chance to put the phone away.', keys: ['extra screen', 'put the phone away']},
    {say: 'One. No sign-up to look around. Show the menu first, and ask for a name only when they order.', keys: ['No sign-up', 'the menu first']},
    {say: 'Two. The usual, on top. Their last order is waiting when the app opens.', keys: ['The usual', 'last order']},
    {say: 'Three. Type it once. The name and the address are saved for next time.', keys: ['Type it once', 'are saved']},
    {say: 'Four. One clear button. They tap it, and the screen says the order is in.', keys: ['One clear button', 'order is in']},
    {say: 'So, open, tap, tap, done. At Infinity Web and Apps, we build mobile apps for businesses in Bengaluru.', keys: ['done', 'mobile apps']},
    {say: 'Send us a message that says APP, and tell us how your customers order today.', keys: ['APP']},
  ],
  story: {turn: 3, reply: 'They call, or message me.', service: APP, aside: {icon: 'phone', text: 'Two taps,\nnot five'}, last: {skin: 'phone', title: 'Example cafe app', blocks: [{k: 'row', icon: 'cup', a: 'Filter coffee', b: 'Your usual', look: 'plain', then: 'tap', to: {a: 'Filter coffee', b: 'Tap one', look: 'good', icon: 'tick'}}, {k: 'button', icon: 'bag', text: 'Order', done: 'Tap two: order is in', tap: 'done'}, {k: 'row', icon: 'clock', a: 'Ready in 10 minutes', look: 'good', on: 'done'}]},
    hook: {k: 'draw', art: 'taps', on: 'gave up'},
    promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'phone', title: 'Too many screens', blocks: [{k: 'row', icon: 'person', a: 'Make an account', look: 'plain', on: 'every'}, {k: 'row', icon: 'pen', a: 'Type your address', look: 'plain', on: 'screen'}, {k: 'row', icon: 'list', a: 'Choose from 40 items', look: 'plain', on: 'chance'}, {k: 'row', icon: 'cross', a: 'Maybe later', look: 'bad', on: 'put the phone'}]}},
    parts: [
      {dock: 'Show the', p: {skin: 'phone', title: 'The menu', blocks: [{k: 'photos', icons: ['cup', 'cookie', 'cake'], on: 'Show the'}, {k: 'row', icon: 'cup', a: 'Filter coffee', b: '₹60', look: 'tint', on: 'menu'}, {k: 'row', icon: 'cup', a: 'Masala tea', b: '₹40', look: 'tint', on: 'first'}, {k: 'row', icon: 'person', a: 'Your name?', b: 'Asked at the end', look: 'good', on: 'only when'}]}},
      {dock: 'Their last', p: {skin: 'phone', title: 'Good morning', blocks: [{k: 'big', icon: 'heart', text: 'Your usual', look: 'tint', on: 'Their last'}, {k: 'row', icon: 'tick', a: 'Filter coffee', b: 'Ordered last time', look: 'good', on: 'is waiting'}]}},
      {dock: 'The name', p: {skin: 'phone', title: 'Your details', blocks: [{k: 'row', icon: 'person', a: 'Kavya', b: 'Typed once', look: 'plain', on: 'The name', then: 'are saved', to: {a: 'Kavya', b: 'Saved', look: 'good', icon: 'tick'}}, {k: 'row', icon: 'pin', a: '4th Cross, Jayanagar', b: 'Typed once', look: 'plain', on: 'address', then: 'are saved', to: {a: '4th Cross, Jayanagar', b: 'Saved', look: 'good', icon: 'tick'}}, {k: 'big', icon: 'clock', text: 'Ready for next time', look: 'tint', on: 'next time'}]}},
      {dock: 'They tap', p: {skin: 'phone', title: 'Your order', blocks: [{k: 'row', icon: 'cup', a: 'Filter coffee', b: '₹60', look: 'tint'}, {k: 'button', icon: 'bag', text: 'Order now', done: 'Ordered', tap: 'tap it'}, {k: 'big', icon: 'tick', text: 'Your order is in', look: 'good', on: 'the order'}]}},
    ]},
};
export const threePages: Film = {
  project: 'website', shop: {name: 'Example studio', kind: 'Studio'},
  parts: [{title: 'Home', ask: 'Page one:\nhome', icon: 'door'}, {title: 'What you sell', ask: 'Page two:\nwhat you sell', icon: 'bag'}, {title: 'Reach you', ask: 'Page three:\nreach you', icon: 'pin'}, {title: 'Later', ask: 'What can\nwait', icon: 'clock'}],
  beats: [
    {say: 'Planning ten pages for your website? Start with three.', keys: ['ten pages', 'Start with three']},
    {say: 'Here is what goes on each one, and what can wait.', keys: ['each one', 'can wait']},
    {say: 'Because on a crowded website, it is easy to get lost, and easy to leave.', keys: ['get lost', 'easy to leave']},
    {say: 'Page one. Home. What you do, where you are, and one clear button.', keys: ['Home', 'one clear button']},
    {say: 'Page two. What you sell. Each thing with its photo and its price.', keys: ['What you sell', 'its price']},
    {say: 'Page three. How to reach you. Your timings, your map, and a number to tap.', keys: ['reach you', 'number to tap']},
    {say: 'The rest can wait. The blog, the awards, the long story. Add them when you need them.', keys: ['can wait', 'when you need them']},
    {say: 'Keep it small and clear. At Infinity Web and Apps, we build websites for small businesses in Bengaluru, for ₹10,000.', keys: ['small and clear', '₹10,000']},
    {say: 'Send us a message that says WEBSITE, and tell us what goes on your first page.', keys: ['WEBSITE']},
  ],
  story: {turn: 0, reply: 'I teach yoga in Jayanagar.', aside: {icon: 'tick', text: 'Small\nand clear'}, last: {skin: 'site', title: 'Calm Yoga', blocks: [{k: 'hero', text: 'Yoga classes\nin Jayanagar', chips: ['Home', 'Classes', 'Visit us']}, {k: 'photos', icons: ['heart', 'star', 'camera']}, {k: 'button', icon: 'calendar', text: 'Book a class'}]},
    hook: {k: 'draw', art: 'pages', on: 'Start with'},
    promise: {k: 'cards'},
    problem: {k: 'one', p: {skin: 'site', title: 'A crowded site', blocks: [{k: 'hero', text: 'Welcome', chips: ['About', 'Blog', 'Team', 'News']}, {k: 'big', icon: 'search', text: 'Lost', look: 'bad', on: 'get lost'}]}},
    parts: [
      {dock: 'What you do', p: {skin: 'site', title: 'Calm Yoga', blocks: [{k: 'hero', text: 'Yoga classes\nfor beginners', on: 'What you do'}, {k: 'map', text: 'Jayanagar', on: 'where you are'}, {k: 'button', icon: 'calendar', text: 'Book a class', on: 'one clear'}]}},
      {dock: 'Each thing', p: {skin: 'site', title: 'Calm Yoga', blocks: [{k: 'photos', icons: ['heart', 'star', 'sun'], on: 'its photo'}, {k: 'row', icon: 'clock', a: 'Morning class', b: '₹1,500 a month', look: 'tint', on: 'its price'}, {k: 'row', icon: 'moon', a: 'Evening class', b: '₹1,800 a month', look: 'tint', on: 'price'}]}},
      {dock: 'Your timings', p: {skin: 'site', title: 'Calm Yoga', blocks: [{k: 'row', icon: 'clock', a: 'Open 6 AM to 8 PM', look: 'good', on: 'Your timings'}, {k: 'map', text: 'Jayanagar', on: 'your map'}, {k: 'button', icon: 'call', text: '080 0000 0000', done: 'Calling…', on: 'a number', tap: 'to tap'}]}},
      {dock: 'The blog', p: {skin: 'note', title: 'For later', blocks: [{k: 'row', icon: 'pen', a: 'Blog', look: 'plain', on: 'The blog'}, {k: 'row', icon: 'star', a: 'Awards', look: 'plain', on: 'the awards'}, {k: 'row', icon: 'note', a: 'The long story', look: 'plain', on: 'the long'}, {k: 'row', icon: 'tick', a: 'When you need them', look: 'good', on: 'when you'}]}},
    ]},
};

export const asksFirst: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'},
  parts: [{title: 'You say it', ask: 'You say it\nonce', icon: 'chat'}, {title: 'It shows you', ask: 'It shows\nyou first', icon: 'search'}, {title: 'Your yes', ask: 'It waits for\nyour yes', icon: 'tick'}, {title: 'Undo', ask: 'You can\nstill undo', icon: 'repeat'}],
  beats: [
    {say: 'Would you let AI message all your customers? Not without asking you.', keys: ['all your customers', 'without asking']},
    {say: 'This is Orbit, the manager of an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'Because one wrong message to everyone is hard to take back.', keys: ['wrong message', 'take back']},
    {say: 'First, you say it. Tell everyone booked tomorrow that we open at eleven.', keys: ['you say it', 'open at eleven']},
    {say: 'Then, it shows you. How many people, who they are, and the exact words.', keys: ['shows you', 'exact words']},
    {say: 'Now it waits. Nothing goes out until you say yes.', keys: ['it waits', 'say yes']},
    {say: 'Changed your mind? You still have two minutes to press undo.', keys: ['two minutes', 'undo']},
    {say: 'And when Orbit does something for you, you can ask why, and it tells you the reason.', keys: ['ask why', 'the reason']},
    {say: 'Your team, your yes. Orbit is coming soon. Follow us, and see it first.', keys: ['your yes', 'Follow us']},
  ],
  story: {turn: 1, hook: {k: 'draw', art: 'letters', on: 'Not without'}, promise: ORBIT,
    problem: {k: 'one', p: {skin: 'phone', title: 'Sent to everyone', blocks: [{k: 'say', who: 'Your shop (example)', mine: true, text: 'We are closed tomorrow', on: 'one wrong'}, {k: 'say', who: 'Meena', text: 'But I have a booking?', on: 'everyone'}, {k: 'row', icon: 'cross', a: 'Too late to stop', look: 'bad', on: 'hard'}]}},
    parts: [
      {dock: 'Tell everyone', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'say', who: 'You', mine: true, text: 'Tell everyone booked tomorrow that we open at 11', on: 'Tell everyone'}, {k: 'row', icon: 'clock', a: 'Opening at 11 AM', b: 'Tomorrow', look: 'tint', on: 'eleven'}]}},
      {dock: 'How many', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'row', icon: 'person', a: '6 people', b: 'Booked tomorrow', look: 'tint', on: 'How many'}, {k: 'row', icon: 'list', a: 'Meena, Riya, Asha…', look: 'plain', on: 'who they'}, {k: 'say', who: 'The message', mine: true, text: 'Hi Meena, we open at 11 AM tomorrow.', on: 'exact words'}]}},
      {dock: 'Nothing goes', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'row', icon: 'clock', a: 'Waiting for you', look: 'plain', on: 'Nothing goes', then: 'say yes', to: {a: 'You said yes', look: 'good', icon: 'tick'}}, {k: 'button', icon: 'tick', text: 'Yes, send it', done: 'Approved', on: 'until', tap: 'yes'}]}},
      {dock: 'You still', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'big', icon: 'clock', text: 'Goes in 2 minutes', look: 'tint', on: 'two minutes', then: 'undo', to: {icon: 'tick', text: 'Stopped. Nothing sent.', look: 'good'}}, {k: 'button', icon: 'repeat', text: 'Undo', done: 'Undone', on: 'to press', tap: 'undo'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Orbit', blocks: [{k: 'row', icon: 'calendar', a: 'Asha: booked at 4 PM', look: 'good', on: 'does something'}, {k: 'say', who: 'You', mine: true, text: 'Why?', on: 'ask why'}, {k: 'say', who: 'Orbit', text: 'She asked for 4 PM, and it was free.', on: 'it tells'}]}}},
};
export const yearEnd: Film = {
  project: 'orbit', shop: {name: 'Example shop', kind: 'Shop'}, parts: [],
  beats: [
    {say: 'The year ends on Thursday. Did you make money in December?', keys: ['on Thursday', 'make money']},
    {say: 'Khata keeps your books. Take a photo of a bill, add your sales, and see the month on one page.', keys: ['Khata', 'one page']},
    {say: 'It is one of the agents in Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'Next year, know your numbers. Follow us, and see it first.', keys: ['know your numbers', 'Follow us']},
  ],
  story: {turn: 3, icons: ['camera', 'rupee', 'book', 'list'], parts: [],
    hook: {k: 'draw', art: 'year', on: 'Thursday'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Khata, by Orbit', blocks: [{k: 'row', icon: 'camera', a: 'Bill photo: ₹2,300', look: 'tint', on: 'a photo'}, {k: 'row', icon: 'rupee', a: 'Sale: ₹8,500', look: 'tint', on: 'your sales'}, {k: 'sum', title: 'December', rows: [['Money in', '₹92,000'], ['Money out', '₹61,000'], ['Left', '₹31,000']], on: 'the month'}]}},
    problem: ORBIT},
};
export const dueAgain: Film = {
  project: 'orbit', shop: {name: 'Example salon', kind: 'Salon'},
  parts: [{title: 'How often', ask: 'You set\nhow often', icon: 'calendar'}, {title: 'It checks', ask: 'It checks\nfirst', icon: 'search'}, {title: 'One message', ask: 'One friendly\nmessage', icon: 'chat'}, {title: 'It stops', ask: 'It knows when\nto stop', icon: 'bell'}],
  beats: [
    {say: 'Five weeks ago she loved this haircut. Who reminds her?', keys: ['Five weeks', 'Who reminds her']},
    {say: 'Nudge can. It sends the reminders in Orbit, an AI team for small businesses, coming soon.', keys: ['Nudge', 'AI team', 'coming soon']},
    {say: 'Because she means to come back. She is busy, and the weeks go by.', keys: ['means to come back', 'the weeks go by']},
    {say: 'One. You set how often. A haircut, every five weeks. A dental check-up, every six months.', keys: ['how often', 'five weeks', 'six months']},
    {say: 'Two. It checks first. If she has already booked her next visit, Nudge says nothing.', keys: ['checks first', 'says nothing']},
    {say: 'Three. One friendly message. It has been a few weeks. Shall we book your next visit?', keys: ['One friendly message', 'next visit']},
    {say: 'Four. It knows when to stop. One message for each visit, and none at night.', keys: ['when to stop', 'none at night']},
    {say: 'And if she asks for no more messages, she gets no more.', keys: ['no more messages', 'gets no more']},
    {say: 'Nudge, by Orbit. The AI team for small businesses. Follow us, and see it first.', keys: ['Follow us']},
  ],
  story: {turn: 2, hook: {k: 'draw', art: 'hair', on: 'Who reminds'}, promise: {...ORBIT, name: 'Orbit'},
    problem: {k: 'one', p: {skin: 'note', title: "Riya's week (example)", blocks: [{k: 'row', icon: 'pen', a: 'Get a haircut', look: 'tint', on: 'she means'}, {k: 'row', icon: 'clock', a: 'Next week', look: 'plain', on: 'She is busy'}, {k: 'row', icon: 'cross', a: 'Next month', look: 'bad', on: 'the weeks'}]}},
    parts: [
      {dock: 'A haircut', p: {skin: 'orbit', title: 'Your services', blocks: [{k: 'row', icon: 'scissors', a: 'Haircut', b: 'Every 5 weeks', look: 'tint', on: 'A haircut'}, {k: 'row', icon: 'heart', a: 'Dental check-up', b: 'Every 6 months', look: 'tint', on: 'A dental'}, {k: 'row', icon: 'pen', a: 'You choose', look: 'good', on: 'every six'}]}},
      {dock: 'If she', p: {skin: 'orbit', title: 'Nudge, by Orbit', blocks: [{k: 'row', icon: 'person', a: 'Riya: haircut due', look: 'plain', on: 'If she'}, {k: 'row', icon: 'calendar', a: 'Next visit booked?', look: 'plain', on: 'already', then: 'next visit', to: {a: 'Yes, on Friday', look: 'good', icon: 'tick'}}, {k: 'big', icon: 'bell', text: 'No message needed', look: 'good', on: 'says nothing'}]}},
      {dock: 'It has', p: {skin: 'phone', title: "Asha's phone", blocks: [{k: 'say', who: 'Glow Salon', text: 'Hi Asha, it has been a few weeks since your haircut. Shall we book your next visit?', on: 'It has'}, {k: 'say', who: 'Asha', mine: true, text: 'Yes, Saturday please', on: 'your next'}]}},
      {dock: 'One message', p: {skin: 'orbit', title: 'Nudge, by Orbit', blocks: [{k: 'row', icon: 'chat', a: 'One for each visit', look: 'tint', on: 'One message'}, {k: 'big', icon: 'moon', text: 'Quiet at night', look: 'tint', on: 'none at'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Nudge, by Orbit', blocks: [{k: 'say', who: 'Neha', text: 'Please stop these messages', on: 'she asks'}, {k: 'big', icon: 'tick', text: 'Stopped', look: 'good', on: 'she gets'}]}}},
};
export const outTheDoor: Film = {
  project: 'orbit', shop: {name: 'Example studio', kind: 'Studio'}, parts: [],
  beats: [
    {say: 'The work is done. She is out of the door. And the bill?', keys: ['out of the door', 'the bill']},
    {say: 'Ledger makes it from her booking. The service and the price are already there. You check it, and send.', keys: ['Ledger', 'from her booking', 'You check it']},
    {say: 'It is the invoice agent in Orbit, an AI team for small businesses, coming soon.', keys: ['Orbit', 'AI team', 'coming soon']},
    {say: 'No visit without a bill. Follow us, and see it first.', keys: ['without a bill', 'Follow us']},
  ],
  story: {turn: 0, icons: ['calendar', 'note', 'rupee', 'tick'], parts: [],
    hook: {k: 'draw', art: 'door', on: 'the bill'},
    promise: {k: 'one', p: {skin: 'orbit', title: 'Ledger, by Orbit', blocks: [{k: 'row', icon: 'calendar', a: 'Booking: Kavya', b: 'Today, done', look: 'plain', on: 'her booking'}, {k: 'row', icon: 'note', a: 'Bridal trial', b: '₹2,500', look: 'tint', on: 'The service'}, {k: 'big', icon: 'pen', text: 'Draft, for you to check', look: 'tint', on: 'You check', then: 'send', to: {icon: 'tick', text: 'Sent to Kavya', look: 'good'}}]}},
    problem: ORBIT},
};
export const lateCall: Film = {
  project: 'orbit', shop: {name: 'Example clinic', kind: 'Clinic'},
  parts: [{title: 'Picks up', ask: 'It picks up\nthe call', icon: 'call'}, {title: 'Finds it', ask: 'It finds\nthe visit', icon: 'search'}, {title: 'Moves it', ask: 'It moves\nthe visit', icon: 'calendar'}, {title: 'Message', ask: 'It takes a\nmessage', icon: 'note'}],
  beats: [
    {say: 'Shop closed. But the phone is ringing. She wants to change tomorrow’s visit.', keys: ['ringing', 'tomorrow’s visit']},
    {say: 'Vox is the voice agent in Orbit, our AI team for small businesses. Coming by the end of January.', keys: ['Vox', 'voice agent', 'end of January']},
    {say: 'Because tonight nobody picks up. And tomorrow, you wait for someone who is not coming.', keys: ['nobody picks up', 'not coming']},
    {say: 'With Vox, the call will be answered. In English, Hindi or Kannada.', keys: ['answered', 'English', 'Hindi', 'Kannada']},
    {say: 'It will find her visit. Tomorrow, ten in the morning.', keys: ['find her visit', 'ten in the morning']},
    {say: 'It will check your free times, and move her to Monday. All on the same call.', keys: ['free times', 'move her to Monday']},
    {say: 'Something it cannot answer? It will take a message for you.', keys: ['cannot answer', 'take a message']},
    {say: 'In the morning, you open your inbox, and the whole call is there, written down.', keys: ['your inbox', 'written down']},
    {say: 'Vox, by Orbit. Coming by the end of January. Follow us, and see it first.', keys: ['end of January', 'Follow us']},
  ],
  story: {turn: 1, soon: 'Coming by the end of January', hook: {k: 'draw', art: 'shopPhone', on: 'the phone'}, promise: {k: 'orbit', name: 'Orbit', team: 'AI team', soon: 'Coming by'},
    problem: {k: 'one', p: {skin: 'note', title: 'Tomorrow (example)', blocks: [{k: 'row', icon: 'call', a: 'Missed call, 9:40 PM', look: 'bad', on: 'nobody'}, {k: 'row', icon: 'calendar', a: '10 AM: Priya', b: 'Booked', look: 'good', on: 'tomorrow', then: 'not coming', to: {a: '10 AM: Priya', b: 'Did not come', look: 'bad', icon: 'cross'}}]}},
    parts: [
      {dock: 'the call will', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'say', who: 'Vox', mine: true, text: 'Hello, Care Clinic.', on: 'answered'}, {k: 'row', icon: 'chat', a: 'English', look: 'tint', on: 'English'}, {k: 'row', icon: 'chat', a: 'हिन्दी', look: 'tint', on: 'Hindi'}, {k: 'row', icon: 'chat', a: 'ಕನ್ನಡ', look: 'tint', on: 'Kannada'}]}},
      {dock: 'find her', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'say', who: 'Priya', text: 'I cannot come tomorrow.', on: 'find her'}, {k: 'row', icon: 'calendar', a: 'Tomorrow, 10 AM', b: "Priya's visit", look: 'tint', on: 'Tomorrow'}]}},
      {dock: 'check your', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'say', who: 'Vox', mine: true, text: 'Monday at 11 is free.', on: 'your free'}, {k: 'row', icon: 'calendar', a: 'Tomorrow, 10 AM', b: 'Priya', look: 'plain', on: 'your free', then: 'to Monday', to: {a: 'Monday, 11 AM', b: 'Priya, moved', look: 'good', icon: 'tick'}}, {k: 'say', who: 'Priya', text: 'Perfect, thank you', on: 'All on'}]}},
      {dock: 'It will take', p: {skin: 'orbit', title: 'Vox, by Orbit', blocks: [{k: 'say', who: 'Priya', text: 'Can I bring my old reports?', on: 'It will take'}, {k: 'toast', icon: 'note', title: 'Message for you', text: 'Priya asks about her old reports', on: 'a message'}]}},
    ],
    offer: {k: 'one', p: {skin: 'orbit', title: 'Your inbox', blocks: [{k: 'row', icon: 'call', a: 'Priya, 9:40 PM', b: 'Answered by Vox', look: 'tint', on: 'your inbox'}, {k: 'say', who: 'Priya', text: 'I cannot come tomorrow.', on: 'the whole'}, {k: 'say', who: 'Vox', mine: true, text: 'Monday at 11 is free.', on: 'is there'}]}}},
};
